import nodemailer from "nodemailer";
import { retry, CircuitBreaker, shouldRetryNetworkError, withTimeout } from "../resilience";
import { logger } from "../logger";

// Get SMTP configuration from environment variables
function getEmailConfig() {
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 587;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const fromEmail = process.env.FROM_EMAIL || "noreply@sicrep.cl";

  if (!smtpHost || !smtpUser || !smtpPass) {
    logger.warn(
      "Email configuration incomplete. Set SMTP_HOST, SMTP_USER, SMTP_PASS environment variables."
    );
    return null;
  }

  return {
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
    from: fromEmail,
  };
}

let transporter: nodemailer.Transporter | null = null;

const emailCircuitBreaker = new CircuitBreaker({
  failureThreshold: 3,
  successThreshold: 2,
  timeout: 30000,
  resetTimeout: 60000,
  onStateChange: (state) => {
    logger.info(`Email service circuit breaker state: ${state}`);
  },
});

export async function getTransporter() {
  if (transporter) return transporter;

  const config = getEmailConfig();
  if (!config) {
    logger.warn("Email service not configured");
    return null;
  }

  transporter = nodemailer.createTransport(config);
  return transporter;
}

interface EmailParams {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail(params: EmailParams): Promise<boolean> {
  try {
    const transport = await getTransporter();
    if (!transport) {
      logger.warn(
        "Email not sent - service not configured. Would send to:",
        { to: params.to, subject: params.subject }
      );
      return false;
    }

    const config = getEmailConfig();
    if (!config) return false;

    await emailCircuitBreaker.execute(async () => {
      return await retry(
        async () => {
          return await withTimeout(
            transport.sendMail({
              from: config.from,
              to: params.to,
              subject: params.subject,
              text: params.text || params.html,
              html: params.html,
            }),
            30000,
            "Email send operation timed out"
          );
        },
        {
          maxAttempts: 3,
          initialDelay: 2000,
          maxDelay: 10000,
          backoffFactor: 2,
          shouldRetry: shouldRetryNetworkError,
          onRetry: (error, attempt) => {
            logger.warn(`Retrying email send to ${params.to}`, {
              attempt,
              error: error.message,
            });
          },
        }
      );
    });

    logger.info("Email sent successfully", {
      to: params.to,
      subject: params.subject,
    });
    return true;
  } catch (error: any) {
    logger.error("Failed to send email after all retries", {
      to: params.to,
      subject: params.subject,
      error: error.message,
      circuitState: emailCircuitBreaker.getState(),
    });
    return false;
  }
}

// Email templates
export const emailTemplates = {
  certificateApproved: (
    providerName: string,
    certificateId: string
  ) => `
    <h2>Certificación Aprobada</h2>
    <p>Hola ${providerName},</p>
    <p>Su certificación <strong>${certificateId}</strong> ha sido aprobada exitosamente.</p>
    <p>Puede descargar su certificado desde el panel de control.</p>
  `,

  certificationRejected: (
    providerName: string,
    certificateId: string,
    reason: string
  ) => `
    <h2>Certificación Rechazada</h2>
    <p>Hola ${providerName},</p>
    <p>Lamentablemente, su certificación <strong>${certificateId}</strong> ha sido rechazada.</p>
    <p><strong>Razón:</strong> ${reason}</p>
    <p>Puede contactar al equipo de soporte para más información.</p>
  `,

  newCertificationRequest: (
    providerName: string,
    requestId: string
  ) => `
    <h2>Nueva Solicitud de Certificación</h2>
    <p>Hola,</p>
    <p>Se ha recibido una nueva solicitud de certificación de <strong>${providerName}</strong>.</p>
    <p><strong>ID Solicitud:</strong> ${requestId}</p>
    <p>Acceda al panel de administración para revisar la solicitud.</p>
  `,

  auditReminder: (auditorName: string, auditId: string) => `
    <h2>Recordatorio: Auditoría Pendiente</h2>
    <p>Hola ${auditorName},</p>
    <p>Tiene una auditoría pendiente: <strong>${auditId}</strong></p>
    <p>Por favor, acceda al sistema para completar la auditoría.</p>
  `,

  nfcTagGenerated: (
    providerName: string,
    tagId: string
  ) => `
    <h2>Etiqueta NFC Generada</h2>
    <p>Hola ${providerName},</p>
    <p>Su etiqueta NFC ha sido generada exitosamente.</p>
    <p><strong>ID Etiqueta:</strong> ${tagId}</p>
    <p>Puede comenzar a usar esta etiqueta en sus empaques.</p>
  `,

  workflowPhaseUpdate: (
    providerName: string,
    certificateId: string,
    phase: string
  ) => `
    <h2>Actualización de Fase de Certificación</h2>
    <p>Hola ${providerName},</p>
    <p>Su certificación <strong>${certificateId}</strong> ha avanzado a la fase: <strong>${phase}</strong></p>
    <p>Acceda al panel de control para ver los detalles.</p>
  `,

  inscripcionRecibida: (
    companyName: string,
    contactName: string,
    requestCode: string
  ) => `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #2563eb; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9fafb; }
        .footer { padding: 20px; text-align: center; font-size: 12px; color: #6b7280; }
        .box { background-color: white; padding: 15px; margin: 15px 0; border-left: 4px solid #2563eb; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>SICREP - Sistema Integral de Certificación REP</h1>
        </div>
        <div class="content">
          <h2>Solicitud de Inscripción Recibida</h2>
          <p>Estimado/a ${contactName},</p>
          <p>Su solicitud de inscripción en SICREP ha sido recibida exitosamente.</p>
          
          <div class="box">
            <p><strong>Empresa:</strong> ${companyName}</p>
            <p><strong>Código de Solicitud:</strong> ${requestCode}</p>
            <p><strong>Estado:</strong> Pendiente de revisión</p>
          </div>

          <h3>Próximos Pasos:</h3>
          <ol>
            <li>Nuestro equipo revisará su solicitud y comprobante de pago en las próximas 24-48 horas.</li>
            <li>Recibirá una notificación por email cuando la solicitud sea aprobada o si requiere información adicional.</li>
            <li>Una vez aprobada, le enviaremos sus credenciales de acceso al sistema.</li>
          </ol>

          <p>Si tiene alguna consulta, puede contactarnos a <a href="mailto:soporte@sicrep.cl">soporte@sicrep.cl</a></p>
          
          <p>Saludos cordiales,<br><strong>Equipo SICREP</strong></p>
        </div>
        <div class="footer">
          <p>SICREP - Cumplimiento Ley 20.920 de Responsabilidad Extendida del Productor</p>
          <p>Este es un correo automático, por favor no responder.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  inscripcionAprobada: (
    companyName: string,
    contactName: string,
    username: string,
    tempPassword: string,
    loginUrl: string
  ) => `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #16a34a; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9fafb; }
        .footer { padding: 20px; text-align: center; font-size: 12px; color: #6b7280; }
        .credentials { background-color: #fef3c7; padding: 20px; margin: 20px 0; border-radius: 8px; border: 2px solid #f59e0b; }
        .button { display: inline-block; background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .warning { background-color: #fee2e2; padding: 15px; margin: 15px 0; border-left: 4px solid #dc2626; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>¡Solicitud Aprobada!</h1>
        </div>
        <div class="content">
          <h2>Bienvenido a SICREP</h2>
          <p>Estimado/a ${contactName},</p>
          <p>Nos complace informarle que su solicitud de inscripción para <strong>${companyName}</strong> ha sido aprobada.</p>
          
          <div class="credentials">
            <h3 style="margin-top: 0;">Credenciales de Acceso</h3>
            <p><strong>Usuario:</strong> ${username}</p>
            <p><strong>Contraseña Temporal:</strong> <code style="background-color: white; padding: 4px 8px; border-radius: 4px;">${tempPassword}</code></p>
          </div>

          <div class="warning">
            <strong>⚠️ Importante:</strong> Por seguridad, le recomendamos cambiar su contraseña inmediatamente después del primer acceso.
          </div>

          <center>
            <a href="${loginUrl}" class="button">Acceder al Sistema</a>
          </center>

          <h3>Próximos Pasos:</h3>
          <ol>
            <li>Ingrese al sistema con sus credenciales</li>
            <li>Complete su perfil de empresa</li>
            <li>Inicie el proceso de certificación REP</li>
          </ol>

          <p>Si tiene alguna dificultad para acceder, contáctenos a <a href="mailto:soporte@sicrep.cl">soporte@sicrep.cl</a></p>
          
          <p>Saludos cordiales,<br><strong>Equipo SICREP</strong></p>
        </div>
        <div class="footer">
          <p>SICREP - Sistema Integral de Certificación REP</p>
          <p>Este es un correo automático, por favor no responder.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  inscripcionRechazada: (
    companyName: string,
    contactName: string,
    reason: string
  ) => `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #dc2626; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9fafb; }
        .footer { padding: 20px; text-align: center; font-size: 12px; color: #6b7280; }
        .reason-box { background-color: #fee2e2; padding: 20px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #dc2626; }
        .info-box { background-color: #dbeafe; padding: 15px; margin: 15px 0; border-left: 4px solid #2563eb; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Solicitud de Inscripción</h1>
        </div>
        <div class="content">
          <h2>Solicitud No Aprobada</h2>
          <p>Estimado/a ${contactName},</p>
          <p>Lamentamos informarle que su solicitud de inscripción para <strong>${companyName}</strong> no ha sido aprobada en esta oportunidad.</p>
          
          <div class="reason-box">
            <h3 style="margin-top: 0;">Motivo:</h3>
            <p>${reason}</p>
          </div>

          <div class="info-box">
            <h3 style="margin-top: 0;">¿Qué puedo hacer?</h3>
            <ul>
              <li>Revise la información proporcionada y asegúrese de que cumple con todos los requisitos</li>
              <li>Verifique que el comprobante de pago sea válido y legible</li>
              <li>Puede volver a solicitar la inscripción corrigiendo los puntos mencionados</li>
            </ul>
          </div>

          <p>Si tiene dudas o requiere más información, puede contactarnos a:</p>
          <ul>
            <li>Email: <a href="mailto:soporte@sicrep.cl">soporte@sicrep.cl</a></li>
            <li>Teléfono: +56 2 1234 5678</li>
          </ul>
          
          <p>Saludos cordiales,<br><strong>Equipo SICREP</strong></p>
        </div>
        <div class="footer">
          <p>SICREP - Sistema Integral de Certificación REP</p>
          <p>Este es un correo automático, por favor no responder.</p>
        </div>
      </div>
    </body>
    </html>
  `,
};

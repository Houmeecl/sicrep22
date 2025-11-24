import nodemailer from "nodemailer";

// Get SMTP configuration from environment variables
function getEmailConfig() {
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 587;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const fromEmail = process.env.FROM_EMAIL || "noreply@sicrep.cl";

  if (!smtpHost || !smtpUser || !smtpPass) {
    console.warn(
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

export async function getTransporter() {
  if (transporter) return transporter;

  const config = getEmailConfig();
  if (!config) {
    console.warn("Email service not configured");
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
      console.log(
        "Email not sent - service not configured. Would send to:",
        params.to
      );
      return false;
    }

    const config = getEmailConfig();
    if (!config) return false;

    const info = await transport.sendMail({
      from: config.from,
      to: params.to,
      subject: params.subject,
      text: params.text || params.html,
      html: params.html,
    });

    console.log("Email sent:", info.messageId);
    return true;
  } catch (error) {
    console.error("Error sending email:", error);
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
};

/**
 * Email Service - Uses Replit's Resend integration for transactional emails
 * Automatically manages API keys via Replit connector
 */

import { Resend } from 'resend';
import { logger } from '../logger';

const log = logger.service('email');

export interface EmailPayload {
  to: string;
  subject: string;
  body: string;
}

let connectionSettings: any;

async function getResendCredentials() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken || !hostname) {
    log.warn('Replit connector no disponible, usando modo consola');
    return null;
  }

  try {
    connectionSettings = await fetch(
      'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=resend',
      {
        headers: {
          'Accept': 'application/json',
          'X_REPLIT_TOKEN': xReplitToken
        }
      }
    ).then(res => res.json()).then(data => data.items?.[0]);

    if (!connectionSettings || !connectionSettings.settings?.api_key) {
      log.warn('Resend no conectado, usando modo consola');
      return null;
    }

    return {
      apiKey: connectionSettings.settings.api_key,
      fromEmail: connectionSettings.settings.from_email || 'onboarding@resend.dev'
    };
  } catch (error) {
    log.error('Error obteniendo credenciales de Resend', error);
    return null;
  }
}

async function getResendClient() {
  const credentials = await getResendCredentials();
  if (!credentials) {
    return null;
  }
  return {
    client: new Resend(credentials.apiKey),
    fromEmail: credentials.fromEmail
  };
}

export class EmailService {
  private fromName: string;

  constructor() {
    this.fromName = process.env.EMAIL_FROM_NAME || 'SICREP';
  }

  private async sendViaResend(to: string, subject: string, html: string): Promise<boolean> {
    const resend = await getResendClient();
    
    if (!resend) {
      return this.logToConsole(to, subject, html);
    }

    try {
      const result = await resend.client.emails.send({
        from: `${this.fromName} <${resend.fromEmail}>`,
        to: [to],
        subject,
        html
      });

      if (result.error) {
        log.error('Error en Resend', new Error(result.error.message));
        return false;
      }

      log.info('Email enviado via Resend', { to, subject, id: result.data?.id });
      return true;
    } catch (error) {
      log.error('Error enviando email via Resend', error);
      return false;
    }
  }

  private logToConsole(to: string, subject: string, html: string): boolean {
    log.info('Email (modo consola)', { to, subject });
    log.debug('Contenido del email', { htmlLength: html.length });
    console.log('\n========== EMAIL SIMULADO ==========');
    console.log(`Para: ${to}`);
    console.log(`Asunto: ${subject}`);
    console.log('=====================================\n');
    return true;
  }

  async sendEmail(payload: EmailPayload): Promise<void> {
    const html = payload.body.replace(/\n/g, '<br>');
    await this.sendViaResend(payload.to, payload.subject, html);
  }

  async sendCredentials(email: string, username: string, password: string, companyName: string): Promise<void> {
    const subject = 'Bienvenido a SICREP - Credenciales de Acceso';
    const appUrl = process.env.APP_URL || 'https://sicrep.replit.app';

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #166534; color: white; padding: 20px; text-align: center;">
          <h1>Bienvenido a SICREP</h1>
        </div>
        <div style="padding: 20px; background: #f9f9f9;">
          <p>Estimado/a,</p>
          <p>Su solicitud de certificación REP para <strong>${companyName}</strong> ha sido aprobada.</p>
          <div style="background: #fff; border: 1px solid #ddd; padding: 20px; margin: 20px 0; border-radius: 5px;">
            <h3 style="margin-top: 0;">Credenciales de Acceso</h3>
            <p><strong>Usuario:</strong> ${username}</p>
            <p><strong>Contraseña temporal:</strong> <code style="background: #f0f0f0; padding: 2px 8px; border-radius: 3px;">${password}</code></p>
          </div>
          <p>Por favor inicie sesión y cambie su contraseña temporal inmediatamente.</p>
          <div style="margin: 30px 0; text-align: center;">
            <a href="${appUrl}" style="background: #166534; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Acceder a SICREP
            </a>
          </div>
          <p><strong>Una vez dentro del sistema, podrá:</strong></p>
          <ul>
            <li>Ver el estado de su certificación</li>
            <li>Descargar el manual de evaluación completo</li>
            <li>Cargar documentos adicionales</li>
            <li>Consultar el avance en el workflow de certificación</li>
          </ul>
          <p style="margin-top: 30px;">Saludos cordiales,<br><strong>Equipo SICREP</strong></p>
        </div>
        <div style="padding: 15px; text-align: center; background: #eee; font-size: 12px; color: #666;">
          <p>Este es un correo automático, por favor no responder a este mensaje.</p>
        </div>
      </div>
    `;

    await this.sendViaResend(email, subject, html);
  }

  async sendRejectionNotice(email: string, companyName: string, reason: string): Promise<void> {
    const subject = 'SICREP - Solicitud de Certificación Rechazada';
    const appUrl = process.env.APP_URL || 'https://sicrep.replit.app';

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #991b1b; color: white; padding: 20px; text-align: center;">
          <h1>Solicitud de Certificación Rechazada</h1>
        </div>
        <div style="padding: 20px; background: #f9f9f9;">
          <p>Estimado/a,</p>
          <p>Lamentamos informarle que su solicitud de certificación REP para <strong>${companyName}</strong> no ha sido aprobada.</p>
          <div style="background: #fff; border-left: 4px solid #991b1b; padding: 15px; margin: 20px 0;">
            <strong>Motivo del rechazo:</strong><br>
            ${reason}
          </div>
          <p>Puede revisar los requisitos de certificación en nuestro manual y presentar una nueva solicitud cuando haya cumplido con todos los criterios necesarios.</p>
          <div style="margin: 30px 0; text-align: center;">
            <a href="${appUrl}/manual" style="background: #166534; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Ver Manual de Requisitos
            </a>
          </div>
          <p>Si tiene alguna pregunta sobre el motivo del rechazo o necesita más información, no dude en contactarnos.</p>
          <p style="margin-top: 30px;">Saludos cordiales,<br><strong>Equipo SICREP</strong></p>
        </div>
        <div style="padding: 15px; text-align: center; background: #eee; font-size: 12px; color: #666;">
          <p>Este es un correo automático, por favor no responder a este mensaje.</p>
        </div>
      </div>
    `;

    await this.sendViaResend(email, subject, html);
  }
}

export const emailService = new EmailService();

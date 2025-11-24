import { sendEmail, emailTemplates } from './email';
import { logger } from '../logger';

export interface EmailPayload {
  to: string;
  subject: string;
  body: string;
}

export class EmailService {
  async sendEmail(payload: EmailPayload): Promise<void> {
    // Use the real email service
    try {
      const success = await sendEmail({
        to: payload.to,
        subject: payload.subject,
        html: payload.body,
      });
      
      if (!success) {
        logger.warn('Email service not configured, email not sent', {
          to: payload.to,
          subject: payload.subject,
        });
      }
    } catch (error) {
      logger.error('Failed to send email', {
        to: payload.to,
        subject: payload.subject,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async sendConfirmationEmail(email: string, companyName: string, contactName: string, requestCode: string): Promise<void> {
    const subject = 'SICREP - Solicitud de Inscripción Recibida';
    const body = emailTemplates.inscripcionRecibida(companyName, contactName, requestCode);
    
    await this.sendEmail({ to: email, subject, body });
  }

  async sendCredentials(email: string, username: string, password: string, companyName: string, contactName?: string): Promise<void> {
    const subject = 'SICREP - ¡Solicitud Aprobada! Bienvenido';
    const loginUrl = process.env.BASE_URL ? `${process.env.BASE_URL}/login` : 'https://sicrep.cl/login';
    const body = emailTemplates.inscripcionAprobada(
      companyName,
      contactName || 'Representante',
      username,
      password,
      loginUrl
    );
    
    await this.sendEmail({ to: email, subject, body });
  }

  async sendRejectionNotice(email: string, companyName: string, reason: string, contactName?: string): Promise<void> {
    const subject = 'SICREP - Solicitud de Inscripción No Aprobada';
    const body = emailTemplates.inscripcionRechazada(
      companyName,
      contactName || 'Representante',
      reason
    );
    
    await this.sendEmail({ to: email, subject, body });
  }
}

export const emailService = new EmailService();

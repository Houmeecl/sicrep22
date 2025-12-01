/**
 * Email Service - Integrates with SendGrid, Resend, or console logging
 * Supports production email providers with fallback to console for development
 */

export interface EmailPayload {
  to: string;
  subject: string;
  body: string;
}

// Email provider type
type EmailProvider = 'sendgrid' | 'resend' | 'console';

export class EmailService {
  private provider: EmailProvider;
  private apiKey?: string;
  private fromEmail: string;
  private fromName: string;

  constructor() {
    this.provider = (process.env.EMAIL_SERVICE as EmailProvider) || 'console';
    this.apiKey = process.env.EMAIL_API_KEY;
    this.fromEmail = process.env.EMAIL_FROM || 'noreply@sicrep.cl';
    this.fromName = process.env.EMAIL_FROM_NAME || 'SICREP';

    // Validate configuration in production
    if (process.env.NODE_ENV === 'production') {
      if (this.provider !== 'console' && !this.apiKey) {
        console.warn('⚠️  WARNING: Email service configured but no API key provided');
      }
    }
  }

  /**
   * Send email via configured provider
   */
  private async sendViaProvider(to: string, subject: string, html: string): Promise<boolean> {
    switch (this.provider) {
      case 'sendgrid':
        return await this.sendViaSendGrid(to, subject, html);
      case 'resend':
        return await this.sendViaResend(to, subject, html);
      case 'console':
      default:
        return this.logToConsole(to, subject, html);
    }
  }

  /**
   * Send via SendGrid
   */
  private async sendViaSendGrid(to: string, subject: string, html: string): Promise<boolean> {
    if (!this.apiKey) {
      console.error('SendGrid API key not configured');
      return false;
    }

    try {
      const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: to }] }],
          from: { email: this.fromEmail, name: this.fromName },
          subject,
          content: [{ type: 'text/html', value: html }]
        })
      });

      if (!response.ok) {
        const error = await response.text();
        console.error('SendGrid error:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error sending email via SendGrid:', error);
      return false;
    }
  }

  /**
   * Send via Resend
   */
  private async sendViaResend(to: string, subject: string, html: string): Promise<boolean> {
    if (!this.apiKey) {
      console.error('Resend API key not configured');
      return false;
    }

    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: `${this.fromName} <${this.fromEmail}>`,
          to: [to],
          subject,
          html
        })
      });

      if (!response.ok) {
        const error = await response.text();
        console.error('Resend error:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error sending email via Resend:', error);
      return false;
    }
  }

  /**
   * Log email to console (development/fallback)
   */
  private logToConsole(to: string, subject: string, html: string): boolean {
    console.log('\n📧 EMAIL (Console Mode)');
    console.log('='.repeat(60));
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log('='.repeat(60));
    console.log(html);
    console.log('='.repeat(60) + '\n');
    return true;
  }

  /**
   * Generic email sender (backward compatibility)
   */
  async sendEmail(payload: EmailPayload): Promise<void> {
    const html = payload.body.replace(/\n/g, '<br>');
    await this.sendViaProvider(payload.to, payload.subject, html);
  }

  /**
   * Send credentials to new user
   */
  async sendCredentials(email: string, username: string, password: string, companyName: string): Promise<void> {
    const subject = 'Bienvenido a SICREP - Credenciales de Acceso';
    const appUrl = process.env.APP_URL || 'https://sicrep.cl';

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
            <a href="${appUrl}"
               style="background: #166534; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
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

    await this.sendViaProvider(email, subject, html);
  }

  /**
   * Send rejection notice
   */
  async sendRejectionNotice(email: string, companyName: string, reason: string): Promise<void> {
    const subject = 'SICREP - Solicitud de Certificación Rechazada';
    const appUrl = process.env.APP_URL || 'https://sicrep.cl';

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
            <a href="${appUrl}/manual"
               style="background: #166534; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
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

    await this.sendViaProvider(email, subject, html);
  }
}

export const emailService = new EmailService();

/**
 * Calendar Service - Uses Replit's Google Calendar integration
 * Manages evaluation appointments and certification deadlines
 */

import { google } from 'googleapis';
import { logger } from '../logger';

const log = logger.service('calendar');

let connectionSettings: any;

async function getAccessToken() {
  if (connectionSettings && connectionSettings.settings.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings.access_token;
  }
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    log.warn('Google Calendar: X_REPLIT_TOKEN no disponible');
    return null;
  }

  try {
    connectionSettings = await fetch(
      'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=google-calendar',
      {
        headers: {
          'Accept': 'application/json',
          'X_REPLIT_TOKEN': xReplitToken
        }
      }
    ).then(res => res.json()).then(data => data.items?.[0]);

    const accessToken = connectionSettings?.settings?.access_token || connectionSettings.settings?.oauth?.credentials?.access_token;

    if (!connectionSettings || !accessToken) {
      log.warn('Google Calendar no conectado');
      return null;
    }
    return accessToken;
  } catch (error) {
    log.error('Error obteniendo token de Google Calendar', error);
    return null;
  }
}

async function getCalendarClient() {
  const accessToken = await getAccessToken();
  
  if (!accessToken) {
    return null;
  }

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({
    access_token: accessToken
  });

  return google.calendar({ version: 'v3', auth: oauth2Client });
}

export interface CalendarEvent {
  id?: string;
  title: string;
  description?: string;
  startDateTime: Date;
  endDateTime: Date;
  attendees?: string[];
  location?: string;
}

export interface EvaluationAppointment {
  certificationId: number;
  providerName: string;
  evaluatorEmail: string;
  providerEmail: string;
  scheduledDate: Date;
  evaluationType: 'inicial' | 'seguimiento' | 'recertificacion';
  notes?: string;
}

export class CalendarService {
  private calendarId: string;

  constructor() {
    this.calendarId = process.env.SICREP_CALENDAR_ID || 'primary';
  }

  async isConnected(): Promise<boolean> {
    const client = await getCalendarClient();
    return client !== null;
  }

  async createEvent(event: CalendarEvent): Promise<string | null> {
    const calendar = await getCalendarClient();
    
    if (!calendar) {
      log.warn('Calendario no disponible, evento no creado');
      return null;
    }

    try {
      const result = await calendar.events.insert({
        calendarId: this.calendarId,
        requestBody: {
          summary: event.title,
          description: event.description,
          location: event.location,
          start: {
            dateTime: event.startDateTime.toISOString(),
            timeZone: 'America/Santiago',
          },
          end: {
            dateTime: event.endDateTime.toISOString(),
            timeZone: 'America/Santiago',
          },
          attendees: event.attendees?.map(email => ({ email })),
          reminders: {
            useDefault: false,
            overrides: [
              { method: 'email', minutes: 24 * 60 },
              { method: 'popup', minutes: 30 },
            ],
          },
        },
      });

      log.info('Evento creado en calendario', { eventId: result.data.id, title: event.title });
      return result.data.id || null;
    } catch (error) {
      log.error('Error creando evento en calendario', error);
      return null;
    }
  }

  async scheduleEvaluation(appointment: EvaluationAppointment): Promise<string | null> {
    const endDate = new Date(appointment.scheduledDate);
    endDate.setHours(endDate.getHours() + 2);

    const typeLabels = {
      inicial: 'Evaluación Inicial',
      seguimiento: 'Evaluación de Seguimiento',
      recertificacion: 'Evaluación de Recertificación'
    };

    const event: CalendarEvent = {
      title: `SICREP - ${typeLabels[appointment.evaluationType]}: ${appointment.providerName}`,
      description: `
Acreditación REP - ${typeLabels[appointment.evaluationType]}

Proveedor: ${appointment.providerName}
ID Certificación: ${appointment.certificationId}
Tipo: ${appointment.evaluationType}

${appointment.notes || ''}

---
Este evento fue creado automáticamente por SICREP.
      `.trim(),
      startDateTime: appointment.scheduledDate,
      endDateTime: endDate,
      attendees: [appointment.evaluatorEmail, appointment.providerEmail],
      location: 'Videoconferencia / Sitio del Proveedor'
    };

    return this.createEvent(event);
  }

  async listUpcomingEvents(maxResults: number = 10): Promise<CalendarEvent[]> {
    const calendar = await getCalendarClient();
    
    if (!calendar) {
      log.warn('Calendario no disponible');
      return [];
    }

    try {
      const result = await calendar.events.list({
        calendarId: this.calendarId,
        timeMin: new Date().toISOString(),
        maxResults,
        singleEvents: true,
        orderBy: 'startTime',
        q: 'SICREP'
      });

      const events = result.data.items || [];
      
      return events.map(event => ({
        id: event.id || undefined,
        title: event.summary || '',
        description: event.description || undefined,
        startDateTime: new Date(event.start?.dateTime || event.start?.date || ''),
        endDateTime: new Date(event.end?.dateTime || event.end?.date || ''),
        attendees: event.attendees?.map(a => a.email || '').filter(Boolean),
        location: event.location || undefined
      }));
    } catch (error) {
      log.error('Error listando eventos', error);
      return [];
    }
  }

  async deleteEvent(eventId: string): Promise<boolean> {
    const calendar = await getCalendarClient();
    
    if (!calendar) {
      return false;
    }

    try {
      await calendar.events.delete({
        calendarId: this.calendarId,
        eventId
      });
      log.info('Evento eliminado', { eventId });
      return true;
    } catch (error) {
      log.error('Error eliminando evento', error);
      return false;
    }
  }

  async updateEvent(eventId: string, updates: Partial<CalendarEvent>): Promise<boolean> {
    const calendar = await getCalendarClient();
    
    if (!calendar) {
      return false;
    }

    try {
      const requestBody: any = {};
      
      if (updates.title) requestBody.summary = updates.title;
      if (updates.description) requestBody.description = updates.description;
      if (updates.location) requestBody.location = updates.location;
      if (updates.startDateTime) {
        requestBody.start = {
          dateTime: updates.startDateTime.toISOString(),
          timeZone: 'America/Santiago'
        };
      }
      if (updates.endDateTime) {
        requestBody.end = {
          dateTime: updates.endDateTime.toISOString(),
          timeZone: 'America/Santiago'
        };
      }

      await calendar.events.patch({
        calendarId: this.calendarId,
        eventId,
        requestBody
      });

      log.info('Evento actualizado', { eventId });
      return true;
    } catch (error) {
      log.error('Error actualizando evento', error);
      return false;
    }
  }

  async createCertificationReminder(
    certificationId: number,
    providerName: string,
    expirationDate: Date,
    recipientEmail: string
  ): Promise<string | null> {
    const reminderDate = new Date(expirationDate);
    reminderDate.setDate(reminderDate.getDate() - 30);

    const event: CalendarEvent = {
      title: `SICREP - Recordatorio: Vencimiento Acreditación ${providerName}`,
      description: `
La acreditación REP de ${providerName} vencerá en 30 días.

ID Certificación: ${certificationId}
Fecha de Vencimiento: ${expirationDate.toLocaleDateString('es-CL')}

Acciones requeridas:
- Contactar al proveedor para iniciar proceso de renovación
- Revisar documentación actualizada
- Programar evaluación de recertificación

---
Este recordatorio fue creado automáticamente por SICREP.
      `.trim(),
      startDateTime: reminderDate,
      endDateTime: new Date(reminderDate.getTime() + 30 * 60 * 1000),
      attendees: [recipientEmail]
    };

    return this.createEvent(event);
  }
}

export const calendarService = new CalendarService();

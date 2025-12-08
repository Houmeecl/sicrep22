/**
 * Notion Service - Integrates with Notion via Replit Connector
 * Used for task management and documentation sync
 */

import { Client } from '@notionhq/client';
import { logger } from '../logger';

const log = logger.service('notion');

let connectionSettings: any;

async function getAccessToken() {
  if (connectionSettings && connectionSettings.settings?.expires_at && 
      new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings.access_token;
  }
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken || !hostname) {
    return null;
  }

  try {
    connectionSettings = await fetch(
      'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=notion',
      {
        headers: {
          'Accept': 'application/json',
          'X_REPLIT_TOKEN': xReplitToken
        }
      }
    ).then(res => res.json()).then(data => data.items?.[0]);

    const accessToken = connectionSettings?.settings?.access_token || 
                       connectionSettings?.settings?.oauth?.credentials?.access_token;

    if (!connectionSettings || !accessToken) {
      return null;
    }
    return accessToken;
  } catch (error) {
    log.error('Error obteniendo credenciales de Notion', error);
    return null;
  }
}

async function getNotionClient(): Promise<Client | null> {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    log.warn('Notion no conectado');
    return null;
  }
  return new Client({ auth: accessToken });
}

export class NotionService {
  async isConnected(): Promise<boolean> {
    const client = await getNotionClient();
    return client !== null;
  }

  async createCertificationTask(
    certificationCode: string,
    companyName: string,
    phase: string,
    databaseId?: string
  ): Promise<string | null> {
    const client = await getNotionClient();
    if (!client) {
      log.warn('No se pudo crear tarea en Notion - no conectado');
      return null;
    }

    if (!databaseId) {
      log.warn('No se especificó database ID de Notion');
      return null;
    }

    try {
      const response = await client.pages.create({
        parent: { database_id: databaseId },
        properties: {
          'Name': {
            title: [{ text: { content: `${certificationCode} - ${companyName}` } }]
          },
          'Status': {
            select: { name: phase }
          },
          'Company': {
            rich_text: [{ text: { content: companyName } }]
          }
        }
      });

      log.info('Tarea creada en Notion', { pageId: response.id, certificationCode });
      return response.id;
    } catch (error) {
      log.error('Error creando tarea en Notion', error);
      return null;
    }
  }

  async updateTaskStatus(pageId: string, newStatus: string): Promise<boolean> {
    const client = await getNotionClient();
    if (!client) return false;

    try {
      await client.pages.update({
        page_id: pageId,
        properties: {
          'Status': {
            select: { name: newStatus }
          }
        }
      });
      log.info('Estado actualizado en Notion', { pageId, newStatus });
      return true;
    } catch (error) {
      log.error('Error actualizando tarea en Notion', error);
      return false;
    }
  }

  async listDatabases(): Promise<any[]> {
    const client = await getNotionClient();
    if (!client) return [];

    try {
      const response = await client.search({
        filter: { property: 'object', value: 'database' }
      });
      return response.results;
    } catch (error) {
      log.error('Error listando databases de Notion', error);
      return [];
    }
  }
}

export const notionService = new NotionService();

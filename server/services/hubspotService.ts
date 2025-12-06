/**
 * HubSpot Service - Integrates with HubSpot CRM via Replit Connector
 * Used for contact/company management and sales tracking
 */

import { Client } from '@hubspot/api-client';
import { logger } from '../logger';

// Use string literals instead of enum imports to avoid ES module directory import issues in production
// These values match the actual enum values from HubSpot API
const FILTER_OPERATOR_EQ = 'EQ' as any;
const ASSOCIATION_CATEGORY_HUBSPOT_DEFINED = 'HUBSPOT_DEFINED' as any;

const log = logger.service('hubspot');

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
      'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=hubspot',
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
    log.error('Error obteniendo credenciales de HubSpot', error);
    return null;
  }
}

async function getHubSpotClient(): Promise<Client | null> {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    log.warn('HubSpot no conectado');
    return null;
  }
  return new Client({ accessToken });
}

export class HubSpotService {
  async isConnected(): Promise<boolean> {
    const client = await getHubSpotClient();
    return client !== null;
  }

  async createOrUpdateCompany(
    companyName: string,
    rut: string,
    industry: string,
    phone?: string,
    website?: string
  ): Promise<string | null> {
    const client = await getHubSpotClient();
    if (!client) {
      log.warn('No se pudo crear empresa en HubSpot - no conectado');
      return null;
    }

    try {
      const searchResponse = await client.crm.companies.searchApi.doSearch({
        filterGroups: [{
          filters: [{
            propertyName: 'name',
            operator: FILTER_OPERATOR_EQ,
            value: companyName
          }]
        }],
        properties: ['name', 'hs_object_id'],
        limit: 1
      });

      if (searchResponse.results.length > 0) {
        const existingId = searchResponse.results[0].id;
        log.info('Empresa ya existe en HubSpot', { companyId: existingId, companyName });
        return existingId;
      }

      const response = await client.crm.companies.basicApi.create({
        properties: {
          name: companyName,
          industry: industry,
          phone: phone || '',
          website: website || '',
          description: `RUT: ${rut} - Empresa en proceso de certificación REP`
        }
      });

      log.info('Empresa creada en HubSpot', { companyId: response.id, companyName });
      return response.id;
    } catch (error) {
      log.error('Error creando empresa en HubSpot', error);
      return null;
    }
  }

  async createContact(
    email: string,
    firstName: string,
    lastName: string,
    phone?: string,
    companyId?: string
  ): Promise<string | null> {
    const client = await getHubSpotClient();
    if (!client) {
      log.warn('No se pudo crear contacto en HubSpot - no conectado');
      return null;
    }

    try {
      const searchResponse = await client.crm.contacts.searchApi.doSearch({
        filterGroups: [{
          filters: [{
            propertyName: 'email',
            operator: FILTER_OPERATOR_EQ,
            value: email
          }]
        }],
        properties: ['email', 'hs_object_id'],
        limit: 1
      });

      if (searchResponse.results.length > 0) {
        const existingId = searchResponse.results[0].id;
        log.info('Contacto ya existe en HubSpot', { contactId: existingId, email });
        return existingId;
      }

      const response = await client.crm.contacts.basicApi.create({
        properties: {
          email,
          firstname: firstName,
          lastname: lastName,
          phone: phone || ''
        }
      });

      if (companyId) {
        await client.crm.associations.v4.basicApi.create(
          'contacts',
          response.id,
          'companies',
          companyId,
          [{ associationCategory: ASSOCIATION_CATEGORY_HUBSPOT_DEFINED, associationTypeId: 1 }]
        );
      }

      log.info('Contacto creado en HubSpot', { contactId: response.id, email });
      return response.id;
    } catch (error) {
      log.error('Error creando contacto en HubSpot', error);
      return null;
    }
  }

  async createDeal(
    dealName: string,
    amount: number,
    stage: string,
    companyId?: string,
    contactId?: string
  ): Promise<string | null> {
    const client = await getHubSpotClient();
    if (!client) {
      log.warn('No se pudo crear deal en HubSpot - no conectado');
      return null;
    }

    try {
      const response = await client.crm.deals.basicApi.create({
        properties: {
          dealname: dealName,
          amount: amount.toString(),
          dealstage: stage,
          pipeline: 'default'
        }
      });

      if (companyId) {
        await client.crm.associations.v4.basicApi.create(
          'deals',
          response.id,
          'companies',
          companyId,
          [{ associationCategory: ASSOCIATION_CATEGORY_HUBSPOT_DEFINED, associationTypeId: 5 }]
        );
      }

      if (contactId) {
        await client.crm.associations.v4.basicApi.create(
          'deals',
          response.id,
          'contacts',
          contactId,
          [{ associationCategory: ASSOCIATION_CATEGORY_HUBSPOT_DEFINED, associationTypeId: 3 }]
        );
      }

      log.info('Deal creado en HubSpot', { dealId: response.id, dealName });
      return response.id;
    } catch (error) {
      log.error('Error creando deal en HubSpot', error);
      return null;
    }
  }

  async listCompanies(limit: number = 10): Promise<any[]> {
    const client = await getHubSpotClient();
    if (!client) return [];

    try {
      const response = await client.crm.companies.basicApi.getPage(limit);
      return response.results;
    } catch (error) {
      log.error('Error listando empresas de HubSpot', error);
      return [];
    }
  }

  async listContacts(limit: number = 10): Promise<any[]> {
    const client = await getHubSpotClient();
    if (!client) return [];

    try {
      const response = await client.crm.contacts.basicApi.getPage(limit);
      return response.results;
    } catch (error) {
      log.error('Error listando contactos de HubSpot', error);
      return [];
    }
  }
}

export const hubspotService = new HubSpotService();

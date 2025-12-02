/**
 * Elasticsearch Service for SICREP
 * Provides full-text search capabilities for certifications, providers, products, and shipments
 */

import { Client } from '@elastic/elasticsearch';
import { logger } from './logger';

const log = logger.service('elasticsearch');

const client = new Client({
  node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
  auth: process.env.ELASTICSEARCH_AUTH ? {
    username: process.env.ELASTICSEARCH_USER || 'elastic',
    password: process.env.ELASTICSEARCH_PASSWORD || ''
  } : undefined,
  ...(process.env.ELASTICSEARCH_CLOUD_ID && {
    cloud: { id: process.env.ELASTICSEARCH_CLOUD_ID }
  })
});

export const INDICES = {
  certifications: 'sicrep-certifications',
  providers: 'sicrep-providers',
  products: 'sicrep-products',
  shipments: 'sicrep-shipments',
  cps: 'sicrep-cps',
  companies: 'sicrep-companies'
} as const;

export async function initializeIndices(): Promise<void> {
  try {
    const health = await client.ping();
    if (!health) {
      log.warn('Elasticsearch no disponible - búsqueda deshabilitada');
      return;
    }

    const indexConfigs = [
      {
        name: INDICES.certifications,
        properties: {
          id: { type: 'keyword' },
          code: { type: 'keyword' },
          providerId: { type: 'keyword' },
          providerName: { type: 'text', analyzer: 'standard' },
          cpsId: { type: 'keyword' },
          cpsCode: { type: 'keyword' },
          materialType: { type: 'text' },
          status: { type: 'keyword' },
          currentPhase: { type: 'keyword' },
          scoreTotal: { type: 'integer' },
          scoreDocumentales: { type: 'integer' },
          scoreOperativos: { type: 'integer' },
          scoreValorAgregado: { type: 'integer' },
          nfcTag: { type: 'keyword' },
          blockchainHash: { type: 'keyword' },
          qrCode: { type: 'keyword' },
          issuedAt: { type: 'date' },
          expiresAt: { type: 'date' },
          createdAt: { type: 'date' },
          updatedAt: { type: 'date' }
        }
      },
      {
        name: INDICES.providers,
        properties: {
          id: { type: 'keyword' },
          name: { type: 'text', analyzer: 'standard' },
          rut: { type: 'keyword' },
          type: { type: 'keyword' },
          status: { type: 'keyword' },
          address: { type: 'text' },
          contact: { type: 'text' },
          phone: { type: 'keyword' },
          email: { type: 'keyword' },
          website: { type: 'keyword' },
          createdAt: { type: 'date' }
        }
      },
      {
        name: INDICES.products,
        properties: {
          id: { type: 'keyword' },
          name: { type: 'text', analyzer: 'standard' },
          description: { type: 'text' },
          sku: { type: 'keyword' },
          providerId: { type: 'keyword' },
          providerName: { type: 'text' },
          category: { type: 'keyword' },
          status: { type: 'keyword' },
          createdAt: { type: 'date' }
        }
      },
      {
        name: INDICES.shipments,
        properties: {
          id: { type: 'keyword' },
          code: { type: 'keyword' },
          providerId: { type: 'keyword' },
          providerName: { type: 'text' },
          clientName: { type: 'text' },
          clientRut: { type: 'keyword' },
          totalWeightGr: { type: 'integer' },
          recyclableWeightGr: { type: 'integer' },
          recyclabilityPercent: { type: 'float' },
          recyclabilityLevel: { type: 'keyword' },
          status: { type: 'keyword' },
          qrCode: { type: 'keyword' },
          nfcTag: { type: 'keyword' },
          blockchainHash: { type: 'keyword' },
          certifiedAt: { type: 'date' },
          createdAt: { type: 'date' }
        }
      },
      {
        name: INDICES.cps,
        properties: {
          id: { type: 'keyword' },
          code: { type: 'keyword' },
          material: { type: 'keyword' },
          type: { type: 'text' },
          weight: { type: 'text' },
          recyclability: { type: 'integer' },
          description: { type: 'text' },
          createdAt: { type: 'date' }
        }
      },
      {
        name: INDICES.companies,
        properties: {
          id: { type: 'keyword' },
          name: { type: 'text', analyzer: 'standard' },
          rut: { type: 'keyword' },
          address: { type: 'text' },
          phone: { type: 'keyword' },
          email: { type: 'keyword' },
          createdAt: { type: 'date' }
        }
      }
    ];

    for (const config of indexConfigs) {
      const exists = await client.indices.exists({ index: config.name });
      if (!exists) {
        await client.indices.create({
          index: config.name,
          mappings: { properties: config.properties as any },
          settings: { number_of_shards: 1, number_of_replicas: 0 }
        });
        log.info(`Índice ${config.name} creado`);
      }
    }

    log.info('Índices de Elasticsearch inicializados');
  } catch (error: any) {
    if (error.message?.includes('ECONNREFUSED') || error.message?.includes('ConnectionError')) {
      log.warn('Elasticsearch no disponible - búsqueda deshabilitada');
    } else {
      log.error('Error inicializando índices', error);
    }
  }
}

export async function indexDocument(index: string, id: string, document: any): Promise<boolean> {
  try {
    await client.index({ index, id, document, refresh: true });
    return true;
  } catch (error) {
    log.error(`Error indexando documento en ${index}`, error);
    return false;
  }
}

export async function updateDocument(index: string, id: string, document: any): Promise<boolean> {
  try {
    await client.update({ index, id, doc: document, refresh: true });
    return true;
  } catch (error) {
    log.error(`Error actualizando documento en ${index}`, error);
    return false;
  }
}

export async function deleteDocument(index: string, id: string): Promise<boolean> {
  try {
    await client.delete({ index, id, refresh: true });
    return true;
  } catch (error) {
    log.error(`Error eliminando documento de ${index}`, error);
    return false;
  }
}

export async function search(
  index: string,
  query: string,
  filters?: Record<string, any>,
  from: number = 0,
  size: number = 20
): Promise<{ hits: any[], total: number }> {
  try {
    const must: any[] = [];

    if (query && query.trim()) {
      must.push({
        multi_match: {
          query: query,
          fields: ['*'],
          type: 'best_fields',
          fuzziness: 'AUTO',
          operator: 'or'
        }
      });
    }

    if (filters) {
      Object.entries(filters).forEach(([field, value]) => {
        if (value !== undefined && value !== null) {
          must.push({ term: { [field]: value } });
        }
      });
    }

    const response = await client.search({
      index,
      from,
      size,
      query: must.length > 0 ? { bool: { must } } : { match_all: {} },
      sort: [
        { _score: { order: 'desc' } },
        { createdAt: { order: 'desc', unmapped_type: 'date' } }
      ] as any
    });

    return {
      hits: response.hits.hits.map((hit: any) => ({
        id: hit._id,
        score: hit._score,
        ...hit._source
      })),
      total: typeof response.hits.total === 'number'
        ? response.hits.total
        : response.hits.total?.value || 0
    };
  } catch (error) {
    log.error(`Error buscando en ${index}`, error);
    return { hits: [], total: 0 };
  }
}

export async function globalSearch(
  query: string,
  from: number = 0,
  size: number = 20
): Promise<{
  certifications: any[];
  providers: any[];
  products: any[];
  shipments: any[];
  total: number;
}> {
  try {
    const [certs, provs, prods, ships] = await Promise.all([
      search(INDICES.certifications, query, {}, from, size),
      search(INDICES.providers, query, {}, from, size),
      search(INDICES.products, query, {}, from, size),
      search(INDICES.shipments, query, {}, from, size)
    ]);

    return {
      certifications: certs.hits,
      providers: provs.hits,
      products: prods.hits,
      shipments: ships.hits,
      total: certs.total + provs.total + prods.total + ships.total
    };
  } catch (error) {
    log.error('Error en búsqueda global', error);
    return { certifications: [], providers: [], products: [], shipments: [], total: 0 };
  }
}

export async function getSuggestions(
  index: string,
  field: string,
  prefix: string,
  size: number = 5
): Promise<string[]> {
  try {
    const response = await client.search({
      index,
      size,
      query: { prefix: { [field]: prefix } },
      _source: [field]
    });

    return response.hits.hits.map((hit: any) => hit._source[field]);
  } catch (error) {
    log.error('Error obteniendo sugerencias', error);
    return [];
  }
}

export async function isAvailable(): Promise<boolean> {
  try {
    await client.ping();
    return true;
  } catch {
    return false;
  }
}

export { client };

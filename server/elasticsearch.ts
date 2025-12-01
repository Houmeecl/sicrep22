/**
 * Elasticsearch Service for SICREP
 * Provides full-text search capabilities for certifications, providers, products, and shipments
 */

import { Client } from '@elastic/elasticsearch';

// Initialize Elasticsearch client
// In production, use environment variables for connection
const client = new Client({
  node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
  auth: process.env.ELASTICSEARCH_AUTH ? {
    username: process.env.ELASTICSEARCH_USER || 'elastic',
    password: process.env.ELASTICSEARCH_PASSWORD || ''
  } : undefined,
  // Use cloud ID if available (for Elastic Cloud)
  ...(process.env.ELASTICSEARCH_CLOUD_ID && {
    cloud: {
      id: process.env.ELASTICSEARCH_CLOUD_ID
    }
  })
});

// Index names
export const INDICES = {
  certifications: 'sicrep-certifications',
  providers: 'sicrep-providers',
  products: 'sicrep-products',
  shipments: 'sicrep-shipments',
  cps: 'sicrep-cps',
  companies: 'sicrep-companies'
} as const;

/**
 * Initialize Elasticsearch indices with mappings
 */
export async function initializeIndices(): Promise<void> {
  try {
    // Check if Elasticsearch is available
    const health = await client.ping();
    if (!health) {
      console.warn('Elasticsearch not available - search features will be disabled');
      return;
    }

    // Certifications index
    const certExists = await client.indices.exists({ index: INDICES.certifications });
    if (!certExists) {
      await client.indices.create({
        index: INDICES.certifications,
        body: {
          mappings: {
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
          settings: {
            number_of_shards: 1,
            number_of_replicas: 0
          }
        }
      });
      console.log('✓ Created certifications index');
    }

    // Providers index
    const provExists = await client.indices.exists({ index: INDICES.providers });
    if (!provExists) {
      await client.indices.create({
        index: INDICES.providers,
        body: {
          mappings: {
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
          settings: {
            number_of_shards: 1,
            number_of_replicas: 0
          }
        }
      });
      console.log('✓ Created providers index');
    }

    // Products index
    const prodExists = await client.indices.exists({ index: INDICES.products });
    if (!prodExists) {
      await client.indices.create({
        index: INDICES.products,
        body: {
          mappings: {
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
          settings: {
            number_of_shards: 1,
            number_of_replicas: 0
          }
        }
      });
      console.log('✓ Created products index');
    }

    // Shipments index
    const shipExists = await client.indices.exists({ index: INDICES.shipments });
    if (!shipExists) {
      await client.indices.create({
        index: INDICES.shipments,
        body: {
          mappings: {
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
          settings: {
            number_of_shards: 1,
            number_of_replicas: 0
          }
        }
      });
      console.log('✓ Created shipments index');
    }

    // CPS index
    const cpsExists = await client.indices.exists({ index: INDICES.cps });
    if (!cpsExists) {
      await client.indices.create({
        index: INDICES.cps,
        body: {
          mappings: {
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
          settings: {
            number_of_shards: 1,
            number_of_replicas: 0
          }
        }
      });
      console.log('✓ Created CPS index');
    }

    // Companies index
    const compExists = await client.indices.exists({ index: INDICES.companies });
    if (!compExists) {
      await client.indices.create({
        index: INDICES.companies,
        body: {
          mappings: {
            properties: {
              id: { type: 'keyword' },
              name: { type: 'text', analyzer: 'standard' },
              rut: { type: 'keyword' },
              address: { type: 'text' },
              phone: { type: 'keyword' },
              email: { type: 'keyword' },
              createdAt: { type: 'date' }
            }
          },
          settings: {
            number_of_shards: 1,
            number_of_replicas: 0
          }
        }
      });
      console.log('✓ Created companies index');
    }

    console.log('✅ Elasticsearch indices initialized successfully');
  } catch (error: any) {
    if (error.message?.includes('ECONNREFUSED') || error.message?.includes('ConnectionError')) {
      console.warn('⚠️  Elasticsearch not available - search features will be disabled');
    } else {
      console.error('Error initializing Elasticsearch indices:', error);
    }
  }
}

/**
 * Index a document in Elasticsearch
 */
export async function indexDocument(
  index: string,
  id: string,
  document: any
): Promise<boolean> {
  try {
    await client.index({
      index,
      id,
      document,
      refresh: true
    });
    return true;
  } catch (error) {
    console.error(`Error indexing document in ${index}:`, error);
    return false;
  }
}

/**
 * Update a document in Elasticsearch
 */
export async function updateDocument(
  index: string,
  id: string,
  document: any
): Promise<boolean> {
  try {
    await client.update({
      index,
      id,
      doc: document,
      refresh: true
    });
    return true;
  } catch (error) {
    console.error(`Error updating document in ${index}:`, error);
    return false;
  }
}

/**
 * Delete a document from Elasticsearch
 */
export async function deleteDocument(
  index: string,
  id: string
): Promise<boolean> {
  try {
    await client.delete({
      index,
      id,
      refresh: true
    });
    return true;
  } catch (error) {
    console.error(`Error deleting document from ${index}:`, error);
    return false;
  }
}

/**
 * Search across multiple fields with fuzzy matching
 */
export async function search(
  index: string,
  query: string,
  filters?: Record<string, any>,
  from: number = 0,
  size: number = 20
): Promise<{ hits: any[], total: number }> {
  try {
    const must: any[] = [];

    // Full-text search query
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

    // Add filters
    if (filters) {
      Object.entries(filters).forEach(([field, value]) => {
        if (value !== undefined && value !== null) {
          must.push({
            term: { [field]: value }
          });
        }
      });
    }

    const response = await client.search({
      index,
      from,
      size,
      body: {
        query: must.length > 0 ? {
          bool: { must }
        } : {
          match_all: {}
        },
        sort: [
          { _score: 'desc' },
          { createdAt: { order: 'desc', unmapped_type: 'date' } }
        ]
      }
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
    console.error(`Error searching in ${index}:`, error);
    return { hits: [], total: 0 };
  }
}

/**
 * Aggregate search - search across multiple indices
 */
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
    console.error('Error in global search:', error);
    return {
      certifications: [],
      providers: [],
      products: [],
      shipments: [],
      total: 0
    };
  }
}

/**
 * Get search suggestions (autocomplete)
 */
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
      body: {
        query: {
          prefix: {
            [field]: prefix
          }
        },
        _source: [field]
      }
    });

    return response.hits.hits.map((hit: any) => hit._source[field]);
  } catch (error) {
    console.error('Error getting suggestions:', error);
    return [];
  }
}

/**
 * Check if Elasticsearch is available
 */
export async function isAvailable(): Promise<boolean> {
  try {
    await client.ping();
    return true;
  } catch {
    return false;
  }
}

export { client };

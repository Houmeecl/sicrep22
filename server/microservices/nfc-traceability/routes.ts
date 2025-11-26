import { Router, Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { nfcTraceabilityService, NFCTraceabilityService } from './NFCTraceabilityService';
import {
  NFCTagCreateSchema,
  NFCScanRecordSchema,
  NFCValidationSchema,
  APIKeyCreateSchema,
  WebhookCreateSchema,
} from './types';

declare global {
  namespace Express {
    interface Request {
      apiClient?: {
        id: string;
        permissions: string[];
      };
    }
  }
}

const router = Router();

const ALLOWED_ORIGINS = (process.env.NFC_API_ALLOWED_ORIGINS || 'http://localhost:5000,http://localhost:3000').split(',').map(o => o.trim());

router.use((req, res, next) => {
  const origin = req.headers.origin;
  
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-API-Key, X-Master-Key');
    res.header('Access-Control-Expose-Headers', 'X-RateLimit-Remaining, X-RateLimit-Reset');
    res.header('Vary', 'Origin');
  } else if (origin) {
    res.header('Access-Control-Allow-Origin', ALLOWED_ORIGINS[0]);
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, X-API-Key');
    res.header('Vary', 'Origin');
  }
  
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  
  next();
});

const apiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 1000,
  message: { success: false, error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests' } },
  keyGenerator: (req) => req.apiClient?.id || 'anonymous',
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false, trustProxy: false },
});

const strictLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 100,
  message: { success: false, error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests for this operation' } },
  keyGenerator: (req) => req.apiClient?.id || 'anonymous',
  validate: { xForwardedForHeader: false, trustProxy: false },
});

async function authenticateAPIKey(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  const apiKeyHeader = req.headers['x-api-key'] as string;

  let token: string | null = null;
  let isJWT = false;

  if (authHeader?.startsWith('Bearer ')) {
    token = authHeader.slice(7);
    
    if (token.split('.').length === 3) {
      isJWT = true;
    }
  } else if (apiKeyHeader) {
    token = apiKeyHeader;
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'API key or JWT token required. Use Authorization: Bearer <token> or X-API-Key: <key>',
      },
    });
  }

  if (isJWT) {
    const decoded = nfcTraceabilityService.verifyJWT(token);
    if (!decoded) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_TOKEN', message: 'Invalid or expired JWT token' },
      });
    }
    req.apiClient = { id: decoded.clientId, permissions: decoded.permissions };
  } else {
    const client = await nfcTraceabilityService.verifyAPIKey(token);
    if (!client) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_API_KEY', message: 'Invalid or expired API key' },
      });
    }

    const originHeader = req.headers.origin;
    if (client.allowedOrigins && client.allowedOrigins.length > 0) {
      if (!originHeader || !client.allowedOrigins.includes(originHeader)) {
        return res.status(403).json({
          success: false,
          error: { code: 'ORIGIN_NOT_ALLOWED', message: 'Request origin not allowed' },
        });
      }
    }

    req.apiClient = { id: client.id, permissions: client.permissions };
  }

  const rateLimitCheck = await nfcTraceabilityService.checkRateLimit(req.apiClient.id);
  if (!rateLimitCheck.allowed) {
    res.set('X-RateLimit-Remaining', '0');
    res.set('X-RateLimit-Reset', rateLimitCheck.resetAt.toISOString());
    return res.status(429).json({
      success: false,
      error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Rate limit exceeded' },
    });
  }

  res.set('X-RateLimit-Remaining', rateLimitCheck.remaining.toString());
  res.set('X-RateLimit-Reset', rateLimitCheck.resetAt.toISOString());

  next();
}

function getClientId(req: Request): string {
  return req.apiClient?.id || '';
}

function requirePermission(...permissions: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.apiClient) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }

    const hasPermission = permissions.some(p => req.apiClient!.permissions.includes(p));
    if (!hasPermission) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: `Required permissions: ${permissions.join(' or ')}`,
        },
      });
    }

    next();
  };
}

router.get('/health', (_req, res) => {
  const status = nfcTraceabilityService.getBlockchainStatus();
  res.json({
    success: true,
    data: {
      status: 'healthy',
      version: '2.0.0',
      blockchain: status,
      timestamp: new Date().toISOString(),
    },
  });
});

router.get('/info', (_req, res) => {
  res.json({
    success: true,
    data: {
      name: 'SICREP NFC Traceability API',
      version: '2.0.0',
      description: 'Standalone NFC traceability microservice with blockchain support',
      documentation: '/api/v1/nfc-traceability/docs',
      endpoints: {
        tags: '/api/v1/nfc-traceability/tags',
        scans: '/api/v1/nfc-traceability/scans',
        validate: '/api/v1/nfc-traceability/validate',
        blockchain: '/api/v1/nfc-traceability/blockchain',
        webhooks: '/api/v1/nfc-traceability/webhooks',
      },
      authentication: {
        methods: ['API Key', 'JWT'],
        headers: ['Authorization: Bearer <token>', 'X-API-Key: <key>'],
      },
    },
  });
});

router.post('/clients', strictLimiter, async (req, res) => {
  try {
    const masterKey = req.headers['x-master-key'];
    const expectedMasterKey = process.env.NFC_API_MASTER_KEY;
    
    if (!expectedMasterKey) {
      return res.status(503).json({
        success: false,
        error: { code: 'SERVICE_UNAVAILABLE', message: 'API client creation not configured. Set NFC_API_MASTER_KEY environment variable.' },
      });
    }
    
    if (masterKey !== expectedMasterKey) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Master key required to create API clients' },
      });
    }

    const validated = APIKeyCreateSchema.parse(req.body);
    const result = await nfcTraceabilityService.createAPIClient(validated);
    
    res.status(201).json({
      success: true,
      data: {
        client: result.client,
        apiKey: result.apiKey,
        jwt: nfcTraceabilityService.generateJWT(result.client.id, result.client.permissions),
      },
      message: 'Store the API key securely - it will not be shown again',
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: error.message },
    });
  }
});

router.get('/clients/me', authenticateAPIKey, async (req, res) => {
  const client = await nfcTraceabilityService.getAPIClient(req.apiClient!.id);
  if (!client) {
    return res.status(404).json({
      success: false,
      error: { code: 'CLIENT_NOT_FOUND', message: 'Client not found' },
    });
  }

  res.json({ success: true, data: client });
});

router.post('/auth/token', authenticateAPIKey, async (req, res) => {
  const token = nfcTraceabilityService.generateJWT(
    req.apiClient!.id,
    req.apiClient!.permissions
  );

  res.json({
    success: true,
    data: {
      token,
      expiresIn: '24h',
      type: 'Bearer',
    },
  });
});

router.post('/tags', authenticateAPIKey, requirePermission('tags:write'), apiLimiter, async (req, res) => {
  try {
    const result = await nfcTraceabilityService.createTag(req.apiClient!.id, req.body);
    
    if (!result.success) {
      return res.status(400).json(result);
    }

    res.status(201).json(result);
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: error.message },
    });
  }
});

router.get('/tags', authenticateAPIKey, requirePermission('tags:read'), apiLimiter, async (req, res) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);

  const result = await nfcTraceabilityService.getTagsByClient(req.apiClient!.id, page, limit);
  res.json(result);
});

router.get('/tags/:tagId', authenticateAPIKey, requirePermission('tags:read'), apiLimiter, async (req, res) => {
  const result = await nfcTraceabilityService.getTag(req.params.tagId);
  
  if (!result.success) {
    return res.status(404).json(result);
  }

  res.json(result);
});

router.get('/tags/:tagId/scans', authenticateAPIKey, requirePermission('scans:read'), apiLimiter, async (req, res) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);

  const result = await nfcTraceabilityService.getScanHistory(req.params.tagId, page, limit);
  res.json(result);
});

router.post('/scans', authenticateAPIKey, requirePermission('scans:write'), apiLimiter, async (req, res) => {
  try {
    const result = await nfcTraceabilityService.recordScan(req.apiClient!.id, req.body);
    
    if (!result.success) {
      return res.status(400).json(result);
    }

    res.status(201).json(result);
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: error.message },
    });
  }
});

router.post('/validate', apiLimiter, async (req, res) => {
  try {
    const validated = NFCValidationSchema.parse(req.body);
    const result = await nfcTraceabilityService.validateTag(validated.tagId, validated.signature);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: error.message },
    });
  }
});

router.get('/validate/:tagId', apiLimiter, async (req, res) => {
  const { tagId } = req.params;
  const { signature } = req.query;

  if (!signature) {
    return res.status(400).json({
      success: false,
      error: { code: 'MISSING_SIGNATURE', message: 'Signature query parameter required' },
    });
  }

  const result = await nfcTraceabilityService.validateTag(tagId, signature as string);
  res.json(result);
});

router.get('/blockchain/status', authenticateAPIKey, requirePermission('blockchain:read'), async (_req, res) => {
  const status = nfcTraceabilityService.getBlockchainStatus();
  res.json({ success: true, data: status });
});

router.get('/blockchain/verify/:txHash', authenticateAPIKey, requirePermission('blockchain:read'), async (req, res) => {
  const result = await nfcTraceabilityService.verifyBlockchainRecord(req.params.txHash);
  
  if (!result.success) {
    return res.status(404).json(result);
  }

  res.json(result);
});

router.post('/webhooks', authenticateAPIKey, requirePermission('webhooks:manage'), async (req, res) => {
  try {
    const result = await nfcTraceabilityService.createWebhook(req.apiClient!.id, req.body);
    
    if (!result.success) {
      return res.status(400).json(result);
    }

    res.status(201).json(result);
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: error.message },
    });
  }
});

router.get('/webhooks', authenticateAPIKey, requirePermission('webhooks:manage'), async (req, res) => {
  const result = await nfcTraceabilityService.getWebhooks(req.apiClient!.id);
  res.json(result);
});

router.delete('/webhooks/:webhookId', authenticateAPIKey, requirePermission('webhooks:manage'), async (req, res) => {
  const deleted = await nfcTraceabilityService.deleteWebhook(req.apiClient!.id, req.params.webhookId);
  
  if (!deleted) {
    return res.status(404).json({
      success: false,
      error: { code: 'WEBHOOK_NOT_FOUND', message: 'Webhook not found' },
    });
  }

  res.json({ success: true, message: 'Webhook deleted' });
});

router.get('/stats', authenticateAPIKey, requirePermission('tags:read'), async (req, res) => {
  const result = await nfcTraceabilityService.getStats(req.apiClient!.id);
  res.json(result);
});

router.get('/docs', (_req, res) => {
  res.json({
    openapi: '3.0.0',
    info: {
      title: 'SICREP NFC Traceability API',
      version: '2.0.0',
      description: 'RESTful API for NFC tag management, traceability, and blockchain registration',
      contact: { email: 'api@sicrep.cl' },
    },
    servers: [
      { url: '/api/v1/nfc-traceability', description: 'Production' },
    ],
    paths: {
      '/tags': {
        post: {
          summary: 'Create NFC Tag',
          security: [{ ApiKeyAuth: [] }, { BearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['uid', 'entityType', 'entityId'],
                  properties: {
                    uid: { type: 'string', description: 'Physical NFC tag UID' },
                    entityType: { type: 'string', enum: ['certification', 'shipment', 'batch', 'product', 'asset'] },
                    entityId: { type: 'string', description: 'ID of the linked entity' },
                    metadata: { type: 'object', description: 'Additional metadata' },
                  },
                },
              },
            },
          },
          responses: {
            '201': { description: 'Tag created successfully' },
            '400': { description: 'Validation error' },
            '401': { description: 'Unauthorized' },
          },
        },
        get: {
          summary: 'List NFC Tags',
          security: [{ ApiKeyAuth: [] }, { BearerAuth: [] }],
          parameters: [
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 20, max: 100 } },
          ],
          responses: { '200': { description: 'List of tags' } },
        },
      },
      '/scans': {
        post: {
          summary: 'Record NFC Scan',
          security: [{ ApiKeyAuth: [] }, { BearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['tagId'],
                  properties: {
                    tagId: { type: 'string' },
                    location: {
                      type: 'object',
                      properties: {
                        latitude: { type: 'number' },
                        longitude: { type: 'number' },
                        name: { type: 'string' },
                      },
                    },
                    scannerId: { type: 'string' },
                    scannerName: { type: 'string' },
                    metadata: { type: 'object' },
                  },
                },
              },
            },
          },
          responses: { '201': { description: 'Scan recorded' } },
        },
      },
      '/validate': {
        post: {
          summary: 'Validate NFC Tag (Public)',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['tagId', 'signature'],
                  properties: {
                    tagId: { type: 'string' },
                    signature: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: { '200': { description: 'Validation result' } },
        },
      },
      '/blockchain/verify/{txHash}': {
        get: {
          summary: 'Verify Blockchain Transaction',
          security: [{ ApiKeyAuth: [] }, { BearerAuth: [] }],
          parameters: [
            { name: 'txHash', in: 'path', required: true, schema: { type: 'string' } },
          ],
          responses: { '200': { description: 'Transaction details' } },
        },
      },
    },
    components: {
      securitySchemes: {
        ApiKeyAuth: { type: 'apiKey', in: 'header', name: 'X-API-Key' },
        BearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
  });
});

export default router;

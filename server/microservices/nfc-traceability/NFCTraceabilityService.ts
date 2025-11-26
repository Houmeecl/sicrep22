import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { BlockchainService, blockchainService } from '../blockchain/BlockchainService';
import {
  NFCTagCreateSchema,
  NFCScanRecordSchema,
  NFCValidationSchema,
  APIKeyCreateSchema,
  WebhookCreateSchema,
  type NFCMicroserviceTag,
  type NFCScanEvent,
  type APIClient,
  type Webhook,
  type TraceabilityAPIResponse,
  type NFCTagType,
  type NFCScanRecordType,
  type APIKeyCreateType,
  type WebhookCreateType,
} from './types';

function getJWTSecret(): string | null {
  const secret = process.env.NFC_API_JWT_SECRET || process.env.SESSION_SECRET;
  if (!secret) {
    console.warn('[NFCTraceabilityService] WARNING: NFC_API_JWT_SECRET not configured, JWT features disabled');
    return null;
  }
  return secret;
}

function getSigningSecret(): string | null {
  const secret = process.env.NFC_SIGNING_SECRET;
  if (!secret) {
    console.warn('[NFCTraceabilityService] WARNING: NFC_SIGNING_SECRET not configured, signature validation disabled');
    return null;
  }
  return secret;
}

const JWT_SECRET = getJWTSecret();
const SIGNING_SECRET = getSigningSecret();
const JWT_EXPIRY = '24h';

interface InMemoryStore {
  clients: Map<string, APIClient>;
  tags: Map<string, NFCMicroserviceTag>;
  scans: Map<string, NFCScanEvent>;
  webhooks: Map<string, Webhook>;
}

const store: InMemoryStore = {
  clients: new Map(),
  tags: new Map(),
  scans: new Map(),
  webhooks: new Map(),
};

export class NFCTraceabilityService {
  private blockchain: BlockchainService;

  constructor(blockchainSvc?: BlockchainService) {
    this.blockchain = blockchainSvc || blockchainService;
  }

  generateAPIKey(): { key: string; hash: string } {
    const key = `nfc_${crypto.randomBytes(32).toString('hex')}`;
    const hash = crypto.createHash('sha256').update(key).digest('hex');
    return { key, hash };
  }

  isJWTEnabled(): boolean {
    return JWT_SECRET !== null;
  }

  isSigningEnabled(): boolean {
    return SIGNING_SECRET !== null;
  }

  generateJWT(clientId: string, permissions: string[]): string | null {
    if (!JWT_SECRET) {
      console.warn('[NFCTraceabilityService] Cannot generate JWT: secret not configured');
      return null;
    }
    return jwt.sign(
      { clientId, permissions, type: 'nfc-api' },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRY }
    );
  }

  verifyJWT(token: string): { clientId: string; permissions: string[] } | null {
    if (!JWT_SECRET) {
      return null;
    }
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      if (decoded.type !== 'nfc-api') {
        return null;
      }
      return { clientId: decoded.clientId, permissions: decoded.permissions };
    } catch {
      return null;
    }
  }

  async verifyAPIKey(apiKey: string): Promise<APIClient | null> {
    const hash = crypto.createHash('sha256').update(apiKey).digest('hex');
    
    const clients = Array.from(store.clients.values());
    for (const client of clients) {
      if (client.apiKeyHash === hash && client.active) {
        if (client.expiresAt && new Date(client.expiresAt) < new Date()) {
          return null;
        }
        return client;
      }
    }
    
    return null;
  }

  async createAPIClient(data: APIKeyCreateType): Promise<{ client: APIClient; apiKey: string }> {
    const validated = APIKeyCreateSchema.parse(data);
    const { key, hash } = this.generateAPIKey();
    
    const client: APIClient = {
      id: crypto.randomUUID(),
      name: validated.name,
      apiKey: key.slice(0, 12) + '...',
      apiKeyHash: hash,
      permissions: validated.permissions,
      rateLimit: validated.rateLimit || 1000,
      currentUsage: 0,
      lastResetAt: new Date(),
      allowedOrigins: validated.allowedOrigins || null,
      allowedIPs: validated.allowedIPs || null,
      active: true,
      expiresAt: validated.expiresAt ? new Date(validated.expiresAt) : null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    store.clients.set(client.id, client);
    
    return { client, apiKey: key };
  }

  async getAPIClient(clientId: string): Promise<APIClient | null> {
    return store.clients.get(clientId) || null;
  }

  async updateAPIClient(clientId: string, updates: Partial<APIKeyCreateType>): Promise<APIClient | null> {
    const client = store.clients.get(clientId);
    if (!client) return null;

    const updated: APIClient = {
      ...client,
      name: updates.name ?? client.name,
      permissions: updates.permissions ?? client.permissions,
      rateLimit: updates.rateLimit ?? client.rateLimit,
      allowedOrigins: updates.allowedOrigins ?? client.allowedOrigins,
      allowedIPs: updates.allowedIPs ?? client.allowedIPs,
      expiresAt: updates.expiresAt ? new Date(updates.expiresAt) : client.expiresAt,
      updatedAt: new Date(),
    };

    store.clients.set(clientId, updated);
    return updated;
  }

  async revokeAPIClient(clientId: string): Promise<boolean> {
    const client = store.clients.get(clientId);
    if (!client) return false;

    client.active = false;
    client.updatedAt = new Date();
    store.clients.set(clientId, client);
    return true;
  }

  async checkRateLimit(clientId: string): Promise<{ allowed: boolean; remaining: number; resetAt: Date }> {
    const client = store.clients.get(clientId);
    if (!client) {
      return { allowed: false, remaining: 0, resetAt: new Date() };
    }

    const now = new Date();
    const hourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    
    if (client.lastResetAt < hourAgo) {
      client.currentUsage = 0;
      client.lastResetAt = now;
    }

    const remaining = client.rateLimit - client.currentUsage;
    const resetAt = new Date(client.lastResetAt.getTime() + 60 * 60 * 1000);

    if (remaining <= 0) {
      return { allowed: false, remaining: 0, resetAt };
    }

    client.currentUsage++;
    store.clients.set(clientId, client);

    return { allowed: true, remaining: remaining - 1, resetAt };
  }

  generateTagId(): string {
    const timestamp = Date.now().toString(36);
    const random = crypto.randomBytes(4).toString('hex');
    return `NFC-${timestamp}-${random}`.toUpperCase();
  }

  generateSignature(data: string, uid: string): string | null {
    if (!SIGNING_SECRET) {
      console.warn('[NFCTraceabilityService] Cannot generate signature: NFC_SIGNING_SECRET not configured');
      return null;
    }
    return crypto
      .createHmac('sha256', SIGNING_SECRET)
      .update(`${data}:${uid}`)
      .digest('hex');
  }

  verifySignature(data: string, uid: string, signature: string): boolean {
    if (!SIGNING_SECRET) {
      return false;
    }
    try {
      const expected = crypto
        .createHmac('sha256', SIGNING_SECRET)
        .update(`${data}:${uid}`)
        .digest('hex');
      
      if (expected.length !== signature.length) {
        return false;
      }
      
      return crypto.timingSafeEqual(
        Buffer.from(expected, 'hex'),
        Buffer.from(signature, 'hex')
      );
    } catch {
      return false;
    }
  }

  async createTag(clientId: string, data: NFCTagType): Promise<TraceabilityAPIResponse<NFCMicroserviceTag>> {
    try {
      const validated = NFCTagCreateSchema.parse(data);
      
      const tagId = this.generateTagId();
      const tagData = JSON.stringify({
        entityType: validated.entityType,
        entityId: validated.entityId,
        metadata: validated.metadata || {},
        createdAt: new Date().toISOString(),
        platform: 'SICREP-NFC-API',
      });
      
      const signature = this.generateSignature(tagData, validated.uid);
      if (!signature) {
        return {
          success: false,
          error: {
            code: 'SIGNING_DISABLED',
            message: 'NFC signing is not configured. Set NFC_SIGNING_SECRET environment variable.',
          },
        };
      }

      let blockchainResult = null;
      if (this.blockchain.isReady()) {
        blockchainResult = await this.blockchain.registerNFCTag(
          tagId,
          validated.uid,
          validated.entityType,
          validated.entityId,
          signature
        );
      }

      const tag: NFCMicroserviceTag = {
        id: crypto.randomUUID(),
        tagId,
        uid: validated.uid,
        type: 'NTAG215',
        entityType: validated.entityType,
        entityId: validated.entityId,
        data: tagData,
        signature,
        blockchainHash: blockchainResult?.txHash || null,
        blockchainTxUrl: blockchainResult?.explorerUrl || null,
        active: true,
        scanCount: 0,
        lastScanned: null,
        clientId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      store.tags.set(tag.id, tag);

      await this.triggerWebhooks(clientId, 'tag.created', tag);

      return {
        success: true,
        data: tag,
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: 'TAG_CREATE_FAILED',
          message: error.message,
        },
      };
    }
  }

  async getTag(tagId: string): Promise<TraceabilityAPIResponse<NFCMicroserviceTag>> {
    const tags = Array.from(store.tags.values());
    for (const tag of tags) {
      if (tag.tagId === tagId || tag.id === tagId) {
        return { success: true, data: tag };
      }
    }

    return {
      success: false,
      error: {
        code: 'TAG_NOT_FOUND',
        message: `Tag ${tagId} not found`,
      },
    };
  }

  async getTagsByClient(clientId: string, page = 1, limit = 20): Promise<TraceabilityAPIResponse<NFCMicroserviceTag[]>> {
    const tagsArray = Array.from(store.tags.values());
    const allTags = tagsArray
      .filter(t => t.clientId === clientId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    const start = (page - 1) * limit;
    const data = allTags.slice(start, start + limit);

    return {
      success: true,
      data,
      meta: {
        page,
        limit,
        total: allTags.length,
        hasMore: start + limit < allTags.length,
      },
    };
  }

  async recordScan(clientId: string, data: NFCScanRecordType): Promise<TraceabilityAPIResponse<NFCScanEvent>> {
    try {
      const validated = NFCScanRecordSchema.parse(data);
      
      const tagResult = await this.getTag(validated.tagId);
      if (!tagResult.success || !tagResult.data) {
        return {
          success: false,
          error: {
            code: 'TAG_NOT_FOUND',
            message: `Tag ${validated.tagId} not found`,
          },
        };
      }

      const tag = tagResult.data;

      let blockchainResult = null;
      if (this.blockchain.isReady()) {
        blockchainResult = await this.blockchain.registerNFCScan(
          tag.tagId,
          {
            lat: validated.location?.latitude,
            lng: validated.location?.longitude,
            name: validated.location?.name,
          },
          validated.scannerId,
          validated.metadata
        );
      }

      const scan: NFCScanEvent = {
        id: crypto.randomUUID(),
        tagId: tag.tagId,
        location: validated.location || null,
        scannerId: validated.scannerId || null,
        scannerName: validated.scannerName || null,
        scannerCompany: validated.scannerCompany || null,
        isValid: true,
        validationResult: 'SCAN_RECORDED',
        blockchainHash: blockchainResult?.txHash || null,
        metadata: validated.metadata || null,
        clientId,
        createdAt: new Date(),
      };

      store.scans.set(scan.id, scan);

      tag.scanCount++;
      tag.lastScanned = new Date();
      tag.updatedAt = new Date();
      store.tags.set(tag.id, tag);

      await this.triggerWebhooks(clientId, 'scan.recorded', scan);

      return {
        success: true,
        data: scan,
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: 'SCAN_RECORD_FAILED',
          message: error.message,
        },
      };
    }
  }

  async validateTag(tagId: string, signature: string): Promise<TraceabilityAPIResponse<{ valid: boolean; tag?: NFCMicroserviceTag }>> {
    const tagResult = await this.getTag(tagId);
    if (!tagResult.success || !tagResult.data) {
      return {
        success: true,
        data: { valid: false },
      };
    }

    const tag = tagResult.data;
    const isValid = tag.signature === signature && tag.active;

    if (tag.clientId) {
      await this.triggerWebhooks(
        tag.clientId,
        isValid ? 'validation.success' : 'validation.failed',
        { tagId, isValid }
      );
    }

    return {
      success: true,
      data: {
        valid: isValid,
        tag: isValid ? tag : undefined,
      },
    };
  }

  async getScanHistory(
    tagId: string,
    page = 1,
    limit = 20
  ): Promise<TraceabilityAPIResponse<NFCScanEvent[]>> {
    const allScans = Array.from(store.scans.values())
      .filter(s => s.tagId === tagId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    const start = (page - 1) * limit;
    const data = allScans.slice(start, start + limit);

    return {
      success: true,
      data,
      meta: {
        page,
        limit,
        total: allScans.length,
        hasMore: start + limit < allScans.length,
      },
    };
  }

  async verifyBlockchainRecord(txHash: string): Promise<TraceabilityAPIResponse<any>> {
    const result = await this.blockchain.verifyTransaction(txHash);
    
    if (!result) {
      return {
        success: false,
        error: {
          code: 'BLOCKCHAIN_VERIFICATION_FAILED',
          message: 'Transaction not found or verification failed',
        },
      };
    }

    return {
      success: true,
      data: result,
    };
  }

  async createWebhook(clientId: string, data: WebhookCreateType): Promise<TraceabilityAPIResponse<Webhook>> {
    try {
      const validated = WebhookCreateSchema.parse(data);
      
      const webhook: Webhook = {
        id: crypto.randomUUID(),
        clientId,
        url: validated.url,
        events: validated.events,
        secret: validated.secret || crypto.randomBytes(32).toString('hex'),
        active: validated.active,
        lastTriggeredAt: null,
        failureCount: 0,
        createdAt: new Date(),
      };

      store.webhooks.set(webhook.id, webhook);

      return { success: true, data: webhook };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: 'WEBHOOK_CREATE_FAILED',
          message: error.message,
        },
      };
    }
  }

  async getWebhooks(clientId: string): Promise<TraceabilityAPIResponse<Webhook[]>> {
    const webhooks = Array.from(store.webhooks.values())
      .filter(w => w.clientId === clientId);

    return { success: true, data: webhooks };
  }

  async deleteWebhook(clientId: string, webhookId: string): Promise<boolean> {
    const webhook = store.webhooks.get(webhookId);
    if (!webhook || webhook.clientId !== clientId) {
      return false;
    }

    store.webhooks.delete(webhookId);
    return true;
  }

  private async triggerWebhooks(clientId: string, event: string, data: any): Promise<void> {
    const webhooks = Array.from(store.webhooks.values())
      .filter(w => w.clientId === clientId && w.active && w.events.includes(event));

    for (const webhook of webhooks) {
      try {
        const payload = {
          event,
          data,
          timestamp: new Date().toISOString(),
          webhookId: webhook.id,
        };

        const signature = crypto
          .createHmac('sha256', webhook.secret || '')
          .update(JSON.stringify(payload))
          .digest('hex');

        await fetch(webhook.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-SICREP-Signature': signature,
            'X-SICREP-Event': event,
          },
          body: JSON.stringify(payload),
        });

        webhook.lastTriggeredAt = new Date();
        webhook.failureCount = 0;
        store.webhooks.set(webhook.id, webhook);
      } catch (error) {
        webhook.failureCount++;
        if (webhook.failureCount >= 5) {
          webhook.active = false;
        }
        store.webhooks.set(webhook.id, webhook);
      }
    }
  }

  getBlockchainStatus(): { ready: boolean; network: string; balance?: string } {
    const networkInfo = this.blockchain.getNetworkInfo();
    return {
      ready: this.blockchain.isReady(),
      network: networkInfo.name,
    };
  }

  async getStats(clientId: string): Promise<TraceabilityAPIResponse<any>> {
    const tags = Array.from(store.tags.values()).filter(t => t.clientId === clientId);
    const scans = Array.from(store.scans.values()).filter(s => s.clientId === clientId);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const scansToday = scans.filter(s => s.createdAt >= today).length;
    const tagsWithBlockchain = tags.filter(t => t.blockchainHash).length;

    return {
      success: true,
      data: {
        totalTags: tags.length,
        activeTags: tags.filter(t => t.active).length,
        totalScans: scans.length,
        scansToday,
        tagsWithBlockchain,
        blockchainPercentage: tags.length > 0 
          ? Math.round((tagsWithBlockchain / tags.length) * 100) 
          : 0,
      },
    };
  }
}

export const nfcTraceabilityService = new NFCTraceabilityService();

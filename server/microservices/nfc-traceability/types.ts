import { z } from 'zod';

export const NFCTagCreateSchema = z.object({
  uid: z.string().min(1, 'UID is required'),
  entityType: z.enum(['certification', 'shipment', 'batch', 'product', 'asset']),
  entityId: z.string().min(1, 'Entity ID is required'),
  metadata: z.record(z.any()).optional(),
});

export const NFCScanRecordSchema = z.object({
  tagId: z.string().min(1, 'Tag ID is required'),
  location: z.object({
    latitude: z.number().optional(),
    longitude: z.number().optional(),
    name: z.string().optional(),
    address: z.string().optional(),
  }).optional(),
  scannerId: z.string().optional(),
  scannerName: z.string().optional(),
  scannerCompany: z.string().optional(),
  metadata: z.record(z.any()).optional(),
});

export const NFCValidationSchema = z.object({
  tagId: z.string().min(1, 'Tag ID is required'),
  signature: z.string().min(1, 'Signature is required'),
  timestamp: z.number().optional(),
});

export const APIKeyCreateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  permissions: z.array(z.enum([
    'tags:read',
    'tags:write',
    'tags:delete',
    'scans:read',
    'scans:write',
    'blockchain:read',
    'blockchain:write',
    'webhooks:manage',
  ])).min(1, 'At least one permission is required'),
  rateLimit: z.number().min(1).max(10000).default(1000),
  expiresAt: z.string().datetime().optional(),
  allowedOrigins: z.array(z.string()).optional(),
  allowedIPs: z.array(z.string()).optional(),
});

export const WebhookCreateSchema = z.object({
  url: z.string().url('Valid URL is required'),
  events: z.array(z.enum([
    'tag.created',
    'tag.updated',
    'tag.deleted',
    'scan.recorded',
    'blockchain.registered',
    'validation.success',
    'validation.failed',
  ])).min(1, 'At least one event is required'),
  secret: z.string().optional(),
  active: z.boolean().default(true),
});

export interface APIClient {
  id: string;
  name: string;
  apiKey: string;
  apiKeyHash: string;
  permissions: string[];
  rateLimit: number;
  currentUsage: number;
  lastResetAt: Date;
  allowedOrigins: string[] | null;
  allowedIPs: string[] | null;
  active: boolean;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface NFCMicroserviceTag {
  id: string;
  tagId: string;
  uid: string;
  type: string;
  entityType: string;
  entityId: string;
  data: string;
  signature: string;
  blockchainHash: string | null;
  blockchainTxUrl: string | null;
  active: boolean;
  scanCount: number;
  lastScanned: Date | null;
  clientId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface NFCScanEvent {
  id: string;
  tagId: string;
  location: {
    latitude?: number;
    longitude?: number;
    name?: string;
    address?: string;
  } | null;
  scannerId: string | null;
  scannerName: string | null;
  scannerCompany: string | null;
  isValid: boolean;
  validationResult: string | null;
  blockchainHash: string | null;
  metadata: Record<string, any> | null;
  clientId: string;
  createdAt: Date;
}

export interface Webhook {
  id: string;
  clientId: string;
  url: string;
  events: string[];
  secret: string | null;
  active: boolean;
  lastTriggeredAt: Date | null;
  failureCount: number;
  createdAt: Date;
}

export interface TraceabilityAPIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    hasMore?: boolean;
  };
}

export interface BlockchainRecord {
  txHash: string;
  blockNumber: number;
  timestamp: number;
  network: string;
  explorerUrl: string;
  data: any;
}

export type NFCTagType = z.infer<typeof NFCTagCreateSchema>;
export type NFCScanRecordType = z.infer<typeof NFCScanRecordSchema>;
export type NFCValidationType = z.infer<typeof NFCValidationSchema>;
export type APIKeyCreateType = z.infer<typeof APIKeyCreateSchema>;
export type WebhookCreateType = z.infer<typeof WebhookCreateSchema>;

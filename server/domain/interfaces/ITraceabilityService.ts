/**
 * Traceability Domain Service Interface
 * Provides NFC/QR tracking and blockchain registration
 * Used by: SICREP, ReGira, Solar, Mining apps
 */

export type SourceApp = 'sicrep' | 'regira' | 'solar' | 'mining';

export interface TraceabilityTag {
  id: string;
  tagId: string;
  uid: string;
  type: string;
  entityType: string;
  entityId: string;
  data: Record<string, unknown>;
  signature: string;
  sourceApp: SourceApp;
  blockchainHash?: string;
  active: boolean;
  lastScanned?: Date;
  scanCount: number;
  createdAt: Date;
}

export interface TraceabilityEvent {
  id: string;
  tagId: string;
  action: string;
  location: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  scannedBy: string;
  scannerName: string;
  scannerCompany?: string;
  sourceApp: SourceApp;
  blockchainHash: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

export interface CreateTagOptions {
  entityType: string;
  entityId: string;
  data: Record<string, unknown>;
  sourceApp: SourceApp;
  registerOnBlockchain?: boolean;
}

export interface RecordEventOptions {
  tagId: string;
  action: string;
  location: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  scannedBy: string;
  scannerName: string;
  scannerCompany?: string;
  sourceApp: SourceApp;
  metadata?: Record<string, unknown>;
  registerOnBlockchain?: boolean;
}

export interface TraceabilityChain {
  tag: TraceabilityTag;
  events: TraceabilityEvent[];
  blockchainVerified: boolean;
  sicrepCertified: boolean;
}

export interface ITraceabilityService {
  createTag(options: CreateTagOptions): Promise<TraceabilityTag>;
  
  getTag(tagId: string): Promise<TraceabilityTag | null>;
  
  verifyTag(tagId: string, signature: string): Promise<{
    valid: boolean;
    tag?: TraceabilityTag;
    blockchainVerified: boolean;
  }>;
  
  recordEvent(options: RecordEventOptions): Promise<TraceabilityEvent>;
  
  getEventHistory(tagId: string): Promise<TraceabilityEvent[]>;
  
  getFullChain(tagId: string): Promise<TraceabilityChain>;
  
  registerOnBlockchain(tagId: string): Promise<{
    success: boolean;
    transactionHash: string;
    network: string;
  }>;
  
  verifyBlockchainRegistration(tagId: string): Promise<{
    verified: boolean;
    blockNumber?: number;
    timestamp?: Date;
  }>;
  
  generateQRCode(tagId: string): Promise<string>;
  
  generateNFCPayload(tagId: string): Promise<{
    ndef: string;
    url: string;
  }>;
}

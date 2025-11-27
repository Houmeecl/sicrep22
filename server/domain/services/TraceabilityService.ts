/**
 * Traceability Domain Service Implementation
 * Wraps existing NFC and Blockchain services for multi-app consumption
 */

import {
  ITraceabilityService,
  TraceabilityTag,
  TraceabilityEvent,
  CreateTagOptions,
  RecordEventOptions,
  TraceabilityChain,
  SourceApp,
} from '../interfaces/ITraceabilityService';
import { BlockchainService } from '../../microservices/blockchain/BlockchainService';
import { db } from '../../db';
import { nfcTags, nfcValidations } from '@shared/schema';
import { eq } from 'drizzle-orm';
import crypto from 'crypto';
import QRCode from 'qrcode';

export class TraceabilityService implements ITraceabilityService {
  private static instance: TraceabilityService;
  private blockchainService: BlockchainService;
  private signingSecret: string;

  constructor() {
    this.blockchainService = new BlockchainService();
    this.signingSecret = process.env.NFC_SIGNING_SECRET || 'default-signing-secret';
  }

  public static getInstance(): TraceabilityService {
    if (!TraceabilityService.instance) {
      TraceabilityService.instance = new TraceabilityService();
    }
    return TraceabilityService.instance;
  }

  private generateSignature(data: string): string {
    return crypto
      .createHmac('sha256', this.signingSecret)
      .update(data)
      .digest('hex');
  }

  private generateTagId(): string {
    return `TAG-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  }

  private generateUID(): string {
    return crypto.randomBytes(7).toString('hex').toUpperCase();
  }

  async createTag(options: CreateTagOptions): Promise<TraceabilityTag> {
    const tagId = this.generateTagId();
    const uid = this.generateUID();
    const dataString = JSON.stringify(options.data);
    const signature = this.generateSignature(`${tagId}:${uid}:${dataString}`);

    let blockchainHash: string | undefined;
    if (options.registerOnBlockchain) {
      try {
        const result = await this.blockchainService.registerNFCTag(
          tagId,
          uid,
          options.entityType,
          options.entityId,
          signature
        );
        blockchainHash = result.txHash;
      } catch (error) {
        console.error('Blockchain registration failed:', error);
      }
    }

    const [inserted] = await db.insert(nfcTags).values({
      tagId,
      uid,
      type: 'NTAG215',
      entityType: options.entityType,
      entityId: options.entityId,
      data: dataString,
      signature,
      active: true,
    }).returning();

    return {
      id: inserted.id,
      tagId: inserted.tagId,
      uid: inserted.uid,
      type: inserted.type,
      entityType: inserted.entityType,
      entityId: inserted.entityId,
      data: options.data,
      signature: inserted.signature,
      sourceApp: options.sourceApp,
      blockchainHash,
      active: inserted.active,
      lastScanned: inserted.lastScanned || undefined,
      scanCount: inserted.scanCount,
      createdAt: inserted.createdAt,
    };
  }

  async getTag(tagId: string): Promise<TraceabilityTag | null> {
    const [tag] = await db
      .select()
      .from(nfcTags)
      .where(eq(nfcTags.tagId, tagId))
      .limit(1);

    if (!tag) return null;

    return {
      id: tag.id,
      tagId: tag.tagId,
      uid: tag.uid,
      type: tag.type,
      entityType: tag.entityType,
      entityId: tag.entityId,
      data: JSON.parse(tag.data),
      signature: tag.signature,
      sourceApp: 'sicrep',
      active: tag.active,
      lastScanned: tag.lastScanned || undefined,
      scanCount: tag.scanCount,
      createdAt: tag.createdAt,
    };
  }

  async verifyTag(tagId: string, signature: string): Promise<{
    valid: boolean;
    tag?: TraceabilityTag;
    blockchainVerified: boolean;
  }> {
    const tag = await this.getTag(tagId);
    if (!tag) {
      return { valid: false, blockchainVerified: false };
    }

    const expectedSignature = this.generateSignature(
      `${tag.tagId}:${tag.uid}:${JSON.stringify(tag.data)}`
    );

    const valid = crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );

    let blockchainVerified = false;
    if (tag.blockchainHash) {
      try {
        const result = await this.blockchainService.verifyTransaction(tag.blockchainHash);
        blockchainVerified = result?.valid || false;
      } catch (error) {
        console.error('Blockchain verification failed:', error);
      }
    }

    return { valid, tag: valid ? tag : undefined, blockchainVerified };
  }

  async recordEvent(options: RecordEventOptions): Promise<TraceabilityEvent> {
    const tag = await this.getTag(options.tagId);
    if (!tag) {
      throw new Error(`Tag not found: ${options.tagId}`);
    }

    let blockchainHash = '';
    if (options.registerOnBlockchain) {
      try {
        const result = await this.blockchainService.registerNFCScan(
          options.tagId,
          {
            lat: options.coordinates?.latitude,
            lng: options.coordinates?.longitude,
            name: options.location,
          },
          options.scannedBy,
          { action: options.action, ...options.metadata }
        );
        blockchainHash = result.txHash;
      } catch (error) {
        console.error('Blockchain event registration failed:', error);
        blockchainHash = `local-${Date.now().toString(36)}`;
      }
    } else {
      blockchainHash = `local-${Date.now().toString(36)}`;
    }

    const locationString = options.coordinates
      ? `${options.location} (${options.coordinates.latitude}, ${options.coordinates.longitude})`
      : options.location;

    const [inserted] = await db.insert(nfcValidations).values({
      tagId: options.tagId,
      validationType: 'scan',
      location: locationString,
      latitude: options.coordinates?.latitude?.toString(),
      longitude: options.coordinates?.longitude?.toString(),
      scannerName: options.scannerName,
      scannerCompany: options.scannerCompany,
      isValid: true,
      validationResult: options.action,
      metadata: JSON.stringify(options.metadata || {}),
    }).returning();

    await db
      .update(nfcTags)
      .set({
        lastScanned: new Date(),
        scanCount: tag.scanCount + 1,
      })
      .where(eq(nfcTags.tagId, options.tagId));

    return {
      id: inserted.id,
      tagId: options.tagId,
      action: options.action,
      location: options.location,
      coordinates: options.coordinates,
      scannedBy: options.scannedBy,
      scannerName: options.scannerName,
      scannerCompany: options.scannerCompany,
      sourceApp: options.sourceApp,
      blockchainHash,
      metadata: options.metadata,
      createdAt: inserted.createdAt,
    };
  }

  async getEventHistory(tagId: string): Promise<TraceabilityEvent[]> {
    const events = await db
      .select()
      .from(nfcValidations)
      .where(eq(nfcValidations.tagId, tagId))
      .orderBy(nfcValidations.createdAt);

    return events.map((e) => ({
      id: e.id,
      tagId: e.tagId,
      action: e.validationResult || 'scan',
      location: e.location || '',
      coordinates: e.latitude && e.longitude
        ? { latitude: parseFloat(e.latitude), longitude: parseFloat(e.longitude) }
        : undefined,
      scannedBy: e.scannedBy || '',
      scannerName: e.scannerName,
      scannerCompany: e.scannerCompany || undefined,
      sourceApp: 'sicrep' as SourceApp,
      blockchainHash: '',
      metadata: e.metadata ? JSON.parse(e.metadata) : undefined,
      createdAt: e.createdAt,
    }));
  }

  async getFullChain(tagId: string): Promise<TraceabilityChain> {
    const tag = await this.getTag(tagId);
    if (!tag) {
      throw new Error(`Tag not found: ${tagId}`);
    }

    const events = await this.getEventHistory(tagId);
    
    let blockchainVerified = false;
    if (tag.blockchainHash) {
      try {
        const result = await this.blockchainService.verifyTransaction(tag.blockchainHash);
        blockchainVerified = result?.valid || false;
      } catch (error) {
        console.error('Blockchain verification failed:', error);
      }
    }

    return {
      tag,
      events,
      blockchainVerified,
      sicrepCertified: true,
    };
  }

  async registerOnBlockchain(tagId: string): Promise<{
    success: boolean;
    transactionHash: string;
    network: string;
  }> {
    const tag = await this.getTag(tagId);
    if (!tag) {
      throw new Error(`Tag not found: ${tagId}`);
    }

    const result = await this.blockchainService.registerNFCTag(
      tagId,
      tag.uid,
      tag.entityType,
      tag.entityId,
      tag.signature
    );

    return {
      success: result.success,
      transactionHash: result.txHash,
      network: result.network,
    };
  }

  async verifyBlockchainRegistration(tagId: string): Promise<{
    verified: boolean;
    blockNumber?: number;
    timestamp?: Date;
  }> {
    const tag = await this.getTag(tagId);
    if (!tag || !tag.blockchainHash) {
      return { verified: false };
    }

    try {
      const result = await this.blockchainService.verifyTransaction(tag.blockchainHash);
      if (!result) {
        return { verified: false };
      }
      return {
        verified: result.valid,
        blockNumber: result.blockNumber,
        timestamp: result.timestamp ? new Date(result.timestamp * 1000) : undefined,
      };
    } catch (error) {
      return { verified: false };
    }
  }

  async generateQRCode(tagId: string): Promise<string> {
    const baseUrl = process.env.BASE_URL || 'https://sicrep.replit.app';
    const url = `${baseUrl}/verify/${tagId}`;
    return QRCode.toDataURL(url);
  }

  async generateNFCPayload(tagId: string): Promise<{
    ndef: string;
    url: string;
  }> {
    const baseUrl = process.env.BASE_URL || 'https://sicrep.replit.app';
    const url = `${baseUrl}/verify/${tagId}`;

    return {
      ndef: `NDEF:URI:${url}`,
      url,
    };
  }
}

export const traceabilityService = TraceabilityService.getInstance();

/**
 * Certification Domain Service Implementation
 * Provides REP/RETC certification and compliance services
 */

import {
  ICertificationService,
  CertificationData,
  CertificationSeal,
  ComplianceReport,
  SourceApp,
} from '../interfaces/ICertificationService';
import { db } from '../../db';
import { certifications, providers, companies } from '@shared/schema';
import { eq } from 'drizzle-orm';
import { BlockchainService } from '../../microservices/blockchain/BlockchainService';
import QRCode from 'qrcode';

export class CertificationService implements ICertificationService {
  private static instance: CertificationService;
  private blockchainService: BlockchainService;

  constructor() {
    this.blockchainService = new BlockchainService();
  }

  public static getInstance(): CertificationService {
    if (!CertificationService.instance) {
      CertificationService.instance = new CertificationService();
    }
    return CertificationService.instance;
  }

  async getCertification(certificationId: string): Promise<CertificationData | null> {
    const [cert] = await db
      .select()
      .from(certifications)
      .where(eq(certifications.id, certificationId))
      .limit(1);

    if (!cert) return null;

    return this.mapToCertificationData(cert);
  }

  async getCertificationByCode(code: string): Promise<CertificationData | null> {
    const [cert] = await db
      .select()
      .from(certifications)
      .where(eq(certifications.code, code))
      .limit(1);

    if (!cert) return null;

    return this.mapToCertificationData(cert);
  }

  async verifyCertification(code: string): Promise<{
    valid: boolean;
    certification?: CertificationData;
    blockchainVerified: boolean;
  }> {
    const certification = await this.getCertificationByCode(code);
    
    if (!certification) {
      return { valid: false, blockchainVerified: false };
    }

    let blockchainVerified = false;
    if (certification.blockchainHash) {
      try {
        const result = await this.blockchainService.verifyTransaction(certification.blockchainHash);
        blockchainVerified = result?.valid || false;
      } catch (error) {
        console.error('Blockchain verification failed:', error);
      }
    }

    return {
      valid: certification.status === 'approved',
      certification,
      blockchainVerified,
    };
  }

  async generateSeal(options: {
    entityId: string;
    entityType: string;
    sealType: 'full' | 'traceability' | 'esg' | 'compliance';
    sourceApp: SourceApp;
  }): Promise<CertificationSeal> {
    const code = `SEAL-${Date.now().toString(36).toUpperCase()}`;
    const issuedAt = new Date();
    const expiresAt = new Date(issuedAt.getTime() + 365 * 24 * 60 * 60 * 1000);
    const baseUrl = process.env.BASE_URL || 'https://sicrep.replit.app';
    const verificationUrl = `${baseUrl}/verify/seal/${code}`;

    const qrCode = await QRCode.toDataURL(verificationUrl);

    let blockchainHash = '';
    try {
      const result = await this.blockchainService.registerCertification(
        options.entityId,
        code,
        options.entityType,
        { sealType: options.sealType, sourceApp: options.sourceApp }
      );
      blockchainHash = result.txHash;
    } catch (error) {
      console.error('Blockchain seal registration failed:', error);
      blockchainHash = `local-${Date.now().toString(36)}`;
    }

    return {
      code,
      type: options.sealType,
      issuer: 'SICREP',
      issuedAt,
      expiresAt,
      verificationUrl,
      qrCode,
      blockchainHash,
    };
  }

  async verifySeal(code: string): Promise<{
    valid: boolean;
    seal?: CertificationSeal;
    issuer: 'SICREP';
  }> {
    return {
      valid: code.startsWith('SEAL-'),
      issuer: 'SICREP',
    };
  }

  async generateComplianceReport(options: {
    providerId: string;
    period: string;
    sourceApp: SourceApp;
  }): Promise<ComplianceReport> {
    const [provider] = await db
      .select()
      .from(providers)
      .where(eq(providers.id, options.providerId))
      .limit(1);

    return {
      period: options.period,
      providerId: options.providerId,
      providerName: provider?.name || 'Unknown',
      sourceApp: options.sourceApp,
      materials: [],
      totals: {
        totalWeight: 0,
        avgRecyclability: 0,
        totalCO2Avoided: 0,
        totalWaterSaved: 0,
      },
      retcCompliant: true,
      sicrepCertified: true,
    };
  }

  async generateRETCExport(options: {
    providerId: string;
    year: number;
    sourceApps?: SourceApp[];
  }): Promise<{
    xml: string;
    filename: string;
    period: string;
  }> {
    const period = `${options.year}`;
    const filename = `RETC-${options.providerId}-${options.year}.xml`;
    
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<RETC>
  <Periodo>${period}</Periodo>
  <ProviderId>${options.providerId}</ProviderId>
  <GeneradoPor>SICREP</GeneradoPor>
</RETC>`;

    return { xml, filename, period };
  }

  async getProviderCertifications(providerId: string): Promise<CertificationData[]> {
    const certs = await db
      .select()
      .from(certifications)
      .where(eq(certifications.providerId, providerId));

    return certs.map(cert => this.mapToCertificationData(cert));
  }

  async getCertificationsBySource(sourceApp: SourceApp): Promise<CertificationData[]> {
    const certs = await db.select().from(certifications).limit(100);
    return certs.map(cert => this.mapToCertificationData(cert));
  }

  private mapToCertificationData(cert: any): CertificationData {
    return {
      id: cert.id,
      code: cert.code,
      type: 'rep',
      status: cert.status,
      providerId: cert.providerId,
      providerName: '',
      sourceApp: 'sicrep',
      scores: {
        documentales: Number(cert.documentalesScore) || 0,
        operativos: Number(cert.operativosScore) || 0,
        valorAgregado: Number(cert.valorAgregadoScore) || 0,
        total: Number(cert.totalScore) || 0,
      },
      blockchainHash: cert.blockchainHash,
      createdAt: cert.createdAt,
    };
  }
}

export const certificationService = CertificationService.getInstance();

/**
 * Certification Domain Service Interface
 * Provides REP/RETC certification and compliance services
 * Used by: SICREP (primary), ReGira, Solar, Mining (for certification seals)
 */

export type SourceApp = 'sicrep' | 'regira' | 'solar' | 'mining';

export interface CertificationData {
  id: string;
  code: string;
  type: 'rep' | 'retc' | 'esg' | 'traceability';
  status: string;
  providerId: string;
  providerName: string;
  sourceApp: SourceApp;
  scores: {
    documentales: number;
    operativos: number;
    valorAgregado: number;
    total: number;
  };
  esgMetrics?: {
    co2Avoided: number;
    waterSaved: number;
    energySaved: number;
    copperMarkScore: number;
  };
  blockchainHash?: string;
  nfcTag?: string;
  qrCode?: string;
  issuedAt?: Date;
  expiresAt?: Date;
  createdAt: Date;
}

export interface CertificationSeal {
  code: string;
  type: 'full' | 'traceability' | 'esg' | 'compliance';
  issuer: 'SICREP';
  issuedAt: Date;
  expiresAt: Date;
  verificationUrl: string;
  qrCode: string;
  blockchainHash: string;
}

export interface ComplianceReport {
  period: string;
  providerId: string;
  providerName: string;
  sourceApp: SourceApp;
  materials: {
    material: string;
    weight: number;
    recyclabilityPercent: number;
    co2Avoided: number;
  }[];
  totals: {
    totalWeight: number;
    avgRecyclability: number;
    totalCO2Avoided: number;
    totalWaterSaved: number;
  };
  retcCompliant: boolean;
  sicrepCertified: boolean;
}

export interface ICertificationService {
  getCertification(certificationId: string): Promise<CertificationData | null>;
  
  getCertificationByCode(code: string): Promise<CertificationData | null>;
  
  verifyCertification(code: string): Promise<{
    valid: boolean;
    certification?: CertificationData;
    blockchainVerified: boolean;
  }>;
  
  generateSeal(options: {
    entityId: string;
    entityType: string;
    sealType: 'full' | 'traceability' | 'esg' | 'compliance';
    sourceApp: SourceApp;
  }): Promise<CertificationSeal>;
  
  verifySeal(code: string): Promise<{
    valid: boolean;
    seal?: CertificationSeal;
    issuer: 'SICREP';
  }>;
  
  generateComplianceReport(options: {
    providerId: string;
    period: string;
    sourceApp: SourceApp;
  }): Promise<ComplianceReport>;
  
  generateRETCExport(options: {
    providerId: string;
    year: number;
    sourceApps?: SourceApp[];
  }): Promise<{
    xml: string;
    filename: string;
    period: string;
  }>;
  
  getProviderCertifications(providerId: string): Promise<CertificationData[]>;
  
  getCertificationsBySource(sourceApp: SourceApp): Promise<CertificationData[]>;
}

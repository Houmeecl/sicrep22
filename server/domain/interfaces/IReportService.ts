/**
 * Report Domain Service Interface
 * Provides PDF generation with SICREP certification seal
 * Used by: SICREP, ReGira, Solar, Mining apps
 */

export type SourceApp = 'sicrep' | 'regira' | 'solar' | 'mining';

export interface ReportTemplate {
  id: string;
  name: string;
  type: 'esg' | 'certification' | 'traceability' | 'compliance' | 'activity';
  sourceApps: SourceApp[];
  fields: string[];
  sicrepSeal: boolean;
}

export interface ReportData {
  title: string;
  subtitle?: string;
  period?: string;
  generatedAt: Date;
  sourceApp: SourceApp;
  company?: {
    name: string;
    rut: string;
    address?: string;
  };
  sections: ReportSection[];
  esgMetrics?: {
    co2Avoided: number;
    waterSaved: number;
    energySaved: number;
    recyclabilityScore: number;
    copperMarkScore: number;
  };
  traceabilityInfo?: {
    tagCount: number;
    eventCount: number;
    blockchainVerified: boolean;
  };
  sicrepCertification?: {
    code: string;
    issuedAt: Date;
    verificationUrl: string;
  };
}

export interface ReportSection {
  title: string;
  type: 'text' | 'table' | 'chart' | 'metrics' | 'images';
  content: unknown;
}

export interface GeneratedReport {
  id: string;
  filename: string;
  pdfBuffer: Buffer;
  pdfUrl?: string;
  sourceApp: SourceApp;
  sicrepSeal: boolean;
  certificationCode?: string;
  qrCode: string;
  blockchainHash?: string;
  generatedAt: Date;
}

export interface ReportSeal {
  type: 'certified' | 'verified' | 'powered_by';
  issuer: 'SICREP';
  code: string;
  text: string;
  verificationUrl: string;
  qrCode: string;
}

export interface IReportService {
  getAvailableTemplates(sourceApp: SourceApp): Promise<ReportTemplate[]>;
  
  generateReport(options: {
    templateId: string;
    data: ReportData;
    sourceApp: SourceApp;
    includeSicrepSeal?: boolean;
    registerOnBlockchain?: boolean;
  }): Promise<GeneratedReport>;
  
  generateESGReport(options: {
    companyId: string;
    period: string;
    sourceApps?: SourceApp[];
    includeBreakdown?: boolean;
  }): Promise<GeneratedReport>;
  
  generateTraceabilityReport(options: {
    entityId: string;
    entityType: string;
    sourceApp: SourceApp;
  }): Promise<GeneratedReport>;
  
  generateComplianceReport(options: {
    providerId: string;
    period: string;
    format: 'pdf' | 'xml';
  }): Promise<GeneratedReport>;
  
  getSicrepSeal(sealType: 'certified' | 'verified' | 'powered_by'): ReportSeal;
  
  verifyReport(reportId: string): Promise<{
    valid: boolean;
    report?: GeneratedReport;
    blockchainVerified: boolean;
  }>;
  
  getReportHistory(options: {
    companyId?: string;
    sourceApp?: SourceApp;
    startDate?: Date;
    endDate?: Date;
  }): Promise<GeneratedReport[]>;
}

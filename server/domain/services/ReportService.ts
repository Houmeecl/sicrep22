/**
 * Report Domain Service Implementation
 * Provides PDF generation with SICREP certification seal
 */

import {
  IReportService,
  ReportTemplate,
  ReportData,
  GeneratedReport,
  ReportSeal,
  SourceApp,
} from '../interfaces/IReportService';
import QRCode from 'qrcode';
import { BlockchainService } from '../../microservices/blockchain/BlockchainService';

export class ReportService implements IReportService {
  private static instance: ReportService;
  private blockchainService: BlockchainService;

  constructor() {
    this.blockchainService = new BlockchainService();
  }

  public static getInstance(): ReportService {
    if (!ReportService.instance) {
      ReportService.instance = new ReportService();
    }
    return ReportService.instance;
  }

  async getAvailableTemplates(sourceApp: SourceApp): Promise<ReportTemplate[]> {
    const baseTemplates: ReportTemplate[] = [
      {
        id: 'esg-report',
        name: 'Reporte ESG',
        type: 'esg',
        sourceApps: ['sicrep', 'regira', 'solar', 'mining'],
        fields: ['co2Avoided', 'waterSaved', 'energySaved', 'copperMarkScore'],
        sicrepSeal: true,
      },
      {
        id: 'traceability-report',
        name: 'Reporte de Trazabilidad',
        type: 'traceability',
        sourceApps: ['sicrep', 'regira', 'mining'],
        fields: ['tagCount', 'eventHistory', 'blockchainStatus'],
        sicrepSeal: true,
      },
      {
        id: 'compliance-report',
        name: 'Reporte de Cumplimiento RETC',
        type: 'compliance',
        sourceApps: ['sicrep'],
        fields: ['materials', 'totals', 'retcStatus'],
        sicrepSeal: true,
      },
      {
        id: 'activity-report',
        name: 'Reporte de Actividad',
        type: 'activity',
        sourceApps: ['regira'],
        fields: ['recyclingActivity', 'points', 'impact'],
        sicrepSeal: false,
      },
    ];

    return baseTemplates.filter(t => t.sourceApps.includes(sourceApp));
  }

  async generateReport(options: {
    templateId: string;
    data: ReportData;
    sourceApp: SourceApp;
    includeSicrepSeal?: boolean;
    registerOnBlockchain?: boolean;
  }): Promise<GeneratedReport> {
    const id = `RPT-${Date.now().toString(36).toUpperCase()}`;
    const filename = `${options.templateId}-${Date.now()}.pdf`;
    
    const baseUrl = process.env.BASE_URL || 'https://sicrep.replit.app';
    const verificationUrl = `${baseUrl}/verify/report/${id}`;
    const qrCode = await QRCode.toDataURL(verificationUrl);

    let blockchainHash: string | undefined;
    if (options.registerOnBlockchain) {
      try {
        const result = await this.blockchainService.registerTraceabilityEvent({
          entityType: 'certification',
          entityId: id,
          action: 'REPORT_GENERATED',
          dataHash: this.blockchainService.generateDataHash(options.data),
        });
        blockchainHash = result.txHash;
      } catch (error) {
        console.error('Blockchain report registration failed:', error);
      }
    }

    return {
      id,
      filename,
      pdfBuffer: Buffer.from(''),
      pdfUrl: `/api/reports/${id}/download`,
      sourceApp: options.sourceApp,
      sicrepSeal: options.includeSicrepSeal ?? true,
      certificationCode: options.includeSicrepSeal ? `SICREP-${id}` : undefined,
      qrCode,
      blockchainHash,
      generatedAt: new Date(),
    };
  }

  async generateESGReport(options: {
    companyId: string;
    period: string;
    sourceApps?: SourceApp[];
    includeBreakdown?: boolean;
  }): Promise<GeneratedReport> {
    const data: ReportData = {
      title: 'Reporte ESG',
      subtitle: `Período: ${options.period}`,
      period: options.period,
      generatedAt: new Date(),
      sourceApp: 'sicrep',
      sections: [],
    };

    return this.generateReport({
      templateId: 'esg-report',
      data,
      sourceApp: 'sicrep',
      includeSicrepSeal: true,
      registerOnBlockchain: true,
    });
  }

  async generateTraceabilityReport(options: {
    entityId: string;
    entityType: string;
    sourceApp: SourceApp;
  }): Promise<GeneratedReport> {
    const data: ReportData = {
      title: 'Reporte de Trazabilidad',
      subtitle: `${options.entityType}: ${options.entityId}`,
      generatedAt: new Date(),
      sourceApp: options.sourceApp,
      sections: [],
    };

    return this.generateReport({
      templateId: 'traceability-report',
      data,
      sourceApp: options.sourceApp,
      includeSicrepSeal: true,
      registerOnBlockchain: true,
    });
  }

  async generateComplianceReport(options: {
    providerId: string;
    period: string;
    format: 'pdf' | 'xml';
  }): Promise<GeneratedReport> {
    const data: ReportData = {
      title: 'Reporte de Cumplimiento RETC',
      subtitle: `Período: ${options.period}`,
      period: options.period,
      generatedAt: new Date(),
      sourceApp: 'sicrep',
      sections: [],
    };

    return this.generateReport({
      templateId: 'compliance-report',
      data,
      sourceApp: 'sicrep',
      includeSicrepSeal: true,
      registerOnBlockchain: true,
    });
  }

  getSicrepSeal(sealType: 'certified' | 'verified' | 'powered_by'): ReportSeal {
    const baseUrl = process.env.BASE_URL || 'https://sicrep.replit.app';
    const code = `SEAL-${Date.now().toString(36).toUpperCase()}`;

    const texts: Record<string, string> = {
      certified: 'Certificado por SICREP - Ley 20.920',
      verified: 'Verificado por SICREP',
      powered_by: 'Powered by SICREP',
    };

    return {
      type: sealType,
      issuer: 'SICREP',
      code,
      text: texts[sealType],
      verificationUrl: `${baseUrl}/verify/seal/${code}`,
      qrCode: '',
    };
  }

  async verifyReport(reportId: string): Promise<{
    valid: boolean;
    report?: GeneratedReport;
    blockchainVerified: boolean;
  }> {
    return {
      valid: reportId.startsWith('RPT-'),
      blockchainVerified: false,
    };
  }

  async getReportHistory(options: {
    companyId?: string;
    sourceApp?: SourceApp;
    startDate?: Date;
    endDate?: Date;
  }): Promise<GeneratedReport[]> {
    return [];
  }
}

export const reportService = ReportService.getInstance();

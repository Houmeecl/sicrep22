/**
 * Core API Routes - SICREP Internal Services
 * Exposed through API Gateway for internal consumption
 */

import { Router, Response } from 'express';
import { GatewayRequest, requirePermission } from '../middleware/auth';
import { esgService } from '../../domain/services/ESGService';
import { traceabilityService } from '../../domain/services/TraceabilityService';
import { certificationService } from '../../domain/services/CertificationService';
import { reportService } from '../../domain/services/ReportService';

export const coreRoutes = Router();

coreRoutes.get('/esg/calculate', requirePermission('esg:read'), async (req: GatewayRequest, res: Response) => {
  try {
    const { materials } = req.query;
    
    if (!materials) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'materials query parameter is required',
      });
    }

    const parsedMaterials = JSON.parse(materials as string);
    const metrics = await esgService.calculateMetrics(parsedMaterials, 'sicrep');

    res.json({
      success: true,
      data: metrics,
      certifiedBy: 'SICREP - Ley 20.920',
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Calculation Failed',
      message: error.message,
    });
  }
});

coreRoutes.post('/esg/calculate', requirePermission('esg:read'), async (req: GatewayRequest, res: Response) => {
  try {
    const { materials } = req.body;

    if (!materials || !Array.isArray(materials)) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'materials array is required in request body',
      });
    }

    const metrics = await esgService.calculateMetrics(materials, 'sicrep');

    res.json({
      success: true,
      data: metrics,
      certifiedBy: 'SICREP - Ley 20.920',
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Calculation Failed',
      message: error.message,
    });
  }
});

coreRoutes.get('/esg/aggregated', requirePermission('esg:read'), async (req: GatewayRequest, res: Response) => {
  try {
    const { companyId, startDate, endDate, sourceApps } = req.query;

    const options: any = {};
    if (companyId) options.companyId = companyId as string;
    if (startDate) options.startDate = new Date(startDate as string);
    if (endDate) options.endDate = new Date(endDate as string);
    if (sourceApps) options.sourceApps = (sourceApps as string).split(',');

    const aggregated = await esgService.getAggregatedMetrics(options);

    res.json({
      success: true,
      data: aggregated,
      certifiedBy: 'SICREP - Ley 20.920',
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Aggregation Failed',
      message: error.message,
    });
  }
});

coreRoutes.post('/traceability/tags', requirePermission('traceability:full'), async (req: GatewayRequest, res: Response) => {
  try {
    const { entityType, entityId, data, registerOnBlockchain } = req.body;

    if (!entityType || !entityId) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'entityType and entityId are required',
      });
    }

    const tag = await traceabilityService.createTag({
      entityType,
      entityId,
      data: data || {},
      sourceApp: 'sicrep',
      registerOnBlockchain: registerOnBlockchain || false,
    });

    res.status(201).json({
      success: true,
      data: tag,
      certifiedBy: 'SICREP',
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Tag Creation Failed',
      message: error.message,
    });
  }
});

coreRoutes.get('/traceability/tags/:tagId', requirePermission('traceability:read'), async (req: GatewayRequest, res: Response) => {
  try {
    const { tagId } = req.params;
    const tag = await traceabilityService.getTag(tagId);

    if (!tag) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Tag ${tagId} not found`,
      });
    }

    res.json({
      success: true,
      data: tag,
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Tag Lookup Failed',
      message: error.message,
    });
  }
});

coreRoutes.get('/traceability/tags/:tagId/chain', requirePermission('traceability:read'), async (req: GatewayRequest, res: Response) => {
  try {
    const { tagId } = req.params;
    const chain = await traceabilityService.getFullChain(tagId);

    res.json({
      success: true,
      data: chain,
      sicrepCertified: true,
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Chain Lookup Failed',
      message: error.message,
    });
  }
});

coreRoutes.post('/traceability/tags/:tagId/events', requirePermission('traceability:full'), async (req: GatewayRequest, res: Response) => {
  try {
    const { tagId } = req.params;
    const { action, location, coordinates, scannerName, scannerCompany, metadata, registerOnBlockchain } = req.body;

    if (!action || !location || !scannerName) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'action, location, and scannerName are required',
      });
    }

    const event = await traceabilityService.recordEvent({
      tagId,
      action,
      location,
      coordinates,
      scannedBy: req.gateway?.userId || 'system',
      scannerName,
      scannerCompany,
      sourceApp: 'sicrep',
      metadata,
      registerOnBlockchain: registerOnBlockchain || false,
    });

    res.status(201).json({
      success: true,
      data: event,
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Event Recording Failed',
      message: error.message,
    });
  }
});

coreRoutes.post('/traceability/tags/:tagId/verify', requirePermission('traceability:read'), async (req: GatewayRequest, res: Response) => {
  try {
    const { tagId } = req.params;
    const { signature } = req.body;

    if (!signature) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'signature is required',
      });
    }

    const result = await traceabilityService.verifyTag(tagId, signature);

    res.json({
      success: true,
      data: result,
      certifiedBy: 'SICREP',
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Verification Failed',
      message: error.message,
    });
  }
});

coreRoutes.post('/traceability/tags/:tagId/blockchain', requirePermission('traceability:full'), async (req: GatewayRequest, res: Response) => {
  try {
    const { tagId } = req.params;
    const result = await traceabilityService.registerOnBlockchain(tagId);

    res.json({
      success: true,
      data: result,
      certifiedBy: 'SICREP - Polygon Blockchain',
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Blockchain Registration Failed',
      message: error.message,
    });
  }
});

coreRoutes.get('/traceability/tags/:tagId/qr', requirePermission('traceability:read'), async (req: GatewayRequest, res: Response) => {
  try {
    const { tagId } = req.params;
    const qrCode = await traceabilityService.generateQRCode(tagId);

    res.json({
      success: true,
      data: { qrCode },
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'QR Generation Failed',
      message: error.message,
    });
  }
});

// ============================================
// Certification Routes
// ============================================

coreRoutes.get('/certifications/:id', requirePermission('certification:read'), async (req: GatewayRequest, res: Response) => {
  try {
    const { id } = req.params;
    const certification = await certificationService.getCertification(id);

    if (!certification) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Certification not found',
      });
    }

    res.json({
      success: true,
      data: certification,
      sicrepCertified: true,
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Certification Lookup Failed',
      message: error.message,
    });
  }
});

coreRoutes.get('/certifications/verify/:code', async (req: GatewayRequest, res: Response) => {
  try {
    const { code } = req.params;
    const result = await certificationService.verifyCertification(code);

    res.json({
      success: true,
      data: result,
      certifiedBy: 'SICREP',
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Verification Failed',
      message: error.message,
    });
  }
});

coreRoutes.post('/certifications/seal', requirePermission('certification:write'), async (req: GatewayRequest, res: Response) => {
  try {
    const { entityId, entityType, sealType } = req.body;

    if (!entityId || !entityType) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'entityId and entityType are required',
      });
    }

    const seal = await certificationService.generateSeal({
      entityId,
      entityType,
      sealType: sealType || 'full',
      sourceApp: 'sicrep',
    });

    res.status(201).json({
      success: true,
      data: seal,
      certifiedBy: 'SICREP',
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Seal Generation Failed',
      message: error.message,
    });
  }
});

coreRoutes.get('/certifications/provider/:providerId', requirePermission('certification:read'), async (req: GatewayRequest, res: Response) => {
  try {
    const { providerId } = req.params;
    const certifications = await certificationService.getProviderCertifications(providerId);

    res.json({
      success: true,
      data: certifications,
      count: certifications.length,
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Provider Certifications Lookup Failed',
      message: error.message,
    });
  }
});

coreRoutes.post('/certifications/retc-export', requirePermission('certification:write'), async (req: GatewayRequest, res: Response) => {
  try {
    const { providerId, year } = req.body;

    if (!providerId || !year) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'providerId and year are required',
      });
    }

    const result = await certificationService.generateRETCExport({
      providerId,
      year,
      sourceApps: ['sicrep'],
    });

    res.json({
      success: true,
      data: result,
      certifiedBy: 'SICREP - RETC Compliance',
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'RETC Export Failed',
      message: error.message,
    });
  }
});

// ============================================
// Report Routes
// ============================================

coreRoutes.get('/reports/templates', requirePermission('reports:read'), async (req: GatewayRequest, res: Response) => {
  try {
    const templates = await reportService.getAvailableTemplates('sicrep');

    res.json({
      success: true,
      data: templates,
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Templates Fetch Failed',
      message: error.message,
    });
  }
});

coreRoutes.post('/reports/generate', requirePermission('reports:write'), async (req: GatewayRequest, res: Response) => {
  try {
    const { templateId, data, includeSicrepSeal, registerOnBlockchain } = req.body;

    if (!templateId || !data) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'templateId and data are required',
      });
    }

    const report = await reportService.generateReport({
      templateId,
      data,
      sourceApp: 'sicrep',
      includeSicrepSeal: includeSicrepSeal ?? true,
      registerOnBlockchain: registerOnBlockchain ?? false,
    });

    res.status(201).json({
      success: true,
      data: report,
      certifiedBy: 'SICREP',
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Report Generation Failed',
      message: error.message,
    });
  }
});

coreRoutes.post('/reports/esg', requirePermission('reports:write'), async (req: GatewayRequest, res: Response) => {
  try {
    const { companyId, period, includeBreakdown } = req.body;

    if (!companyId || !period) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'companyId and period are required',
      });
    }

    const report = await reportService.generateESGReport({
      companyId,
      period,
      includeBreakdown,
    });

    res.status(201).json({
      success: true,
      data: report,
      certifiedBy: 'SICREP - ESG Compliance',
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'ESG Report Generation Failed',
      message: error.message,
    });
  }
});

coreRoutes.post('/reports/compliance', requirePermission('reports:write'), async (req: GatewayRequest, res: Response) => {
  try {
    const { providerId, period, format } = req.body;

    if (!providerId || !period) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'providerId and period are required',
      });
    }

    const report = await reportService.generateComplianceReport({
      providerId,
      period,
      format: format || 'pdf',
    });

    res.status(201).json({
      success: true,
      data: report,
      certifiedBy: 'SICREP - RETC Compliance',
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Compliance Report Generation Failed',
      message: error.message,
    });
  }
});

coreRoutes.get('/reports/verify/:reportId', async (req: GatewayRequest, res: Response) => {
  try {
    const { reportId } = req.params;
    const result = await reportService.verifyReport(reportId);

    res.json({
      success: true,
      data: result,
      certifiedBy: 'SICREP',
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Report Verification Failed',
      message: error.message,
    });
  }
});

// ============================================
// Health Check
// ============================================

coreRoutes.get('/health', (req: GatewayRequest, res: Response) => {
  res.json({
    status: 'healthy',
    service: 'core',
    version: '1.0.0',
    clientType: req.gateway?.clientType,
    authenticated: req.gateway?.authenticated,
    timestamp: new Date().toISOString(),
  });
});

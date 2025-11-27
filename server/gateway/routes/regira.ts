/**
 * ReGira API Routes - Public Recycling App
 * Gamified recycling with ESG tracking powered by SICREP
 */

import { Router, Response } from 'express';
import { GatewayRequest, requirePermission } from '../middleware/auth';
import { esgService } from '../../domain/services/ESGService';
import { traceabilityService } from '../../domain/services/TraceabilityService';
import { certificationService } from '../../domain/services/CertificationService';
import { reportService } from '../../domain/services/ReportService';
import { db } from '../../db';
import { z } from 'zod';

export const regiraRoutes = Router();

const recycleItemSchema = z.object({
  material: z.enum(['plastico', 'vidrio', 'aluminio', 'papel', 'carton', 'metal', 'tetrapak']),
  weight: z.number().positive().optional().default(0.05),
  barcode: z.string().optional(),
  photoUrl: z.string().optional(),
  location: z.object({
    latitude: z.number(),
    longitude: z.number(),
    name: z.string().optional(),
  }).optional(),
  recyclingPointId: z.string().optional(),
});

const MATERIAL_MAPPING: Record<string, string> = {
  plastico: 'plasticos',
  vidrio: 'vidrio',
  aluminio: 'metales',
  papel: 'papel_carton',
  carton: 'papel_carton',
  metal: 'metales',
  tetrapak: 'compuestos',
};

const POINTS_PER_MATERIAL: Record<string, number> = {
  plastico: 10,
  vidrio: 15,
  aluminio: 20,
  papel: 5,
  carton: 8,
  metal: 25,
  tetrapak: 12,
};

regiraRoutes.post('/recycle', async (req: GatewayRequest, res: Response) => {
  try {
    const parsed = recycleItemSchema.safeParse(req.body);
    
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Invalid recycling data',
        details: parsed.error.errors,
      });
    }

    const { material, weight, barcode, photoUrl, location, recyclingPointId } = parsed.data;

    const sicrepMaterial = MATERIAL_MAPPING[material] || 'otros';
    const esgMetrics = await esgService.calculateMetrics(
      [{ material: sicrepMaterial, weight, recyclability: 85 }],
      'regira'
    );

    const basePoints = POINTS_PER_MATERIAL[material] || 10;
    const bonusMultiplier = Math.random();
    let bonusType = 'normal';
    let totalPoints = basePoints;

    if (bonusMultiplier > 0.95) {
      bonusType = 'mega';
      totalPoints = basePoints * 3;
    } else if (bonusMultiplier > 0.85) {
      bonusType = 'super';
      totalPoints = basePoints * 2;
    } else if (bonusMultiplier > 0.70) {
      bonusType = 'bonus';
      totalPoints = Math.floor(basePoints * 1.5);
    }

    let tagId: string | undefined;
    if (barcode || recyclingPointId) {
      try {
        const tag = await traceabilityService.createTag({
          entityType: 'recycling_item',
          entityId: `regira-${Date.now()}`,
          data: {
            material,
            weight,
            barcode,
            recyclingPointId,
            timestamp: new Date().toISOString(),
          },
          sourceApp: 'regira',
          registerOnBlockchain: false,
        });
        tagId = tag.tagId;
      } catch (error) {
        console.error('Tag creation failed:', error);
      }
    }

    res.status(201).json({
      success: true,
      data: {
        points: {
          base: basePoints,
          bonus: totalPoints - basePoints,
          total: totalPoints,
          bonusType,
        },
        esg: {
          co2Avoided: esgMetrics.avoidedEmissions,
          waterSaved: esgMetrics.waterSaved,
          energySaved: esgMetrics.energySaved,
        },
        traceability: {
          tagId,
          tracked: !!tagId,
        },
        material,
        weight,
      },
      certification: {
        poweredBy: 'SICREP',
        law: 'Ley 20.920',
        verified: true,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Recycling Failed',
      message: error.message,
    });
  }
});

regiraRoutes.get('/impact', async (req: GatewayRequest, res: Response) => {
  try {
    const { userId, period } = req.query;

    const aggregated = await esgService.getAggregatedMetrics({
      sourceApps: ['regira'],
    });

    res.json({
      success: true,
      data: {
        global: {
          co2Avoided: aggregated.totalCO2Avoided,
          waterSaved: aggregated.totalWaterSaved,
          energySaved: aggregated.totalEnergySaved,
          itemsRecycled: 0,
        },
        equivalences: {
          treesPlanted: Math.round(aggregated.totalCO2Avoided / 21),
          carsOffRoad: Math.round(aggregated.totalCO2Avoided / 4600),
          litersWater: aggregated.totalWaterSaved,
          lightBulbHours: Math.round(aggregated.totalEnergySaved * 16.67),
        },
      },
      certification: {
        poweredBy: 'SICREP',
        methodology: 'IPCC + EPA WARM',
        verified: true,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Impact Calculation Failed',
      message: error.message,
    });
  }
});

regiraRoutes.get('/materials', (req: GatewayRequest, res: Response) => {
  res.json({
    success: true,
    data: {
      materials: [
        { id: 'plastico', name: 'Plástico PET', icon: 'bottle', points: 10, color: '#00A86B' },
        { id: 'vidrio', name: 'Vidrio', icon: 'wine', points: 15, color: '#4169E1' },
        { id: 'aluminio', name: 'Aluminio', icon: 'can', points: 20, color: '#C0C0C0' },
        { id: 'papel', name: 'Papel', icon: 'newspaper', points: 5, color: '#F5DEB3' },
        { id: 'carton', name: 'Cartón', icon: 'box', points: 8, color: '#8B4513' },
        { id: 'metal', name: 'Metal', icon: 'cog', points: 25, color: '#708090' },
        { id: 'tetrapak', name: 'Tetra Pak', icon: 'package', points: 12, color: '#228B22' },
      ],
    },
    certification: {
      poweredBy: 'SICREP',
    },
  });
});

regiraRoutes.get('/verify/:tagId', async (req: GatewayRequest, res: Response) => {
  try {
    const { tagId } = req.params;
    const tag = await traceabilityService.getTag(tagId);

    if (!tag) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Tag not found',
      });
    }

    res.json({
      success: true,
      data: {
        tagId: tag.tagId,
        entityType: tag.entityType,
        data: tag.data,
        scanCount: tag.scanCount,
        lastScanned: tag.lastScanned,
        createdAt: tag.createdAt,
      },
      certification: {
        verified: true,
        poweredBy: 'SICREP',
        blockchain: !!tag.blockchainHash,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Verification Failed',
      message: error.message,
    });
  }
});

regiraRoutes.post('/scan/:tagId', async (req: GatewayRequest, res: Response) => {
  try {
    const { tagId } = req.params;
    const { location, scannerName } = req.body;

    const event = await traceabilityService.recordEvent({
      tagId,
      action: 'public_scan',
      location: location?.name || 'Unknown',
      coordinates: location ? {
        latitude: location.latitude,
        longitude: location.longitude,
      } : undefined,
      scannedBy: 'public',
      scannerName: scannerName || 'ReGira App',
      sourceApp: 'regira',
      registerOnBlockchain: false,
    });

    res.json({
      success: true,
      data: {
        eventId: event.id,
        action: event.action,
        timestamp: event.createdAt,
      },
      certification: {
        poweredBy: 'SICREP',
        tracked: true,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Scan Recording Failed',
      message: error.message,
    });
  }
});

regiraRoutes.get('/leaderboard', async (req: GatewayRequest, res: Response) => {
  try {
    const { period, limit } = req.query;

    res.json({
      success: true,
      data: {
        period: period || 'weekly',
        rankings: [],
        lastUpdated: new Date().toISOString(),
      },
      certification: {
        poweredBy: 'SICREP',
      },
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Leaderboard Failed',
      message: error.message,
    });
  }
});

// ============================================
// Certification Routes (Public Verification)
// ============================================

regiraRoutes.get('/certification/verify/:code', async (req: GatewayRequest, res: Response) => {
  try {
    const { code } = req.params;
    const result = await certificationService.verifyCertification(code);

    res.json({
      success: true,
      data: {
        valid: result.valid,
        blockchainVerified: result.blockchainVerified,
      },
      certification: {
        poweredBy: 'SICREP',
        law: 'Ley 20.920',
      },
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Verification Failed',
      message: error.message,
    });
  }
});

regiraRoutes.get('/certification/seal/verify/:code', async (req: GatewayRequest, res: Response) => {
  try {
    const { code } = req.params;
    const result = await certificationService.verifySeal(code);

    res.json({
      success: true,
      data: {
        valid: result.valid,
        issuer: result.issuer,
      },
      certification: {
        poweredBy: 'SICREP',
      },
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Seal Verification Failed',
      message: error.message,
    });
  }
});

// ============================================
// Report Routes (Activity Reports)
// ============================================

regiraRoutes.get('/reports/templates', async (req: GatewayRequest, res: Response) => {
  try {
    const templates = await reportService.getAvailableTemplates('regira');

    res.json({
      success: true,
      data: templates,
      certification: {
        poweredBy: 'SICREP',
      },
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Templates Fetch Failed',
      message: error.message,
    });
  }
});

regiraRoutes.post('/reports/activity', async (req: GatewayRequest, res: Response) => {
  try {
    const { userId, period } = req.body;

    if (!userId) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'userId is required',
      });
    }

    const report = await reportService.generateReport({
      templateId: 'activity-report',
      data: {
        title: 'Reporte de Actividad ReGira',
        subtitle: `Usuario: ${userId}`,
        period: period || 'last_month',
        generatedAt: new Date(),
        sourceApp: 'regira',
        sections: [],
      },
      sourceApp: 'regira',
      includeSicrepSeal: false,
      registerOnBlockchain: false,
    });

    res.status(201).json({
      success: true,
      data: report,
      certification: {
        poweredBy: 'SICREP',
      },
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Activity Report Failed',
      message: error.message,
    });
  }
});

regiraRoutes.post('/reports/impact', async (req: GatewayRequest, res: Response) => {
  try {
    const { userId, period, includeCertification } = req.body;

    if (!userId) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'userId is required',
      });
    }

    const report = await reportService.generateReport({
      templateId: 'esg-report',
      data: {
        title: 'Reporte de Impacto Ambiental',
        subtitle: `Usuario: ${userId}`,
        period: period || 'last_month',
        generatedAt: new Date(),
        sourceApp: 'regira',
        sections: [],
      },
      sourceApp: 'regira',
      includeSicrepSeal: includeCertification ?? true,
      registerOnBlockchain: includeCertification ?? false,
    });

    res.status(201).json({
      success: true,
      data: report,
      certification: {
        poweredBy: 'SICREP',
        certified: includeCertification ?? true,
        law: 'Ley 20.920',
      },
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Impact Report Failed',
      message: error.message,
    });
  }
});

regiraRoutes.get('/reports/verify/:reportId', async (req: GatewayRequest, res: Response) => {
  try {
    const { reportId } = req.params;
    const result = await reportService.verifyReport(reportId);

    res.json({
      success: true,
      data: result,
      certification: {
        poweredBy: 'SICREP',
      },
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

regiraRoutes.get('/health', (req: GatewayRequest, res: Response) => {
  res.json({
    status: 'healthy',
    service: 'regira',
    version: '1.0.0',
    poweredBy: 'SICREP',
    timestamp: new Date().toISOString(),
  });
});

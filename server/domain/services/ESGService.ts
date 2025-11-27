/**
 * ESG Domain Service Implementation
 * Wraps existing esg-calculator.ts for multi-app consumption
 */

import {
  IESGService,
  MaterialData,
  ESGMetricsResult,
  AggregatedESGResult,
  SourceMetrics,
} from '../interfaces/IESGService';
import {
  calculateESGMetrics,
  calculateCarbonFootprint,
  calculateWaterSaved,
  calculateEnergySaved,
  calculateCopperMarkScore,
} from '../../esg-calculator';
import { db } from '../../db';
import { esgMetrics } from '@shared/schema';
import { eq, and, gte, lte, sql } from 'drizzle-orm';

export class ESGService implements IESGService {
  private static instance: ESGService;

  public static getInstance(): ESGService {
    if (!ESGService.instance) {
      ESGService.instance = new ESGService();
    }
    return ESGService.instance;
  }

  async calculateMetrics(
    materials: MaterialData[],
    sourceApp: string
  ): Promise<ESGMetricsResult> {
    const metrics = calculateESGMetrics(materials);

    return {
      ...metrics,
      sourceApp: sourceApp as 'sicrep' | 'regira' | 'solar' | 'mining',
      certifiedBy: 'SICREP - Ley 20.920',
    };
  }

  async calculateCarbonFootprint(materials: MaterialData[]): Promise<{
    absoluteEmissions: number;
    avoidedEmissions: number;
    reductionPercentage: number;
  }> {
    return calculateCarbonFootprint(materials);
  }

  async calculateWaterSaved(materials: MaterialData[]): Promise<number> {
    return calculateWaterSaved(materials);
  }

  async calculateEnergySaved(materials: MaterialData[]): Promise<number> {
    return calculateEnergySaved(materials);
  }

  async calculateCopperMarkScore(metrics: {
    recyclabilityScore: number;
    carbonReduction: number;
    waterEfficiency: number;
    energyEfficiency: number;
    traceabilityScore: number;
  }): Promise<number> {
    return calculateCopperMarkScore(metrics);
  }

  async getAggregatedMetrics(options: {
    companyId?: string;
    startDate?: Date;
    endDate?: Date;
    sourceApps?: string[];
  }): Promise<AggregatedESGResult> {
    const conditions = [];

    if (options.companyId) {
      conditions.push(eq(esgMetrics.companyId, options.companyId));
    }

    if (options.startDate) {
      const startMonth = options.startDate.toISOString().substring(0, 7);
      conditions.push(gte(esgMetrics.month, startMonth));
    }

    if (options.endDate) {
      const endMonth = options.endDate.toISOString().substring(0, 7);
      conditions.push(lte(esgMetrics.month, endMonth));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const metrics = await db
      .select({
        co2Avoided: sql<number>`COALESCE(SUM(${esgMetrics.avoidedEmissions}), 0)`,
        absoluteEmissions: sql<number>`COALESCE(SUM(${esgMetrics.absoluteEmissions}), 0)`,
        waterSaved: sql<number>`COALESCE(SUM(${esgMetrics.waterSaved}), 0)`,
        energySaved: sql<number>`COALESCE(SUM(${esgMetrics.energySaved}), 0)`,
        avgCopperMark: sql<number>`COALESCE(AVG(${esgMetrics.copperMarkScore}), 0)`,
        avgReduction: sql<number>`COALESCE(AVG(${esgMetrics.carbonReductionPercent}), 0)`,
        count: sql<number>`COUNT(*)`,
      })
      .from(esgMetrics)
      .where(whereClause);

    const result = metrics[0] || {
      co2Avoided: 0,
      absoluteEmissions: 0,
      waterSaved: 0,
      energySaved: 0,
      avgCopperMark: 0,
      avgReduction: 0,
      count: 0,
    };

    const emptySource: SourceMetrics = {
      count: 0,
      co2Avoided: 0,
      waterSaved: 0,
      energySaved: 0,
    };

    return {
      totalAbsoluteEmissions: Number(result.absoluteEmissions),
      totalCO2Avoided: Number(result.co2Avoided),
      totalWaterSaved: Number(result.waterSaved),
      totalEnergySaved: Number(result.energySaved),
      totalWasteReduced: 0,
      averageCopperMark: Number(result.avgCopperMark),
      averageReductionPercent: Number(result.avgReduction),
      bySource: {
        sicrep: { ...emptySource, count: Number(result.count) },
        regira: { ...emptySource },
        solar: { ...emptySource },
        mining: { ...emptySource },
      },
    };
  }

  async generateCertifiedReport(metricsId: string): Promise<{
    pdfUrl: string;
    certificationCode: string;
    sicrepSeal: boolean;
  }> {
    const certCode = `ESG-${Date.now().toString(36).toUpperCase()}`;
    
    return {
      pdfUrl: `/api/reports/esg/${metricsId}`,
      certificationCode: certCode,
      sicrepSeal: true,
    };
  }
}

export const esgService = ESGService.getInstance();

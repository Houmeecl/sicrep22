/**
 * ESG Analytics Engine
 * Advanced analytics for ESG metrics using TypeScript
 * Replaces Python analytics microservice for better integration
 */

import { db } from '../db';
import { esgMetrics, companies, certifications } from '@shared/schema';
import { sql, eq, and, gte, lte, desc } from 'drizzle-orm';

export interface TrendResult {
  trend: 'increasing' | 'decreasing' | 'stable' | 'insufficient_data';
  slope: number;
  rSquared: number;
  percentChange: number;
  currentValue: number;
  previousValue: number | null;
  monthlyValues: Record<string, number>;
  forecastNextMonth: number;
  confidence: 'high' | 'medium' | 'low';
}

export interface CrossAppSummary {
  apps: Array<{
    source_app: string;
    records: number;
    total_co2_avoided: number;
    total_water_saved: number;
    total_energy_saved: number;
    avg_recyclability: number;
    avg_copper_mark: number;
  }>;
  totals: {
    totalCO2Avoided: number;
    totalWaterSaved: number;
    totalEnergySaved: number;
    avgRecyclability: number;
    avgCopperMark: number;
    totalRecords: number;
    activeApps: number;
    equivalences: {
      treesPlanted: number;
      carsOffRoadDays: number;
      homesPoweredHours: number;
      olympicPools: number;
    };
  };
  generatedAt: string;
}

export interface MaterialAnalysis {
  materials: Array<{
    material: string;
    source_app: string;
    records: number;
    total_co2: number;
    avg_recyclability: number;
    water_saved: number;
  }>;
  aggregated: Array<{
    material: string;
    total_co2: number;
    avg_recyclability: number;
    water_saved: number;
    records: number;
  }>;
  topPerformer: {
    material: string;
    totalCO2Avoided: number;
    records: number;
  } | null;
  totalMaterials: number;
}

export interface CopperMarkScore {
  companyId: string;
  copperMarkScore: number;
  level: 'Platinum' | 'Gold' | 'Silver' | 'Bronze';
  components: {
    baseScore: number;
    recyclabilityBonus: number;
    carbonBonus: number;
  };
  dataPoints: number;
  methodology: string;
}

export interface GlobalImpact {
  impact: {
    co2AvoidedKg: number;
    waterSavedLiters: number;
    energySavedKwh: number;
  };
  reach: {
    companies: number;
    certifications: number;
    activeApps: number;
  };
  equivalences: {
    treesEquivalent: number;
    carsAnnualEmissions: number;
    homesMonthlyWater: number;
    evCharges: number;
  };
  certifiedBy: string;
  methodology: string;
  generatedAt: string;
}

export class ESGAnalytics {
  private static instance: ESGAnalytics;

  public static getInstance(): ESGAnalytics {
    if (!ESGAnalytics.instance) {
      ESGAnalytics.instance = new ESGAnalytics();
    }
    return ESGAnalytics.instance;
  }

  /**
   * Calculate linear regression for trend analysis
   * Handles edge cases: zero variance in x, insufficient data points
   */
  private linearRegression(x: number[], y: number[]): { slope: number; intercept: number; rSquared: number } {
    const n = x.length;
    if (n < 2) return { slope: 0, intercept: 0, rSquared: 0 };

    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((total, xi, i) => total + xi * y[i], 0);
    const sumXX = x.reduce((total, xi) => total + xi * xi, 0);

    const denominator = n * sumXX - sumX * sumX;
    
    if (denominator === 0) {
      const meanY = sumY / n;
      return { slope: 0, intercept: meanY, rSquared: 0 };
    }

    const slope = (n * sumXY - sumX * sumY) / denominator;
    const intercept = (sumY - slope * sumX) / n;

    const meanY = sumY / n;
    const ssTotal = y.reduce((total, yi) => total + Math.pow(yi - meanY, 2), 0);
    
    if (ssTotal === 0) {
      return { slope: 0, intercept: meanY, rSquared: 1 };
    }
    
    const ssResidual = y.reduce((total, yi, i) => {
      const predicted = slope * x[i] + intercept;
      return total + Math.pow(yi - predicted, 2);
    }, 0);
    const rSquared = Math.max(0, Math.min(1, 1 - ssResidual / ssTotal));

    return { 
      slope: isFinite(slope) ? slope : 0, 
      intercept: isFinite(intercept) ? intercept : meanY, 
      rSquared 
    };
  }

  /**
   * Normalize month string to YYYY-MM format for proper sorting
   */
  private normalizeMonth(month: string): string {
    if (!month) return '0000-00';
    const parts = month.split('-');
    if (parts.length !== 2) return month;
    const year = parts[0].padStart(4, '0');
    const monthNum = parts[1].padStart(2, '0');
    return `${year}-${monthNum}`;
  }

  /**
   * Get ESG metrics with optional filters
   */
  async getMetrics(options: {
    sourceApp?: string;
    startDate?: string;
    endDate?: string;
  } = {}): Promise<any[]> {
    let query = db.select().from(esgMetrics);
    
    const conditions = [];
    
    if (options.sourceApp) {
      conditions.push(eq(esgMetrics.sourceApp, options.sourceApp as any));
    }
    if (options.startDate) {
      conditions.push(gte(esgMetrics.month, options.startDate));
    }
    if (options.endDate) {
      conditions.push(lte(esgMetrics.month, options.endDate));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    return await query.orderBy(desc(esgMetrics.month));
  }

  /**
   * Calculate trend analysis for a specific metric
   */
  async calculateTrends(options: {
    sourceApp?: string;
    metric?: string;
    startDate?: string;
    endDate?: string;
  } = {}): Promise<TrendResult> {
    const metric = options.metric || 'co2Avoided';
    const data = await this.getMetrics(options);

    if (data.length < 2) {
      return {
        trend: 'insufficient_data',
        slope: 0,
        rSquared: 0,
        percentChange: 0,
        currentValue: 0,
        previousValue: null,
        monthlyValues: {},
        forecastNextMonth: 0,
        confidence: 'low'
      };
    }

    const monthlyData: Record<string, number> = {};
    data.forEach((row: any) => {
      const normalizedMonth = this.normalizeMonth(row.month);
      const value = Number(row[metric]) || 0;
      monthlyData[normalizedMonth] = (monthlyData[normalizedMonth] || 0) + value;
    });

    const sortedMonths = Object.keys(monthlyData).sort();
    
    if (sortedMonths.length < 2) {
      return {
        trend: 'insufficient_data',
        slope: 0,
        rSquared: 0,
        percentChange: 0,
        currentValue: sortedMonths.length > 0 ? monthlyData[sortedMonths[0]] : 0,
        previousValue: null,
        monthlyValues: monthlyData,
        forecastNextMonth: 0,
        confidence: 'low'
      };
    }
    
    const x = sortedMonths.map((_, i) => i);
    const y = sortedMonths.map(m => monthlyData[m]);

    const { slope, intercept, rSquared } = this.linearRegression(x, y);

    const currentValue = y[y.length - 1];
    const previousValue = y.length > 1 ? y[y.length - 2] : null;
    const percentChange = y[0] !== 0 ? ((currentValue - y[0]) / y[0]) * 100 : 0;

    let trend: 'increasing' | 'decreasing' | 'stable';
    if (Math.abs(slope) < 0.01) {
      trend = 'stable';
    } else if (slope > 0) {
      trend = 'increasing';
    } else {
      trend = 'decreasing';
    }

    const confidence: 'high' | 'medium' | 'low' = 
      rSquared > 0.7 ? 'high' : rSquared > 0.4 ? 'medium' : 'low';

    return {
      trend,
      slope,
      rSquared,
      percentChange,
      currentValue,
      previousValue,
      monthlyValues: monthlyData,
      forecastNextMonth: slope * x.length + intercept,
      confidence
    };
  }

  /**
   * Calculate cross-app summary
   */
  async calculateCrossAppSummary(): Promise<CrossAppSummary> {
    const result = await db.execute(sql`
      SELECT 
        source_app,
        COUNT(*)::int as records,
        COALESCE(SUM(co2_avoided::numeric), 0)::float as total_co2_avoided,
        COALESCE(SUM(water_saved::numeric), 0)::float as total_water_saved,
        COALESCE(SUM(energy_saved::numeric), 0)::float as total_energy_saved,
        COALESCE(AVG(recyclability_rate::numeric), 0)::float as avg_recyclability,
        COALESCE(AVG(copper_mark_score::numeric), 0)::float as avg_copper_mark
      FROM esg_metrics
      GROUP BY source_app
    `);

    const apps = result.rows as any[];
    
    const totals = apps.reduce((acc, app) => {
      acc.totalCO2Avoided += app.total_co2_avoided || 0;
      acc.totalWaterSaved += app.total_water_saved || 0;
      acc.totalEnergySaved += app.total_energy_saved || 0;
      acc.avgRecyclability += app.avg_recyclability || 0;
      acc.avgCopperMark += app.avg_copper_mark || 0;
      acc.totalRecords += app.records || 0;
      return acc;
    }, {
      totalCO2Avoided: 0,
      totalWaterSaved: 0,
      totalEnergySaved: 0,
      avgRecyclability: 0,
      avgCopperMark: 0,
      totalRecords: 0,
      activeApps: apps.length
    });

    if (apps.length > 0) {
      totals.avgRecyclability /= apps.length;
      totals.avgCopperMark /= apps.length;
    }

    totals.equivalences = {
      treesPlanted: Math.round(totals.totalCO2Avoided / 21 * 10) / 10,
      carsOffRoadDays: Math.round(totals.totalCO2Avoided / 12.6 * 10) / 10,
      homesPoweredHours: Math.round(totals.totalEnergySaved / 1.2 * 10) / 10,
      olympicPools: Math.round(totals.totalWaterSaved / 2500000 * 1000) / 1000
    };

    return {
      apps,
      totals,
      generatedAt: new Date().toISOString()
    };
  }

  /**
   * Analyze metrics by material type
   */
  async calculateMaterialAnalysis(sourceApp?: string): Promise<MaterialAnalysis> {
    let query = sql`
      SELECT 
        material,
        source_app,
        COUNT(*)::int as records,
        COALESCE(SUM(co2_avoided::numeric), 0)::float as total_co2,
        COALESCE(AVG(recyclability_rate::numeric), 0)::float as avg_recyclability,
        COALESCE(SUM(water_saved::numeric), 0)::float as water_saved
      FROM esg_metrics
    `;

    if (sourceApp) {
      query = sql`${query} WHERE source_app = ${sourceApp}`;
    }

    query = sql`${query} GROUP BY material, source_app ORDER BY total_co2 DESC`;

    const result = await db.execute(query);
    const materials = result.rows as any[];

    // Aggregate by material
    const byMaterial: Record<string, any> = {};
    materials.forEach(m => {
      if (!byMaterial[m.material]) {
        byMaterial[m.material] = {
          material: m.material,
          total_co2: 0,
          avg_recyclability: 0,
          water_saved: 0,
          records: 0,
          count: 0
        };
      }
      byMaterial[m.material].total_co2 += m.total_co2;
      byMaterial[m.material].avg_recyclability += m.avg_recyclability;
      byMaterial[m.material].water_saved += m.water_saved;
      byMaterial[m.material].records += m.records;
      byMaterial[m.material].count += 1;
    });

    const aggregated = Object.values(byMaterial).map((m: any) => ({
      material: m.material,
      total_co2: m.total_co2,
      avg_recyclability: m.count > 0 ? m.avg_recyclability / m.count : 0,
      water_saved: m.water_saved,
      records: m.records
    }));

    const topPerformer = aggregated.length > 0 
      ? aggregated.reduce((top, m) => m.total_co2 > top.total_co2 ? m : top)
      : null;

    return {
      materials,
      aggregated,
      topPerformer: topPerformer ? {
        material: topPerformer.material,
        totalCO2Avoided: topPerformer.total_co2,
        records: topPerformer.records
      } : null,
      totalMaterials: aggregated.length
    };
  }

  /**
   * Calculate CopperMark score for a company
   */
  async calculateCopperMarkScore(companyId: string): Promise<CopperMarkScore> {
    const result = await db.execute(sql`
      SELECT 
        COALESCE(AVG(copper_mark_score::numeric), 0)::float as avg_score,
        COALESCE(AVG(recyclability_rate::numeric), 0)::float as recyclability,
        COALESCE(SUM(co2_avoided::numeric), 0)::float as total_co2_avoided,
        COUNT(*)::int as data_points
      FROM esg_metrics
      WHERE company_id = ${companyId}
    `);

    const row = result.rows[0] as any;

    if (!row || row.data_points === 0) {
      return {
        companyId,
        copperMarkScore: 0,
        level: 'Bronze',
        components: { baseScore: 0, recyclabilityBonus: 0, carbonBonus: 0 },
        dataPoints: 0,
        methodology: 'SICREP CopperMark v1.0'
      };
    }

    const baseScore = Math.max(0, Math.min(100, row.avg_score || 0));
    const recyclability = Math.max(0, Math.min(100, row.recyclability || 0));
    const co2Avoided = Math.max(0, row.total_co2_avoided || 0);
    
    const recyclabilityBonus = Math.min(10, recyclability / 10);
    const carbonBonus = Math.min(10, co2Avoided / 1000);
    const finalScore = Math.max(0, Math.min(100, baseScore + recyclabilityBonus + carbonBonus));

    let level: 'Platinum' | 'Gold' | 'Silver' | 'Bronze';
    if (finalScore >= 80) level = 'Platinum';
    else if (finalScore >= 60) level = 'Gold';
    else if (finalScore >= 40) level = 'Silver';
    else level = 'Bronze';

    return {
      companyId,
      copperMarkScore: Math.round(finalScore * 100) / 100,
      level,
      components: {
        baseScore: Math.round(baseScore * 100) / 100,
        recyclabilityBonus: Math.round(recyclabilityBonus * 100) / 100,
        carbonBonus: Math.round(carbonBonus * 100) / 100
      },
      dataPoints: row.data_points,
      methodology: 'SICREP CopperMark v1.0'
    };
  }

  /**
   * Get global environmental impact
   */
  async getGlobalImpact(): Promise<GlobalImpact> {
    const result = await db.execute(sql`
      SELECT 
        COALESCE(SUM(co2_avoided::numeric), 0)::float as co2_avoided,
        COALESCE(SUM(water_saved::numeric), 0)::float as water_saved,
        COALESCE(SUM(energy_saved::numeric), 0)::float as energy_saved,
        COUNT(DISTINCT company_id)::int as companies,
        COUNT(DISTINCT certification_id)::int as certifications,
        COUNT(DISTINCT source_app)::int as active_apps
      FROM esg_metrics
    `);

    const row = result.rows[0] as any;

    const co2 = row?.co2_avoided || 0;
    const water = row?.water_saved || 0;
    const energy = row?.energy_saved || 0;

    return {
      impact: {
        co2AvoidedKg: Math.round(co2 * 100) / 100,
        waterSavedLiters: Math.round(water * 100) / 100,
        energySavedKwh: Math.round(energy * 100) / 100
      },
      reach: {
        companies: row?.companies || 0,
        certifications: row?.certifications || 0,
        activeApps: row?.active_apps || 0
      },
      equivalences: {
        treesEquivalent: Math.round(co2 / 21 * 10) / 10,
        carsAnnualEmissions: Math.round(co2 / 4600 * 100) / 100,
        homesMonthlyWater: Math.round(water / 12000 * 10) / 10,
        evCharges: Math.round(energy / 30 * 10) / 10
      },
      certifiedBy: 'SICREP',
      methodology: 'EPA WARM + IPCC Guidelines',
      generatedAt: new Date().toISOString()
    };
  }

  /**
   * Predict future metrics using linear regression
   */
  async predictFutureMetrics(monthsAhead: number = 3): Promise<any> {
    const metrics = ['co2Avoided', 'waterSaved', 'energySaved'];
    const predictions: Record<string, any> = {};

    for (const metric of metrics) {
      const trend = await this.calculateTrends({ metric });
      
      if (trend.trend === 'insufficient_data') {
        predictions[metric] = { error: 'Insufficient data' };
        continue;
      }

      const futureValues = [];
      const currentMonths = Object.keys(trend.monthlyValues).length;
      const lastMonthIndex = currentMonths - 1;
      const intercept = trend.currentValue - trend.slope * lastMonthIndex;

      for (let i = 1; i <= monthsAhead; i++) {
        const futureMonthIndex = lastMonthIndex + i;
        const predicted = trend.slope * futureMonthIndex + intercept;
        futureValues.push({
          monthOffset: i,
          predictedValue: Math.max(0, Math.round(predicted * 100) / 100),
          confidence: trend.confidence
        });
      }

      predictions[metric] = {
        current: trend.currentValue,
        trend: trend.trend,
        predictions: futureValues
      };
    }

    return {
      predictions,
      methodology: 'linear_regression',
      generatedAt: new Date().toISOString()
    };
  }
}

export const esgAnalytics = ESGAnalytics.getInstance();

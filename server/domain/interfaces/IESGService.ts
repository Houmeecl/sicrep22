/**
 * ESG Domain Service Interface
 * Provides environmental, social, and governance calculations
 * Used by: SICREP, ReGira, Solar, Mining apps
 */

export interface MaterialData {
  material: string;
  weight: number;
  recyclability: number;
  isRecycled?: boolean;
}

export interface ESGMetricsResult {
  absoluteEmissions: number;
  avoidedEmissions: number;
  carbonReductionPercent: number;
  waterSaved: number;
  energySaved: number;
  wasteReduced: number;
  recyclabilityScore: number;
  copperMarkScore: number;
  sourceApp: 'sicrep' | 'regira' | 'solar' | 'mining';
  certifiedBy: string;
  details: {
    materialBreakdown: MaterialBreakdownMetric[];
    calculations: CalculationDetails;
  };
}

export interface MaterialBreakdownMetric {
  material: string;
  weight: number;
  co2Impact: number;
  waterImpact: number;
  energyImpact: number;
}

export interface CalculationDetails {
  formula: string;
  assumptions: string[];
  sources: string[];
}

export interface AggregatedESGResult {
  totalAbsoluteEmissions: number;
  totalCO2Avoided: number;
  totalWaterSaved: number;
  totalEnergySaved: number;
  totalWasteReduced: number;
  averageCopperMark: number;
  averageReductionPercent: number;
  bySource: {
    sicrep: SourceMetrics;
    regira: SourceMetrics;
    solar: SourceMetrics;
    mining: SourceMetrics;
  };
}

export interface SourceMetrics {
  count: number;
  co2Avoided: number;
  waterSaved: number;
  energySaved: number;
}

export interface IESGService {
  calculateMetrics(materials: MaterialData[], sourceApp: string): Promise<ESGMetricsResult>;
  
  calculateCarbonFootprint(materials: MaterialData[]): Promise<{
    absoluteEmissions: number;
    avoidedEmissions: number;
    reductionPercentage: number;
  }>;
  
  calculateWaterSaved(materials: MaterialData[]): Promise<number>;
  
  calculateEnergySaved(materials: MaterialData[]): Promise<number>;
  
  calculateCopperMarkScore(metrics: {
    recyclabilityScore: number;
    carbonReduction: number;
    waterEfficiency: number;
    energyEfficiency: number;
    traceabilityScore: number;
  }): Promise<number>;
  
  getAggregatedMetrics(options: {
    companyId?: string;
    startDate?: Date;
    endDate?: Date;
    sourceApps?: string[];
  }): Promise<AggregatedESGResult>;
  
  generateCertifiedReport(metricsId: string): Promise<{
    pdfUrl: string;
    certificationCode: string;
    sicrepSeal: boolean;
  }>;
}

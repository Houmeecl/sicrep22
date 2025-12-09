/**
 * ESG Calculator - Comprehensive Environmental, Social & Governance Metrics
 * Based on SICREP Manual Técnico ESG 2025, Copper Mark RBA, and scientific formulas
 *
 * System Average: 85/100 points ESG
 * Scoring: Environmental (40 pts) + Social (30 pts) + Governance (30 pts) = 100 pts
 * Methodology: GRI Standards + Copper Mark RBA 2026 + ISO 14067:2018
 */

export interface MaterialData {
  material: string;
  weight: number; // kg
  recyclability: number; // percentage 0-100
  isRecycled?: boolean;
}

export interface TraceabilityData {
  hasBlockchainHash?: boolean;
  hasNFCTag?: boolean;
  nfcEventsCount?: number;
  documentsCount?: number;
  requiredDocumentsCount?: number;
}

export interface ESGMetrics {
  absoluteEmissions: number; // kg CO2e (actual emissions)
  avoidedEmissions: number; // kg CO2e (emissions avoided through recycling)
  carbonReductionPercent: number; // percentage reduction
  waterSaved: number; // liters
  energySaved: number; // kWh
  wasteReduced: number; // kg
  recyclabilityScore: number; // 0-100
  copperMarkScore: number; // 0-100
  traceabilityScore: number; // 0-100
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

/**
 * Carbon emission factors (kg CO2e per kg of material)
 * Source: IPCC, EPA, and mining industry studies
 */
const CARBON_EMISSION_FACTORS: Record<string, { virgin: number; recycled: number }> = {
  papel_carton: {
    virgin: 1.32, // kg CO2e per kg (pulp & paper production)
    recycled: 0.77, // 42% reduction when recycled
  },
  plasticos: {
    virgin: 6.0, // Average for common plastics (PET, HDPE, PP)
    recycled: 2.1, // 65% reduction when recycled
  },
  vidrio: {
    virgin: 0.85, // Glass production
    recycled: 0.59, // 30% reduction
  },
  metales: {
    virgin: 8.9, // Average for steel/aluminum (mining intensive)
    recycled: 0.89, // 90% reduction (highly efficient recycling)
  },
  madera: {
    virgin: 0.45, // Timber processing
    recycled: 0.27, // 40% reduction
  },
  compuestos: {
    virgin: 4.5, // Complex materials
    recycled: 2.7, // 40% reduction
  },
  otros: {
    virgin: 3.0, // Generic average
    recycled: 1.8, // 40% reduction
  },
};

/**
 * Water consumption factors (liters per kg of material)
 * Source: Water Footprint Network, mining industry data
 */
const WATER_CONSUMPTION_FACTORS: Record<string, { virgin: number; recycled: number }> = {
  papel_carton: { virgin: 300, recycled: 60 },
  plasticos: { virgin: 185, recycled: 50 },
  vidrio: { virgin: 25, recycled: 10 },
  metales: { virgin: 400, recycled: 40 }, // Mining is water-intensive
  madera: { virgin: 150, recycled: 45 },
  compuestos: { virgin: 200, recycled: 80 },
  otros: { virgin: 150, recycled: 75 },
};

/**
 * Energy consumption factors (kWh per kg of material)
 * Source: International Energy Agency, industrial energy studies
 */
const ENERGY_CONSUMPTION_FACTORS: Record<string, { virgin: number; recycled: number }> = {
  papel_carton: { virgin: 5.4, recycled: 2.8 },
  plasticos: { virgin: 18.0, recycled: 5.4 },
  vidrio: { virgin: 2.5, recycled: 1.5 },
  metales: { virgin: 25.0, recycled: 2.5 }, // 90% energy savings
  madera: { virgin: 1.5, recycled: 0.9 },
  compuestos: { virgin: 12.0, recycled: 7.2 },
  otros: { virgin: 8.0, recycled: 4.8 },
};

/**
 * Calculate real carbon footprint (absolute emissions) and avoided emissions
 */
export function calculateCarbonFootprint(materials: MaterialData[]): { 
  absoluteEmissions: number; 
  avoidedEmissions: number;
  reductionPercentage: number;
} {
  let totalEmissions = 0;
  let baselineEmissions = 0;

  for (const mat of materials) {
    const factors = CARBON_EMISSION_FACTORS[mat.material] || CARBON_EMISSION_FACTORS.otros;
    
    const virginFactor = factors.virgin;
    const recycledFactor = factors.recycled;
    const recyclabilityFraction = mat.recyclability / 100;
    
    // Baseline (100% virgin material)
    const baseline = mat.weight * virginFactor;
    baselineEmissions += baseline;
    
    // Actual emissions with recyclability
    const effectiveFactor = virginFactor + (recycledFactor - virginFactor) * recyclabilityFraction;
    const actualEmissions = mat.weight * effectiveFactor;
    totalEmissions += actualEmissions;
  }

  const avoidedEmissions = baselineEmissions - totalEmissions;
  const reductionPercentage = baselineEmissions > 0 ? (avoidedEmissions / baselineEmissions) * 100 : 0;

  return {
    absoluteEmissions: Math.round(totalEmissions * 100) / 100,
    avoidedEmissions: Math.round(avoidedEmissions * 100) / 100,
    reductionPercentage: Math.round(reductionPercentage * 100) / 100,
  };
}

/**
 * Calculate water saved through recycling
 */
export function calculateWaterSaved(materials: MaterialData[]): number {
  let totalWaterSaved = 0;

  for (const mat of materials) {
    const factors = WATER_CONSUMPTION_FACTORS[mat.material] || WATER_CONSUMPTION_FACTORS.otros;
    
    const virginWater = factors.virgin;
    const recycledWater = factors.recycled;
    const recyclabilityFraction = mat.recyclability / 100;
    
    // Water saved = (virgin - recycled) * weight * recyclability
    const waterSaved = (virginWater - recycledWater) * mat.weight * recyclabilityFraction;
    totalWaterSaved += waterSaved;
  }

  return Math.round(totalWaterSaved);
}

/**
 * Calculate energy saved through recycling
 */
export function calculateEnergySaved(materials: MaterialData[]): number {
  let totalEnergySaved = 0;

  for (const mat of materials) {
    const factors = ENERGY_CONSUMPTION_FACTORS[mat.material] || ENERGY_CONSUMPTION_FACTORS.otros;
    
    const virginEnergy = factors.virgin;
    const recycledEnergy = factors.recycled;
    const recyclabilityFraction = mat.recyclability / 100;
    
    // Energy saved = (virgin - recycled) * weight * recyclability
    const energySaved = (virginEnergy - recycledEnergy) * mat.weight * recyclabilityFraction;
    totalEnergySaved += energySaved;
  }

  return Math.round(totalEnergySaved * 100) / 100;
}

/**
 * Normalize a metric to 0-100 scale
 * @param value - The raw value
 * @param baseline - The baseline value (0% reduction)
 * @param target - The target value (100% reduction)
 */
function normalizeMetric(value: number, baseline: number, target: number = 0): number {
  if (baseline === 0) return 0;
  const normalized = ((baseline - value) / (baseline - target)) * 100;
  return Math.max(0, Math.min(100, normalized));
}

/**
 * Calculate Copper Mark compliance score for mining industry
 * Based on RBA (Responsible Business Alliance) and ICMM principles
 * All input metrics MUST be normalized to 0-100 scale
 */
export function calculateCopperMarkScore(metrics: {
  recyclabilityScore: number; // 0-100
  carbonReduction: number; // 0-100
  waterEfficiency: number; // 0-100
  energyEfficiency: number; // 0-100
  traceabilityScore: number; // 0-100
}): number {
  // Validate all inputs are in 0-100 range
  Object.values(metrics).forEach(value => {
    if (value < 0 || value > 100) {
      console.warn(`Copper Mark metric out of range: ${value}`);
    }
  });

  // Copper Mark weighted scoring
  const weights = {
    recyclability: 0.25, // 25% - Circular economy
    carbonReduction: 0.30, // 30% - Climate action
    waterEfficiency: 0.20, // 20% - Water stewardship
    energyEfficiency: 0.15, // 15% - Energy management
    traceability: 0.10, // 10% - Supply chain transparency
  };

  const score =
    metrics.recyclabilityScore * weights.recyclability +
    metrics.carbonReduction * weights.carbonReduction +
    metrics.waterEfficiency * weights.waterEfficiency +
    metrics.energyEfficiency * weights.energyEfficiency +
    metrics.traceabilityScore * weights.traceability;

  return Math.round(score * 100) / 100;
}

/**
 * Calculate traceability score based on blockchain, NFC, and documentation
 * Score breakdown:
 * - Blockchain hash: 20 points
 * - NFC tag: 20 points
 * - NFC events (>5 events): 30 points (scaled)
 * - Documentation completeness: 30 points
 */
export function calculateTraceabilityScore(data?: TraceabilityData): number {
  if (!data) {
    // Default minimal score if no data provided
    return 50;
  }

  let score = 0;

  // Blockchain implementation (20 points)
  if (data.hasBlockchainHash) {
    score += 20;
  }

  // NFC tag assigned (20 points)
  if (data.hasNFCTag) {
    score += 20;
  }

  // NFC events count (30 points max, scaled)
  if (data.nfcEventsCount !== undefined) {
    const eventScore = Math.min(data.nfcEventsCount / 5, 1) * 30;
    score += eventScore;
  }

  // Documentation completeness (30 points)
  if (data.documentsCount !== undefined && data.requiredDocumentsCount !== undefined) {
    const docCompleteness = data.requiredDocumentsCount > 0
      ? Math.min(data.documentsCount / data.requiredDocumentsCount, 1)
      : 0;
    score += docCompleteness * 30;
  }

  return Math.round(score * 100) / 100;
}

/**
 * Calculate complete ESG metrics for a certification
 */
export function calculateESGMetrics(
  materials: MaterialData[],
  traceabilityData?: TraceabilityData
): ESGMetrics {
  const carbonData = calculateCarbonFootprint(materials);
  const waterSaved = calculateWaterSaved(materials);
  const energySaved = calculateEnergySaved(materials);
  
  // Average recyclability across all materials
  const totalWeight = materials.reduce((sum, m) => sum + m.weight, 0);
  const weightedRecyclability = materials.reduce(
    (sum, m) => sum + (m.recyclability * m.weight) / totalWeight,
    0
  );

  // Calculate waste reduction (assuming recyclability directly reduces waste)
  const wasteReduced = Math.round(totalWeight * (weightedRecyclability / 100));

  // Calculate baselines for normalization
  const baselineCO2 = totalWeight * 5.0; // 5 kg CO2e per kg virgin material (industry avg)
  const baselineWater = totalWeight * 200; // 200L per kg virgin material
  const baselineEnergy = totalWeight * 10; // 10 kWh per kg virgin material

  // Calculate actual consumption (what we're using)
  const actualWater = baselineWater - waterSaved;
  const actualEnergy = baselineEnergy - energySaved;

  // Normalize metrics to 0-100 scale (higher score = better performance)
  // All metrics normalized consistently: score = (baseline - actual) / baseline * 100
  const carbonReductionScore = normalizeMetric(carbonData.absoluteEmissions, baselineCO2);
  const waterEfficiencyScore = normalizeMetric(actualWater, baselineWater);
  const energyEfficiencyScore = normalizeMetric(actualEnergy, baselineEnergy);
  const traceabilityScore = calculateTraceabilityScore(traceabilityData);

  const copperMarkScore = calculateCopperMarkScore({
    recyclabilityScore: weightedRecyclability,
    carbonReduction: carbonReductionScore,
    waterEfficiency: waterEfficiencyScore,
    energyEfficiency: energyEfficiencyScore,
    traceabilityScore,
  });

  // Material breakdown
  const materialBreakdown: MaterialBreakdownMetric[] = materials.map((mat) => {
    const carbonFactors = CARBON_EMISSION_FACTORS[mat.material] || CARBON_EMISSION_FACTORS.otros;
    const waterFactors = WATER_CONSUMPTION_FACTORS[mat.material] || WATER_CONSUMPTION_FACTORS.otros;
    const energyFactors = ENERGY_CONSUMPTION_FACTORS[mat.material] || ENERGY_CONSUMPTION_FACTORS.otros;

    const recyclabilityFraction = mat.recyclability / 100;
    const effectiveCarbonFactor = carbonFactors.virgin + (carbonFactors.recycled - carbonFactors.virgin) * recyclabilityFraction;

    return {
      material: mat.material,
      weight: mat.weight,
      co2Impact: Math.round(mat.weight * effectiveCarbonFactor * 100) / 100,
      waterImpact: Math.round((waterFactors.virgin - waterFactors.recycled) * mat.weight * recyclabilityFraction),
      energyImpact: Math.round((energyFactors.virgin - energyFactors.recycled) * mat.weight * recyclabilityFraction * 100) / 100,
    };
  });

  return {
    absoluteEmissions: carbonData.absoluteEmissions,
    avoidedEmissions: carbonData.avoidedEmissions,
    carbonReductionPercent: carbonData.reductionPercentage,
    waterSaved,
    energySaved,
    wasteReduced,
    recyclabilityScore: Math.round(weightedRecyclability * 100) / 100,
    copperMarkScore,
    traceabilityScore,
    details: {
      materialBreakdown,
      calculations: {
        formula: "CO2e_actual = Σ(weight × [virgin_factor + (recycled_factor - virgin_factor) × recyclability]); CO2e_avoided = CO2e_baseline - CO2e_actual",
        assumptions: [
          "Emission factors based on IPCC and EPA data",
          "Baseline assumes 100% virgin material (5 kg CO2e/kg, 200L water/kg, 10 kWh/kg)",
          "Recyclability linearly reduces impact between virgin and recycled factors",
          "Copper Mark scoring: Recyclability 25%, Carbon 30%, Water 20%, Energy 15%, Traceability 10%",
          "All Copper Mark components normalized to 0-100 scale before weighting",
          "Traceability score: Blockchain 20pts, NFC 20pts, NFC Events 30pts (scaled), Documentation 30pts",
        ],
        sources: [
          "IPCC Guidelines for National Greenhouse Gas Inventories",
          "U.S. EPA - Waste Reduction Model (WARM)",
          "Copper Mark RBA Framework v7.0",
          "International Council on Mining and Metals (ICMM)",
        ],
      },
    },
  };
}

/**
 * Calculate aggregated ESG metrics for multiple certifications
 */
export function calculateAggregatedESG(certifications: Array<{ materials: MaterialData[] }>): {
  totalAbsoluteEmissions: number;
  totalCO2Avoided: number;
  totalWaterSaved: number;
  totalEnergySaved: number;
  totalWasteReduced: number;
  averageCopperMark: number;
  averageReductionPercent: number;
} {
  let totalAbsolute = 0;
  let totalAvoided = 0;
  let totalWater = 0;
  let totalEnergy = 0;
  let totalWaste = 0;
  let totalCopperMark = 0;
  let totalReduction = 0;

  for (const cert of certifications) {
    const metrics = calculateESGMetrics(cert.materials);
    totalAbsolute += metrics.absoluteEmissions;
    totalAvoided += metrics.avoidedEmissions;
    totalWater += metrics.waterSaved;
    totalEnergy += metrics.energySaved;
    totalWaste += metrics.wasteReduced;
    totalCopperMark += metrics.copperMarkScore;
    totalReduction += metrics.carbonReductionPercent;
  }

  return {
    totalAbsoluteEmissions: Math.round(totalAbsolute * 100) / 100,
    totalCO2Avoided: Math.round(totalAvoided * 100) / 100,
    totalWaterSaved: Math.round(totalWater),
    totalEnergySaved: Math.round(totalEnergy * 100) / 100,
    totalWasteReduced: Math.round(totalWaste),
    averageCopperMark: certifications.length > 0 ? Math.round((totalCopperMark / certifications.length) * 100) / 100 : 0,
    averageReductionPercent: certifications.length > 0 ? Math.round((totalReduction / certifications.length) * 100) / 100 : 0,
  };
}

// ============================================================================
// COMPREHENSIVE ESG SCORING (100 POINTS)
// E (40) + S (30) + G (30) = 100
// Based on SICREP Manual Técnico ESG 2025
// ============================================================================

export interface ComprehensiveESGInput {
  // ENVIRONMENTAL (40 points)
  environmental: {
    materials: MaterialData[];
    traceabilityData?: TraceabilityData;
    energyRenewablePercentage: number; // % renewable energy 0-100
    wasteManagementProgram: boolean;
    hasEnvironmentalCertifications: string[]; // ISO 14001, etc.
  };

  // SOCIAL (30 points)
  social: {
    employeeSafetyScore: number; // 0-100 (based on accident rate)
    trainingHoursPerEmployee: number; // Annual training hours
    hasLaborCertifications: string[]; // ISO 45001, etc.
    employeeTurnoverRate: number; // % annual
    fairWageCompliance: boolean;
    diversityScore: number; // 0-100 (% women, inclusion)
    communityEngagement: boolean;
  };

  // GOVERNANCE (30 points)
  governance: {
    hasCodeOfEthics: boolean;
    hasAntiCorruptionPolicy: boolean;
    hasSupplierCodeOfConduct: boolean;
    annualAuditCompleted: boolean;
    transparencyReportPublished: boolean;
    boardDiversityScore: number; // 0-100
    hasWhistleblowerProgram: boolean;
    hasDataPrivacyPolicy: boolean;
    supplierESGScreening: boolean;
  };

  // METADATA
  companyName: string;
  industry: 'packaging' | 'logistics' | 'manufacturing' | 'mining' | 'services' | 'other';
  employeeCount: number;
  annualRevenueCLP?: number;
}

export interface ComprehensiveESGResult {
  overallScore: number; // 0-100
  classification: 'industry_leader' | 'strong' | 'average' | 'needs_improvement' | 'critical';

  breakdown: {
    environmental: {
      score: number; // 0-40
      maxScore: 40;
      percentage: number;
      subScores: {
        carbonFootprint: number; // 0-12
        recyclability: number; // 0-10
        energyManagement: number; // 0-8
        wasteManagement: number; // 0-6
        certifications: number; // 0-4 bonus
      };
    };
    social: {
      score: number; // 0-30
      maxScore: 30;
      percentage: number;
      subScores: {
        employeeSafety: number; // 0-10
        training: number; // 0-8
        fairWages: number; // 0-6
        diversity: number; // 0-6
        certifications: number; // 0-2 bonus
      };
    };
    governance: {
      score: number; // 0-30
      maxScore: 30;
      percentage: number;
      subScores: {
        ethics: number; // 0-10
        audit: number; // 0-8
        transparency: number; // 0-6
        supplierManagement: number; // 0-6
      };
    };
  };

  comparison: {
    vsSystemAverage: number; // % vs 85/100
    vsIndustryAverage: number;
    vsCopperMarkThreshold: number; // % vs 80/100
    vsREPThreshold: number; // % vs 70/100
  };

  certificationReadiness: {
    copperMark: { ready: boolean; score: number; threshold: 80; gaps: string[]; };
    repCompliance: { ready: boolean; score: number; threshold: 70; gaps: string[]; };
    iso14001: { ready: boolean; score: number; threshold: 75; gaps: string[]; };
  };

  recommendations: Array<{
    dimension: 'E' | 'S' | 'G';
    priority: 'high' | 'medium' | 'low';
    action: string;
    potentialImprovement: number;
    estimatedCostCLP?: string;
  }>;

  strengths: string[];
  weaknesses: string[];

  // Original environmental metrics for compatibility
  environmentalMetrics: ESGMetrics;
}

const SYSTEM_AVERAGE = 85; // SICREP system average from manual
const COPPER_MARK_THRESHOLD = 80;
const REP_COMPLIANCE_THRESHOLD = 70;

const INDUSTRY_BENCHMARKS = {
  packaging: { average: 82, top: 94 },
  logistics: { average: 78, top: 92 },
  manufacturing: { average: 80, top: 93 },
  mining: { average: 85, top: 95 },
  services: { average: 88, top: 96 },
  other: { average: 85, top: 95 },
};

/**
 * Calculate comprehensive ESG score (100 points)
 * Environmental (40) + Social (30) + Governance (30)
 */
export function calculateComprehensiveESG(input: ComprehensiveESGInput): ComprehensiveESGResult {
  // === ENVIRONMENTAL (40 POINTS) ===

  // Get environmental metrics from existing calculator
  const envMetrics = calculateESGMetrics(
    input.environmental.materials,
    input.environmental.traceabilityData
  );

  // Carbon Footprint (12 pts) - based on reduction percentage
  const carbonScore = Math.min(12, (envMetrics.carbonReductionPercent / 100) * 12);

  // Recyclability (10 pts) - based on recyclability score
  const recyclabilityScore = Math.min(10, (envMetrics.recyclabilityScore / 100) * 10);

  // Energy Management (8 pts)
  const energyScore = (input.environmental.energyRenewablePercentage / 100) * 8;

  // Waste Management (6 pts)
  const wasteScore = input.environmental.wasteManagementProgram ? 6 : 0;

  // Certifications Bonus (4 pts max)
  const envCertBonus = Math.min(4, input.environmental.hasEnvironmentalCertifications.length * 1);

  const environmentalScore = Math.min(40,
    carbonScore + recyclabilityScore + energyScore + wasteScore + envCertBonus
  );

  // === SOCIAL (30 POINTS) ===

  // Employee Safety (10 pts)
  const safetyScore = (input.social.employeeSafetyScore / 100) * 10;

  // Training (8 pts) - target 40 hours/year
  const TRAINING_TARGET = 40;
  const trainingScore = Math.min(8, (input.social.trainingHoursPerEmployee / TRAINING_TARGET) * 8);

  // Fair Wages (6 pts)
  const wagesScore = input.social.fairWageCompliance ? 6 : 0;

  // Diversity (6 pts)
  const diversityScore = (input.social.diversityScore / 100) * 6;

  // Labor Certifications Bonus (2 pts max)
  const laborCertBonus = Math.min(2, input.social.hasLaborCertifications.length * 1);

  // Turnover Penalty
  const turnoverPenalty = input.social.employeeTurnoverRate > 20 ? -2 :
                          input.social.employeeTurnoverRate > 15 ? -1 : 0;

  const socialScore = Math.max(0, Math.min(30,
    safetyScore + trainingScore + wagesScore + diversityScore + laborCertBonus + turnoverPenalty
  ));

  // === GOVERNANCE (30 POINTS) ===

  // Ethics & Anti-Corruption (10 pts)
  let ethicsScore = 0;
  if (input.governance.hasCodeOfEthics) ethicsScore += 5;
  if (input.governance.hasAntiCorruptionPolicy) ethicsScore += 5;

  // Audit & Compliance (8 pts)
  let auditScore = 0;
  if (input.governance.annualAuditCompleted) auditScore += 6;
  if (input.governance.hasWhistleblowerProgram) auditScore += 2;

  // Transparency (6 pts)
  let transparencyScore = 0;
  if (input.governance.transparencyReportPublished) transparencyScore += 4;
  if (input.governance.hasDataPrivacyPolicy) transparencyScore += 2;

  // Supplier Management (6 pts)
  let supplierScore = 0;
  if (input.governance.hasSupplierCodeOfConduct) supplierScore += 3;
  if (input.governance.supplierESGScreening) supplierScore += 3;

  const governanceScore = Math.min(30, ethicsScore + auditScore + transparencyScore + supplierScore);

  // === OVERALL SCORE ===
  const overallScore = Number((environmentalScore + socialScore + governanceScore).toFixed(1));

  // === CLASSIFICATION ===
  let classification: ComprehensiveESGResult['classification'];
  if (overallScore >= 90) classification = 'industry_leader';
  else if (overallScore >= 80) classification = 'strong';
  else if (overallScore >= 70) classification = 'average';
  else if (overallScore >= 60) classification = 'needs_improvement';
  else classification = 'critical';

  // === COMPARISON ===
  const industryBenchmark = INDUSTRY_BENCHMARKS[input.industry];
  const vsSystemAverage = Number((((overallScore - SYSTEM_AVERAGE) / SYSTEM_AVERAGE) * 100).toFixed(1));
  const vsIndustryAverage = Number((((overallScore - industryBenchmark.average) / industryBenchmark.average) * 100).toFixed(1));
  const vsCopperMarkThreshold = Number((((overallScore - COPPER_MARK_THRESHOLD) / COPPER_MARK_THRESHOLD) * 100).toFixed(1));
  const vsREPThreshold = Number((((overallScore - REP_COMPLIANCE_THRESHOLD) / REP_COMPLIANCE_THRESHOLD) * 100).toFixed(1));

  // === CERTIFICATION READINESS ===
  const certificationReadiness = evaluateCertificationReadiness(
    overallScore,
    environmentalScore,
    socialScore,
    governanceScore,
    input
  );

  // === RECOMMENDATIONS ===
  const recommendations = generateRecommendations(input, {
    carbonScore,
    recyclabilityScore,
    energyScore,
    wasteScore,
    safetyScore,
    trainingScore,
    wagesScore,
    diversityScore,
    ethicsScore,
    auditScore,
    transparencyScore,
    supplierScore,
  }, overallScore);

  // === STRENGTHS & WEAKNESSES ===
  const { strengths, weaknesses } = identifyStrengthsWeaknesses({
    carbonScore,
    recyclabilityScore,
    energyScore,
    wasteScore,
    safetyScore,
    trainingScore,
    wagesScore,
    diversityScore,
    ethicsScore,
    auditScore,
    transparencyScore,
    supplierScore,
  });

  return {
    overallScore,
    classification,
    breakdown: {
      environmental: {
        score: Number(environmentalScore.toFixed(1)),
        maxScore: 40,
        percentage: Number(((environmentalScore / 40) * 100).toFixed(1)),
        subScores: {
          carbonFootprint: Number(carbonScore.toFixed(1)),
          recyclability: Number(recyclabilityScore.toFixed(1)),
          energyManagement: Number(energyScore.toFixed(1)),
          wasteManagement: Number(wasteScore.toFixed(1)),
          certifications: Number(envCertBonus.toFixed(1)),
        },
      },
      social: {
        score: Number(socialScore.toFixed(1)),
        maxScore: 30,
        percentage: Number(((socialScore / 30) * 100).toFixed(1)),
        subScores: {
          employeeSafety: Number(safetyScore.toFixed(1)),
          training: Number(trainingScore.toFixed(1)),
          fairWages: Number(wagesScore.toFixed(1)),
          diversity: Number(diversityScore.toFixed(1)),
          certifications: Number(laborCertBonus.toFixed(1)),
        },
      },
      governance: {
        score: Number(governanceScore.toFixed(1)),
        maxScore: 30,
        percentage: Number(((governanceScore / 30) * 100).toFixed(1)),
        subScores: {
          ethics: Number(ethicsScore.toFixed(1)),
          audit: Number(auditScore.toFixed(1)),
          transparency: Number(transparencyScore.toFixed(1)),
          supplierManagement: Number(supplierScore.toFixed(1)),
        },
      },
    },
    comparison: {
      vsSystemAverage,
      vsIndustryAverage,
      vsCopperMarkThreshold,
      vsREPThreshold,
    },
    certificationReadiness,
    recommendations,
    strengths,
    weaknesses,
    environmentalMetrics: envMetrics,
  };
}

function evaluateCertificationReadiness(
  overallScore: number,
  envScore: number,
  socScore: number,
  govScore: number,
  input: ComprehensiveESGInput
): ComprehensiveESGResult['certificationReadiness'] {
  // COPPER MARK
  const copperMarkReady = overallScore >= COPPER_MARK_THRESHOLD;
  const copperMarkGaps: string[] = [];
  if (envScore < 32) copperMarkGaps.push('Mejorar desempeño ambiental (mín. 32/40)');
  if (socScore < 24) copperMarkGaps.push('Fortalecer políticas sociales (mín. 24/30)');
  if (govScore < 24) copperMarkGaps.push('Implementar gobernanza robusta (mín. 24/30)');
  if (!input.governance.hasCodeOfEthics) copperMarkGaps.push('Código de Ética OBLIGATORIO');
  if (!input.governance.annualAuditCompleted) copperMarkGaps.push('Auditoría anual OBLIGATORIA');

  // REP COMPLIANCE
  const avgRecyclability = input.environmental.materials.reduce((sum, m) =>
    sum + m.recyclability * m.weight, 0) /
    input.environmental.materials.reduce((sum, m) => sum + m.weight, 0);

  const repReady = overallScore >= REP_COMPLIANCE_THRESHOLD;
  const repGaps: string[] = [];
  if (avgRecyclability < 50) repGaps.push('Reciclabilidad mínima 50% para Ley REP');
  if (envScore < 28) repGaps.push('Mejorar desempeño ambiental (mín. 28/40)');

  // ISO 14001
  const iso14001Ready = envScore >= 30 && input.environmental.wasteManagementProgram;
  const iso14001Gaps: string[] = [];
  if (envScore < 30) iso14001Gaps.push('Score ambiental mínimo 30/40');
  if (!input.environmental.wasteManagementProgram) {
    iso14001Gaps.push('Programa de gestión de residuos OBLIGATORIO');
  }

  return {
    copperMark: {
      ready: copperMarkReady,
      score: overallScore,
      threshold: COPPER_MARK_THRESHOLD,
      gaps: copperMarkGaps,
    },
    repCompliance: {
      ready: repReady,
      score: overallScore,
      threshold: REP_COMPLIANCE_THRESHOLD,
      gaps: repGaps,
    },
    iso14001: {
      ready: iso14001Ready,
      score: envScore,
      threshold: 30,
      gaps: iso14001Gaps,
    },
  };
}

function generateRecommendations(
  input: ComprehensiveESGInput,
  scores: any,
  overallScore: number
): ComprehensiveESGResult['recommendations'] {
  const recommendations: ComprehensiveESGResult['recommendations'] = [];

  // ENVIRONMENTAL
  if (scores.carbonScore < 8) {
    recommendations.push({
      dimension: 'E',
      priority: 'high',
      action: 'Reducir huella de carbono mediante materiales reciclados (>50%) y transporte eficiente',
      potentialImprovement: 12 - scores.carbonScore,
      estimatedCostCLP: '$2M - $5M',
    });
  }

  if (scores.recyclabilityScore < 7) {
    recommendations.push({
      dimension: 'E',
      priority: 'high',
      action: 'Aumentar reciclabilidad a >76% (promedio sistema) usando mono-materiales',
      potentialImprovement: 10 - scores.recyclabilityScore,
      estimatedCostCLP: '$1M - $3M',
    });
  }

  if (scores.wasteScore === 0) {
    recommendations.push({
      dimension: 'E',
      priority: 'high',
      action: 'CRÍTICO: Implementar programa de gestión de residuos certificado',
      potentialImprovement: 6,
      estimatedCostCLP: '$3M - $8M',
    });
  }

  if (scores.energyScore < 4) {
    recommendations.push({
      dimension: 'E',
      priority: 'medium',
      action: 'Aumentar energía renovable a >50% (Chile: 35% renovable en 2025)',
      potentialImprovement: 8 - scores.energyScore,
      estimatedCostCLP: '$10M - $30M',
    });
  }

  // SOCIAL
  if (scores.safetyScore < 7) {
    recommendations.push({
      dimension: 'S',
      priority: 'high',
      action: 'CRÍTICO: Mejorar seguridad laboral - implementar ISO 45001',
      potentialImprovement: 10 - scores.safetyScore,
      estimatedCostCLP: '$2M - $6M',
    });
  }

  if (scores.trainingScore < 5) {
    recommendations.push({
      dimension: 'S',
      priority: 'medium',
      action: 'Aumentar capacitación a 40+ horas/año por empleado',
      potentialImprovement: 8 - scores.trainingScore,
      estimatedCostCLP: '$500K - $2M',
    });
  }

  if (scores.wagesScore === 0) {
    recommendations.push({
      dimension: 'S',
      priority: 'high',
      action: 'CRÍTICO: Asegurar cumplimiento de salario justo',
      potentialImprovement: 6,
      estimatedCostCLP: 'Variable',
    });
  }

  // GOVERNANCE
  if (scores.ethicsScore < 8) {
    recommendations.push({
      dimension: 'G',
      priority: 'high',
      action: 'OBLIGATORIO: Código de Ética y Política Anti-Corrupción',
      potentialImprovement: 10 - scores.ethicsScore,
      estimatedCostCLP: '$300K - $1M',
    });
  }

  if (scores.auditScore < 6) {
    recommendations.push({
      dimension: 'G',
      priority: 'high',
      action: 'Realizar auditoría anual externa y canal de denuncias',
      potentialImprovement: 8 - scores.auditScore,
      estimatedCostCLP: '$2M - $5M',
    });
  }

  if (scores.transparencyScore < 4) {
    recommendations.push({
      dimension: 'G',
      priority: 'medium',
      action: 'Publicar reporte de sostenibilidad anual (GRI Standards)',
      potentialImprovement: 6 - scores.transparencyScore,
      estimatedCostCLP: '$1M - $3M',
    });
  }

  // Sort by priority and potential
  recommendations.sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return b.potentialImprovement - a.potentialImprovement;
  });

  return recommendations.slice(0, 8);
}

function identifyStrengthsWeaknesses(scores: any): { strengths: string[]; weaknesses: string[] } {
  const strengths: string[] = [];
  const weaknesses: string[] = [];

  const areas = [
    { name: 'Huella de Carbono', score: scores.carbonScore, max: 12 },
    { name: 'Reciclabilidad', score: scores.recyclabilityScore, max: 10 },
    { name: 'Gestión Energética', score: scores.energyScore, max: 8 },
    { name: 'Gestión de Residuos', score: scores.wasteScore, max: 6 },
    { name: 'Seguridad Laboral', score: scores.safetyScore, max: 10 },
    { name: 'Capacitación', score: scores.trainingScore, max: 8 },
    { name: 'Salarios Justos', score: scores.wagesScore, max: 6 },
    { name: 'Diversidad', score: scores.diversityScore, max: 6 },
    { name: 'Ética', score: scores.ethicsScore, max: 10 },
    { name: 'Auditoría', score: scores.auditScore, max: 8 },
    { name: 'Transparencia', score: scores.transparencyScore, max: 6 },
    { name: 'Gestión de Proveedores', score: scores.supplierScore, max: 6 },
  ];

  areas.forEach(area => {
    const percentage = (area.score / area.max) * 100;
    if (percentage >= 80) {
      strengths.push(`${area.name}: ${area.score.toFixed(1)}/${area.max} (${percentage.toFixed(0)}%)`);
    } else if (percentage < 50) {
      weaknesses.push(`${area.name}: ${area.score.toFixed(1)}/${area.max} (${percentage.toFixed(0)}%) - REQUIERE ATENCIÓN`);
    }
  });

  return { strengths, weaknesses };
}

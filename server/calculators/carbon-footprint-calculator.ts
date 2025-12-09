/**
 * Calculadora de Huella de Carbono SICREP
 * Basado en Manual Técnico ESG 2025
 *
 * Promedio Sistema: 4.2 kg CO₂e / embalaje
 * Metodología: ISO 14067:2018 (Huella de carbono de productos)
 */

export type MaterialType =
  | 'carton_corrugado'
  | 'plastico_hdpe'
  | 'plastico_pet'
  | 'plastico_ldpe'
  | 'madera'
  | 'metal_acero'
  | 'metal_aluminio'
  | 'vidrio'
  | 'papel'
  | 'carton_simple'
  | 'plastico_pp'
  | 'textil'
  | 'mixto';

export type TransportType =
  | 'camion_diesel'
  | 'camion_gas'
  | 'camion_electrico'
  | 'tren'
  | 'barco'
  | 'avion';

export interface CarbonFootprintInput {
  // Material
  material: MaterialType;
  weight: number; // kg
  isRecycled: boolean;
  recycledPercentage?: number; // 0-100

  // Transporte
  transport: TransportType;
  distanceKm: number;

  // Producción
  energySource?: 'coal' | 'natural_gas' | 'renewable' | 'grid_mix';

  // Fin de vida
  endOfLifeScenario?: 'landfill' | 'recycling' | 'incineration' | 'composting';
}

export interface CarbonFootprintResult {
  totalCO2e: number; // kg CO₂e
  breakdown: {
    material: number;
    production: number;
    transport: number;
    endOfLife: number;
  };
  comparison: {
    vsSystemAverage: number; // % diferencia vs 4.2 kg CO₂e
    vsIndustryBenchmark: number;
  };
  classification: 'excellent' | 'good' | 'average' | 'poor';
  recommendations: string[];
}

/**
 * Factores de emisión por material (kg CO₂e por kg de material)
 * Fuente: Base de datos Ecoinvent 3.8 + estudios LCA Chile
 */
const MATERIAL_EMISSION_FACTORS: Record<MaterialType, { virgin: number; recycled: number }> = {
  carton_corrugado: {
    virgin: 0.95,   // kg CO₂e/kg
    recycled: 0.65
  },
  carton_simple: {
    virgin: 0.85,
    recycled: 0.60
  },
  papel: {
    virgin: 1.20,
    recycled: 0.75
  },
  plastico_hdpe: {
    virgin: 1.90,
    recycled: 0.85
  },
  plastico_pet: {
    virgin: 3.40,
    recycled: 1.20
  },
  plastico_ldpe: {
    virgin: 2.10,
    recycled: 0.95
  },
  plastico_pp: {
    virgin: 2.40,
    recycled: 1.05
  },
  madera: {
    virgin: 0.45,   // Madera tiene captura de carbono
    recycled: 0.35
  },
  metal_acero: {
    virgin: 2.75,
    recycled: 0.95
  },
  metal_aluminio: {
    virgin: 11.50,  // Aluminio virgen muy intensivo
    recycled: 0.75
  },
  vidrio: {
    virgin: 0.85,
    recycled: 0.55
  },
  textil: {
    virgin: 5.50,
    recycled: 1.80
  },
  mixto: {
    virgin: 2.50,   // Promedio ponderado
    recycled: 1.40
  },
};

/**
 * Factores de emisión por transporte (kg CO₂e por tonelada-km)
 */
const TRANSPORT_EMISSION_FACTORS: Record<TransportType, number> = {
  camion_diesel: 0.062,    // kg CO₂e/t-km
  camion_gas: 0.048,
  camion_electrico: 0.008, // Con grid mix Chile
  tren: 0.028,
  barco: 0.010,
  avion: 0.602,            // Muy intensivo
};

/**
 * Factor de producción según fuente energética (multiplicador)
 */
const ENERGY_SOURCE_FACTORS = {
  coal: 1.35,
  natural_gas: 1.15,
  renewable: 0.65,
  grid_mix: 1.00, // Chile: ~35% renovable en 2025
};

/**
 * Factor de fin de vida (kg CO₂e por kg de material)
 */
const END_OF_LIFE_FACTORS: Record<string, number> = {
  landfill: 0.15,
  recycling: -0.25,      // Crédito por reciclaje
  incineration: 0.45,
  composting: -0.10,     // Crédito por compostaje
};

/**
 * Calcula la huella de carbono de un embalaje
 */
export function calculateCarbonFootprint(input: CarbonFootprintInput): CarbonFootprintResult {
  // 1. EMISIONES DEL MATERIAL
  const materialFactors = MATERIAL_EMISSION_FACTORS[input.material];
  const recycledPct = input.isRecycled ? (input.recycledPercentage || 100) / 100 : 0;
  const virginPct = 1 - recycledPct;

  const materialCO2e = input.weight * (
    materialFactors.virgin * virginPct +
    materialFactors.recycled * recycledPct
  );

  // 2. EMISIONES DE PRODUCCIÓN
  const energyFactor = ENERGY_SOURCE_FACTORS[input.energySource || 'grid_mix'];
  const productionCO2e = materialCO2e * 0.20 * energyFactor; // 20% adicional por procesamiento

  // 3. EMISIONES DE TRANSPORTE
  const transportFactor = TRANSPORT_EMISSION_FACTORS[input.transport];
  const weightInTonnes = input.weight / 1000;
  const transportCO2e = weightInTonnes * input.distanceKm * transportFactor;

  // 4. EMISIONES DE FIN DE VIDA
  const endOfLifeScenario = input.endOfLifeScenario || 'landfill';
  const endOfLifeFactor = END_OF_LIFE_FACTORS[endOfLifeScenario];
  const endOfLifeCO2e = input.weight * endOfLifeFactor;

  // TOTAL
  const totalCO2e = materialCO2e + productionCO2e + transportCO2e + endOfLifeCO2e;

  // COMPARACIÓN
  const SYSTEM_AVERAGE = 4.2; // kg CO₂e según manual ESG
  const vsSystemAverage = ((totalCO2e - SYSTEM_AVERAGE) / SYSTEM_AVERAGE) * 100;

  const INDUSTRY_BENCHMARK = getBenchmarkForMaterial(input.material);
  const vsIndustryBenchmark = ((totalCO2e - INDUSTRY_BENCHMARK) / INDUSTRY_BENCHMARK) * 100;

  // CLASIFICACIÓN
  let classification: 'excellent' | 'good' | 'average' | 'poor';
  if (totalCO2e <= SYSTEM_AVERAGE * 0.7) classification = 'excellent';
  else if (totalCO2e <= SYSTEM_AVERAGE) classification = 'good';
  else if (totalCO2e <= SYSTEM_AVERAGE * 1.3) classification = 'average';
  else classification = 'poor';

  // RECOMENDACIONES
  const recommendations = generateRecommendations(input, totalCO2e, {
    materialCO2e,
    productionCO2e,
    transportCO2e,
    endOfLifeCO2e,
  });

  return {
    totalCO2e: Number(totalCO2e.toFixed(3)),
    breakdown: {
      material: Number(materialCO2e.toFixed(3)),
      production: Number(productionCO2e.toFixed(3)),
      transport: Number(transportCO2e.toFixed(3)),
      endOfLife: Number(endOfLifeCO2e.toFixed(3)),
    },
    comparison: {
      vsSystemAverage: Number(vsSystemAverage.toFixed(1)),
      vsIndustryBenchmark: Number(vsIndustryBenchmark.toFixed(1)),
    },
    classification,
    recommendations,
  };
}

/**
 * Obtiene benchmark de industria por material
 */
function getBenchmarkForMaterial(material: MaterialType): number {
  const benchmarks: Record<MaterialType, number> = {
    carton_corrugado: 3.5,
    carton_simple: 3.2,
    papel: 4.0,
    plastico_hdpe: 5.5,
    plastico_pet: 7.8,
    plastico_ldpe: 6.0,
    plastico_pp: 6.5,
    madera: 2.5,
    metal_acero: 8.5,
    metal_aluminio: 25.0,
    vidrio: 4.2,
    textil: 12.0,
    mixto: 5.0,
  };
  return benchmarks[material];
}

/**
 * Genera recomendaciones personalizadas
 */
function generateRecommendations(
  input: CarbonFootprintInput,
  totalCO2e: number,
  breakdown: any
): string[] {
  const recommendations: string[] = [];

  // Material
  if (!input.isRecycled || (input.recycledPercentage || 0) < 50) {
    recommendations.push(
      `Aumentar contenido reciclado al 50%+ podría reducir ${(breakdown.materialCO2e * 0.3).toFixed(2)} kg CO₂e (${((breakdown.materialCO2e * 0.3 / totalCO2e) * 100).toFixed(0)}%)`
    );
  }

  // Transporte
  if (input.transport === 'camion_diesel' || input.transport === 'avion') {
    recommendations.push(
      'Considerar transporte por tren o camión eléctrico para reducir emisiones de logística'
    );
  }

  if (input.distanceKm > 500) {
    recommendations.push(
      `Distancia de ${input.distanceKm}km genera ${breakdown.transportCO2e.toFixed(2)} kg CO₂e. Evaluar proveedores locales (<200km)`
    );
  }

  // Energía
  if (!input.energySource || input.energySource === 'coal') {
    recommendations.push(
      'Exigir a proveedores certificación de energía renovable (reducción hasta 35%)'
    );
  }

  // Fin de vida
  if (input.endOfLifeScenario === 'landfill' || !input.endOfLifeScenario) {
    recommendations.push(
      'Implementar programa de reciclaje post-consumo para obtener créditos de carbono'
    );
  }

  // Material específico
  if (input.material.startsWith('plastico') && !input.isRecycled) {
    recommendations.push(
      'Plásticos vírgenes tienen alta huella. Evaluar alternativas biodegradables o 100% reciclado'
    );
  }

  if (input.material === 'metal_aluminio') {
    recommendations.push(
      'Aluminio virgen extremadamente intensivo (11.5 kg CO₂e/kg). CRÍTICO usar aluminio reciclado'
    );
  }

  // Objetivo Copper Mark
  const COPPER_MARK_TARGET = 3.5; // kg CO₂e target para 2026
  if (totalCO2e > COPPER_MARK_TARGET) {
    recommendations.push(
      `Para cumplir Copper Mark 2026, reducir ${(totalCO2e - COPPER_MARK_TARGET).toFixed(2)} kg CO₂e (${(((totalCO2e - COPPER_MARK_TARGET) / totalCO2e) * 100).toFixed(0)}%)`
    );
  }

  return recommendations.slice(0, 5); // Máximo 5 recomendaciones
}

/**
 * Calcula huella de carbono anual de un proveedor
 */
export interface AnnualCarbonFootprintInput {
  shipments: Array<{
    material: MaterialType;
    weight: number;
    transport: TransportType;
    distanceKm: number;
    date: Date;
  }>;
  energySource?: 'coal' | 'natural_gas' | 'renewable' | 'grid_mix';
}

export interface AnnualCarbonFootprintResult {
  totalAnnualCO2e: number;
  totalWeight: number;
  averageCO2ePerKg: number;
  monthlyBreakdown: Array<{
    month: string;
    co2e: number;
    weight: number;
  }>;
  materialBreakdown: Array<{
    material: MaterialType;
    co2e: number;
    percentage: number;
  }>;
  complianceStatus: {
    meetsREPTarget: boolean;
    meetsCopperMark: boolean;
    under300kg: boolean;
  };
}

export function calculateAnnualCarbonFootprint(
  input: AnnualCarbonFootprintInput
): AnnualCarbonFootprintResult {
  const results = input.shipments.map(shipment =>
    calculateCarbonFootprint({
      material: shipment.material,
      weight: shipment.weight,
      transport: shipment.transport,
      distanceKm: shipment.distanceKm,
      isRecycled: false, // Conservative estimate
      energySource: input.energySource,
    })
  );

  const totalAnnualCO2e = results.reduce((sum, r) => sum + r.totalCO2e, 0);
  const totalWeight = input.shipments.reduce((sum, s) => sum + s.weight, 0);
  const averageCO2ePerKg = totalWeight > 0 ? totalAnnualCO2e / totalWeight : 0;

  // Monthly breakdown
  const monthlyMap = new Map<string, { co2e: number; weight: number }>();
  input.shipments.forEach((shipment, idx) => {
    const month = shipment.date.toISOString().substring(0, 7); // YYYY-MM
    const existing = monthlyMap.get(month) || { co2e: 0, weight: 0 };
    monthlyMap.set(month, {
      co2e: existing.co2e + results[idx].totalCO2e,
      weight: existing.weight + shipment.weight,
    });
  });

  const monthlyBreakdown = Array.from(monthlyMap.entries()).map(([month, data]) => ({
    month,
    ...data,
  }));

  // Material breakdown
  const materialMap = new Map<MaterialType, number>();
  input.shipments.forEach((shipment, idx) => {
    const existing = materialMap.get(shipment.material) || 0;
    materialMap.set(shipment.material, existing + results[idx].totalCO2e);
  });

  const materialBreakdown = Array.from(materialMap.entries()).map(([material, co2e]) => ({
    material,
    co2e,
    percentage: (co2e / totalAnnualCO2e) * 100,
  }));

  // Compliance
  const under300kg = totalWeight < 300;
  const meetsREPTarget = under300kg; // <300kg están exentos
  const meetsCopperMark = averageCO2ePerKg <= 3.5; // Target Copper Mark 2026

  return {
    totalAnnualCO2e: Number(totalAnnualCO2e.toFixed(2)),
    totalWeight: Number(totalWeight.toFixed(2)),
    averageCO2ePerKg: Number(averageCO2ePerKg.toFixed(3)),
    monthlyBreakdown,
    materialBreakdown,
    complianceStatus: {
      meetsREPTarget,
      meetsCopperMark,
      under300kg,
    },
  };
}

export default {
  calculateCarbonFootprint,
  calculateAnnualCarbonFootprint,
};

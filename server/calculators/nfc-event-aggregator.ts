/**
 * Agregador de Eventos NFC para Cálculos SII/RETC
 *
 * Sistema que procesa eventos de validación NFC para generar
 * datos de cumplimiento normativo para:
 * - SII (Servicio de Impuestos Internos)
 * - RETC (Registro de Emisiones y Transferencias de Contaminantes)
 * - SMA (Superintendencia del Medio Ambiente)
 */

import type { MaterialType } from './carbon-footprint-calculator';

export interface NFCValidationEvent {
  eventId: string;
  tagUid: string;
  timestamp: Date;

  // Producto y lote
  batchId: string;
  productSku: string;
  productName: string;
  material: MaterialType;
  weight: number; // kg por unidad
  recycledContent: number; // 0-100%

  // Validación
  validatedBy: {
    clientId: string;
    clientName: string;
    location: {
      lat: number;
      lng: number;
      city: string;
      region: string;
    };
  };

  // Proveedor
  providerId: string;
  providerName: string;

  // Blockchain
  blockchainTx?: string;
}

export interface SIIComplianceMetrics {
  // Período
  period: {
    startDate: Date;
    endDate: Date;
    year: number;
  };

  // Proveedor
  provider: {
    id: string;
    name: string;
    rut: string;
  };

  // Volúmenes
  totalWeight: number; // kg total en circulación
  totalUnits: number; // unidades totales

  // Contenido reciclado
  recycledContent: {
    averagePercentage: number; // % promedio ponderado
    totalRecycledWeight: number; // kg de material reciclado
    totalVirginWeight: number; // kg de material virgen
  };

  // Distribución por material
  materialBreakdown: Array<{
    material: MaterialType;
    weight: number;
    units: number;
    percentage: number;
  }>;

  // Distribución geográfica
  geographicDistribution: Array<{
    region: string;
    weight: number;
    units: number;
    percentage: number;
  }>;

  // Validaciones
  totalValidations: number;
  uniqueClients: number;
  validationsByMonth: Array<{
    month: string;
    count: number;
    weight: number;
  }>;

  // Cumplimiento normativo
  compliance: {
    // Ley REP - Exención <300kg
    under300kg: boolean;
    exemptFromREP: boolean;

    // RETC - Obligación de declarar
    requiresRETCDeclaration: boolean;

    // Metas de reciclaje (según material)
    meetsRecyclingTargets: boolean;
    recyclingTargetPercentage: number;
    actualRecyclingPercentage: number;
  };

  // Trazabilidad blockchain
  blockchain: {
    totalTransactions: number;
    verified: boolean;
    firstTx: string;
    latestTx: string;
  };
}

export interface RETCDeclarationData {
  // Información del establecimiento
  establishment: {
    rut: string;
    name: string;
    address: string;
    comuna: string;
    region: string;
  };

  // Período de declaración
  period: {
    year: number;
    semester?: 1 | 2; // RETC se declara semestralmente
  };

  // Materiales gestionados (según D.S. 1/2013)
  materials: Array<{
    code: string; // Código RETC (ej: "07.01 - Envases y embalajes")
    description: string;
    type: 'PELIGROSO' | 'NO_PELIGROSO';

    // Cantidades (en toneladas)
    generated: number; // Generado
    recovered: number; // Valorizado
    disposed: number; // Eliminado

    // Destinos
    destinations: Array<{
      facility: string;
      rut: string;
      quantity: number;
      operation: 'RECICLAJE' | 'REUTILIZACION' | 'DISPOSICION_FINAL';
    }>;
  }>;

  // Emisiones asociadas (si aplica)
  emissions?: {
    co2e: number; // toneladas CO2e
    source: 'TRANSPORTE' | 'PROCESAMIENTO' | 'DISPOSICION';
  };

  // Responsable de la declaración
  declarant: {
    name: string;
    rut: string;
    role: string;
    email: string;
    phone: string;
  };

  // Verificación
  verified: boolean;
  verificationDate?: Date;
  blockchainProof: string;
}

/**
 * Agrega eventos NFC y calcula métricas de cumplimiento SII
 */
export function aggregateNFCEvents(
  events: NFCValidationEvent[],
  providerId: string,
  startDate: Date,
  endDate: Date
): SIIComplianceMetrics {
  // Filtrar eventos del período y proveedor
  const filteredEvents = events.filter(
    e => e.providerId === providerId &&
         e.timestamp >= startDate &&
         e.timestamp <= endDate
  );

  if (filteredEvents.length === 0) {
    throw new Error(`No se encontraron eventos para proveedor ${providerId} en el período especificado`);
  }

  // Información del proveedor (del primer evento)
  const firstEvent = filteredEvents[0];
  const provider = {
    id: firstEvent.providerId,
    name: firstEvent.providerName,
    rut: '', // TODO: Obtener de BD
  };

  // 1. VOLÚMENES TOTALES
  const totalWeight = filteredEvents.reduce((sum, e) => sum + e.weight, 0);
  const totalUnits = filteredEvents.length;

  // 2. CONTENIDO RECICLADO
  let totalRecycledWeight = 0;
  let totalVirginWeight = 0;

  filteredEvents.forEach(e => {
    const recycledWeight = e.weight * (e.recycledContent / 100);
    const virginWeight = e.weight * (1 - e.recycledContent / 100);
    totalRecycledWeight += recycledWeight;
    totalVirginWeight += virginWeight;
  });

  const averageRecycledPercentage = (totalRecycledWeight / totalWeight) * 100;

  // 3. DISTRIBUCIÓN POR MATERIAL
  const materialMap = new Map<MaterialType, { weight: number; units: number }>();

  filteredEvents.forEach(e => {
    const existing = materialMap.get(e.material) || { weight: 0, units: 0 };
    materialMap.set(e.material, {
      weight: existing.weight + e.weight,
      units: existing.units + 1,
    });
  });

  const materialBreakdown = Array.from(materialMap.entries()).map(([material, data]) => ({
    material,
    weight: data.weight,
    units: data.units,
    percentage: (data.weight / totalWeight) * 100,
  }));

  // 4. DISTRIBUCIÓN GEOGRÁFICA
  const regionMap = new Map<string, { weight: number; units: number }>();

  filteredEvents.forEach(e => {
    const region = e.validatedBy.location.region;
    const existing = regionMap.get(region) || { weight: 0, units: 0 };
    regionMap.set(region, {
      weight: existing.weight + e.weight,
      units: existing.units + 1,
    });
  });

  const geographicDistribution = Array.from(regionMap.entries()).map(([region, data]) => ({
    region,
    weight: data.weight,
    units: data.units,
    percentage: (data.weight / totalWeight) * 100,
  }));

  // 5. VALIDACIONES
  const totalValidations = filteredEvents.length;
  const uniqueClients = new Set(filteredEvents.map(e => e.validatedBy.clientId)).size;

  // Validaciones por mes
  const monthMap = new Map<string, { count: number; weight: number }>();

  filteredEvents.forEach(e => {
    const month = e.timestamp.toISOString().substring(0, 7); // YYYY-MM
    const existing = monthMap.get(month) || { count: 0, weight: 0 };
    monthMap.set(month, {
      count: existing.count + 1,
      weight: existing.weight + e.weight,
    });
  });

  const validationsByMonth = Array.from(monthMap.entries()).map(([month, data]) => ({
    month,
    ...data,
  }));

  // 6. CUMPLIMIENTO NORMATIVO

  // Exención <300kg (Art. 25 Ley REP)
  const totalWeightTons = totalWeight / 1000;
  const under300kg = totalWeightTons < 0.3; // 300kg = 0.3 toneladas
  const exemptFromREP = under300kg;

  // RETC: Obligatorio declarar si ≥2 ton/año de residuos
  const requiresRETCDeclaration = totalWeightTons >= 2;

  // Metas de reciclaje según tipo de material (Decreto Supremo 12/2020)
  const recyclingTargets: Record<string, number> = {
    // Cartones y papeles: 80% al 2026
    carton_corrugado: 80,
    carton_simple: 80,
    papel: 80,

    // Plásticos: 45% al 2030
    plastico_hdpe: 45,
    plastico_pet: 45,
    plastico_ldpe: 45,
    plastico_pp: 45,

    // Otros
    madera: 60,
    metal_acero: 70,
    metal_aluminio: 75,
    vidrio: 65,
    textil: 40,
    mixto: 50,
  };

  // Calcular meta ponderada según materiales usados
  let weightedTarget = 0;
  materialBreakdown.forEach(m => {
    const target = recyclingTargets[m.material] || 50;
    weightedTarget += target * (m.weight / totalWeight);
  });

  const meetsRecyclingTargets = averageRecycledPercentage >= weightedTarget;

  // 7. BLOCKCHAIN
  const blockchainTxs = filteredEvents
    .filter(e => e.blockchainTx)
    .map(e => e.blockchainTx!);

  const blockchain = {
    totalTransactions: blockchainTxs.length,
    verified: blockchainTxs.length > 0,
    firstTx: blockchainTxs[0] || '',
    latestTx: blockchainTxs[blockchainTxs.length - 1] || '',
  };

  // RESULTADO
  return {
    period: {
      startDate,
      endDate,
      year: startDate.getFullYear(),
    },
    provider,
    totalWeight: Number(totalWeight.toFixed(2)),
    totalUnits,
    recycledContent: {
      averagePercentage: Number(averageRecycledPercentage.toFixed(1)),
      totalRecycledWeight: Number(totalRecycledWeight.toFixed(2)),
      totalVirginWeight: Number(totalVirginWeight.toFixed(2)),
    },
    materialBreakdown: materialBreakdown.map(m => ({
      ...m,
      weight: Number(m.weight.toFixed(2)),
      percentage: Number(m.percentage.toFixed(1)),
    })),
    geographicDistribution: geographicDistribution.map(g => ({
      ...g,
      weight: Number(g.weight.toFixed(2)),
      percentage: Number(g.percentage.toFixed(1)),
    })),
    totalValidations,
    uniqueClients,
    validationsByMonth,
    compliance: {
      under300kg,
      exemptFromREP,
      requiresRETCDeclaration,
      meetsRecyclingTargets,
      recyclingTargetPercentage: Number(weightedTarget.toFixed(1)),
      actualRecyclingPercentage: Number(averageRecycledPercentage.toFixed(1)),
    },
    blockchain,
  };
}

/**
 * Genera datos para declaración RETC
 */
export function generateRETCDeclaration(
  metrics: SIIComplianceMetrics,
  establishmentInfo: {
    rut: string;
    name: string;
    address: string;
    comuna: string;
    region: string;
  },
  declarantInfo: {
    name: string;
    rut: string;
    role: string;
    email: string;
    phone: string;
  },
  semester?: 1 | 2
): RETCDeclarationData {
  // Convertir materiales a códigos RETC
  const retcMaterials = metrics.materialBreakdown.map(m => {
    const retcCode = mapMaterialToRETCCode(m.material);
    const weightTons = m.weight / 1000;

    // Calcular cantidades según contenido reciclado
    const recycledPct = metrics.recycledContent.averagePercentage / 100;
    const recovered = weightTons * recycledPct;
    const disposed = weightTons * (1 - recycledPct);

    return {
      code: retcCode,
      description: getMaterialDescription(m.material),
      type: 'NO_PELIGROSO' as const,
      generated: Number(weightTons.toFixed(3)),
      recovered: Number(recovered.toFixed(3)),
      disposed: Number(disposed.toFixed(3)),
      destinations: [
        {
          facility: 'Planta de Reciclaje Certificada',
          rut: '76.XXX.XXX-X', // TODO: Obtener de BD
          quantity: Number(recovered.toFixed(3)),
          operation: 'RECICLAJE' as const,
        }
      ],
    };
  });

  return {
    establishment: establishmentInfo,
    period: {
      year: metrics.period.year,
      semester,
    },
    materials: retcMaterials,
    emissions: {
      co2e: Number((metrics.totalWeight * 0.005).toFixed(3)), // Estimado conservador
      source: 'TRANSPORTE',
    },
    declarant: declarantInfo,
    verified: metrics.blockchain.verified,
    verificationDate: new Date(),
    blockchainProof: metrics.blockchain.latestTx,
  };
}

/**
 * Mapea MaterialType a código RETC
 */
function mapMaterialToRETCCode(material: MaterialType): string {
  const mapping: Record<MaterialType, string> = {
    carton_corrugado: '07.01.01',
    carton_simple: '07.01.01',
    papel: '07.01.02',
    plastico_hdpe: '07.02.01',
    plastico_pet: '07.02.02',
    plastico_ldpe: '07.02.03',
    plastico_pp: '07.02.04',
    madera: '07.03.01',
    metal_acero: '07.04.01',
    metal_aluminio: '07.04.02',
    vidrio: '07.05.01',
    textil: '07.06.01',
    mixto: '07.99.99',
  };
  return mapping[material] || '07.99.99';
}

/**
 * Obtiene descripción legible del material
 */
function getMaterialDescription(material: MaterialType): string {
  const descriptions: Record<MaterialType, string> = {
    carton_corrugado: 'Cartón corrugado para embalajes',
    carton_simple: 'Cartón simple',
    papel: 'Papel y productos de papel',
    plastico_hdpe: 'Plástico HDPE (Polietileno alta densidad)',
    plastico_pet: 'Plástico PET (Polietileno tereftalato)',
    plastico_ldpe: 'Plástico LDPE (Polietileno baja densidad)',
    plastico_pp: 'Plástico PP (Polipropileno)',
    madera: 'Madera y productos de madera',
    metal_acero: 'Acero y derivados',
    metal_aluminio: 'Aluminio y aleaciones',
    vidrio: 'Vidrio',
    textil: 'Textiles',
    mixto: 'Materiales mixtos',
  };
  return descriptions[material] || 'Material no especificado';
}

/**
 * Calcula cumplimiento de metas REP anuales
 */
export function calculateREPTargetCompliance(
  metrics: SIIComplianceMetrics,
  targetYear: number = 2026
): {
  compliant: boolean;
  targetPercentage: number;
  actualPercentage: number;
  gap: number;
  recommendations: string[];
} {
  // Metas según D.S. 12/2020 modificado por D.S. 8/2023
  const targets: Record<number, number> = {
    2023: 50,
    2024: 60,
    2025: 70,
    2026: 80,
    2027: 85,
    2028: 90,
  };

  const targetPercentage = targets[targetYear] || 80;
  const actualPercentage = metrics.recycledContent.averagePercentage;
  const gap = targetPercentage - actualPercentage;
  const compliant = gap <= 0;

  const recommendations: string[] = [];

  if (!compliant) {
    recommendations.push(
      `Aumentar contenido reciclado en ${gap.toFixed(1)}% para cumplir meta ${targetYear}`
    );

    // Recomendaciones específicas por material
    metrics.materialBreakdown.forEach(m => {
      if (m.percentage > 20) { // Si representa >20% del volumen
        recommendations.push(
          `Priorizar aumento de reciclado en ${m.material} (${m.percentage.toFixed(0)}% del volumen)`
        );
      }
    });

    recommendations.push(
      'Certificar proveedores con >80% contenido reciclado certificado'
    );

    recommendations.push(
      `Implementar programa take-back para recuperación post-consumo`
    );
  }

  return {
    compliant,
    targetPercentage,
    actualPercentage,
    gap: Number(gap.toFixed(1)),
    recommendations: recommendations.slice(0, 5),
  };
}

export default {
  aggregateNFCEvents,
  generateRETCDeclaration,
  calculateREPTargetCompliance,
};

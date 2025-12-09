/**
 * Generador de Reportes SII/RETC
 *
 * Sistema integrado que genera declaraciones oficiales basadas en:
 * - Datos del SII (API o upload manual)
 * - Eventos NFC de trazabilidad
 * - Datos laborales
 * - Emisiones y residuos
 *
 * Cumple con:
 * - Formato F29 (Declaración mensual IVA)
 * - Formato F50 (Declaración anual Renta)
 * - RETC (Declaración semestral residuos)
 * - REP (Declaración anual reciclaje)
 */

import type {
  SIIComplianceMetrics,
  RETCDeclarationData,
  NFCValidationEvent,
} from '../calculators/nfc-event-aggregator';
import { aggregateNFCEvents, generateRETCDeclaration } from '../calculators/nfc-event-aggregator';

// ============================================================================
// INTEGRACIÓN CON SII
// ============================================================================

export interface SIIConnectionConfig {
  mode: 'api' | 'upload' | 'hybrid';

  // API Connection (cuando mode = 'api' o 'hybrid')
  apiCredentials?: {
    rut: string;
    password: string;
    certificateP12?: string; // Certificado digital SII
    environment: 'production' | 'certification'; // maullin.sii.cl vs palena.sii.cl
  };

  // Upload manual (cuando mode = 'upload' o 'hybrid')
  uploadedData?: {
    f29Data?: F29MonthlyData[];
    f50Data?: F50AnnualData;
    laborData?: LaborData;
    customsData?: CustomsData[];
  };
}

export interface F29MonthlyData {
  // Datos del Formulario 29 (Declaración mensual IVA)
  period: { year: number; month: number };
  rut: string;

  // Ventas y servicios
  sales: {
    taxableSales: number; // Ventas afectas
    exemptSales: number; // Ventas exentas
    exports: number; // Exportaciones
    totalInvoiced: number; // Total facturado
  };

  // IVA
  vat: {
    debito: number; // IVA débito fiscal
    credito: number; // IVA crédito fiscal
    toPay: number; // IVA a pagar (o recuperar si negativo)
  };

  // PPM (Pagos Provisionales Mensuales)
  ppm: {
    amount: number;
    basis: number; // Base para cálculo
  };

  // Retenciones
  withholdings?: {
    type: string;
    amount: number;
  }[];
}

export interface F50AnnualData {
  // Datos del Formulario 50 (Declaración anual Renta)
  year: number;
  rut: string;

  // Ingresos
  income: {
    operatingRevenue: number; // Ingresos de explotación
    nonOperatingRevenue: number; // Ingresos no operacionales
    totalIncome: number;
  };

  // Costos y gastos
  costs: {
    directCosts: number; // Costo de ventas
    administrativeExpenses: number; // Gastos administración
    salesExpenses: number; // Gastos de venta
    financialExpenses: number; // Gastos financieros
    totalCosts: number;
  };

  // Resultado
  result: {
    operatingProfit: number; // Resultado operacional
    netProfit: number; // Utilidad líquida
    taxableIncome: number; // Renta líquida imponible
  };

  // Impuestos
  taxes: {
    firstCategoryTax: number; // Impuesto Primera Categoría
    ppmCredits: number; // Crédito por PPM pagados
    finalTax: number; // Impuesto a pagar/recuperar
  };

  // Activos (para cálculo capital propio)
  assets?: {
    fixedAssets: number;
    currentAssets: number;
    totalAssets: number;
  };
}

export interface LaborData {
  // Datos laborales para declaraciones (de previred.com)
  period: { year: number; month: number };
  rut: string;

  // Nómina
  employees: Array<{
    rut: string;
    name: string;
    position: string;
    salary: number;
    startDate: Date;
    endDate?: Date;
  }>;

  // Resumen
  summary: {
    totalEmployees: number;
    totalWages: number; // Total remuneraciones imponibles
    totalContributions: number; // Total cotizaciones previsionales
  };

  // Seguridad y salud ocupacional
  occupationalSafety?: {
    accidents: number;
    lostDays: number;
    trainingHours: number;
  };
}

export interface CustomsData {
  // Datos de importaciones/exportaciones (de Aduana)
  declarationNumber: string;
  date: Date;
  type: 'IMPORT' | 'EXPORT';

  // Producto
  product: {
    description: string;
    hsCode: string; // Código arancelario
    quantity: number;
    unit: string;
    weightKg: number;
  };

  // Valores
  values: {
    cifValue: number; // Valor CIF (USD)
    fobValue: number; // Valor FOB (USD)
    freight: number;
    insurance: number;
    customsDuties: number; // Derechos aduaneros
  };

  // Origen/destino
  origin?: string; // País de origen (importación)
  destination?: string; // País de destino (exportación)
}

// ============================================================================
// GENERADOR DE REPORTES INTEGRADOS
// ============================================================================

export interface IntegratedReportInput {
  // Proveedor
  provider: {
    id: string;
    rut: string;
    name: string;
    legalAddress: string;
    comuna: string;
    region: string;
    activityCode: string; // Código actividad económica
  };

  // Período
  period: {
    startDate: Date;
    endDate: Date;
    type: 'MONTHLY' | 'QUARTERLY' | 'SEMESTER' | 'ANNUAL';
  };

  // Datos de entrada
  nfcEvents: NFCValidationEvent[];
  siiConnection: SIIConnectionConfig;

  // Responsable
  declarant: {
    name: string;
    rut: string;
    role: string;
    email: string;
    phone: string;
  };
}

export interface IntegratedReportOutput {
  // Identificación
  reportId: string;
  generatedAt: Date;
  provider: IntegratedReportInput['provider'];
  period: IntegratedReportInput['period'];

  // Métricas de trazabilidad (desde NFC)
  traceability: SIIComplianceMetrics;

  // Datos financieros (desde SII)
  financialData: {
    monthlyReports: F29MonthlyData[];
    annualReport?: F50AnnualData;

    // KPIs calculados
    kpis: {
      totalRevenue: number;
      averageMonthlyRevenue: number;
      profitMargin: number; // %
      effectiveTaxRate: number; // %
      revenueGrowth: number; // % vs período anterior
    };
  };

  // Datos laborales
  laborData?: {
    reports: LaborData[];
    kpis: {
      averageEmployees: number;
      totalWagesYear: number;
      averageSalary: number;
      turnoverRate: number; // %
      accidentRate: number; // por cada 100 trabajadores
    };
  };

  // Comercio exterior
  customsData?: {
    imports: CustomsData[];
    exports: CustomsData[];
    kpis: {
      totalImportsUSD: number;
      totalExportsUSD: number;
      tradeBalance: number; // Exportaciones - Importaciones
      mainProducts: string[];
    };
  };

  // Cumplimiento normativo (análisis cruzado)
  compliance: {
    // REP
    rep: {
      status: 'COMPLIANT' | 'NON_COMPLIANT' | 'EXEMPT';
      reason: string;
      recyclingPercentage: number;
      targetPercentage: number;
    };

    // RETC
    retc: {
      required: boolean;
      declaration?: RETCDeclarationData;
      status: 'SUBMITTED' | 'PENDING' | 'NOT_REQUIRED';
    };

    // Laboral
    labor?: {
      previredUpToDate: boolean;
      noAccidents: boolean;
      compliancePercentage: number;
    };

    // Tributario
    tax: {
      f29UpToDate: boolean;
      f50UpToDate: boolean;
      noPendingDebts: boolean;
      compliancePercentage: number;
    };
  };

  // Análisis de consistencia (cross-validation)
  consistencyAnalysis: {
    valid: boolean;
    checks: Array<{
      check: string;
      passed: boolean;
      details: string;
    }>;
    warnings: string[];
  };

  // Recomendaciones
  recommendations: string[];

  // Blockchain
  blockchainProof: {
    txHash: string;
    timestamp: Date;
    verificationUrl: string;
  };
}

/**
 * Genera reporte integrado SII/RETC con datos de múltiples fuentes
 */
export async function generateIntegratedReport(
  input: IntegratedReportInput
): Promise<IntegratedReportOutput> {
  const reportId = `REP-${input.provider.rut}-${Date.now()}`;

  // 1. PROCESAR EVENTOS NFC
  const traceability = aggregateNFCEvents(
    input.nfcEvents,
    input.provider.id,
    input.period.startDate,
    input.period.endDate
  );

  // 2. OBTENER DATOS FINANCIEROS DEL SII
  const financialData = await fetchSIIFinancialData(input);

  // 3. OBTENER DATOS LABORALES
  const laborData = await fetchLaborData(input);

  // 4. OBTENER DATOS DE ADUANA
  const customsData = await fetchCustomsData(input);

  // 5. EVALUAR CUMPLIMIENTO NORMATIVO
  const compliance = evaluateCompliance(
    traceability,
    financialData,
    laborData,
    input
  );

  // 6. ANÁLISIS DE CONSISTENCIA (cross-validation)
  const consistencyAnalysis = performConsistencyChecks(
    traceability,
    financialData,
    laborData,
    customsData
  );

  // 7. GENERAR RECOMENDACIONES
  const recommendations = generateRecommendations(
    traceability,
    compliance,
    consistencyAnalysis
  );

  // 8. REGISTRAR EN BLOCKCHAIN
  const blockchainProof = await registerInBlockchain({
    reportId,
    traceability,
    financialData,
    compliance,
  });

  return {
    reportId,
    generatedAt: new Date(),
    provider: input.provider,
    period: input.period,
    traceability,
    financialData,
    laborData,
    customsData,
    compliance,
    consistencyAnalysis,
    recommendations,
    blockchainProof,
  };
}

/**
 * Obtiene datos financieros del SII (API o upload)
 */
async function fetchSIIFinancialData(
  input: IntegratedReportInput
): Promise<IntegratedReportOutput['financialData']> {
  const { siiConnection, period, provider } = input;

  let monthlyReports: F29MonthlyData[] = [];
  let annualReport: F50AnnualData | undefined;

  if (siiConnection.mode === 'api' || siiConnection.mode === 'hybrid') {
    // OPCIÓN 1: Conectar a API del SII
    try {
      const siiClient = await connectToSII(siiConnection.apiCredentials!);

      // Obtener F29 de cada mes del período
      const startMonth = period.startDate.getMonth() + 1;
      const endMonth = period.endDate.getMonth() + 1;
      const year = period.startDate.getFullYear();

      for (let month = startMonth; month <= endMonth; month++) {
        const f29 = await siiClient.getF29(provider.rut, year, month);
        monthlyReports.push(f29);
      }

      // Obtener F50 si el período incluye año completo
      if (period.type === 'ANNUAL') {
        annualReport = await siiClient.getF50(provider.rut, year);
      }
    } catch (error) {
      console.error('Error conectando a SII API:', error);
      // Fallback a datos subidos
      if (siiConnection.mode === 'hybrid' && siiConnection.uploadedData) {
        monthlyReports = siiConnection.uploadedData.f29Data || [];
        annualReport = siiConnection.uploadedData.f50Data;
      }
    }
  } else if (siiConnection.mode === 'upload') {
    // OPCIÓN 2: Usar datos subidos manualmente
    monthlyReports = siiConnection.uploadedData?.f29Data || [];
    annualReport = siiConnection.uploadedData?.f50Data;
  }

  // Calcular KPIs
  const totalRevenue = monthlyReports.reduce(
    (sum, m) => sum + m.sales.totalInvoiced,
    0
  );
  const averageMonthlyRevenue = totalRevenue / monthlyReports.length;

  const profitMargin = annualReport
    ? (annualReport.result.netProfit / annualReport.income.totalIncome) * 100
    : 0;

  const effectiveTaxRate = annualReport
    ? (annualReport.taxes.finalTax / annualReport.result.taxableIncome) * 100
    : 0;

  // TODO: Calcular growth comparando con período anterior
  const revenueGrowth = 0;

  return {
    monthlyReports,
    annualReport,
    kpis: {
      totalRevenue: Number(totalRevenue.toFixed(2)),
      averageMonthlyRevenue: Number(averageMonthlyRevenue.toFixed(2)),
      profitMargin: Number(profitMargin.toFixed(1)),
      effectiveTaxRate: Number(effectiveTaxRate.toFixed(1)),
      revenueGrowth: Number(revenueGrowth.toFixed(1)),
    },
  };
}

/**
 * Obtiene datos laborales (Previred u otros)
 */
async function fetchLaborData(
  input: IntegratedReportInput
): Promise<IntegratedReportOutput['laborData'] | undefined> {
  const { siiConnection, period } = input;

  if (!siiConnection.uploadedData?.laborData) {
    return undefined;
  }

  const reports = siiConnection.uploadedData.laborData
    ? [siiConnection.uploadedData.laborData]
    : [];

  if (reports.length === 0) return undefined;

  // Calcular KPIs laborales
  const totalEmployees = reports.reduce(
    (sum, r) => sum + r.summary.totalEmployees,
    0
  );
  const averageEmployees = totalEmployees / reports.length;

  const totalWagesYear = reports.reduce(
    (sum, r) => sum + r.summary.totalWages,
    0
  );

  const averageSalary = totalWagesYear / totalEmployees;

  // TODO: Calcular turnover comparando períodos
  const turnoverRate = 0;

  const accidentRate = reports.reduce(
    (sum, r) => sum + (r.occupationalSafety?.accidents || 0),
    0
  );

  return {
    reports,
    kpis: {
      averageEmployees: Number(averageEmployees.toFixed(0)),
      totalWagesYear: Number(totalWagesYear.toFixed(2)),
      averageSalary: Number(averageSalary.toFixed(2)),
      turnoverRate: Number(turnoverRate.toFixed(1)),
      accidentRate: Number(accidentRate.toFixed(2)),
    },
  };
}

/**
 * Obtiene datos de comercio exterior (Aduana)
 */
async function fetchCustomsData(
  input: IntegratedReportInput
): Promise<IntegratedReportOutput['customsData'] | undefined> {
  const { siiConnection } = input;

  if (!siiConnection.uploadedData?.customsData) {
    return undefined;
  }

  const allData = siiConnection.uploadedData.customsData;
  const imports = allData.filter(d => d.type === 'IMPORT');
  const exports = allData.filter(d => d.type === 'EXPORT');

  const totalImportsUSD = imports.reduce((sum, i) => sum + i.values.cifValue, 0);
  const totalExportsUSD = exports.reduce((sum, e) => sum + e.values.fobValue, 0);
  const tradeBalance = totalExportsUSD - totalImportsUSD;

  // Productos principales
  const productCounts = new Map<string, number>();
  allData.forEach(d => {
    const count = productCounts.get(d.product.hsCode) || 0;
    productCounts.set(d.product.hsCode, count + 1);
  });

  const mainProducts = Array.from(productCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([code]) => code);

  return {
    imports,
    exports,
    kpis: {
      totalImportsUSD: Number(totalImportsUSD.toFixed(2)),
      totalExportsUSD: Number(totalExportsUSD.toFixed(2)),
      tradeBalance: Number(tradeBalance.toFixed(2)),
      mainProducts,
    },
  };
}

/**
 * Evalúa cumplimiento normativo integral
 */
function evaluateCompliance(
  traceability: SIIComplianceMetrics,
  financialData: IntegratedReportOutput['financialData'],
  laborData: IntegratedReportOutput['laborData'],
  input: IntegratedReportInput
): IntegratedReportOutput['compliance'] {
  // REP
  const repStatus = traceability.compliance.exemptFromREP
    ? 'EXEMPT'
    : traceability.compliance.meetsRecyclingTargets
    ? 'COMPLIANT'
    : 'NON_COMPLIANT';

  const repReason = traceability.compliance.exemptFromREP
    ? 'Exento por volumen <300kg/año'
    : traceability.compliance.meetsRecyclingTargets
    ? 'Cumple meta de reciclaje'
    : `No cumple meta (${traceability.compliance.actualRecyclingPercentage}% vs ${traceability.compliance.recyclingTargetPercentage}% requerido)`;

  // RETC
  const retcRequired = traceability.compliance.requiresRETCDeclaration;
  let retcDeclaration: RETCDeclarationData | undefined;
  let retcStatus: 'SUBMITTED' | 'PENDING' | 'NOT_REQUIRED' = 'NOT_REQUIRED';

  if (retcRequired) {
    retcDeclaration = generateRETCDeclaration(
      traceability,
      {
        rut: input.provider.rut,
        name: input.provider.name,
        address: input.provider.legalAddress,
        comuna: input.provider.comuna,
        region: input.provider.region,
      },
      input.declarant
    );
    retcStatus = 'PENDING'; // Asumimos que debe ser enviada
  }

  // Laboral
  const labor = laborData
    ? {
        previredUpToDate: true, // TODO: Verificar estado real
        noAccidents: (laborData.kpis.accidentRate === 0),
        compliancePercentage: 100,
      }
    : undefined;

  // Tributario
  const f29UpToDate = financialData.monthlyReports.length > 0;
  const f50UpToDate = !!financialData.annualReport;
  const noPendingDebts = true; // TODO: Verificar en SII

  const taxChecks = [f29UpToDate, f50UpToDate, noPendingDebts];
  const taxCompliance = (taxChecks.filter(c => c).length / taxChecks.length) * 100;

  return {
    rep: {
      status: repStatus,
      reason: repReason,
      recyclingPercentage: traceability.compliance.actualRecyclingPercentage,
      targetPercentage: traceability.compliance.recyclingTargetPercentage,
    },
    retc: {
      required: retcRequired,
      declaration: retcDeclaration,
      status: retcStatus,
    },
    labor,
    tax: {
      f29UpToDate,
      f50UpToDate,
      noPendingDebts,
      compliancePercentage: Number(taxCompliance.toFixed(0)),
    },
  };
}

/**
 * Realiza verificación cruzada de consistencia entre fuentes de datos
 */
function performConsistencyChecks(
  traceability: SIIComplianceMetrics,
  financialData: IntegratedReportOutput['financialData'],
  laborData: IntegratedReportOutput['laborData'],
  customsData: IntegratedReportOutput['customsData']
): IntegratedReportOutput['consistencyAnalysis'] {
  const checks: Array<{
    check: string;
    passed: boolean;
    details: string;
  }> = [];

  const warnings: string[] = [];

  // Check 1: Ingresos vs Validaciones NFC
  // Si hay muchas validaciones NFC pero pocos ingresos, puede haber inconsistencia
  const revenuePerValidation =
    financialData.kpis.totalRevenue / traceability.totalValidations;

  const revenueCheck = revenuePerValidation > 0 && revenuePerValidation < 1000000;
  checks.push({
    check: 'Consistencia ingresos vs validaciones',
    passed: revenueCheck,
    details: `${financialData.kpis.totalRevenue.toLocaleString('es-CL')} CLP / ${
      traceability.totalValidations
    } validaciones = ${revenuePerValidation.toFixed(2)} CLP/validación`,
  });

  if (!revenueCheck) {
    warnings.push(
      `Ingresos declarados (${financialData.kpis.totalRevenue.toLocaleString(
        'es-CL'
      )} CLP) no consistentes con ${
        traceability.totalValidations
      } validaciones NFC`
    );
  }

  // Check 2: Peso total vs Ingresos
  // Verificar que el peso total sea razonable para los ingresos
  const kgPerCLP = traceability.totalWeight / financialData.kpis.totalRevenue;
  const weightCheck = kgPerCLP > 0.001 && kgPerCLP < 1;

  checks.push({
    check: 'Consistencia peso vs ingresos',
    passed: weightCheck,
    details: `${traceability.totalWeight} kg para ${financialData.kpis.totalRevenue.toLocaleString(
      'es-CL'
    )} CLP = ${(kgPerCLP * 1000).toFixed(3)} kg/1000 CLP`,
  });

  // Check 3: Empleados vs Volumen
  if (laborData) {
    const kgPerEmployee = traceability.totalWeight / laborData.kpis.averageEmployees;
    const employeeCheck = kgPerEmployee > 100 && kgPerEmployee < 100000;

    checks.push({
      check: 'Consistencia empleados vs volumen',
      passed: employeeCheck,
      details: `${traceability.totalWeight} kg / ${
        laborData.kpis.averageEmployees
      } empleados = ${kgPerEmployee.toFixed(0)} kg/empleado`,
    });

    if (!employeeCheck) {
      warnings.push(
        `Productividad inusual: ${kgPerEmployee.toFixed(0)} kg por empleado`
      );
    }
  }

  // Check 4: Blockchain verificable
  const blockchainCheck = traceability.blockchain.verified;
  checks.push({
    check: 'Trazabilidad blockchain verificable',
    passed: blockchainCheck,
    details: blockchainCheck
      ? `${traceability.blockchain.totalTransactions} transacciones verificadas`
      : 'No hay transacciones blockchain registradas',
  });

  if (!blockchainCheck) {
    warnings.push('Falta verificación blockchain para trazabilidad completa');
  }

  const allPassed = checks.every(c => c.passed);

  return {
    valid: allPassed,
    checks,
    warnings,
  };
}

/**
 * Genera recomendaciones basadas en análisis integral
 */
function generateRecommendations(
  traceability: SIIComplianceMetrics,
  compliance: IntegratedReportOutput['compliance'],
  consistency: IntegratedReportOutput['consistencyAnalysis']
): string[] {
  const recommendations: string[] = [];

  // REP
  if (compliance.rep.status === 'NON_COMPLIANT') {
    recommendations.push(
      `⚠️ URGENTE: Aumentar contenido reciclado ${(
        compliance.rep.targetPercentage - compliance.rep.recyclingPercentage
      ).toFixed(1)}% para cumplir REP`
    );
  }

  // RETC
  if (compliance.retc.required && compliance.retc.status === 'PENDING') {
    recommendations.push(
      '📋 Declaración RETC pendiente - Debe presentarse antes de fin de semestre'
    );
  }

  // Blockchain
  if (!traceability.blockchain.verified) {
    recommendations.push(
      '🔗 Registrar certificados en blockchain para máxima trazabilidad'
    );
  }

  // Consistency warnings
  consistency.warnings.forEach(w => {
    recommendations.push(`⚠️ ${w}`);
  });

  // Oportunidades de mejora
  if (traceability.totalValidations < 100) {
    recommendations.push(
      '📱 Promover uso de validación NFC entre clientes (solo ' +
        traceability.totalValidations +
        ' validaciones en período)'
    );
  }

  if (traceability.uniqueClients < 10) {
    recommendations.push(
      '🎯 Diversificar base de clientes (solo ' +
        traceability.uniqueClients +
        ' clientes únicos)'
    );
  }

  return recommendations.slice(0, 8);
}

/**
 * Mock de conexión a API del SII
 * En producción, usar librería @sii-chile/api o similar
 */
async function connectToSII(credentials: any): Promise<any> {
  // TODO: Implementar conexión real con SII
  return {
    getF29: async (rut: string, year: number, month: number) => {
      // Mock data
      return {
        period: { year, month },
        rut,
        sales: {
          taxableSales: 10000000,
          exemptSales: 0,
          exports: 0,
          totalInvoiced: 10000000,
        },
        vat: {
          debito: 1900000,
          credito: 500000,
          toPay: 1400000,
        },
        ppm: {
          amount: 100000,
          basis: 10000000,
        },
      } as F29MonthlyData;
    },

    getF50: async (rut: string, year: number) => {
      // Mock data
      return {
        year,
        rut,
        income: {
          operatingRevenue: 120000000,
          nonOperatingRevenue: 5000000,
          totalIncome: 125000000,
        },
        costs: {
          directCosts: 80000000,
          administrativeExpenses: 15000000,
          salesExpenses: 10000000,
          financialExpenses: 2000000,
          totalCosts: 107000000,
        },
        result: {
          operatingProfit: 18000000,
          netProfit: 13000000,
          taxableIncome: 13000000,
        },
        taxes: {
          firstCategoryTax: 3510000, // 27% de 13M
          ppmCredits: 1200000,
          finalTax: 2310000,
        },
      } as F50AnnualData;
    },
  };
}

/**
 * Registra reporte en blockchain
 */
async function registerInBlockchain(data: any): Promise<{
  txHash: string;
  timestamp: Date;
  verificationUrl: string;
}> {
  // TODO: Implementar registro real en Polygon
  const mockTxHash = `0x${Math.random().toString(16).substring(2, 66)}`;

  return {
    txHash: mockTxHash,
    timestamp: new Date(),
    verificationUrl: `https://polygonscan.com/tx/${mockTxHash}`,
  };
}

export default {
  generateIntegratedReport,
};

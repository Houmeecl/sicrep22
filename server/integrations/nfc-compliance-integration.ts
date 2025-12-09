/**
 * Integración NFC → Cumplimiento → Certificación
 *
 * Este módulo conecta:
 * 1. Eventos de validación NFC
 * 2. Calculadoras (Huella de carbono, ESG, SDG)
 * 3. Agregadores de datos SII/RETC
 * 4. Workflow de certificación REP
 * 5. Generación de reportes oficiales
 */

import type {
  NFCValidationEvent,
  SIIComplianceMetrics,
  RETCDeclarationData,
} from '../calculators/nfc-event-aggregator';

import {
  aggregateNFCEvents,
  generateRETCDeclaration,
  calculateREPTargetCompliance,
} from '../calculators/nfc-event-aggregator';

import type {
  IntegratedReportInput,
  IntegratedReportOutput,
  SIIConnectionConfig,
} from '../reports/sii-retc-generator';

import { generateIntegratedReport } from '../reports/sii-retc-generator';

import {
  calculateCarbonFootprint,
  calculateAnnualCarbonFootprint,
  type CarbonFootprintInput,
} from '../calculators/carbon-footprint-calculator';

import {
  calculateESGScore,
  type ESGCalculationInput,
} from '../calculators/esg-calculator';

import {
  analyzeSDGAlignment,
  type SDGAnalysisInput,
} from '../calculators/sdg-alignment';

// ============================================================================
// TIPOS DE INTEGRACIÓN
// ============================================================================

export interface CertificationProject {
  projectId: string;
  providerId: string;
  providerName: string;
  providerRut: string;

  // Fase del workflow (1-10)
  currentPhase: number;
  phaseStatus:
    | 'SOLICITUD'
    | 'REVISION_DOCUMENTAL'
    | 'EVALUACION_PRELIMINAR'
    | 'VISITA_TERRENO'
    | 'ANALISIS_CUMPLIMIENTO'
    | 'DICTAMEN_TECNICO'
    | 'APROBACION_COMITE'
    | 'EMISION_CERTIFICADO'
    | 'PUBLICACION'
    | 'SEGUIMIENTO';

  // Evaluación (100 puntos total)
  evaluation: {
    documentalScore: number; // 40 pts max
    operationalScore: number; // 40 pts max
    valueAddedScore: number; // 20 pts max
    totalScore: number; // 100 pts max
  };

  // Clasificación
  classification: 'GREEN' | 'YELLOW' | 'RED' | 'PENDING';

  // Fechas
  startDate: Date;
  expectedEndDate: Date;
  actualEndDate?: Date;

  // Datos del proyecto
  address: string;
  comuna: string;
  region: string;
  activityCode: string;
}

export interface ComplianceSnapshot {
  snapshotId: string;
  timestamp: Date;
  providerId: string;

  // Datos de trazabilidad (desde NFC)
  nfcMetrics: SIIComplianceMetrics;

  // Datos financieros (desde SII)
  siiData: {
    hasF29Data: boolean;
    hasF50Data: boolean;
    totalRevenue: number;
    effectiveTaxRate: number;
  };

  // Huella de carbono
  carbonFootprint: {
    totalAnnualCO2e: number;
    averageCO2ePerKg: number;
    classification: 'excellent' | 'good' | 'average' | 'poor';
  };

  // Score ESG
  esgScore: {
    overall: number; // 0-100
    environmental: number;
    social: number;
    governance: number;
    rating: 'AAA' | 'AA' | 'A' | 'BBB' | 'BB' | 'B' | 'CCC' | 'CC' | 'C';
  };

  // Alineación ODS
  sdgAlignment: {
    primaryGoals: number[]; // IDs de ODS principales (ej: [12, 13, 17])
    alignmentScore: number; // 0-100
    topGoal: number;
  };

  // Cumplimiento REP
  repCompliance: {
    status: 'COMPLIANT' | 'NON_COMPLIANT' | 'EXEMPT';
    recyclingPercentage: number;
    targetPercentage: number;
    meetsTarget: boolean;
  };

  // Cumplimiento RETC
  retcCompliance: {
    required: boolean;
    declarationGenerated: boolean;
    declaration?: RETCDeclarationData;
  };

  // Score final para certificación (0-100)
  certificationScore: number;
}

/**
 * Evento del sistema que dispara acciones
 */
export interface SystemEvent {
  eventType:
    | 'NFC_VALIDATION'
    | 'THRESHOLD_WARNING'
    | 'THRESHOLD_EXCEEDED'
    | 'COMPLIANCE_ALERT'
    | 'CERTIFICATION_PHASE_CHANGE'
    | 'REPORT_GENERATED';

  timestamp: Date;
  providerId: string;
  data: any;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
}

// ============================================================================
// SERVICIO PRINCIPAL DE INTEGRACIÓN
// ============================================================================

export class ComplianceIntegrationService {
  /**
   * Procesa un evento NFC y actualiza todos los sistemas dependientes
   */
  async processNFCValidation(
    event: NFCValidationEvent
  ): Promise<{
    snapshot: ComplianceSnapshot;
    systemEvents: SystemEvent[];
  }> {
    const systemEvents: SystemEvent[] = [];

    // 1. Registrar el evento
    systemEvents.push({
      eventType: 'NFC_VALIDATION',
      timestamp: event.timestamp,
      providerId: event.providerId,
      data: event,
      severity: 'INFO',
    });

    // 2. Obtener todos los eventos del proveedor (último año)
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    const allEvents = await this.fetchProviderNFCEvents(
      event.providerId,
      oneYearAgo,
      new Date()
    );

    // 3. Calcular snapshot de cumplimiento
    const snapshot = await this.generateComplianceSnapshot(
      event.providerId,
      allEvents
    );

    // 4. Verificar alertas y umbrales
    const alerts = this.checkThresholds(snapshot);
    systemEvents.push(...alerts);

    // 5. Actualizar proyecto de certificación si existe
    const project = await this.findActiveProject(event.providerId);
    if (project) {
      await this.updateProjectMetrics(project.projectId, snapshot);
    }

    return { snapshot, systemEvents };
  }

  /**
   * Genera un snapshot completo de cumplimiento para un proveedor
   */
  async generateComplianceSnapshot(
    providerId: string,
    nfcEvents: NFCValidationEvent[]
  ): Promise<ComplianceSnapshot> {
    const now = new Date();
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    // 1. AGREGAR EVENTOS NFC
    const nfcMetrics = aggregateNFCEvents(nfcEvents, providerId, oneYearAgo, now);

    // 2. CALCULAR HUELLA DE CARBONO
    const carbonFootprint = calculateAnnualCarbonFootprint({
      shipments: nfcEvents.map(e => ({
        material: e.material,
        weight: e.weight,
        transport: 'camion_diesel' as const, // Default, debería venir del evento
        distanceKm: 100, // Default, debería venir del evento
        date: e.timestamp,
      })),
      energySource: 'grid_mix',
    });

    // 3. CALCULAR SCORE ESG
    const esgInput: ESGCalculationInput = {
      providerId,
      period: { year: now.getFullYear(), quarter: Math.ceil((now.getMonth() + 1) / 3) as 1 | 2 | 3 | 4 },

      // Environmental (desde NFC + Carbon)
      environmental: {
        totalWasteKg: nfcMetrics.totalWeight,
        recycledWasteKg: nfcMetrics.recycledContent.totalRecycledWeight,
        co2EmissionsTonnes: carbonFootprint.totalAnnualCO2e / 1000,
        waterConsumptionM3: 0, // TODO: Obtener de eventos
        renewableEnergyPercentage: 0,
        compliancePercentage: nfcMetrics.compliance.meetsRecyclingTargets ? 100 : 70,
      },

      // Social (placeholder - debería venir de datos laborales)
      social: {
        totalEmployees: 10,
        femaleEmployeesPercentage: 40,
        trainingHoursPerEmployee: 20,
        accidentRate: 0,
        employeeSatisfactionScore: 75,
        communityInvestmentCLP: 0,
      },

      // Governance (desde proyecto de certificación)
      governance: {
        hasSustainabilityPolicy: true,
        hasEthicsCode: true,
        boardIndependencePercentage: 30,
        hasRiskManagement: true,
        transparencyScore: 80,
        hasCertifications: ['REP'],
      },

      // Targets (metas REP oficiales)
      targets: {
        recyclingTargetPercentage: nfcMetrics.compliance.recyclingTargetPercentage,
        co2ReductionTargetPercentage: 20,
        diversityTargetPercentage: 50,
      },
    };

    const esgScore = calculateESGScore(esgInput);

    // 4. ANALIZAR ALINEACIÓN ODS
    const sdgInput: SDGAnalysisInput = {
      providerId,
      period: { year: now.getFullYear() },

      activities: [
        {
          activityType: 'CIRCULAR_ECONOMY',
          description: `Gestión de ${nfcMetrics.totalWeight}kg de embalajes con ${nfcMetrics.recycledContent.averagePercentage}% reciclado`,
          impact: 'HIGH',
          evidence: nfcMetrics.blockchain.latestTx,
        },
      ],

      metrics: {
        wasteRecycledKg: nfcMetrics.recycledContent.totalRecycledWeight,
        co2AvoidedTonnes: carbonFootprint.totalAnnualCO2e / 1000,
        jobsCreated: 0, // TODO
        peopleTrainedInSustainability: 0, // TODO
      },
    };

    const sdgAlignment = analyzeSDGAlignment(sdgInput);

    // 5. OBTENER DATOS SII (si disponible)
    const siiData = await this.fetchSIIData(providerId);

    // 6. EVALUAR CUMPLIMIENTO REP
    const repTarget = calculateREPTargetCompliance(nfcMetrics, 2026);

    // 7. EVALUAR CUMPLIMIENTO RETC
    const retcRequired = nfcMetrics.compliance.requiresRETCDeclaration;
    let retcDeclaration: RETCDeclarationData | undefined;

    if (retcRequired) {
      // Obtener datos del establecimiento (debería venir de BD)
      const establishmentInfo = await this.fetchEstablishmentInfo(providerId);

      retcDeclaration = generateRETCDeclaration(
        nfcMetrics,
        establishmentInfo.establishment,
        establishmentInfo.declarant
      );
    }

    // 8. CALCULAR SCORE FINAL DE CERTIFICACIÓN
    // Basado en matriz de 100 puntos:
    // - Documental: 40 pts (compliance, documentos)
    // - Operacional: 40 pts (trazabilidad, procesos)
    // - Valor agregado: 20 pts (ESG, innovación)

    const documentalScore = this.calculateDocumentalScore(nfcMetrics, repTarget);
    const operationalScore = this.calculateOperationalScore(
      nfcMetrics,
      carbonFootprint
    );
    const valueAddedScore = this.calculateValueAddedScore(esgScore, sdgAlignment);

    const certificationScore = documentalScore + operationalScore + valueAddedScore;

    // RESULTADO
    return {
      snapshotId: `SNAP-${providerId}-${Date.now()}`,
      timestamp: now,
      providerId,
      nfcMetrics,
      siiData,
      carbonFootprint: {
        totalAnnualCO2e: carbonFootprint.totalAnnualCO2e,
        averageCO2ePerKg: carbonFootprint.averageCO2ePerKg,
        classification: this.classifyCarbonFootprint(carbonFootprint.totalAnnualCO2e),
      },
      esgScore: {
        overall: esgScore.overallScore,
        environmental: esgScore.scores.environmental,
        social: esgScore.scores.social,
        governance: esgScore.scores.governance,
        rating: esgScore.rating,
      },
      sdgAlignment: {
        primaryGoals: sdgAlignment.alignedGoals.slice(0, 3).map(g => g.goalNumber),
        alignmentScore: sdgAlignment.overallAlignment,
        topGoal: sdgAlignment.alignedGoals[0]?.goalNumber || 0,
      },
      repCompliance: {
        status: repTarget.compliant ? 'COMPLIANT' : 'NON_COMPLIANT',
        recyclingPercentage: repTarget.actualPercentage,
        targetPercentage: repTarget.targetPercentage,
        meetsTarget: repTarget.compliant,
      },
      retcCompliance: {
        required: retcRequired,
        declarationGenerated: !!retcDeclaration,
        declaration: retcDeclaration,
      },
      certificationScore: Number(certificationScore.toFixed(1)),
    };
  }

  /**
   * Verifica umbrales y genera alertas
   */
  private checkThresholds(snapshot: ComplianceSnapshot): SystemEvent[] {
    const events: SystemEvent[] = [];

    // ALERTA 1: Aproximándose a 300kg (80% del umbral)
    const weightThresholdKg = 300;
    const currentWeightKg = snapshot.nfcMetrics.totalWeight;

    if (currentWeightKg >= weightThresholdKg * 0.8 && currentWeightKg < weightThresholdKg) {
      events.push({
        eventType: 'THRESHOLD_WARNING',
        timestamp: new Date(),
        providerId: snapshot.providerId,
        data: {
          currentWeight: currentWeightKg,
          threshold: weightThresholdKg,
          percentage: (currentWeightKg / weightThresholdKg) * 100,
          message: `⚠️ Advertencia: ${currentWeightKg}kg de ${weightThresholdKg}kg (${((currentWeightKg / weightThresholdKg) * 100).toFixed(0)}%)`,
        },
        severity: 'WARNING',
      });
    }

    // ALERTA 2: Superó 300kg (debe migrar a Sistema de Gestión)
    if (currentWeightKg >= weightThresholdKg) {
      events.push({
        eventType: 'THRESHOLD_EXCEEDED',
        timestamp: new Date(),
        providerId: snapshot.providerId,
        data: {
          currentWeight: currentWeightKg,
          threshold: weightThresholdKg,
          message: `🚨 CRÍTICO: Superó ${weightThresholdKg}kg. Debe migrar a Sistema de Gestión completo`,
          action: 'BLOCK_OPERATIONS',
        },
        severity: 'CRITICAL',
      });
    }

    // ALERTA 3: No cumple meta de reciclaje
    if (!snapshot.repCompliance.meetsTarget) {
      events.push({
        eventType: 'COMPLIANCE_ALERT',
        timestamp: new Date(),
        providerId: snapshot.providerId,
        data: {
          type: 'REP_TARGET',
          current: snapshot.repCompliance.recyclingPercentage,
          target: snapshot.repCompliance.targetPercentage,
          gap: snapshot.repCompliance.targetPercentage - snapshot.repCompliance.recyclingPercentage,
          message: `⚠️ No cumple meta REP: ${snapshot.repCompliance.recyclingPercentage}% vs ${snapshot.repCompliance.targetPercentage}% requerido`,
        },
        severity: 'WARNING',
      });
    }

    // ALERTA 4: Score ESG bajo
    if (snapshot.esgScore.overall < 50) {
      events.push({
        eventType: 'COMPLIANCE_ALERT',
        timestamp: new Date(),
        providerId: snapshot.providerId,
        data: {
          type: 'ESG_SCORE',
          score: snapshot.esgScore.overall,
          rating: snapshot.esgScore.rating,
          message: `⚠️ Score ESG bajo: ${snapshot.esgScore.overall}/100 (Rating: ${snapshot.esgScore.rating})`,
        },
        severity: 'WARNING',
      });
    }

    // ALERTA 5: Declaración RETC pendiente
    if (snapshot.retcCompliance.required && !snapshot.retcCompliance.declarationGenerated) {
      events.push({
        eventType: 'COMPLIANCE_ALERT',
        timestamp: new Date(),
        providerId: snapshot.providerId,
        data: {
          type: 'RETC_DECLARATION',
          message: '📋 Declaración RETC pendiente - Volumen anual ≥2 toneladas',
          action: 'GENERATE_DECLARATION',
        },
        severity: 'WARNING',
      });
    }

    return events;
  }

  // ============================================================================
  // CÁLCULO DE SCORES DE CERTIFICACIÓN
  // ============================================================================

  /**
   * Score documental (40 pts max)
   * Basado en cumplimiento normativo y documentación
   */
  private calculateDocumentalScore(
    nfcMetrics: SIIComplianceMetrics,
    repTarget: ReturnType<typeof calculateREPTargetCompliance>
  ): number {
    let score = 0;

    // Cumplimiento REP (15 pts)
    if (repTarget.compliant) {
      score += 15;
    } else {
      const compliance = repTarget.actualPercentage / repTarget.targetPercentage;
      score += 15 * Math.min(compliance, 1);
    }

    // Trazabilidad blockchain (10 pts)
    if (nfcMetrics.blockchain.verified) {
      score += 10;
    }

    // Volumen de validaciones (10 pts)
    const validationsScore = Math.min((nfcMetrics.totalValidations / 100) * 10, 10);
    score += validationsScore;

    // Diversidad de clientes (5 pts)
    const clientsScore = Math.min((nfcMetrics.uniqueClients / 20) * 5, 5);
    score += clientsScore;

    return Math.min(score, 40);
  }

  /**
   * Score operacional (40 pts max)
   * Basado en operación y procesos
   */
  private calculateOperationalScore(
    nfcMetrics: SIIComplianceMetrics,
    carbonFootprint: ReturnType<typeof calculateAnnualCarbonFootprint>
  ): number {
    let score = 0;

    // Contenido reciclado (15 pts)
    const recycledScore = (nfcMetrics.recycledContent.averagePercentage / 100) * 15;
    score += recycledScore;

    // Huella de carbono (15 pts)
    // Benchmark: <3.5 kg CO2e/kg = excellent
    const carbonScore = carbonFootprint.complianceStatus.meetsCopperMark ? 15 : 10;
    score += carbonScore;

    // Distribución geográfica (5 pts) - Más regiones = mejor
    const regionsCount = nfcMetrics.geographicDistribution.length;
    const geoScore = Math.min((regionsCount / 5) * 5, 5);
    score += geoScore;

    // Diversidad de materiales (5 pts)
    const materialsCount = nfcMetrics.materialBreakdown.length;
    const materialScore = Math.min((materialsCount / 4) * 5, 5);
    score += materialScore;

    return Math.min(score, 40);
  }

  /**
   * Score de valor agregado (20 pts max)
   * Basado en ESG, innovación, ODS
   */
  private calculateValueAddedScore(
    esgScore: ReturnType<typeof calculateESGScore>,
    sdgAlignment: ReturnType<typeof analyzeSDGAlignment>
  ): number {
    let score = 0;

    // Score ESG (10 pts)
    score += (esgScore.overallScore / 100) * 10;

    // Alineación ODS (10 pts)
    score += (sdgAlignment.overallAlignment / 100) * 10;

    return Math.min(score, 20);
  }

  // ============================================================================
  // HELPERS Y MOCKS
  // ============================================================================

  private classifyCarbonFootprint(
    totalCO2e: number
  ): 'excellent' | 'good' | 'average' | 'poor' {
    const SYSTEM_AVERAGE = 4.2;
    if (totalCO2e <= SYSTEM_AVERAGE * 0.7) return 'excellent';
    if (totalCO2e <= SYSTEM_AVERAGE) return 'good';
    if (totalCO2e <= SYSTEM_AVERAGE * 1.3) return 'average';
    return 'poor';
  }

  private async fetchProviderNFCEvents(
    providerId: string,
    startDate: Date,
    endDate: Date
  ): Promise<NFCValidationEvent[]> {
    // TODO: Implementar query a base de datos
    return [];
  }

  private async findActiveProject(
    providerId: string
  ): Promise<CertificationProject | null> {
    // TODO: Implementar query a base de datos
    return null;
  }

  private async updateProjectMetrics(
    projectId: string,
    snapshot: ComplianceSnapshot
  ): Promise<void> {
    // TODO: Implementar actualización de proyecto
  }

  private async fetchSIIData(providerId: string): Promise<any> {
    // TODO: Implementar conexión con SII
    return {
      hasF29Data: false,
      hasF50Data: false,
      totalRevenue: 0,
      effectiveTaxRate: 0,
    };
  }

  private async fetchEstablishmentInfo(providerId: string): Promise<any> {
    // TODO: Implementar query a base de datos
    return {
      establishment: {
        rut: '76.XXX.XXX-X',
        name: 'Proveedor S.A.',
        address: 'Dirección',
        comuna: 'Comuna',
        region: 'Región',
      },
      declarant: {
        name: 'Responsable',
        rut: '12.XXX.XXX-X',
        role: 'Gerente',
        email: 'email@example.com',
        phone: '+56912345678',
      },
    };
  }
}

// ============================================================================
// EXPORTAR INSTANCIA SINGLETON
// ============================================================================

export const complianceIntegration = new ComplianceIntegrationService();

export default complianceIntegration;

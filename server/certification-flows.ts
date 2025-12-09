/**
 * Flujos de Certificación: Initial vs Monthly Renewal
 *
 * Define las fases y pasos para cada tipo de certificación
 */

export interface CertificationPhase {
  phase: string;
  phaseName: string;
  description: string;
  estimatedDays: number;
  requiresDocuments: boolean;
  requiresEvaluation: boolean;
  requiresPayment: boolean;
}

export interface CertificationFlow {
  flowType: "initial" | "monthly_renewal";
  module: string;
  moduleName: string;
  totalPhases: number;
  estimatedDuration: string;
  phases: CertificationPhase[];
}

/**
 * FLUJO INICIAL - Acreditación REP
 * 10 fases completas (15-20 días)
 */
export const REP_INITIAL_FLOW: CertificationFlow = {
  flowType: "initial",
  module: "rep",
  moduleName: "Acreditación REP Oficial",
  totalPhases: 10,
  estimatedDuration: "15-20 días",
  phases: [
    {
      phase: "solicitud_inicial",
      phaseName: "Solicitud Inicial",
      description: "Proveedor completa formulario y envía documentación básica",
      estimatedDays: 1,
      requiresDocuments: true,
      requiresEvaluation: false,
      requiresPayment: false,
    },
    {
      phase: "pago_pendiente",
      phaseName: "Pago Pendiente",
      description: "Espera de confirmación de pago (15 UF)",
      estimatedDays: 2,
      requiresDocuments: false,
      requiresEvaluation: false,
      requiresPayment: true,
    },
    {
      phase: "revision_documental",
      phaseName: "Revisión Documental",
      description: "Evaluador revisa documentos comerciales y técnicos",
      estimatedDays: 3,
      requiresDocuments: true,
      requiresEvaluation: true,
      requiresPayment: false,
    },
    {
      phase: "evaluacion_preliminar",
      phaseName: "Evaluación Preliminar",
      description: "Análisis de cumplimiento inicial y verificación de embalajes",
      estimatedDays: 2,
      requiresDocuments: true,
      requiresEvaluation: true,
      requiresPayment: false,
    },
    {
      phase: "visita_terreno",
      phaseName: "Visita Terreno",
      description: "Inspección in-situ de instalaciones (si aplica)",
      estimatedDays: 3,
      requiresDocuments: false,
      requiresEvaluation: true,
      requiresPayment: false,
    },
    {
      phase: "analisis_cumplimiento",
      phaseName: "Análisis de Cumplimiento",
      description: "Verificación normativa Ley 20.920 y cálculos ESG",
      estimatedDays: 2,
      requiresDocuments: false,
      requiresEvaluation: true,
      requiresPayment: false,
    },
    {
      phase: "dictamen_tecnico",
      phaseName: "Dictamen Técnico",
      description: "Generación de informe técnico con recomendaciones",
      estimatedDays: 2,
      requiresDocuments: false,
      requiresEvaluation: true,
      requiresPayment: false,
    },
    {
      phase: "aprobacion_comite",
      phaseName: "Aprobación Comité",
      description: "Revisión y votación por comité técnico",
      estimatedDays: 2,
      requiresDocuments: false,
      requiresEvaluation: true,
      requiresPayment: false,
    },
    {
      phase: "emision_certificado",
      phaseName: "Emisión de Certificado",
      description: "Generación de certificado oficial REP y documentos asociados",
      estimatedDays: 1,
      requiresDocuments: false,
      requiresEvaluation: false,
      requiresPayment: false,
    },
    {
      phase: "publicacion",
      phaseName: "Publicación y Seguimiento",
      description: "Publicación en directorio y activación de seguimiento",
      estimatedDays: 1,
      requiresDocuments: false,
      requiresEvaluation: false,
      requiresPayment: false,
    },
  ],
};

/**
 * FLUJO INICIAL - Certificación de Embalajes
 * 8 fases completas (8-12 días)
 */
export const PACKAGING_INITIAL_FLOW: CertificationFlow = {
  flowType: "initial",
  module: "packaging",
  moduleName: "Certificación de Embalajes - Inicial",
  totalPhases: 8,
  estimatedDuration: "8-12 días",
  phases: [
    {
      phase: "solicitud_inicial",
      phaseName: "Solicitud Inicial",
      description: "Proveedor solicita certificación de embalaje específico",
      estimatedDays: 1,
      requiresDocuments: true,
      requiresEvaluation: false,
      requiresPayment: false,
    },
    {
      phase: "pago_pendiente",
      phaseName: "Pago Pendiente",
      description: "Espera de confirmación de pago (3 UF)",
      estimatedDays: 1,
      requiresDocuments: false,
      requiresEvaluation: false,
      requiresPayment: true,
    },
    {
      phase: "revision_documental",
      phaseName: "Revisión Documental",
      description: "Revisión de fichas técnicas y certificados de reciclabilidad",
      estimatedDays: 3,
      requiresDocuments: true,
      requiresEvaluation: true,
      requiresPayment: false,
    },
    {
      phase: "evaluacion_preliminar",
      phaseName: "Evaluación Preliminar",
      description: "Análisis de material y verificación de composición",
      estimatedDays: 2,
      requiresDocuments: true,
      requiresEvaluation: true,
      requiresPayment: false,
    },
    {
      phase: "analisis_reciclabilidad",
      phaseName: "Análisis de Reciclabilidad",
      description: "Cálculo de porcentaje de reciclabilidad y clasificación",
      estimatedDays: 2,
      requiresDocuments: false,
      requiresEvaluation: true,
      requiresPayment: false,
    },
    {
      phase: "dictamen_tecnico",
      phaseName: "Dictamen Técnico",
      description: "Informe con análisis de material y recomendaciones",
      estimatedDays: 1,
      requiresDocuments: false,
      requiresEvaluation: true,
      requiresPayment: false,
    },
    {
      phase: "emision_certificado",
      phaseName: "Emisión de Certificado",
      description: "Generación de certificado de embalaje y declaración de reciclabilidad",
      estimatedDays: 1,
      requiresDocuments: false,
      requiresEvaluation: false,
      requiresPayment: false,
    },
    {
      phase: "activacion",
      phaseName: "Activación",
      description: "Certificado activado para uso mensual",
      estimatedDays: 1,
      requiresDocuments: false,
      requiresEvaluation: false,
      requiresPayment: false,
    },
  ],
};

/**
 * FLUJO MENSUAL - Renovación de Certificación de Embalajes
 * 3 fases simplificadas (3-5 días)
 */
export const PACKAGING_MONTHLY_RENEWAL_FLOW: CertificationFlow = {
  flowType: "monthly_renewal",
  module: "packaging",
  moduleName: "Certificación de Embalajes - Renovación Mensual",
  totalPhases: 3,
  estimatedDuration: "3-5 días",
  phases: [
    {
      phase: "renovacion_mensual",
      phaseName: "Renovación Mensual",
      description: "Proveedor envía reporte de uso del mes anterior",
      estimatedDays: 2,
      requiresDocuments: true,
      requiresEvaluation: false,
      requiresPayment: false,
    },
    {
      phase: "revision_rapida",
      phaseName: "Revisión Rápida",
      description: "Evaluador verifica cumplimiento de volúmenes y ausencia de cambios materiales",
      estimatedDays: 2,
      requiresDocuments: false,
      requiresEvaluation: true,
      requiresPayment: false,
    },
    {
      phase: "renovacion_aprobada",
      phaseName: "Renovación Aprobada",
      description: "Certificado renovado por un mes adicional",
      estimatedDays: 1,
      requiresDocuments: false,
      requiresEvaluation: false,
      requiresPayment: false,
    },
  ],
};

/**
 * FLUJO INICIAL - Certificación CPS
 * 5 fases (10-15 días)
 */
export const CPS_INITIAL_FLOW: CertificationFlow = {
  flowType: "initial",
  module: "cps",
  moduleName: "Certificación de Productos y Servicios",
  totalPhases: 5,
  estimatedDuration: "10-15 días",
  phases: [
    {
      phase: "solicitud_inicial",
      phaseName: "Solicitud Inicial",
      description: "Solicitud de certificación de producto específico",
      estimatedDays: 1,
      requiresDocuments: true,
      requiresEvaluation: false,
      requiresPayment: false,
    },
    {
      phase: "revision_documental",
      phaseName: "Revisión Documental",
      description: "Revisión de fichas técnicas, certificados y ensayos",
      estimatedDays: 5,
      requiresDocuments: true,
      requiresEvaluation: true,
      requiresPayment: false,
    },
    {
      phase: "evaluacion_preliminar",
      phaseName: "Evaluación Preliminar",
      description: "Verificación de conformidad con estándares",
      estimatedDays: 4,
      requiresDocuments: false,
      requiresEvaluation: true,
      requiresPayment: false,
    },
    {
      phase: "dictamen_tecnico",
      phaseName: "Dictamen Técnico",
      description: "Informe técnico con score de cumplimiento",
      estimatedDays: 3,
      requiresDocuments: false,
      requiresEvaluation: true,
      requiresPayment: false,
    },
    {
      phase: "emision_certificado",
      phaseName: "Emisión de Certificado",
      description: "Generación de certificado CPS y etiqueta",
      estimatedDays: 2,
      requiresDocuments: false,
      requiresEvaluation: false,
      requiresPayment: false,
    },
  ],
};

/**
 * FLUJO INICIAL - Métricas ESG
 * 6 fases (15-20 días)
 */
export const ESG_INITIAL_FLOW: CertificationFlow = {
  flowType: "initial",
  module: "esg",
  moduleName: "Métricas ESG y Sostenibilidad",
  totalPhases: 6,
  estimatedDuration: "15-20 días",
  phases: [
    {
      phase: "solicitud_inicial",
      phaseName: "Solicitud Inicial",
      description: "Solicitud de evaluación ESG completa",
      estimatedDays: 1,
      requiresDocuments: true,
      requiresEvaluation: false,
      requiresPayment: false,
    },
    {
      phase: "revision_documental",
      phaseName: "Revisión Documental",
      description: "Revisión de reportes de sustentabilidad, políticas y certificados",
      estimatedDays: 5,
      requiresDocuments: true,
      requiresEvaluation: true,
      requiresPayment: false,
    },
    {
      phase: "calculo_metricas",
      phaseName: "Cálculo de Métricas",
      description: "Cálculo de scores E, S, G y huella de carbono",
      estimatedDays: 4,
      requiresDocuments: false,
      requiresEvaluation: true,
      requiresPayment: false,
    },
    {
      phase: "benchmarking",
      phaseName: "Benchmarking",
      description: "Comparación con promedios del sector y Copper Mark",
      estimatedDays: 3,
      requiresDocuments: false,
      requiresEvaluation: true,
      requiresPayment: false,
    },
    {
      phase: "informe_esg",
      phaseName: "Informe ESG",
      description: "Generación de informe completo con recomendaciones",
      estimatedDays: 4,
      requiresDocuments: false,
      requiresEvaluation: true,
      requiresPayment: false,
    },
    {
      phase: "emision_certificado",
      phaseName: "Emisión de Certificado",
      description: "Certificado ESG y scorecard",
      estimatedDays: 3,
      requiresDocuments: false,
      requiresEvaluation: false,
      requiresPayment: false,
    },
  ],
};

/**
 * Registro de todos los flujos disponibles
 */
export const ALL_CERTIFICATION_FLOWS: Record<string, Record<string, CertificationFlow>> = {
  rep: {
    initial: REP_INITIAL_FLOW,
  },
  packaging: {
    initial: PACKAGING_INITIAL_FLOW,
    monthly_renewal: PACKAGING_MONTHLY_RENEWAL_FLOW,
  },
  cps: {
    initial: CPS_INITIAL_FLOW,
  },
  esg: {
    initial: ESG_INITIAL_FLOW,
  },
};

/**
 * Obtener flujo de certificación
 */
export function getCertificationFlow(
  module: string,
  certificationType: "initial" | "monthly_renewal" = "initial"
): CertificationFlow | null {
  const moduleFlows = ALL_CERTIFICATION_FLOWS[module];

  if (!moduleFlows) {
    console.warn(`No certification flow found for module: ${module}`);
    return null;
  }

  return moduleFlows[certificationType] || null;
}

/**
 * Obtener fase actual y siguiente
 */
export function getNextPhase(
  module: string,
  currentPhase: string,
  certificationType: "initial" | "monthly_renewal" = "initial"
): string | null {
  const flow = getCertificationFlow(module, certificationType);

  if (!flow) return null;

  const currentIndex = flow.phases.findIndex((p) => p.phase === currentPhase);

  if (currentIndex === -1 || currentIndex === flow.phases.length - 1) {
    return null; // Fase no encontrada o es la última
  }

  return flow.phases[currentIndex + 1].phase;
}

/**
 * Verificar si un módulo soporta renovaciones mensuales
 */
export function supportsMonthlyRenewal(module: string): boolean {
  const moduleFlows = ALL_CERTIFICATION_FLOWS[module];
  return !!moduleFlows?.monthly_renewal;
}

/**
 * Calcular progreso de certificación
 */
export function calculateProgress(
  module: string,
  currentPhase: string,
  certificationType: "initial" | "monthly_renewal" = "initial"
): number {
  const flow = getCertificationFlow(module, certificationType);

  if (!flow) return 0;

  const currentIndex = flow.phases.findIndex((p) => p.phase === currentPhase);

  if (currentIndex === -1) return 0;

  return Math.round(((currentIndex + 1) / flow.totalPhases) * 100);
}

/**
 * Obtener información de fase específica
 */
export function getPhaseInfo(
  module: string,
  phase: string,
  certificationType: "initial" | "monthly_renewal" = "initial"
): CertificationPhase | null {
  const flow = getCertificationFlow(module, certificationType);

  if (!flow) return null;

  return flow.phases.find((p) => p.phase === phase) || null;
}

/**
 * Verificar si se puede crear renovación mensual
 * Requisitos: módulo packaging, certificación inicial aprobada
 */
export function canCreateMonthlyRenewal(
  module: string,
  parentCertificationStatus: string,
  parentCertificationType: "initial" | "monthly_renewal"
): boolean {
  // Solo packaging soporta renovaciones mensuales
  if (module !== "packaging") {
    return false;
  }

  // Debe estar basada en una certificación inicial
  if (parentCertificationType !== "initial") {
    return false;
  }

  // La certificación inicial debe estar aprobada y activa
  if (
    parentCertificationStatus !== "publicacion" &&
    parentCertificationStatus !== "activacion"
  ) {
    return false;
  }

  return true;
}

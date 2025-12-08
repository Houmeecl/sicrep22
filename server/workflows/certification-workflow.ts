/**
 * Sistema de Certificación estilo ISO 9001/14001
 * Flujo real con requisitos, documentos obligatorios y pagos
 */

export type CertificationPhase =
  | "solicitud_inicial"        // Fase 0 - Gratis
  | "pago_pendiente"           // Fase 1 - Requiere pago
  | "revision_documental"      // Fase 2 - Post pago
  | "evaluacion_preliminar"    // Fase 3
  | "visita_terreno"           // Fase 4
  | "analisis_cumplimiento"    // Fase 5
  | "dictamen_tecnico"         // Fase 6
  | "aprobacion_comite"        // Fase 7
  | "emision_certificado"      // Fase 8
  | "publicacion"              // Fase 9
  | "seguimiento";             // Fase 10

export interface PhaseRequirement {
  phase: CertificationPhase;
  name: string;
  description: string;
  requiresPayment: boolean;
  paymentAmount: number; // CLP
  requiredDocuments: string[];
  requiredActions: string[];
  estimatedDays: number;
  checklist: ChecklistItem[];
  canSkip: boolean;
}

export interface ChecklistItem {
  id: string;
  description: string;
  required: boolean;
  category: "documental" | "operativo" | "tecnico" | "administrativo";
}

/**
 * Matriz de requisitos por fase (estilo ISO real)
 */
export const PHASE_REQUIREMENTS: Record<CertificationPhase, PhaseRequirement> = {
  solicitud_inicial: {
    phase: "solicitud_inicial",
    name: "Solicitud Inicial",
    description: "Registro de solicitud de certificación REP",
    requiresPayment: false,
    paymentAmount: 0,
    requiredDocuments: [
      "Formulario de Solicitud",
      "Certificado de Vigencia de la Empresa",
      "RUT Empresa",
    ],
    requiredActions: [
      "Completar formulario online",
      "Aceptar términos y condiciones",
    ],
    estimatedDays: 1,
    checklist: [
      { id: "doc_solicitud", description: "Formulario completo", required: true, category: "administrativo" },
      { id: "cert_vigencia", description: "Certificado vigencia válido", required: true, category: "administrativo" },
      { id: "rut_empresa", description: "RUT empresa registrado", required: true, category: "administrativo" },
    ],
    canSkip: false,
  },

  pago_pendiente: {
    phase: "pago_pendiente",
    name: "Pago de Certificación",
    description: "Pago requerido para iniciar proceso de auditoría",
    requiresPayment: true,
    paymentAmount: 250000, // $250.000 CLP
    requiredDocuments: [
      "Comprobante de Pago",
      "Factura",
    ],
    requiredActions: [
      "Realizar pago de certificación",
      "Enviar comprobante",
    ],
    estimatedDays: 5,
    checklist: [
      { id: "pago_realizado", description: "Pago recibido y validado", required: true, category: "administrativo" },
      { id: "factura_emitida", description: "Factura emitida", required: true, category: "administrativo" },
    ],
    canSkip: false,
  },

  revision_documental: {
    phase: "revision_documental",
    name: "Revisión Documental",
    description: "Análisis de documentación técnica y legal",
    requiresPayment: false,
    paymentAmount: 0,
    requiredDocuments: [
      "Manual de Gestión Ambiental",
      "Política de Sustentabilidad",
      "Licencias y Permisos Ambientales",
      "Declaración de Conformidad",
      "Fichas Técnicas de Materiales",
      "Certificados de Proveedores",
      "Plan de Gestión de Residuos",
    ],
    requiredActions: [
      "Subir documentación técnica",
      "Validar información legal",
      "Completar declaraciones juradas",
    ],
    estimatedDays: 10,
    checklist: [
      { id: "manual_gestion", description: "Manual de gestión completo", required: true, category: "documental" },
      { id: "politica_sust", description: "Política de sustentabilidad firmada", required: true, category: "documental" },
      { id: "licencias", description: "Licencias ambientales vigentes", required: true, category: "documental" },
      { id: "fichas_tecnicas", description: "Fichas técnicas de materiales", required: true, category: "tecnico" },
      { id: "cert_proveedores", description: "Certificados de proveedores", required: false, category: "documental" },
      { id: "plan_residuos", description: "Plan de gestión de residuos", required: true, category: "operativo" },
    ],
    canSkip: false,
  },

  evaluacion_preliminar: {
    phase: "evaluacion_preliminar",
    name: "Evaluación Preliminar",
    description: "Evaluación técnica de cumplimiento de requisitos",
    requiresPayment: false,
    paymentAmount: 0,
    requiredDocuments: [
      "Informe de Autoevaluación",
      "Matriz de Cumplimiento Legal",
      "Evidencias Fotográficas",
    ],
    requiredActions: [
      "Completar autoevaluación",
      "Responder observaciones del evaluador",
    ],
    estimatedDays: 7,
    checklist: [
      { id: "autoevaluacion", description: "Autoevaluación completada", required: true, category: "operativo" },
      { id: "matriz_legal", description: "Matriz de cumplimiento legal", required: true, category: "documental" },
      { id: "evidencias", description: "Evidencias fotográficas", required: true, category: "operativo" },
      { id: "respuestas", description: "Respuestas a observaciones", required: true, category: "administrativo" },
    ],
    canSkip: false,
  },

  visita_terreno: {
    phase: "visita_terreno",
    name: "Visita en Terreno",
    description: "Auditoría presencial en instalaciones",
    requiresPayment: false,
    paymentAmount: 0,
    requiredDocuments: [
      "Protocolo de Seguridad COVID",
      "Declaración de Acceso",
      "Contacto en Terreno",
    ],
    requiredActions: [
      "Coordinar fecha de visita",
      "Preparar instalaciones",
      "Asignar personal de contacto",
    ],
    estimatedDays: 15,
    checklist: [
      { id: "fecha_coordinada", description: "Fecha de visita confirmada", required: true, category: "administrativo" },
      { id: "protocolo_seg", description: "Protocolo de seguridad aprobado", required: true, category: "operativo" },
      { id: "contacto_asignado", description: "Personal de contacto asignado", required: true, category: "administrativo" },
      { id: "instalaciones", description: "Instalaciones preparadas", required: true, category: "operativo" },
      { id: "visita_realizada", description: "Visita en terreno completada", required: true, category: "operativo" },
    ],
    canSkip: false,
  },

  analisis_cumplimiento: {
    phase: "analisis_cumplimiento",
    name: "Análisis de Cumplimiento",
    description: "Análisis detallado de hallazgos y no conformidades",
    requiresPayment: false,
    paymentAmount: 0,
    requiredDocuments: [
      "Plan de Acción Correctiva",
      "Evidencias de Corrección",
    ],
    requiredActions: [
      "Revisar informe de hallazgos",
      "Implementar acciones correctivas",
      "Subir evidencias de corrección",
    ],
    estimatedDays: 20,
    checklist: [
      { id: "informe_hallazgos", description: "Informe de hallazgos revisado", required: true, category: "tecnico" },
      { id: "no_conformidades", description: "No conformidades identificadas", required: true, category: "tecnico" },
      { id: "plan_accion", description: "Plan de acción correctiva", required: true, category: "operativo" },
      { id: "evidencias_correccion", description: "Evidencias de corrección", required: true, category: "operativo" },
      { id: "verificacion", description: "Verificación de correcciones", required: true, category: "tecnico" },
    ],
    canSkip: false,
  },

  dictamen_tecnico: {
    phase: "dictamen_tecnico",
    name: "Dictamen Técnico",
    description: "Dictamen final del auditor técnico",
    requiresPayment: false,
    paymentAmount: 0,
    requiredDocuments: [
      "Informe Técnico Final",
      "Matriz de Evaluación",
    ],
    requiredActions: [
      "Revisión técnica final",
      "Cálculo de scores",
    ],
    estimatedDays: 5,
    checklist: [
      { id: "informe_tecnico", description: "Informe técnico elaborado", required: true, category: "tecnico" },
      { id: "scores_calculados", description: "Scores calculados", required: true, category: "tecnico" },
      { id: "recomendacion", description: "Recomendación emitida", required: true, category: "tecnico" },
    ],
    canSkip: false,
  },

  aprobacion_comite: {
    phase: "aprobacion_comite",
    name: "Aprobación Comité",
    description: "Revisión y aprobación del comité de certificación",
    requiresPayment: false,
    paymentAmount: 0,
    requiredDocuments: [
      "Acta de Comité",
      "Resolución de Aprobación",
    ],
    requiredActions: [
      "Presentación ante comité",
      "Votación",
    ],
    estimatedDays: 7,
    checklist: [
      { id: "presentacion", description: "Presentación ante comité", required: true, category: "administrativo" },
      { id: "votacion", description: "Votación realizada", required: true, category: "administrativo" },
      { id: "acta", description: "Acta de comité firmada", required: true, category: "administrativo" },
      { id: "resolucion", description: "Resolución emitida", required: true, category: "administrativo" },
    ],
    canSkip: false,
  },

  emision_certificado: {
    phase: "emision_certificado",
    name: "Emisión de Certificado",
    description: "Generación y emisión del certificado oficial REP",
    requiresPayment: false,
    paymentAmount: 0,
    requiredDocuments: [
      "Certificado REP Oficial",
      "Sello SICREP",
      "Código QR/NFC",
    ],
    requiredActions: [
      "Generar certificado",
      "Asignar códigos NFC",
      "Crear sello SICREP",
    ],
    estimatedDays: 3,
    checklist: [
      { id: "certificado_generado", description: "Certificado generado", required: true, category: "administrativo" },
      { id: "nfc_asignado", description: "Código NFC asignado", required: true, category: "tecnico" },
      { id: "sello_creado", description: "Sello SICREP creado", required: true, category: "administrativo" },
      { id: "blockchain", description: "Registro en blockchain", required: true, category: "tecnico" },
    ],
    canSkip: false,
  },

  publicacion: {
    phase: "publicacion",
    name: "Publicación",
    description: "Publicación en directorio oficial de certificados",
    requiresPayment: false,
    paymentAmount: 0,
    requiredDocuments: [
      "Certificado Publicado",
    ],
    requiredActions: [
      "Publicar en directorio",
      "Notificar al proveedor",
    ],
    estimatedDays: 2,
    checklist: [
      { id: "directorio", description: "Publicado en directorio", required: true, category: "administrativo" },
      { id: "notificacion", description: "Proveedor notificado", required: true, category: "administrativo" },
    ],
    canSkip: false,
  },

  seguimiento: {
    phase: "seguimiento",
    name: "Seguimiento Anual",
    description: "Monitoreo continuo y auditorías de seguimiento",
    requiresPayment: false,
    paymentAmount: 0,
    requiredDocuments: [
      "Reportes de Seguimiento",
      "Auditorías de Vigilancia",
    ],
    requiredActions: [
      "Auditorías semestrales",
      "Reportes trimestrales",
    ],
    estimatedDays: 365,
    checklist: [
      { id: "auditoria_semestral", description: "Auditoría semestral", required: true, category: "operativo" },
      { id: "reportes", description: "Reportes trimestrales", required: true, category: "administrativo" },
    ],
    canSkip: false,
  },
};

/**
 * Valida si una certificación puede avanzar a la siguiente fase
 */
export function canAdvanceToNextPhase(
  currentPhase: CertificationPhase,
  isPaid: boolean,
  uploadedDocuments: string[],
  completedChecklist: string[]
): { canAdvance: boolean; missingRequirements: string[] } {
  const requirements = PHASE_REQUIREMENTS[currentPhase];
  const missingRequirements: string[] = [];

  // Validar pago
  if (requirements.requiresPayment && !isPaid) {
    missingRequirements.push(`Pago pendiente: $${requirements.paymentAmount.toLocaleString('es-CL')}`);
  }

  // Validar documentos requeridos
  for (const doc of requirements.requiredDocuments) {
    if (!uploadedDocuments.includes(doc)) {
      missingRequirements.push(`Documento faltante: ${doc}`);
    }
  }

  // Validar checklist obligatorio
  for (const item of requirements.checklist) {
    if (item.required && !completedChecklist.includes(item.id)) {
      missingRequirements.push(`Acción requerida: ${item.description}`);
    }
  }

  return {
    canAdvance: missingRequirements.length === 0,
    missingRequirements,
  };
}

/**
 * Obtiene el progreso de la certificación
 */
export function getCertificationProgress(currentPhase: CertificationPhase): {
  percentage: number;
  completedPhases: number;
  totalPhases: number;
} {
  const phases = Object.keys(PHASE_REQUIREMENTS);
  const currentIndex = phases.indexOf(currentPhase);

  return {
    percentage: Math.round(((currentIndex + 1) / phases.length) * 100),
    completedPhases: currentIndex + 1,
    totalPhases: phases.length,
  };
}

/**
 * Calcula el costo total de certificación
 */
export function getTotalCertificationCost(): number {
  return Object.values(PHASE_REQUIREMENTS)
    .filter(phase => phase.requiresPayment)
    .reduce((total, phase) => total + phase.paymentAmount, 0);
}

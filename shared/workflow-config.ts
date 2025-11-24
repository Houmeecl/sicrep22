/**
 * SICREP Workflow Configuration
 * 
 * Configuración declarativa del proceso de certificación de 10 fases
 * incluyendo requisitos de documentos, transiciones permitidas, y roles autorizados.
 * 
 * Basado en documentación arquitectónica: docs/architecture/02-certification-workflow.md
 */

export type WorkflowPhase = 
  | "pending"
  | "reviewing"
  | "rejected"
  | "fase_1_analisis_documental"
  | "fase_2_evaluacion_tecnica"
  | "fase_3_autoevaluacion"
  | "fase_4_auditoria_in_situ"
  | "fase_5_emision_informe"
  | "fase_6_programacion_nfc"
  | "fase_7_validacion_retc"
  | "fase_8_emision_certificado"
  | "fase_9_publicacion"
  | "fase_10_seguimiento"
  | "vigente"
  | "suspended"
  | "expired"
  | "revoked"
  | "renewal_requested";

export type DocumentType =
  | "rut_certificate"
  | "incorporation_cert"
  | "legal_rep_id"
  | "mutualidad_cert"
  | "product_declarations"
  | "packaging_specifications"
  | "self_assessment"
  | "audit_report"
  | "photographic_evidence"
  | "technical_report"
  | "esg_worksheet"
  | "nfc_delivery_receipt"
  | "retc_xml"
  | "final_certificate"
  | "digital_signature";

export interface DocumentRequirement {
  type: DocumentType;
  label: string;
  description: string;
  required: boolean;
  validationTypes: Array<"ocr_check" | "checklistValidation" | "ai_scoring" | "manual_review">;
  acceptedFormats: string[]; // MIME types
  maxSizeMB: number;
}

export interface PhaseConfig {
  phase: WorkflowPhase;
  name: string;
  description: string;
  durationDays: { min: number; max: number };
  responsibleRoles: string[];
  requiredDocuments: DocumentRequirement[];
  optionalDocuments: DocumentRequirement[];
  allowedTransitions: {
    forward: WorkflowPhase[];
    backward: WorkflowPhase[];
  };
  requiresFieldEvaluation?: boolean;
  requiresNFCProgramming?: boolean;
  requiresRETCValidation?: boolean;
}

// Document Templates
const DOCUMENT_TEMPLATES: Record<DocumentType, Omit<DocumentRequirement, "required">> = {
  rut_certificate: {
    type: "rut_certificate",
    label: "Certificado RUT",
    description: "Certificado de RUT emitido por el SII",
    validationTypes: ["ocr_check", "ai_scoring"],
    acceptedFormats: ["application/pdf", "image/jpeg", "image/png"],
    maxSizeMB: 5,
  },
  incorporation_cert: {
    type: "incorporation_cert",
    label: "Certificado de Constitución",
    description: "Certificado de constitución de la empresa",
    validationTypes: ["ocr_check", "ai_scoring"],
    acceptedFormats: ["application/pdf"],
    maxSizeMB: 10,
  },
  legal_rep_id: {
    type: "legal_rep_id",
    label: "Cédula Representante Legal",
    description: "Cédula de identidad del representante legal",
    validationTypes: ["ocr_check"],
    acceptedFormats: ["application/pdf", "image/jpeg", "image/png"],
    maxSizeMB: 5,
  },
  mutualidad_cert: {
    type: "mutualidad_cert",
    label: "Certificado Mutualidad",
    description: "Certificado de afiliación a mutualidad de seguridad",
    validationTypes: ["ocr_check", "ai_scoring"],
    acceptedFormats: ["application/pdf"],
    maxSizeMB: 5,
  },
  product_declarations: {
    type: "product_declarations",
    label: "Declaraciones de Producto",
    description: "Declaraciones de embalajes: tipos, materiales, pesos",
    validationTypes: ["checklistValidation", "manual_review"],
    acceptedFormats: ["application/pdf", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
    maxSizeMB: 20,
  },
  packaging_specifications: {
    type: "packaging_specifications",
    label: "Especificaciones Técnicas",
    description: "Especificaciones técnicas de embalajes",
    validationTypes: ["checklistValidation", "manual_review"],
    acceptedFormats: ["application/pdf", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
    maxSizeMB: 20,
  },
  self_assessment: {
    type: "self_assessment",
    label: "Autoevaluación",
    description: "Checklist de autoevaluación completado",
    validationTypes: ["checklistValidation"],
    acceptedFormats: ["application/pdf"],
    maxSizeMB: 10,
  },
  audit_report: {
    type: "audit_report",
    label: "Informe de Auditoría",
    description: "Informe de auditoría in situ",
    validationTypes: ["manual_review"],
    acceptedFormats: ["application/pdf"],
    maxSizeMB: 50,
  },
  photographic_evidence: {
    type: "photographic_evidence",
    label: "Evidencia Fotográfica",
    description: "Fotos de instalaciones y procesos",
    validationTypes: ["manual_review"],
    acceptedFormats: ["image/jpeg", "image/png"],
    maxSizeMB: 100,
  },
  technical_report: {
    type: "technical_report",
    label: "Informe Técnico",
    description: "Informe técnico consolidado",
    validationTypes: ["manual_review"],
    acceptedFormats: ["application/pdf"],
    maxSizeMB: 50,
  },
  esg_worksheet: {
    type: "esg_worksheet",
    label: "Hoja de Cálculo ESG",
    description: "Cálculos de métricas ESG",
    validationTypes: ["checklistValidation"],
    acceptedFormats: ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
    maxSizeMB: 10,
  },
  nfc_delivery_receipt: {
    type: "nfc_delivery_receipt",
    label: "Acta de Entrega NFC",
    description: "Acta de entrega de tags NFC programados",
    validationTypes: ["manual_review"],
    acceptedFormats: ["application/pdf"],
    maxSizeMB: 5,
  },
  retc_xml: {
    type: "retc_xml",
    label: "XML RETC",
    description: "Archivo XML para reporte RETC",
    validationTypes: ["checklistValidation"],
    acceptedFormats: ["application/xml", "text/xml"],
    maxSizeMB: 5,
  },
  final_certificate: {
    type: "final_certificate",
    label: "Certificado Final",
    description: "Certificado REP emitido",
    validationTypes: ["manual_review"],
    acceptedFormats: ["application/pdf"],
    maxSizeMB: 10,
  },
  digital_signature: {
    type: "digital_signature",
    label: "Firma Digital",
    description: "Firma digital del representante legal",
    validationTypes: ["manual_review"],
    acceptedFormats: ["image/png", "image/svg+xml"],
    maxSizeMB: 1,
  },
};

// Workflow Phase Configurations
export const WORKFLOW_PHASES: Record<WorkflowPhase, PhaseConfig> = {
  pending: {
    phase: "pending",
    name: "Solicitud Pendiente",
    description: "Solicitud de certificación recibida, en espera de revisión inicial",
    durationDays: { min: 1, max: 5 },
    responsibleRoles: ["admin"],
    requiredDocuments: [],
    optionalDocuments: [],
    allowedTransitions: {
      forward: ["reviewing"],
      backward: [],
    },
  },

  reviewing: {
    phase: "reviewing",
    name: "Revisión Inicial",
    description: "Revisión administrativa de la solicitud",
    durationDays: { min: 2, max: 7 },
    responsibleRoles: ["admin", "evaluador"],
    requiredDocuments: [],
    optionalDocuments: [],
    allowedTransitions: {
      forward: ["fase_1_analisis_documental"],
      backward: ["rejected"],
    },
  },

  rejected: {
    phase: "rejected",
    name: "Rechazada",
    description: "Solicitud rechazada",
    durationDays: { min: 0, max: 0 },
    responsibleRoles: ["admin"],
    requiredDocuments: [],
    optionalDocuments: [],
    allowedTransitions: {
      forward: [],
      backward: [],
    },
  },

  fase_1_analisis_documental: {
    phase: "fase_1_analisis_documental",
    name: "Fase 1: Análisis Documental",
    description: "Revisión de documentos legales y corporativos",
    durationDays: { min: 5, max: 10 },
    responsibleRoles: ["evaluador"],
    requiredDocuments: [
      { ...DOCUMENT_TEMPLATES.rut_certificate, required: true },
      { ...DOCUMENT_TEMPLATES.incorporation_cert, required: true },
      { ...DOCUMENT_TEMPLATES.legal_rep_id, required: true },
      { ...DOCUMENT_TEMPLATES.mutualidad_cert, required: true },
      { ...DOCUMENT_TEMPLATES.product_declarations, required: true },
    ],
    optionalDocuments: [],
    allowedTransitions: {
      forward: ["fase_2_evaluacion_tecnica"],
      backward: ["rejected"],
    },
  },

  fase_2_evaluacion_tecnica: {
    phase: "fase_2_evaluacion_tecnica",
    name: "Fase 2: Evaluación Técnica",
    description: "Evaluación técnica de especificaciones de embalajes",
    durationDays: { min: 7, max: 14 },
    responsibleRoles: ["evaluador", "tecnico"],
    requiredDocuments: [
      { ...DOCUMENT_TEMPLATES.packaging_specifications, required: true },
    ],
    optionalDocuments: [
      { ...DOCUMENT_TEMPLATES.esg_worksheet, required: false },
    ],
    allowedTransitions: {
      forward: ["fase_3_autoevaluacion"],
      backward: ["fase_1_analisis_documental"],
    },
  },

  fase_3_autoevaluacion: {
    phase: "fase_3_autoevaluacion",
    name: "Fase 3: Autoevaluación",
    description: "Autoevaluación del proveedor",
    durationDays: { min: 10, max: 20 },
    responsibleRoles: ["proveedor"],
    requiredDocuments: [
      { ...DOCUMENT_TEMPLATES.self_assessment, required: true },
    ],
    optionalDocuments: [
      { ...DOCUMENT_TEMPLATES.photographic_evidence, required: false },
    ],
    allowedTransitions: {
      forward: ["fase_4_auditoria_in_situ"],
      backward: ["fase_2_evaluacion_tecnica"],
    },
  },

  fase_4_auditoria_in_situ: {
    phase: "fase_4_auditoria_in_situ",
    name: "Fase 4: Auditoría In Situ",
    description: "Auditoría en terreno de instalaciones",
    durationDays: { min: 5, max: 15 },
    responsibleRoles: ["auditor"],
    requiredDocuments: [
      { ...DOCUMENT_TEMPLATES.audit_report, required: true },
      { ...DOCUMENT_TEMPLATES.photographic_evidence, required: true },
      { ...DOCUMENT_TEMPLATES.digital_signature, required: true },
    ],
    optionalDocuments: [],
    allowedTransitions: {
      forward: ["fase_5_emision_informe"],
      backward: ["fase_3_autoevaluacion"],
    },
    requiresFieldEvaluation: true,
  },

  fase_5_emision_informe: {
    phase: "fase_5_emision_informe",
    name: "Fase 5: Emisión de Informe",
    description: "Consolidación y emisión de informe técnico",
    durationDays: { min: 3, max: 7 },
    responsibleRoles: ["evaluador", "coordinador"],
    requiredDocuments: [
      { ...DOCUMENT_TEMPLATES.technical_report, required: true },
      { ...DOCUMENT_TEMPLATES.esg_worksheet, required: true },
    ],
    optionalDocuments: [],
    allowedTransitions: {
      forward: ["fase_6_programacion_nfc"],
      backward: ["fase_4_auditoria_in_situ"],
    },
  },

  fase_6_programacion_nfc: {
    phase: "fase_6_programacion_nfc",
    name: "Fase 6: Programación NFC",
    description: "Programación y entrega de tags NFC",
    durationDays: { min: 5, max: 10 },
    responsibleRoles: ["programador_nfc"],
    requiredDocuments: [
      { ...DOCUMENT_TEMPLATES.nfc_delivery_receipt, required: true },
    ],
    optionalDocuments: [],
    allowedTransitions: {
      forward: ["fase_7_validacion_retc"],
      backward: ["fase_5_emision_informe"],
    },
    requiresNFCProgramming: true,
  },

  fase_7_validacion_retc: {
    phase: "fase_7_validacion_retc",
    name: "Fase 7: Validación RETC",
    description: "Validación de datos para reporte RETC",
    durationDays: { min: 3, max: 5 },
    responsibleRoles: ["analista"],
    requiredDocuments: [
      { ...DOCUMENT_TEMPLATES.retc_xml, required: true },
    ],
    optionalDocuments: [],
    allowedTransitions: {
      forward: ["fase_8_emision_certificado"],
      backward: ["fase_6_programacion_nfc"],
    },
    requiresRETCValidation: true,
  },

  fase_8_emision_certificado: {
    phase: "fase_8_emision_certificado",
    name: "Fase 8: Emisión de Certificado",
    description: "Emisión del certificado REP",
    durationDays: { min: 2, max: 5 },
    responsibleRoles: ["coordinador", "gerente_general"],
    requiredDocuments: [
      { ...DOCUMENT_TEMPLATES.final_certificate, required: true },
    ],
    optionalDocuments: [],
    allowedTransitions: {
      forward: ["fase_9_publicacion"],
      backward: ["fase_7_validacion_retc"],
    },
  },

  fase_9_publicacion: {
    phase: "fase_9_publicacion",
    name: "Fase 9: Publicación",
    description: "Publicación del pasaporte digital",
    durationDays: { min: 1, max: 2 },
    responsibleRoles: ["admin"],
    requiredDocuments: [],
    optionalDocuments: [],
    allowedTransitions: {
      forward: ["fase_10_seguimiento"],
      backward: ["fase_8_emision_certificado"],
    },
  },

  fase_10_seguimiento: {
    phase: "fase_10_seguimiento",
    name: "Fase 10: Seguimiento",
    description: "Monitoreo y seguimiento continuo",
    durationDays: { min: 0, max: 730 }, // 2 years
    responsibleRoles: ["analista", "evaluador"],
    requiredDocuments: [],
    optionalDocuments: [],
    allowedTransitions: {
      forward: ["vigente"],
      backward: ["suspended"],
    },
  },

  vigente: {
    phase: "vigente",
    name: "Certificación Vigente",
    description: "Certificación activa y válida",
    durationDays: { min: 0, max: 730 }, // Up to 2 years
    responsibleRoles: ["analista"],
    requiredDocuments: [],
    optionalDocuments: [],
    allowedTransitions: {
      forward: ["suspended", "expired", "revoked"],
      backward: [],
    },
  },

  suspended: {
    phase: "suspended",
    name: "Suspendida",
    description: "Certificación temporalmente suspendida",
    durationDays: { min: 0, max: 90 },
    responsibleRoles: ["gerente_general"],
    requiredDocuments: [],
    optionalDocuments: [],
    allowedTransitions: {
      forward: ["vigente", "revoked"],
      backward: [],
    },
  },

  expired: {
    phase: "expired",
    name: "Expirada",
    description: "Certificación expirada",
    durationDays: { min: 0, max: 0 },
    responsibleRoles: [],
    requiredDocuments: [],
    optionalDocuments: [],
    allowedTransitions: {
      forward: ["renewal_requested"],
      backward: [],
    },
  },

  revoked: {
    phase: "revoked",
    name: "Revocada",
    description: "Certificación revocada permanentemente",
    durationDays: { min: 0, max: 0 },
    responsibleRoles: ["gerente_general"],
    requiredDocuments: [],
    optionalDocuments: [],
    allowedTransitions: {
      forward: [],
      backward: [],
    },
  },

  renewal_requested: {
    phase: "renewal_requested",
    name: "Renovación Solicitada",
    description: "Solicitud de renovación recibida",
    durationDays: { min: 1, max: 5 },
    responsibleRoles: ["admin"],
    requiredDocuments: [],
    optionalDocuments: [],
    allowedTransitions: {
      forward: ["fase_1_analisis_documental"],
      backward: [],
    },
  },
};

// Helper Functions
export function getPhaseConfig(phase: WorkflowPhase): PhaseConfig {
  return WORKFLOW_PHASES[phase];
}

export function canTransitionTo(currentPhase: WorkflowPhase, targetPhase: WorkflowPhase): boolean {
  const config = getPhaseConfig(currentPhase);
  return (
    config.allowedTransitions.forward.includes(targetPhase) ||
    config.allowedTransitions.backward.includes(targetPhase)
  );
}

export function isForwardTransition(currentPhase: WorkflowPhase, targetPhase: WorkflowPhase): boolean {
  const config = getPhaseConfig(currentPhase);
  return config.allowedTransitions.forward.includes(targetPhase);
}

export function isBackwardTransition(currentPhase: WorkflowPhase, targetPhase: WorkflowPhase): boolean {
  const config = getPhaseConfig(currentPhase);
  return config.allowedTransitions.backward.includes(targetPhase);
}

export function getRequiredDocuments(phase: WorkflowPhase): DocumentRequirement[] {
  return getPhaseConfig(phase).requiredDocuments;
}

export function getOptionalDocuments(phase: WorkflowPhase): DocumentRequirement[] {
  return getPhaseConfig(phase).optionalDocuments;
}

export function getAllDocuments(phase: WorkflowPhase): DocumentRequirement[] {
  const config = getPhaseConfig(phase);
  return [...config.requiredDocuments, ...config.optionalDocuments];
}

export function hasUserRole(phase: WorkflowPhase, userRole: string): boolean {
  const config = getPhaseConfig(phase);
  return config.responsibleRoles.includes(userRole);
}

export function getMissingDocuments(
  phase: WorkflowPhase,
  uploadedDocumentTypes: DocumentType[]
): DocumentRequirement[] {
  const required = getRequiredDocuments(phase);
  return required.filter(doc => !uploadedDocumentTypes.includes(doc.type));
}

export function getPhaseProgress(
  currentPhase: WorkflowPhase
): { completedPhases: number; totalPhases: number; percentage: number } {
  const phaseOrder: WorkflowPhase[] = [
    "pending",
    "reviewing",
    "fase_1_analisis_documental",
    "fase_2_evaluacion_tecnica",
    "fase_3_autoevaluacion",
    "fase_4_auditoria_in_situ",
    "fase_5_emision_informe",
    "fase_6_programacion_nfc",
    "fase_7_validacion_retc",
    "fase_8_emision_certificado",
    "fase_9_publicacion",
    "fase_10_seguimiento",
    "vigente",
  ];

  const currentIndex = phaseOrder.indexOf(currentPhase);
  const totalPhases = phaseOrder.length;

  if (currentIndex === -1) {
    // Phase not in normal flow (rejected, suspended, expired, revoked)
    return { completedPhases: 0, totalPhases, percentage: 0 };
  }

  return {
    completedPhases: currentIndex + 1,
    totalPhases,
    percentage: Math.round(((currentIndex + 1) / totalPhases) * 100),
  };
}

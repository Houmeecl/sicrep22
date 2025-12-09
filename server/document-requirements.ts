/**
 * Sistema de Documentos Requeridos por Módulo y Fase
 *
 * Define qué documentos se deben solicitar automáticamente en cada fase
 * de certificación según el módulo y tipo de certificación.
 */

export interface DocumentRequirement {
  documentType: string;
  documentName: string;
  description: string;
  phase: string;
  isRequired: boolean;
  daysToComplete?: number; // Días para completar desde la solicitud
}

export interface ModuleDocumentRequirements {
  module: string;
  moduleName: string;
  initial: {
    // Documentos para certificación inicial
    phases: Record<string, DocumentRequirement[]>;
  };
  monthly?: {
    // Documentos para renovación mensual (solo aplica a packaging)
    phases: Record<string, DocumentRequirement[]>;
  };
}

/**
 * MÓDULO REP - Acreditación REP Oficial
 * Proceso completo de 10 fases
 */
export const REP_DOCUMENT_REQUIREMENTS: ModuleDocumentRequirements = {
  module: "rep",
  moduleName: "Acreditación REP Oficial",
  initial: {
    phases: {
      solicitud_inicial: [
        {
          documentType: "rut",
          documentName: "Certificado de RUT vigente",
          description: "Certificado de RUT del SII con fecha de emisión no mayor a 3 meses",
          phase: "solicitud_inicial",
          isRequired: true,
          daysToComplete: 7
        },
        {
          documentType: "constitucion_empresa",
          documentName: "Escritura de constitución de empresa",
          description: "Documento legal que acredita la constitución de la empresa",
          phase: "solicitud_inicial",
          isRequired: true,
          daysToComplete: 7
        },
        {
          documentType: "poderes",
          documentName: "Poderes del representante legal",
          description: "Documento que acredita que el firmante tiene poderes para representar a la empresa",
          phase: "solicitud_inicial",
          isRequired: true,
          daysToComplete: 7
        }
      ],
      revision_documental: [
        {
          documentType: "factura",
          documentName: "Factura de pago",
          description: "Factura o boleta que acredite el pago de la certificación (15 UF)",
          phase: "revision_documental",
          isRequired: true,
          daysToComplete: 3
        },
        {
          documentType: "guia_despacho",
          documentName: "Guía de despacho tipo",
          description: "Ejemplo de guía de despacho utilizada por la empresa",
          phase: "revision_documental",
          isRequired: true,
          daysToComplete: 5
        },
        {
          documentType: "catalogo_productos",
          documentName: "Catálogo de productos",
          description: "Listado de productos o servicios que la empresa ofrece",
          phase: "revision_documental",
          isRequired: true,
          daysToComplete: 5
        },
        {
          documentType: "declaracion_peso",
          documentName: "Declaración jurada de peso anual de embalajes",
          description: "Declaración jurada firmada indicando que manejan menos de 300kg anuales de embalajes",
          phase: "revision_documental",
          isRequired: true,
          daysToComplete: 3
        }
      ],
      evaluacion_preliminar: [
        {
          documentType: "ficha_tecnica_embalaje",
          documentName: "Ficha técnica de embalajes",
          description: "Especificaciones técnicas de los embalajes utilizados (material, peso, dimensiones)",
          phase: "evaluacion_preliminar",
          isRequired: true,
          daysToComplete: 7
        },
        {
          documentType: "proveedor_embalajes",
          documentName: "Listado de proveedores de embalajes",
          description: "Listado de empresas que proveen los embalajes con sus respectivos RUT",
          phase: "evaluacion_preliminar",
          isRequired: false,
          daysToComplete: 5
        }
      ],
      visita_terreno: [
        {
          documentType: "plano_instalaciones",
          documentName: "Plano de instalaciones",
          description: "Plano o croquis de las instalaciones donde se almacenan/procesan los embalajes",
          phase: "visita_terreno",
          isRequired: false,
          daysToComplete: 5
        },
        {
          documentType: "protocolo_seguridad",
          documentName: "Protocolo de seguridad",
          description: "Documento que describe las medidas de seguridad implementadas en la empresa",
          phase: "visita_terreno",
          isRequired: false,
          daysToComplete: 5
        }
      ],
      analisis_cumplimiento: [
        {
          documentType: "certificado_iso14001",
          documentName: "Certificado ISO 14001 (opcional)",
          description: "Certificado ISO 14001 vigente si la empresa lo posee",
          phase: "analisis_cumplimiento",
          isRequired: false,
          daysToComplete: 3
        },
        {
          documentType: "reporte_sustentabilidad",
          documentName: "Reporte de sustentabilidad (opcional)",
          description: "Reporte de sustentabilidad o memoria anual con métricas ambientales",
          phase: "analisis_cumplimiento",
          isRequired: false,
          daysToComplete: 5
        }
      ]
    }
  }
};

/**
 * MÓDULO PACKAGING - Certificación de Embalajes
 * Proceso completo inicial + renovaciones mensuales simplificadas
 */
export const PACKAGING_DOCUMENT_REQUIREMENTS: ModuleDocumentRequirements = {
  module: "packaging",
  moduleName: "Certificación de Embalajes",
  initial: {
    phases: {
      solicitud_inicial: [
        {
          documentType: "rut",
          documentName: "Certificado de RUT vigente",
          description: "Certificado de RUT del SII con fecha de emisión no mayor a 3 meses",
          phase: "solicitud_inicial",
          isRequired: true,
          daysToComplete: 5
        },
        {
          documentType: "acreditacion_rep_vigente",
          documentName: "Acreditación REP vigente",
          description: "Certificado de acreditación REP vigente de SICREP",
          phase: "solicitud_inicial",
          isRequired: true,
          daysToComplete: 1
        }
      ],
      revision_documental: [
        {
          documentType: "ficha_tecnica_embalaje",
          documentName: "Ficha técnica del embalaje",
          description: "Especificaciones detalladas del embalaje: material, peso, dimensiones, composición",
          phase: "revision_documental",
          isRequired: true,
          daysToComplete: 5
        },
        {
          documentType: "analisis_material",
          documentName: "Análisis de composición del material",
          description: "Análisis químico o certificado del proveedor sobre la composición del material",
          phase: "revision_documental",
          isRequired: true,
          daysToComplete: 7
        },
        {
          documentType: "certificado_reciclabilidad",
          documentName: "Certificado de reciclabilidad",
          description: "Certificado del fabricante o laboratorio que acredite el porcentaje de reciclabilidad",
          phase: "revision_documental",
          isRequired: true,
          daysToComplete: 7
        }
      ],
      evaluacion_preliminar: [
        {
          documentType: "plano_empaque",
          documentName: "Plano o esquema del empaque",
          description: "Diagrama que muestre cómo se estructura el empaque y sus componentes",
          phase: "evaluacion_preliminar",
          isRequired: true,
          daysToComplete: 5
        },
        {
          documentType: "volumen_mensual_estimado",
          documentName: "Volumen mensual estimado",
          description: "Estimación del volumen mensual de embalajes en kilogramos",
          phase: "evaluacion_preliminar",
          isRequired: true,
          daysToComplete: 3
        }
      ]
    }
  },
  monthly: {
    phases: {
      renovacion_mensual: [
        {
          documentType: "reporte_uso_mensual",
          documentName: "Reporte de uso mensual",
          description: "Reporte del mes anterior indicando peso total de embalajes utilizados",
          phase: "renovacion_mensual",
          isRequired: true,
          daysToComplete: 3
        },
        {
          documentType: "registro_despachos",
          documentName: "Registro de despachos del mes",
          description: "Listado de todos los despachos realizados en el mes con sus pesos",
          phase: "renovacion_mensual",
          isRequired: true,
          daysToComplete: 3
        },
        {
          documentType: "novedades_material",
          documentName: "Novedades en materiales (opcional)",
          description: "Documento indicando si hubo cambios en los materiales de embalaje utilizados",
          phase: "renovacion_mensual",
          isRequired: false,
          daysToComplete: 2
        }
      ]
    }
  }
};

/**
 * MÓDULO CPS - Certificación de Productos y Servicios
 */
export const CPS_DOCUMENT_REQUIREMENTS: ModuleDocumentRequirements = {
  module: "cps",
  moduleName: "Certificación de Productos y Servicios",
  initial: {
    phases: {
      solicitud_inicial: [
        {
          documentType: "rut",
          documentName: "Certificado de RUT vigente",
          description: "Certificado de RUT del SII con fecha de emisión no mayor a 3 meses",
          phase: "solicitud_inicial",
          isRequired: true,
          daysToComplete: 5
        },
        {
          documentType: "ficha_producto",
          documentName: "Ficha técnica del producto",
          description: "Especificaciones técnicas completas del producto a certificar",
          phase: "solicitud_inicial",
          isRequired: true,
          daysToComplete: 7
        }
      ],
      revision_documental: [
        {
          documentType: "certificado_calidad",
          documentName: "Certificado de calidad del fabricante",
          description: "Certificado ISO 9001 o equivalente del fabricante del producto",
          phase: "revision_documental",
          isRequired: true,
          daysToComplete: 7
        },
        {
          documentType: "ensayos_laboratorio",
          documentName: "Ensayos de laboratorio",
          description: "Resultados de ensayos y tests realizados al producto",
          phase: "revision_documental",
          isRequired: true,
          daysToComplete: 10
        },
        {
          documentType: "hoja_seguridad",
          documentName: "Hoja de seguridad (si aplica)",
          description: "Hoja de datos de seguridad (MSDS) si el producto lo requiere",
          phase: "revision_documental",
          isRequired: false,
          daysToComplete: 5
        }
      ]
    }
  }
};

/**
 * MÓDULO ESG - Métricas ESG y Sostenibilidad
 */
export const ESG_DOCUMENT_REQUIREMENTS: ModuleDocumentRequirements = {
  module: "esg",
  moduleName: "Métricas ESG y Sostenibilidad",
  initial: {
    phases: {
      solicitud_inicial: [
        {
          documentType: "reporte_sustentabilidad",
          documentName: "Reporte de sustentabilidad anual",
          description: "Reporte de sustentabilidad del último año o memoria anual con datos ESG",
          phase: "solicitud_inicial",
          isRequired: true,
          daysToComplete: 7
        }
      ],
      revision_documental: [
        {
          documentType: "inventario_emisiones",
          documentName: "Inventario de emisiones GEI",
          description: "Inventario de emisiones de gases de efecto invernadero (Scope 1, 2 y 3 si está disponible)",
          phase: "revision_documental",
          isRequired: true,
          daysToComplete: 10
        },
        {
          documentType: "politica_ambiental",
          documentName: "Política ambiental de la empresa",
          description: "Documento formal con la política ambiental aprobada por gerencia",
          phase: "revision_documental",
          isRequired: true,
          daysToComplete: 5
        },
        {
          documentType: "politica_rrhh",
          documentName: "Política de recursos humanos",
          description: "Políticas de RRHH, diversidad, seguridad laboral y capacitación",
          phase: "revision_documental",
          isRequired: true,
          daysToComplete: 5
        },
        {
          documentType: "codigo_etica",
          documentName: "Código de ética",
          description: "Código de ética y conducta de la empresa",
          phase: "revision_documental",
          isRequired: true,
          daysToComplete: 5
        }
      ],
      evaluacion_preliminar: [
        {
          documentType: "certificados_ambientales",
          documentName: "Certificados ambientales (opcional)",
          description: "ISO 14001, Copper Mark, u otras certificaciones ambientales vigentes",
          phase: "evaluacion_preliminar",
          isRequired: false,
          daysToComplete: 3
        }
      ]
    }
  }
};

/**
 * Registro de todos los módulos con sus requisitos de documentos
 */
export const ALL_MODULE_DOCUMENT_REQUIREMENTS: Record<string, ModuleDocumentRequirements> = {
  rep: REP_DOCUMENT_REQUIREMENTS,
  packaging: PACKAGING_DOCUMENT_REQUIREMENTS,
  cps: CPS_DOCUMENT_REQUIREMENTS,
  esg: ESG_DOCUMENT_REQUIREMENTS,
};

/**
 * Obtener requisitos de documentos para un módulo específico
 */
export function getDocumentRequirements(
  module: string,
  certificationType: "initial" | "monthly_renewal" = "initial"
): DocumentRequirement[] {
  const moduleReqs = ALL_MODULE_DOCUMENT_REQUIREMENTS[module];

  if (!moduleReqs) {
    console.warn(`No document requirements found for module: ${module}`);
    return [];
  }

  // Para renovaciones mensuales, usar requisitos específicos si existen
  if (certificationType === "monthly_renewal" && moduleReqs.monthly) {
    const monthlyDocs: DocumentRequirement[] = [];
    for (const phase in moduleReqs.monthly.phases) {
      monthlyDocs.push(...moduleReqs.monthly.phases[phase]);
    }
    return monthlyDocs;
  }

  // Para certificaciones iniciales
  const allDocs: DocumentRequirement[] = [];
  for (const phase in moduleReqs.initial.phases) {
    allDocs.push(...moduleReqs.initial.phases[phase]);
  }

  return allDocs;
}

/**
 * Obtener requisitos de documentos para una fase específica
 */
export function getDocumentRequirementsForPhase(
  module: string,
  phase: string,
  certificationType: "initial" | "monthly_renewal" = "initial"
): DocumentRequirement[] {
  const moduleReqs = ALL_MODULE_DOCUMENT_REQUIREMENTS[module];

  if (!moduleReqs) {
    return [];
  }

  // Para renovaciones mensuales
  if (certificationType === "monthly_renewal" && moduleReqs.monthly) {
    return moduleReqs.monthly.phases[phase] || [];
  }

  // Para certificaciones iniciales
  return moduleReqs.initial.phases[phase] || [];
}

/**
 * Calcular fecha de vencimiento basada en días para completar
 */
export function calculateDueDate(daysToComplete?: number): Date {
  if (!daysToComplete) {
    // Por defecto, 7 días
    daysToComplete = 7;
  }

  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + daysToComplete);
  return dueDate;
}

/**
 * Verificar si un módulo tiene requisitos de renovación mensual
 */
export function supportsMonthlyRenewal(module: string): boolean {
  const moduleReqs = ALL_MODULE_DOCUMENT_REQUIREMENTS[module];
  return !!moduleReqs?.monthly;
}

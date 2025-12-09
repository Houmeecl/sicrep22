/**
 * Sistema de Workflow de Certificación y Acreditación SICREP
 * Define el proceso completo y los documentos requeridos por cada módulo
 */

export type CertificationPhase =
  | 'solicitud'
  | 'pago_pendiente'
  | 'revision_documental'
  | 'evaluacion_preliminar'
  | 'visita_terreno'
  | 'analisis_cumplimiento'
  | 'dictamen_tecnico'
  | 'aprobacion_comite'
  | 'emision_certificado'
  | 'seguimiento';

export type CertificationModule =
  | 'rep'              // Acreditación REP principal
  | 'cps'              // Certificación Productos y Servicios
  | 'packaging'        // Certificación Embalajes
  | 'shipments'        // Certificación Despachos
  | 'esg'              // Métricas ESG
  | 'green-bond'       // Bonos Verdes
  | 'iso-audit'        // Auditoría ISO
  | 'traceability'     // Trazabilidad Blockchain
  | 'provider-directory' // Directorio Proveedores
  | 'monitoring';      // Monitoreo Continuo

export type DocumentType =
  | 'certificate'      // Certificado oficial
  | 'report'          // Informe técnico
  | 'evaluation'      // Evaluación
  | 'audit'           // Auditoría
  | 'seal'            // Sello de acreditación
  | 'verification'    // Verificación
  | 'compliance';     // Cumplimiento

export interface ModuleDocumentRequirement {
  module: CertificationModule;
  moduleName: string;
  description: string;
  requiredDocuments: DocumentRequirement[];
  certificationPhases: CertificationPhase[];
  estimatedDuration: string; // En días
  renewalPeriod: string; // En meses
  regulatory: {
    law: string;
    authority: string;
    standards: string[];
  };
}

export interface DocumentRequirement {
  type: DocumentType;
  name: string;
  description: string;
  generatedAt: CertificationPhase[];
  required: boolean;
  template: string; // Nombre del generador
  format: 'pdf' | 'excel' | 'both';
}

/**
 * Configuración completa de módulos y sus requisitos documentales
 */
export const CERTIFICATION_MODULES: ModuleDocumentRequirement[] = [
  {
    module: 'rep',
    moduleName: 'Acreditación REP Oficial',
    description: 'Certificación principal bajo Ley 20.920 para proveedores <300kg/año',
    estimatedDuration: '15-20 días',
    renewalPeriod: '12 meses',
    regulatory: {
      law: 'Ley N° 20.920',
      authority: 'Ministerio del Medio Ambiente',
      standards: ['RETC', 'ISO 14001'],
    },
    certificationPhases: [
      'solicitud',
      'pago_pendiente',
      'revision_documental',
      'evaluacion_preliminar',
      'visita_terreno',
      'analisis_cumplimiento',
      'dictamen_tecnico',
      'aprobacion_comite',
      'emision_certificado',
      'seguimiento',
    ],
    requiredDocuments: [
      {
        type: 'certificate',
        name: 'Certificado REP Oficial',
        description: 'Certificado oficial de acreditación REP con validez legal',
        generatedAt: ['emision_certificado'],
        required: true,
        template: 'generateEnhancedREPCertificate',
        format: 'pdf',
      },
      {
        type: 'report',
        name: 'Informe de Evaluación Técnica',
        description: 'Reporte detallado del proceso de evaluación',
        generatedAt: ['dictamen_tecnico'],
        required: true,
        template: 'generateEvaluationReport',
        format: 'pdf',
      },
      {
        type: 'evaluation',
        name: 'Evaluación Documental',
        description: 'Análisis de documentación presentada',
        generatedAt: ['revision_documental'],
        required: true,
        template: 'generateDocumentalEvaluation',
        format: 'pdf',
      },
      {
        type: 'evaluation',
        name: 'Evaluación Operativa',
        description: 'Resultado de visita en terreno',
        generatedAt: ['visita_terreno'],
        required: true,
        template: 'generateOperationalEvaluation',
        format: 'pdf',
      },
      {
        type: 'seal',
        name: 'Sello SICREP',
        description: 'Sello de acreditación para uso en documentación',
        generatedAt: ['emision_certificado'],
        required: true,
        template: 'generateSICREPSeal',
        format: 'pdf',
      },
      {
        type: 'compliance',
        name: 'Reporte RETC',
        description: 'Declaración para Registro RETC',
        generatedAt: ['emision_certificado', 'seguimiento'],
        required: true,
        template: 'generateRETCReport',
        format: 'both',
      },
    ],
  },

  {
    module: 'cps',
    moduleName: 'Certificación de Productos y Servicios (CPS)',
    description: 'Certificación de productos específicos del proveedor',
    estimatedDuration: '10-15 días',
    renewalPeriod: '24 meses',
    regulatory: {
      law: 'Ley N° 20.920',
      authority: 'SICREP',
      standards: ['ISO 9001', 'Norma Chilena NCh'],
    },
    certificationPhases: [
      'solicitud',
      'revision_documental',
      'evaluacion_preliminar',
      'dictamen_tecnico',
      'emision_certificado',
    ],
    requiredDocuments: [
      {
        type: 'certificate',
        name: 'Certificado CPS',
        description: 'Certificado de producto/servicio específico',
        generatedAt: ['emision_certificado'],
        required: true,
        template: 'generateCPSCertificate',
        format: 'pdf',
      },
      {
        type: 'report',
        name: 'Ficha Técnica de Producto',
        description: 'Especificaciones técnicas del producto certificado',
        generatedAt: ['emision_certificado'],
        required: true,
        template: 'generateProductDatasheet',
        format: 'pdf',
      },
      {
        type: 'verification',
        name: 'Verificación de Conformidad',
        description: 'Verificación de cumplimiento con estándares',
        generatedAt: ['dictamen_tecnico'],
        required: true,
        template: 'generateConformityVerification',
        format: 'pdf',
      },
      {
        type: 'seal',
        name: 'Etiqueta CPS',
        description: 'Etiqueta para el producto certificado',
        generatedAt: ['emision_certificado'],
        required: true,
        template: 'generateCPSLabel',
        format: 'pdf',
      },
    ],
  },

  {
    module: 'packaging',
    moduleName: 'Certificación de Embalajes',
    description: 'Certificación de materiales de embalaje y packaging',
    estimatedDuration: '8-12 días',
    renewalPeriod: '12 meses',
    regulatory: {
      law: 'Ley N° 20.920 Art. 24',
      authority: 'Ministerio del Medio Ambiente',
      standards: ['RETC Embalajes', 'ISO 14021'],
    },
    certificationPhases: [
      'solicitud',
      'revision_documental',
      'evaluacion_preliminar',
      'emision_certificado',
    ],
    requiredDocuments: [
      {
        type: 'certificate',
        name: 'Certificado de Embalaje',
        description: 'Certificado oficial de embalaje sostenible',
        generatedAt: ['emision_certificado'],
        required: true,
        template: 'generatePackagingCertificate',
        format: 'pdf',
      },
      {
        type: 'report',
        name: 'Análisis de Material',
        description: 'Composición y reciclabilidad del material',
        generatedAt: ['evaluacion_preliminar'],
        required: true,
        template: 'generateMaterialAnalysis',
        format: 'pdf',
      },
      {
        type: 'compliance',
        name: 'Declaración de Reciclabilidad',
        description: 'Porcentaje de reciclabilidad y gestión de residuos',
        generatedAt: ['emision_certificado'],
        required: true,
        template: 'generateRecyclabilityDeclaration',
        format: 'pdf',
      },
    ],
  },

  {
    module: 'shipments',
    moduleName: 'Certificación de Despachos',
    description: 'Certificación de despachos con trazabilidad completa',
    estimatedDuration: '3-5 días',
    renewalPeriod: 'Por despacho',
    regulatory: {
      law: 'Ley N° 20.920',
      authority: 'SICREP',
      standards: ['Trazabilidad Blockchain', 'NFC/QR'],
    },
    certificationPhases: [
      'solicitud',
      'verificacion',
      'emision_certificado',
    ],
    requiredDocuments: [
      {
        type: 'certificate',
        name: 'Certificado de Despacho',
        description: 'Certificado individual por despacho',
        generatedAt: ['emision_certificado'],
        required: true,
        template: 'generateShipmentCertificate',
        format: 'pdf',
      },
      {
        type: 'verification',
        name: 'Guía de Despacho Certificada',
        description: 'Guía con QR/NFC de verificación',
        generatedAt: ['emision_certificado'],
        required: true,
        template: 'generateCertifiedDeliveryNote',
        format: 'pdf',
      },
      {
        type: 'report',
        name: 'Reporte de Trazabilidad',
        description: 'Cadena de custodia del despacho',
        generatedAt: ['emision_certificado'],
        required: true,
        template: 'generateTraceabilityReport',
        format: 'pdf',
      },
    ],
  },

  {
    module: 'esg',
    moduleName: 'Métricas ESG y Sostenibilidad',
    description: 'Evaluación ESG y cumplimiento Copper Mark 2026',
    estimatedDuration: '15-20 días',
    renewalPeriod: '12 meses',
    regulatory: {
      law: 'Copper Mark Standards',
      authority: 'Copper Mark / SICREP',
      standards: ['GRI Standards', 'ISO 14001', 'ISO 26000'],
    },
    certificationPhases: [
      'solicitud',
      'revision_documental',
      'evaluacion_preliminar',
      'analisis_cumplimiento',
      'emision_certificado',
      'seguimiento',
    ],
    requiredDocuments: [
      {
        type: 'report',
        name: 'Informe ESG Completo',
        description: 'Análisis de dimensiones Ambiental, Social y Gobernanza',
        generatedAt: ['emision_certificado'],
        required: true,
        template: 'generateESGReport',
        format: 'pdf',
      },
      {
        type: 'certificate',
        name: 'Certificado ESG',
        description: 'Certificado de score ESG',
        generatedAt: ['emision_certificado'],
        required: true,
        template: 'generateESGCertificate',
        format: 'pdf',
      },
      {
        type: 'report',
        name: 'Reporte de Huella de Carbono',
        description: 'Cálculo y análisis de emisiones de CO₂',
        generatedAt: ['analisis_cumplimiento'],
        required: true,
        template: 'generateCarbonFootprintReport',
        format: 'pdf',
      },
      {
        type: 'report',
        name: 'Scorecard ESG',
        description: 'Tarjeta de puntuación por dimensión',
        generatedAt: ['emision_certificado'],
        required: true,
        template: 'generateESGScorecard',
        format: 'both',
      },
      {
        type: 'compliance',
        name: 'Copper Mark Compliance Report',
        description: 'Reporte de cumplimiento Copper Mark 2026',
        generatedAt: ['emision_certificado'],
        required: false,
        template: 'generateCopperMarkReport',
        format: 'pdf',
      },
    ],
  },

  {
    module: 'green-bond',
    moduleName: 'Certificación Bono Verde',
    description: 'Certificación para bonos verdes y financiamiento sostenible',
    estimatedDuration: '20-30 días',
    renewalPeriod: '12 meses',
    regulatory: {
      law: 'Green Bond Principles',
      authority: 'ICMA / SICREP',
      standards: ['GBP', 'Climate Bonds Standard'],
    },
    certificationPhases: [
      'solicitud',
      'revision_documental',
      'evaluacion_preliminar',
      'analisis_cumplimiento',
      'dictamen_tecnico',
      'emision_certificado',
    ],
    requiredDocuments: [
      {
        type: 'certificate',
        name: 'Certificado de Bono Verde',
        description: 'Certificación oficial de bono verde',
        generatedAt: ['emision_certificado'],
        required: true,
        template: 'generateGreenBondCertificate',
        format: 'pdf',
      },
      {
        type: 'report',
        name: 'Informe de Uso de Fondos',
        description: 'Reporte de aplicación de recursos',
        generatedAt: ['seguimiento'],
        required: true,
        template: 'generateFundsUsageReport',
        format: 'pdf',
      },
      {
        type: 'report',
        name: 'Reporte de Impacto Ambiental',
        description: 'Medición de impacto de proyectos financiados',
        generatedAt: ['seguimiento'],
        required: true,
        template: 'generateEnvironmentalImpactReport',
        format: 'pdf',
      },
    ],
  },

  {
    module: 'iso-audit',
    moduleName: 'Auditoría ISO 14001',
    description: 'Auditoría de sistema de gestión ambiental',
    estimatedDuration: '10-15 días',
    renewalPeriod: '36 meses',
    regulatory: {
      law: 'ISO 14001:2015',
      authority: 'INN / SICREP',
      standards: ['ISO 14001', 'ISO 19011'],
    },
    certificationPhases: [
      'solicitud',
      'revision_documental',
      'visita_terreno',
      'analisis_cumplimiento',
      'emision_certificado',
    ],
    requiredDocuments: [
      {
        type: 'certificate',
        name: 'Certificado ISO 14001',
        description: 'Certificado de conformidad ISO',
        generatedAt: ['emision_certificado'],
        required: true,
        template: 'generateISOCertificate',
        format: 'pdf',
      },
      {
        type: 'audit',
        name: 'Informe de Auditoría',
        description: 'Reporte detallado de auditoría',
        generatedAt: ['analisis_cumplimiento'],
        required: true,
        template: 'generateAuditReport',
        format: 'pdf',
      },
      {
        type: 'report',
        name: 'Plan de Acción Correctiva',
        description: 'No conformidades y acciones correctivas',
        generatedAt: ['analisis_cumplimiento'],
        required: true,
        template: 'generateCorrectiveActionPlan',
        format: 'pdf',
      },
    ],
  },

  {
    module: 'traceability',
    moduleName: 'Trazabilidad Blockchain',
    description: 'Registro inmutable de certificados en blockchain',
    estimatedDuration: 'Inmediato',
    renewalPeriod: 'Permanente',
    regulatory: {
      law: 'N/A',
      authority: 'SICREP / Polygon',
      standards: ['Blockchain Polygon', 'NFC/QR'],
    },
    certificationPhases: ['emision_certificado'],
    requiredDocuments: [
      {
        type: 'verification',
        name: 'Certificado de Registro Blockchain',
        description: 'Comprobante de registro en blockchain',
        generatedAt: ['emision_certificado'],
        required: true,
        template: 'generateBlockchainCertificate',
        format: 'pdf',
      },
      {
        type: 'report',
        name: 'Reporte de Trazabilidad',
        description: 'Histórico completo de transacciones',
        generatedAt: ['seguimiento'],
        required: true,
        template: 'generateTraceabilityTimeline',
        format: 'pdf',
      },
    ],
  },

  {
    module: 'provider-directory',
    moduleName: 'Directorio de Proveedores Acreditados',
    description: 'Publicación en directorio público de proveedores',
    estimatedDuration: '1-2 días',
    renewalPeriod: 'Automático',
    regulatory: {
      law: 'Ley N° 20.920',
      authority: 'SICREP',
      standards: ['Transparencia Pública'],
    },
    certificationPhases: ['emision_certificado', 'seguimiento'],
    requiredDocuments: [
      {
        type: 'report',
        name: 'Ficha de Proveedor Acreditado',
        description: 'Información pública del proveedor',
        generatedAt: ['emision_certificado'],
        required: true,
        template: 'generateProviderProfile',
        format: 'pdf',
      },
      {
        type: 'verification',
        name: 'QR de Verificación Pública',
        description: 'QR para verificación en línea',
        generatedAt: ['emision_certificado'],
        required: true,
        template: 'generatePublicVerificationQR',
        format: 'pdf',
      },
    ],
  },

  {
    module: 'monitoring',
    moduleName: 'Monitoreo Continuo',
    description: 'Seguimiento periódico de cumplimiento',
    estimatedDuration: 'Continuo',
    renewalPeriod: 'Mensual',
    regulatory: {
      law: 'Ley N° 20.920',
      authority: 'SICREP',
      standards: ['Monitoreo IoT', 'Reportes Automáticos'],
    },
    certificationPhases: ['seguimiento'],
    requiredDocuments: [
      {
        type: 'report',
        name: 'Reporte Mensual de Monitoreo',
        description: 'Dashboard de métricas mensuales',
        generatedAt: ['seguimiento'],
        required: true,
        template: 'generateMonthlyMonitoringReport',
        format: 'pdf',
      },
      {
        type: 'report',
        name: 'Alertas y Notificaciones',
        description: 'Reporte de incidencias y alertas',
        generatedAt: ['seguimiento'],
        required: false,
        template: 'generateAlertsReport',
        format: 'pdf',
      },
      {
        type: 'compliance',
        name: 'Reporte de Cumplimiento Continuo',
        description: 'Estado de cumplimiento en tiempo real',
        generatedAt: ['seguimiento'],
        required: true,
        template: 'generateContinuousComplianceReport',
        format: 'both',
      },
    ],
  },
];

/**
 * Obtiene la configuración de un módulo específico
 */
export function getModuleConfiguration(module: CertificationModule): ModuleDocumentRequirement | undefined {
  return CERTIFICATION_MODULES.find(m => m.module === module);
}

/**
 * Obtiene todos los documentos requeridos para un módulo
 */
export function getRequiredDocuments(module: CertificationModule): DocumentRequirement[] {
  const config = getModuleConfiguration(module);
  return config?.requiredDocuments.filter(doc => doc.required) || [];
}

/**
 * Obtiene documentos que deben generarse en una fase específica
 */
export function getDocumentsForPhase(
  module: CertificationModule,
  phase: CertificationPhase
): DocumentRequirement[] {
  const config = getModuleConfiguration(module);
  return config?.requiredDocuments.filter(doc =>
    doc.generatedAt.includes(phase)
  ) || [];
}

/**
 * Verifica si un módulo está completo (todos documentos generados)
 */
export function isModuleComplete(
  module: CertificationModule,
  generatedDocuments: string[]
): boolean {
  const required = getRequiredDocuments(module);
  return required.every(doc => generatedDocuments.includes(doc.name));
}

/**
 * Calcula el progreso de un módulo (porcentaje de documentos generados)
 */
export function calculateModuleProgress(
  module: CertificationModule,
  generatedDocuments: string[]
): number {
  const required = getRequiredDocuments(module);
  if (required.length === 0) return 100;

  const completed = required.filter(doc =>
    generatedDocuments.includes(doc.name)
  ).length;

  return Math.round((completed / required.length) * 100);
}

export default CERTIFICATION_MODULES;

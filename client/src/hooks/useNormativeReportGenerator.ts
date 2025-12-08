/**
 * Hook React para generar informes de cumplimiento normativo completos
 */

import { useState } from 'react'
import { useToast } from '@/hooks/use-toast'
import { NormativeComplianceReportGenerator, type AuditScoreDetail } from '@/lib/normative-pdf-generator'
import {
  addDocumentaryCriteriaSection,
  addOperationalCriteriaSection,
  addValueAddedSection,
  addWorkflowSection,
  addESGMetricsSection,
  addNonConformitiesSection,
  addCorrectiveActionsSection,
  addDeclarationSection,
  addSignaturesSection
} from '@/lib/normative-sections'

export function useNormativeReportGenerator() {
  const [isGenerating, setIsGenerating] = useState(false)
  const { toast } = useToast()

  /**
   * Generar informe normativo completo
   */
  const generateFullNormativeReport = async (data: {
    certification: any
    provider: any
    cps?: any
    esg?: any
    workflow: any[]
    representative?: any
  }) => {
    setIsGenerating(true)

    try {
      // Simular scores de auditoría (en producción vendrían de la API)
      const scores = generateMockAuditScores(data.certification, data.provider, data.esg)

      const generator = new NormativeComplianceReportGenerator()

      // Generar informe base con todas las secciones
      generator.generateFullReport({
        certification: data.certification,
        provider: data.provider,
        scores,
        workflow: data.workflow,
        esg: data.esg,
        representative: data.representative
      })

      // Agregar secciones detalladas
      addDocumentaryCriteriaSection(generator, scores.details)
      addOperationalCriteriaSection(generator, scores.details)
      addValueAddedSection(generator, scores.details, data.esg)
      addWorkflowSection(generator, data.workflow, data.certification)
      addESGMetricsSection(generator, data.esg)

      // No conformidades (simular)
      const nonConformities = generateMockNonConformities(scores.total)
      addNonConformitiesSection(generator, nonConformities)

      // Acciones correctivas
      const correctiveActions = generateMockCorrectiveActions(nonConformities)
      addCorrectiveActionsSection(generator, correctiveActions)

      // Declaración jurada y firmas
      addDeclarationSection(generator, data.provider, data.representative)
      addSignaturesSection(generator)

      // Guardar
      const filename = `SICREP_Informe_Normativo_${data.certification.certificationCode}_${new Date().toISOString().split('T')[0]}.pdf`
      generator.save(filename)

      toast({
        title: 'Informe normativo generado',
        description: `Se ha descargado ${filename}`,
        duration: 5000
      })

      return generator.getBlob()
    } catch (error) {
      console.error('Error generating normative report:', error)
      toast({
        variant: 'destructive',
        title: 'Error al generar informe',
        description: 'Ocurrió un error al generar el informe normativo. Intenta nuevamente.'
      })
    } finally {
      setIsGenerating(false)
    }
  }

  /**
   * Generar solo certificado de acreditación (versión resumida)
   */
  const generateCertificateOnly = async (data: {
    certification: any
    provider: any
    totalScore: number
  }) => {
    setIsGenerating(true)

    try {
      const generator = new NormativeComplianceReportGenerator()

      // Solo portada y resumen ejecutivo
      generator.generateFullReport({
        certification: data.certification,
        provider: data.provider,
        scores: {
          total: data.totalScore,
          documentary: Math.round(data.totalScore * 0.4),
          operational: Math.round(data.totalScore * 0.4),
          valueAdded: Math.round(data.totalScore * 0.2),
          details: []
        },
        workflow: [],
        esg: null,
        representative: null
      })

      const filename = `SICREP_Certificado_${data.certification.certificationCode}_${new Date().toISOString().split('T')[0]}.pdf`
      generator.save(filename)

      toast({
        title: 'Certificado generado',
        description: `Se ha descargado ${filename}`
      })
    } catch (error) {
      console.error('Error generating certificate:', error)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Error al generar el certificado'
      })
    } finally {
      setIsGenerating(false)
    }
  }

  return {
    isGenerating,
    generateFullNormativeReport,
    generateCertificateOnly
  }
}

// ==================== HELPERS ====================

/**
 * Generar scores de auditoría simulados
 * En producción, estos vendrían de la base de datos
 */
function generateMockAuditScores(
  certification: any,
  provider: any,
  esg: any
): {
  total: number
  documentary: number
  operational: number
  valueAdded: number
  details: AuditScoreDetail[]
} {
  const details: AuditScoreDetail[] = []

  // DOCUMENTALES (40 puntos)
  details.push({
    category: 'documentary',
    subcategory: 'legal',
    maxPoints: 2.5,
    obtainedPoints: 2.5,
    requirement: 'Certificado de Vigencia de la Empresa',
    evidence: 'Certificado_Vigencia_2024.pdf',
    status: 'compliant',
    observations: 'Vigente hasta 31/12/2024'
  })

  details.push({
    category: 'documentary',
    subcategory: 'legal',
    maxPoints: 2.5,
    obtainedPoints: 2.5,
    requirement: 'RUT de la Empresa',
    evidence: 'RUT_' + provider.rut + '.pdf',
    status: 'compliant',
    observations: ''
  })

  details.push({
    category: 'documentary',
    subcategory: 'legal',
    maxPoints: 2.5,
    obtainedPoints: 2.0,
    requirement: 'Escritura de Constitución',
    evidence: 'Escritura_Constitucion.pdf',
    status: 'partial',
    observations: 'Documento escaneado, requiere versión notarizada'
  })

  details.push({
    category: 'documentary',
    subcategory: 'legal',
    maxPoints: 2.5,
    obtainedPoints: 2.5,
    requirement: 'Poder del Representante Legal',
    evidence: 'Poder_Representante.pdf',
    status: 'compliant',
    observations: 'Vigente y actualizado'
  })

  details.push({
    category: 'documentary',
    subcategory: 'environmental',
    maxPoints: 5,
    obtainedPoints: esg ? 5 : 3,
    requirement: 'Resolución de Calificación Ambiental (RCA)',
    evidence: esg ? 'RCA_2024.pdf' : 'No aplica',
    status: esg ? 'compliant' : 'partial',
    observations: esg ? 'RCA favorable vigente' : 'Actividad exenta de RCA'
  })

  details.push({
    category: 'documentary',
    subcategory: 'environmental',
    maxPoints: 5,
    obtainedPoints: 4,
    requirement: 'Certificación ISO 14001',
    evidence: 'ISO14001_Certificado.pdf',
    status: 'partial',
    observations: 'En proceso de renovación'
  })

  // OPERATIVOS (40 puntos)
  details.push({
    category: 'operational',
    subcategory: 'waste',
    maxPoints: 5,
    obtainedPoints: 5,
    requirement: 'Plan de manejo de residuos aprobado',
    evidence: 'Plan_Residuos_2024.pdf',
    status: 'compliant',
    observations: 'Aprobado por SEREMI'
  })

  details.push({
    category: 'operational',
    subcategory: 'waste',
    maxPoints: 5,
    obtainedPoints: 4,
    requirement: 'Segregación en origen implementada',
    evidence: 'Fotos_Segregacion.pdf',
    status: 'partial',
    observations: 'Falta señalización en área 3'
  })

  details.push({
    category: 'operational',
    subcategory: 'training',
    maxPoints: 5,
    obtainedPoints: 5,
    requirement: 'Programa de capacitación anual',
    evidence: 'Programa_Capacitacion_2024.pdf',
    status: 'compliant',
    observations: '100% del personal capacitado'
  })

  details.push({
    category: 'operational',
    subcategory: 'training',
    maxPoints: 5,
    obtainedPoints: 5,
    requirement: 'Registros de asistencia',
    evidence: 'Registros_Asistencia.xlsx',
    status: 'compliant',
    observations: 'Documentación completa'
  })

  // VALOR AGREGADO (20 puntos)
  details.push({
    category: 'valueAdded',
    subcategory: 'ecodesign',
    maxPoints: 5,
    obtainedPoints: esg ? (parseFloat(esg.recycledMaterialPercent || 0) >= 25 ? 5 : 3) : 0,
    requirement: 'Uso de materiales reciclados (>25%)',
    evidence: esg ? `${esg.recycledMaterialPercent}% material reciclado` : 'No documentado',
    status: esg && parseFloat(esg.recycledMaterialPercent || 0) >= 25 ? 'compliant' : 'partial',
    observations: ''
  })

  details.push({
    category: 'valueAdded',
    subcategory: 'ecodesign',
    maxPoints: 5,
    obtainedPoints: esg ? (parseFloat(esg.recyclingRate || 0) >= 80 ? 5 : 3) : 0,
    requirement: 'Diseño para reciclabilidad (>80%)',
    evidence: esg ? `${esg.recyclingRate}% reciclabilidad` : 'No documentado',
    status: esg && parseFloat(esg.recyclingRate || 0) >= 80 ? 'compliant' : 'partial',
    observations: ''
  })

  details.push({
    category: 'valueAdded',
    subcategory: 'certifications',
    maxPoints: 5,
    obtainedPoints: esg?.copperMarkCompliant ? 5 : 0,
    requirement: 'Copper Mark o equivalente',
    evidence: esg?.copperMarkCompliant ? 'Copper_Mark_Certificate.pdf' : 'No obtenida',
    status: esg?.copperMarkCompliant ? 'compliant' : 'non-compliant',
    observations: esg?.copperMarkCompliant ? 'Certificación vigente' : 'Pendiente de obtención'
  })

  details.push({
    category: 'valueAdded',
    subcategory: 'certifications',
    maxPoints: 5,
    obtainedPoints: 3,
    requirement: 'Iniciativas de economía circular',
    evidence: 'Programa_EC.pdf',
    status: 'partial',
    observations: 'Programa en implementación'
  })

  // Calcular totales
  const documentary = details
    .filter(d => d.category === 'documentary')
    .reduce((sum, d) => sum + d.obtainedPoints, 0)

  const operational = details
    .filter(d => d.category === 'operational')
    .reduce((sum, d) => sum + d.obtainedPoints, 0)

  const valueAdded = details
    .filter(d => d.category === 'valueAdded')
    .reduce((sum, d) => sum + d.obtainedPoints, 0)

  return {
    total: Math.round(documentary + operational + valueAdded),
    documentary: Math.round(documentary),
    operational: Math.round(operational),
    valueAdded: Math.round(valueAdded),
    details
  }
}

/**
 * Generar no conformidades simuladas
 */
function generateMockNonConformities(totalScore: number) {
  if (totalScore >= 85) {
    return [] // Sin no conformidades
  }

  const nonConformities: any[] = []

  if (totalScore < 80) {
    nonConformities.push({
      severity: 'minor',
      title: 'Señalización incompleta en área de residuos',
      requirement: 'Segregación en origen - Requisito 6.1',
      description: 'Se detectó falta de señalización en contenedores del área 3',
      deadline: '30 días'
    })
  }

  if (totalScore < 75) {
    nonConformities.push({
      severity: 'major',
      title: 'Certificación ISO 14001 vencida',
      requirement: 'Certificaciones Ambientales - Requisito 5.2',
      description: 'La certificación ISO 14001 venció hace 2 meses',
      deadline: '60 días'
    })
  }

  return nonConformities
}

/**
 * Generar acciones correctivas
 */
function generateMockCorrectiveActions(nonConformities: any[]) {
  return nonConformities.map((nc, idx) => ({
    description: `Corregir: ${nc.title}`,
    responsible: 'Jefe de Operaciones',
    deadline: nc.deadline,
    status: 'Pendiente',
    ncReference: `NC-${idx + 1}`
  }))
}

/**
 * Secciones Detalladas para Informes Normativos
 * Evaluación de Criterios Documentales, Operativos y Valor Agregado
 */

import { NormativeComplianceReportGenerator, type AuditScoreDetail, SCORING_SYSTEM } from './normative-pdf-generator'

// ==================== EXTENSIÓN DEL GENERADOR ====================

export function addDocumentaryCriteriaSection(
  generator: any,
  details: AuditScoreDetail[]
) {
  generator.doc.addPage()
  generator.addSectionHeader('5. CRITERIOS DOCUMENTALES (40 PUNTOS)')

  generator.addParagraph(
    'Los criterios documentales evalúan la completitud y vigencia de la documentación legal, administrativa ' +
    'y técnica requerida para operar como proveedor acreditado bajo la Ley 20.920.'
  )

  generator.yPos += 10

  // 5.1 Documentos Legales
  generator.addSubsection('5.1 Documentos Legales y Administrativos (10 puntos)')

  const legalDocs = details.filter(d => d.category === 'documentary' && d.subcategory === 'legal')

  generator.doc.autoTable({
    startY: generator.yPos,
    head: [['Requisito', 'Puntos', 'Estado', 'Evidencia']],
    body: legalDocs.map(doc => [
      doc.requirement,
      `${doc.obtainedPoints}/${doc.maxPoints}`,
      doc.status === 'compliant' ? '✓ Cumple' :
        doc.status === 'partial' ? '~ Parcial' : '✗ No Cumple',
      doc.evidence.substring(0, 30) + '...'
    ]),
    margin: { left: generator.margin },
    styles: { fontSize: 9 },
    headStyles: { fillColor: [34, 197, 94] },
    columnStyles: {
      0: { cellWidth: 70 },
      1: { cellWidth: 25, halign: 'center' },
      2: { cellWidth: 30, halign: 'center' },
      3: { cellWidth: 45 }
    }
  })

  generator.yPos = generator.doc.lastAutoTable?.finalY || generator.yPos + 40
  generator.yPos += 10

  // 5.2 Certificaciones Ambientales
  generator.addSubsection('5.2 Certificaciones Ambientales (10 puntos)')

  const envCerts = details.filter(d => d.category === 'documentary' && d.subcategory === 'environmental')

  generator.doc.autoTable({
    startY: generator.yPos,
    head: [['Requisito', 'Puntos', 'Estado', 'Vigencia']],
    body: envCerts.map(cert => [
      cert.requirement,
      `${cert.obtainedPoints}/${cert.maxPoints}`,
      cert.status === 'compliant' ? '✓ Cumple' : cert.status === 'partial' ? '~ Parcial' : '✗ No Cumple',
      cert.evidence
    ]),
    margin: { left: generator.margin },
    styles: { fontSize: 9 },
    headStyles: { fillColor: [34, 197, 94] }
  })

  generator.yPos = generator.doc.lastAutoTable?.finalY || generator.yPos + 40
  generator.yPos += 10

  // 5.3 Procedimientos
  generator.addSubsection('5.3 Procedimientos Operativos Estándar (10 puntos)')

  generator.addParagraph(
    'Se verifica la existencia, aprobación y actualización de procedimientos operativos estándar (POE) ' +
    'que documentan las prácticas de gestión ambiental del proveedor.'
  )

  // 5.4 Trazabilidad
  generator.checkPageBreak(60)
  generator.addSubsection('5.4 Trazabilidad y Registros (10 puntos)')

  generator.addParagraph(
    'Evaluación del sistema de trazabilidad implementado para rastrear productos desde el origen hasta ' +
    'el fin de su vida útil, incluyendo registros de control de calidad y declaraciones de origen.'
  )

  // Resumen de puntuación documentales
  generator.yPos += 10
  const docTotal = details
    .filter(d => d.category === 'documentary')
    .reduce((sum, d) => sum + d.obtainedPoints, 0)

  generator.doc.setFillColor(240, 240, 240)
  generator.doc.rect(generator.margin, generator.yPos, generator.contentWidth, 15, 'F')
  generator.doc.setFontSize(12)
  generator.doc.setFont('helvetica', 'bold')
  generator.doc.text(
    `SUBTOTAL CRITERIOS DOCUMENTALES: ${docTotal}/40 puntos`,
    generator.pageWidth / 2,
    generator.yPos + 10,
    { align: 'center' }
  )

  generator.yPos += 20
}

export function addOperationalCriteriaSection(
  generator: any,
  details: AuditScoreDetail[]
) {
  generator.doc.addPage()
  generator.addSectionHeader('6. CRITERIOS OPERATIVOS (40 PUNTOS)')

  generator.addParagraph(
    'Los criterios operativos evalúan la implementación práctica de sistemas de gestión ambiental, ' +
    'infraestructura, capacitación del personal y cumplimiento de procedimientos.'
  )

  generator.yPos += 10

  // 6.1 Gestión de Residuos
  generator.addSubsection('6.1 Gestión de Residuos (10 puntos)')

  const wasteManagement = details.filter(d => d.category === 'operational' && d.subcategory === 'waste')

  generator.addText('Evaluación de prácticas de gestión de residuos:', { bold: true })
  generator.yPos += 3

  wasteManagement.forEach(item => {
    generator.checkPageBreak(12)
    const status = item.status === 'compliant' ? '✓' : item.status === 'partial' ? '~' : '✗'
    const color = item.status === 'compliant' ? [34, 197, 94] :
                  item.status === 'partial' ? [234, 179, 8] : [239, 68, 68]

    generator.doc.setTextColor(...color)
    generator.doc.text(status, generator.margin + 5, generator.yPos)
    generator.doc.setTextColor(0, 0, 0)
    generator.doc.text(`${item.requirement} (${item.obtainedPoints}/${item.maxPoints} pts)`, generator.margin + 10, generator.yPos)
    generator.yPos += 5

    if (item.observations) {
      generator.doc.setFontSize(8)
      generator.doc.setTextColor(100, 100, 100)
      generator.doc.text(`   Obs: ${item.observations}`, generator.margin + 10, generator.yPos)
      generator.doc.setTextColor(0, 0, 0)
      generator.doc.setFontSize(10)
      generator.yPos += 5
    }
  })

  generator.yPos += 10

  // 6.2 Capacitación
  generator.addSubsection('6.2 Capacitación del Personal (10 puntos)')

  generator.addParagraph(
    'Se evalúa el programa de capacitación ambiental, incluyendo frecuencia, contenidos, asistencia ' +
    'y evaluación de competencias del personal.'
  )

  generator.yPos += 5

  const training = details.filter(d => d.category === 'operational' && d.subcategory === 'training')

  generator.doc.autoTable({
    startY: generator.yPos,
    head: [['Aspecto Evaluado', 'Resultado', 'Puntos']],
    body: training.map(t => [
      t.requirement,
      t.status === 'compliant' ? 'Satisfactorio' : t.status === 'partial' ? 'Parcialmente satisfactorio' : 'No satisfactorio',
      `${t.obtainedPoints}/${t.maxPoints}`
    ]),
    margin: { left: generator.margin },
    styles: { fontSize: 9 },
    headStyles: { fillColor: [34, 197, 94] }
  })

  generator.yPos = generator.doc.lastAutoTable?.finalY || generator.yPos + 30
  generator.yPos += 10

  // 6.3 Infraestructura
  generator.addSubsection('6.3 Infraestructura y Equipamiento (10 puntos)')

  generator.addParagraph(
    'Verificación de áreas de almacenamiento, equipos de pesaje, sistemas de protección ambiental ' +
    'y cumplimiento de estándares de infraestructura.'
  )

  // 6.4 Cumplimiento
  generator.checkPageBreak(60)
  generator.addSubsection('6.4 Cumplimiento y Verificación (10 puntos)')

  generator.addParagraph(
    'Evaluación de auditorías internas, acciones correctivas implementadas, indicadores de desempeño ' +
    'ambiental y reportes a autoridades competentes.'
  )

  // Resumen operativos
  generator.yPos += 10
  const opTotal = details
    .filter(d => d.category === 'operational')
    .reduce((sum, d) => sum + d.obtainedPoints, 0)

  generator.doc.setFillColor(240, 240, 240)
  generator.doc.rect(generator.margin, generator.yPos, generator.contentWidth, 15, 'F')
  generator.doc.setFontSize(12)
  generator.doc.setFont('helvetica', 'bold')
  generator.doc.text(
    `SUBTOTAL CRITERIOS OPERATIVOS: ${opTotal}/40 puntos`,
    generator.pageWidth / 2,
    generator.yPos + 10,
    { align: 'center' }
  )

  generator.yPos += 20
}

export function addValueAddedSection(
  generator: any,
  details: AuditScoreDetail[],
  esg: any
) {
  generator.doc.addPage()
  generator.addSectionHeader('7. VALOR AGREGADO Y MEJORA CONTINUA (20 PUNTOS)')

  generator.addParagraph(
    'Esta sección evalúa iniciativas de mejora continua, innovación en ecodiseño, uso de materiales ' +
    'reciclados y certificaciones adicionales que demuestran compromiso con la economía circular.'
  )

  generator.yPos += 10

  // 7.1 Ecodiseño
  generator.addSubsection('7.1 Ecodiseño y Economía Circular (10 puntos)')

  const ecodesign = details.filter(d => d.category === 'valueAdded' && d.subcategory === 'ecodesign')

  if (esg) {
    generator.addKeyValue('Porcentaje de Material Reciclado', `${esg.recycledMaterialPercent || 0}%`)
    generator.addKeyValue('Reciclabilidad del Producto', `${esg.recyclingRate || 0}%`)
    generator.addKeyValue('Análisis de Ciclo de Vida', esg.lifecycleAnalysis ? 'Realizado' : 'No realizado')
  }

  generator.yPos += 10

  // 7.2 Certificaciones Adicionales
  generator.addSubsection('7.2 Certificaciones Adicionales (10 puntos)')

  const additionalCerts = details.filter(d => d.category === 'valueAdded' && d.subcategory === 'certifications')

  generator.doc.autoTable({
    startY: generator.yPos,
    head: [['Certificación', 'Estado', 'Puntos', 'Vigencia']],
    body: additionalCerts.map(cert => [
      cert.requirement,
      cert.status === 'compliant' ? '✓ Obtenida' : '✗ No obtenida',
      `${cert.obtainedPoints}/${cert.maxPoints}`,
      cert.evidence
    ]),
    margin: { left: generator.margin },
    styles: { fontSize: 9 },
    headStyles: { fillColor: [34, 197, 94] }
  })

  generator.yPos = generator.doc.lastAutoTable?.finalY || generator.yPos + 30
  generator.yPos += 10

  // Copper Mark
  if (esg?.copperMarkCompliant) {
    generator.doc.setFillColor(209, 250, 229)
    generator.doc.rect(generator.margin, generator.yPos, generator.contentWidth, 15, 'F')
    generator.doc.setFontSize(10)
    generator.doc.setFont('helvetica', 'bold')
    generator.doc.setTextColor(22, 101, 52)
    generator.doc.text(
      '✓ COPPER MARK COMPLIANT - Cumple con estándares internacionales de minería responsable',
      generator.margin + 5,
      generator.yPos + 10
    )
    generator.doc.setTextColor(0, 0, 0)
    generator.yPos += 20
  }

  // Resumen valor agregado
  const vaTotal = details
    .filter(d => d.category === 'valueAdded')
    .reduce((sum, d) => sum + d.obtainedPoints, 0)

  generator.doc.setFillColor(240, 240, 240)
  generator.doc.rect(generator.margin, generator.yPos, generator.contentWidth, 15, 'F')
  generator.doc.setFontSize(12)
  generator.doc.setFont('helvetica', 'bold')
  generator.doc.text(
    `SUBTOTAL VALOR AGREGADO: ${vaTotal}/20 puntos`,
    generator.pageWidth / 2,
    generator.yPos + 10,
    { align: 'center' }
  )

  generator.yPos += 20
}

export function addWorkflowSection(
  generator: any,
  workflow: any[],
  certification: any
) {
  generator.doc.addPage()
  generator.addSectionHeader('8. FLUJO DE ACREDITACIÓN - 11 FASES')

  generator.addParagraph(
    'El proceso de acreditación SICREP consta de 11 fases secuenciales, cada una con requisitos específicos ' +
    'y tiempos estimados de ejecución. A continuación se detalla el estado de cada fase.'
  )

  generator.yPos += 10

  const phases = [
    { id: 1, key: 'solicitud_inicial', name: 'Solicitud Inicial', sla: '1 día', required: ['Formulario', 'RUT', 'Cert. Vigencia'] },
    { id: 2, key: 'pago_pendiente', name: 'Pago de Certificación', sla: '5 días', required: ['Comprobante de pago', 'Factura'] },
    { id: 3, key: 'revision_documental', name: 'Revisión Documental', sla: '2-3 días', required: ['Docs legales', 'Políticas', 'Licencias'] },
    { id: 4, key: 'evaluacion_preliminar', name: 'Evaluación Preliminar', sla: '3-4 días', required: ['Checklist', 'Informe preliminar'] },
    { id: 5, key: 'visita_terreno', name: 'Visita en Terreno', sla: '1-2 días', required: ['Protocolo visita', 'Evidencias fotográficas'] },
    { id: 6, key: 'analisis_cumplimiento', name: 'Análisis de Cumplimiento', sla: '2-3 días', required: ['Matriz cumplimiento', 'Gap analysis'] },
    { id: 7, key: 'dictamen_tecnico', name: 'Dictamen Técnico', sla: '2 días', required: ['Informe técnico', 'Puntuación'] },
    { id: 8, key: 'aprobacion_comite', name: 'Aprobación Comité', sla: '3-5 días', required: ['Acta comité', 'Resolución'] },
    { id: 9, key: 'emision_certificado', name: 'Emisión de Certificado', sla: '1 día', required: ['Certificado firmado', 'Código QR'] },
    { id: 10, key: 'publicacion', name: 'Publicación', sla: '1 día', required: ['Registro público', 'Sello digital'] },
    { id: 11, key: 'seguimiento', name: 'Seguimiento', sla: '12 meses', required: ['Auditorías', 'Reportes trimestrales'] }
  ]

  phases.forEach((phase, idx) => {
    generator.checkPageBreak(35)

    const phaseHistory = workflow.find(h => h.phase === phase.key)
    const isComplete = !!phaseHistory
    const isCurrent = certification.currentPhase === phase.key

    // Box para cada fase
    const boxColor = isComplete ? [34, 197, 94] : isCurrent ? [234, 179, 8] : [229, 231, 235]
    generator.doc.setFillColor(...boxColor)
    generator.doc.roundedRect(generator.margin, generator.yPos, generator.contentWidth, 30, 2, 2, 'F')

    // Título de la fase
    generator.doc.setTextColor(isComplete || isCurrent ? 255 : 100, isComplete || isCurrent ? 255 : 100, isComplete || isCurrent ? 255 : 100)
    generator.doc.setFontSize(11)
    generator.doc.setFont('helvetica', 'bold')
    const statusIcon = isComplete ? '✓' : isCurrent ? '◐' : '○'
    generator.doc.text(`${statusIcon} FASE ${phase.id}: ${phase.name}`, generator.margin + 5, generator.yPos + 7)

    generator.doc.setFontSize(9)
    generator.doc.setFont('helvetica', 'normal')
    generator.doc.text(`SLA: ${phase.sla}`, generator.margin + 5, generator.yPos + 13)

    if (phaseHistory) {
      generator.doc.text(
        `Fecha: ${new Date(phaseHistory.timestamp).toLocaleDateString('es-CL')}`,
        generator.margin + 5,
        generator.yPos + 18
      )
      if (phaseHistory.performedBy) {
        generator.doc.text(
          `Responsable: ${phaseHistory.performedBy}`,
          generator.margin + 5,
          generator.yPos + 23
        )
      }
    } else {
      generator.doc.text(isCurrent ? 'EN PROGRESO' : 'PENDIENTE', generator.margin + 5, generator.yPos + 18)
    }

    generator.doc.setTextColor(0, 0, 0)
    generator.yPos += 35
  })

  // Timeline visual
  generator.yPos += 10
  generator.addSubsection('8.1 Línea de Tiempo')

  const completedPhases = workflow.length
  const progressPercent = (completedPhases / 11 * 100).toFixed(0)

  generator.doc.setFillColor(229, 231, 235)
  generator.doc.rect(generator.margin, generator.yPos, generator.contentWidth, 10, 'F')

  generator.doc.setFillColor(34, 197, 94)
  generator.doc.rect(generator.margin, generator.yPos, generator.contentWidth * (completedPhases / 11), 10, 'F')

  generator.doc.setFontSize(10)
  generator.doc.setFont('helvetica', 'bold')
  generator.doc.text(`${completedPhases}/11 fases completadas (${progressPercent}%)`, generator.pageWidth / 2, generator.yPos + 7, { align: 'center' })

  generator.yPos += 15
}

export function addESGMetricsSection(
  generator: any,
  esg: any
) {
  generator.doc.addPage()
  generator.addSectionHeader('9. MÉTRICAS ESG Y SOSTENIBILIDAD')

  if (!esg) {
    generator.addParagraph('No se han registrado métricas ESG para esta certificación.')
    return
  }

  generator.addParagraph(
    'Las métricas ESG (Environmental, Social, Governance) cuantifican el impacto ambiental y social ' +
    'de las operaciones del proveedor, alineadas con los Objetivos de Desarrollo Sostenible (ODS).'
  )

  generator.yPos += 10

  // Tabla de métricas
  generator.doc.autoTable({
    startY: generator.yPos,
    head: [['Métrica', 'Valor', 'Unidad', 'Objetivo', 'Cumplimiento']],
    body: [
      [
        'Emisiones CO2',
        esg.co2EmissionsTons || '0',
        'toneladas',
        '< 250',
        parseFloat(esg.co2EmissionsTons || 0) < 250 ? '✓' : '✗'
      ],
      [
        'Tasa de Reciclabilidad',
        esg.recyclingRate || '0',
        '%',
        '> 80%',
        parseFloat(esg.recyclingRate || 0) > 80 ? '✓' : '✗'
      ],
      [
        'Uso de Agua',
        esg.waterUsageM3 || '0',
        'm³',
        '< 1200',
        parseFloat(esg.waterUsageM3 || 0) < 1200 ? '✓' : '✗'
      ],
      [
        'Energía Renovable',
        esg.renewableEnergyPercent || '0',
        '%',
        '> 85%',
        parseFloat(esg.renewableEnergyPercent || 0) > 85 ? '✓' : '✗'
      ],
      [
        'Material Reciclado',
        esg.recycledMaterialPercent || '0',
        '%',
        '> 25%',
        parseFloat(esg.recycledMaterialPercent || 0) > 25 ? '✓' : '✗'
      ]
    ],
    margin: { left: generator.margin },
    styles: { fontSize: 9 },
    headStyles: { fillColor: [34, 197, 94] },
    columnStyles: {
      0: { cellWidth: 50 },
      1: { cellWidth: 30, halign: 'right' },
      2: { cellWidth: 30 },
      3: { cellWidth: 30 },
      4: { cellWidth: 30, halign: 'center' }
    }
  })

  generator.yPos = generator.doc.lastAutoTable?.finalY || generator.yPos + 60
  generator.yPos += 10

  // ODS aplicables
  generator.addSubsection('9.1 Objetivos de Desarrollo Sostenible (ODS)')

  const ods = [
    'ODS 12: Producción y Consumo Responsables',
    'ODS 13: Acción por el Clima',
    'ODS 15: Vida de Ecosistemas Terrestres'
  ]

  ods.forEach(od => {
    generator.doc.setFontSize(9)
    generator.doc.text(`✓ ${od}`, generator.margin + 5, generator.yPos)
    generator.yPos += 6
  })
}

export function addNonConformitiesSection(
  generator: any,
  nonConformities: any[]
) {
  generator.doc.addPage()
  generator.addSectionHeader('11. NO CONFORMIDADES Y OBSERVACIONES')

  if (!nonConformities || nonConformities.length === 0) {
    generator.doc.setFillColor(209, 250, 229)
    generator.doc.rect(generator.margin, generator.yPos, generator.contentWidth, 15, 'F')
    generator.doc.setTextColor(22, 101, 52)
    generator.doc.setFont('helvetica', 'bold')
    generator.doc.text(
      '✓ NO SE DETECTARON NO CONFORMIDADES',
      generator.pageWidth / 2,
      generator.yPos + 10,
      { align: 'center' }
    )
    generator.doc.setTextColor(0, 0, 0)
    generator.yPos += 20
    return
  }

  generator.addParagraph(
    'Las siguientes no conformidades fueron identificadas durante el proceso de auditoría y requieren ' +
    'acciones correctivas por parte del proveedor.'
  )

  generator.yPos += 10

  nonConformities.forEach((nc, idx) => {
    generator.checkPageBreak(40)

    const severity = nc.severity || 'minor'
    const color = severity === 'critical' ? [239, 68, 68] :
                  severity === 'major' ? [234, 179, 8] : [59, 130, 246]

    generator.doc.setFillColor(...color)
    generator.doc.rect(generator.margin, generator.yPos, 5, 25, 'F')

    generator.doc.setFillColor(249, 250, 251)
    generator.doc.rect(generator.margin + 5, generator.yPos, generator.contentWidth - 5, 25, 'F')

    generator.doc.setFontSize(10)
    generator.doc.setFont('helvetica', 'bold')
    generator.doc.text(`NC-${idx + 1}: ${nc.title}`, generator.margin + 10, generator.yPos + 7)

    generator.doc.setFont('helvetica', 'normal')
    generator.doc.setFontSize(9)
    generator.doc.text(`Severidad: ${severity.toUpperCase()}`, generator.margin + 10, generator.yPos + 13)
    generator.doc.text(`Requisito: ${nc.requirement}`, generator.margin + 10, generator.yPos + 18)

    generator.yPos += 30
  })
}

export function addCorrectiveActionsSection(
  generator: any,
  actions: any[]
) {
  generator.doc.addPage()
  generator.addSectionHeader('12. PLAN DE ACCIONES CORRECTIVAS')

  generator.addParagraph(
    'El proveedor debe implementar las siguientes acciones correctivas dentro de los plazos establecidos ' +
    'para mantener la vigencia de la acreditación.'
  )

  generator.yPos += 10

  if (!actions || actions.length === 0) {
    generator.addParagraph('No se requieren acciones correctivas.')
    return
  }

  generator.doc.autoTable({
    startY: generator.yPos,
    head: [['Acción', 'Responsable', 'Plazo', 'Estado']],
    body: actions.map(action => [
      action.description,
      action.responsible,
      action.deadline,
      action.status || 'Pendiente'
    ]),
    margin: { left: generator.margin },
    styles: { fontSize: 9 },
    headStyles: { fillColor: [34, 197, 94] }
  })

  generator.yPos = generator.doc.lastAutoTable?.finalY || generator.yPos + 40
}

export function addDeclarationSection(
  generator: any,
  provider: any,
  representative: any
) {
  generator.doc.addPage()
  generator.addSectionHeader('15. DECLARACIÓN JURADA')

  generator.addParagraph(
    'Yo, ' + (representative?.name || '[Nombre del Representante Legal]') + ', RUT ' +
    (representative?.rut || '[RUT]') + ', en mi calidad de Representante Legal de ' +
    provider.name + ', RUT ' + provider.rut + ', declaro bajo juramento que:'
  )

  generator.yPos += 5

  const declarations = [
    'Toda la información proporcionada en este proceso de acreditación es veraz y comprobable.',
    'La empresa cumple con toda la normativa ambiental vigente aplicable a sus operaciones.',
    'Se han implementado todos los sistemas de gestión declarados en la documentación.',
    'La empresa se compromete a mantener los estándares de calidad durante la vigencia de la acreditación.',
    'Se notificará de inmediato cualquier cambio material que pueda afectar el cumplimiento normativo.',
    'Se autoriza a SICREP a realizar auditorías de seguimiento durante el período de vigencia.',
    'La información declarada es consistente con los registros ante la autoridad ambiental.'
  ]

  declarations.forEach((decl, idx) => {
    generator.checkPageBreak(8)
    generator.doc.setFontSize(9)
    generator.doc.text(`${idx + 1}. ${decl}`, generator.margin + 5, generator.yPos)
    generator.yPos += 6
  })

  generator.yPos += 15

  // Firma
  generator.doc.setDrawColor(0, 0, 0)
  generator.doc.line(generator.margin + 20, generator.yPos, generator.margin + 90, generator.yPos)
  generator.yPos += 5

  generator.doc.setFontSize(9)
  generator.doc.text('Firma Representante Legal', generator.margin + 20, generator.yPos)
  generator.yPos += 5
  generator.doc.text(representative?.name || '[Nombre]', generator.margin + 20, generator.yPos)
  generator.yPos += 5
  generator.doc.text('RUT: ' + (representative?.rut || '[RUT]'), generator.margin + 20, generator.yPos)

  generator.yPos += 15
  generator.doc.text('Lugar y Fecha: ______________________', generator.margin + 20, generator.yPos)
}

export function addSignaturesSection(
  generator: any
) {
  generator.doc.addPage()
  generator.addSectionHeader('16. FIRMAS Y APROBACIONES')

  generator.addParagraph(
    'El presente informe de cumplimiento normativo ha sido revisado y aprobado por:'
  )

  generator.yPos += 10

  const signatures = [
    { title: 'Auditor Principal', name: '[Nombre Auditor]', credential: 'Registro SMA N° XXXX' },
    { title: 'Jefe Técnico SICREP', name: '[Nombre Jefe Técnico]', credential: 'Ingeniero Ambiental' },
    { title: 'Gerente de Certificación', name: '[Nombre Gerente]', credential: 'Cédula Profesional XXXX' }
  ]

  signatures.forEach(sig => {
    generator.checkPageBreak(40)

    generator.doc.setFontSize(10)
    generator.doc.setFont('helvetica', 'bold')
    generator.doc.text(sig.title, generator.margin + 5, generator.yPos)
    generator.yPos += 20

    generator.doc.setDrawColor(0, 0, 0)
    generator.doc.line(generator.margin + 5, generator.yPos, generator.margin + 80, generator.yPos)
    generator.yPos += 5

    generator.doc.setFontSize(9)
    generator.doc.setFont('helvetica', 'normal')
    generator.doc.text(sig.name, generator.margin + 5, generator.yPos)
    generator.yPos += 5
    generator.doc.text(sig.credential, generator.margin + 5, generator.yPos)

    generator.yPos += 15
  })

  // Sello oficial
  generator.yPos += 10
  generator.doc.setDrawColor(34, 197, 94)
  generator.doc.setLineWidth(2)
  generator.doc.circle(generator.pageWidth / 2, generator.yPos + 20, 25)

  generator.doc.setFontSize(12)
  generator.doc.setFont('helvetica', 'bold')
  generator.doc.setTextColor(34, 197, 94)
  generator.doc.text('SELLO', generator.pageWidth / 2, generator.yPos + 15, { align: 'center' })
  generator.doc.text('OFICIAL', generator.pageWidth / 2, generator.yPos + 21, { align: 'center' })
  generator.doc.text('SICREP', generator.pageWidth / 2, generator.yPos + 27, { align: 'center' })

  generator.doc.setTextColor(0, 0, 0)
}

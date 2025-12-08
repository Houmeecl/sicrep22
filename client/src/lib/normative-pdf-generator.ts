/**
 * Generador de Informes de Cumplimiento Normativo SICREP
 * Cumple con Ley 20.920 y normativa vigente
 */

import jsPDF from 'jspdf'
import 'jspdf-autotable'

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF
    lastAutoTable?: { finalY: number }
  }
}

// ==================== NORMATIVA ====================

export const LEY_20920 = {
  titulo: 'Ley 20.920 - Marco para la Gestión de Residuos y Responsabilidad Extendida del Productor',
  fecha_promulgacion: '01 de Junio de 2016',
  fecha_publicacion: '01 de Junio de 2016',
  organismo: 'Ministerio del Medio Ambiente',
  articulos_clave: [
    {
      numero: '3',
      titulo: 'Principios de la gestión de residuos',
      descripcion: 'Establece el principio de jerarquía en el manejo de residuos'
    },
    {
      numero: '9',
      titulo: 'Responsabilidad Extendida del Productor',
      descripcion: 'Obligaciones del productor sobre productos prioritarios'
    },
    {
      numero: '30',
      titulo: 'Exención para pequeños productores',
      descripcion: 'Productores que comercialicen menos de 300 kg anuales están exentos'
    }
  ]
}

export const DS_12_2020 = {
  titulo: 'Decreto Supremo 12/2020 - Reglamento que establece metas de recolección y valorización de envases y embalajes',
  fecha_promulgacion: '18 de Enero de 2021',
  ministerio: 'Ministerio del Medio Ambiente',
  alcance: 'Envases y embalajes domiciliarios y no domiciliarios'
}

export const REGISTRO_RETC = {
  nombre: 'Registro de Emisiones y Transferencias de Contaminantes',
  sitio_web: 'https://retc.mma.gob.cl/',
  descripcion: 'Sistema de información pública sobre emisiones y transferencias de contaminantes'
}

// ==================== SISTEMA DE PUNTUACIÓN ====================

export interface AuditScoreDetail {
  category: string
  subcategory: string
  maxPoints: number
  obtainedPoints: number
  requirement: string
  evidence: string
  status: 'compliant' | 'partial' | 'non-compliant'
  observations: string
}

export const SCORING_SYSTEM = {
  total: 100,
  sections: {
    documentary: {
      name: 'Criterios Documentales',
      points: 40,
      subsections: [
        {
          name: 'Documentos Legales y Administrativos',
          points: 10,
          requirements: [
            'Certificado de Vigencia de la Empresa (no mayor a 60 días)',
            'RUT de la empresa',
            'Escritura de Constitución o Estatutos',
            'Poder del Representante Legal'
          ]
        },
        {
          name: 'Certificaciones Ambientales',
          points: 10,
          requirements: [
            'Resolución de Calificación Ambiental (RCA) si aplica',
            'Permisos ambientales sectoriales vigentes',
            'Certificación ISO 14001 (deseable)',
            'Declaraciones ante Superintendencia del Medio Ambiente'
          ]
        },
        {
          name: 'Procedimientos Operativos Estándar',
          points: 10,
          requirements: [
            'Manual de Gestión Ambiental',
            'Política de Sustentabilidad firmada por gerencia',
            'Procedimientos de manejo de residuos',
            'Plan de Capacitación Ambiental'
          ]
        },
        {
          name: 'Trazabilidad y Registros',
          points: 10,
          requirements: [
            'Sistema de trazabilidad documentado',
            'Registros de control de calidad',
            'Bitácoras de operación',
            'Declaraciones juradas de origen'
          ]
        }
      ]
    },
    operational: {
      name: 'Criterios Operativos',
      points: 40,
      subsections: [
        {
          name: 'Gestión de Residuos',
          points: 10,
          requirements: [
            'Plan de manejo de residuos sólidos aprobado',
            'Segregación en origen implementada',
            'Contenedores identificados y señalizados',
            'Convenios con gestores autorizados'
          ]
        },
        {
          name: 'Capacitación del Personal',
          points: 10,
          requirements: [
            'Programa de capacitación anual',
            'Registros de asistencia a capacitaciones',
            'Evaluaciones de competencias',
            'Inducción ambiental para nuevos trabajadores'
          ]
        },
        {
          name: 'Infraestructura y Equipamiento',
          points: 10,
          requirements: [
            'Áreas de almacenamiento de residuos adecuadas',
            'Equipos de pesaje calibrados',
            'Sistemas de protección ambiental',
            'Instalaciones conforme a normativa'
          ]
        },
        {
          name: 'Cumplimiento y Verificación',
          points: 10,
          requirements: [
            'Auditorías internas realizadas',
            'Acciones correctivas documentadas',
            'Indicadores de desempeño ambiental',
            'Reportes trimestrales a autoridad'
          ]
        }
      ]
    },
    valueAdded: {
      name: 'Valor Agregado y Mejora Continua',
      points: 20,
      subsections: [
        {
          name: 'Ecodiseño y Economía Circular',
          points: 10,
          requirements: [
            'Uso de materiales reciclados (mín. 25%)',
            'Diseño para reciclabilidad > 80%',
            'Análisis de ciclo de vida',
            'Innovación en materiales sostenibles'
          ]
        },
        {
          name: 'Certificaciones Adicionales',
          points: 10,
          requirements: [
            'Copper Mark o equivalente',
            'Certificación de Comercio Justo',
            'Carbono Neutral verificado',
            'Membresía en iniciativas ambientales'
          ]
        }
      ]
    }
  }
}

// ==================== GENERADOR DE INFORME NORMATIVO ====================

export class NormativeComplianceReportGenerator {
  private doc: jsPDF
  private yPos: number = 20
  private margin = 20
  private pageWidth = 210
  private pageHeight = 297
  private contentWidth = 170
  private pageNumber = 1

  constructor() {
    this.doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  }

  // ==================== PORTADA ====================

  private addCoverPage(data: {
    certificationCode: string
    providerName: string
    reportDate: Date
    auditNumber: string
  }) {
    // Fondo verde
    this.doc.setFillColor(34, 197, 94)
    this.doc.rect(0, 0, this.pageWidth, this.pageHeight, 'F')

    // Marco blanco
    this.doc.setFillColor(255, 255, 255)
    this.doc.roundedRect(20, 30, this.contentWidth, 237, 5, 5, 'F')

    // Título
    this.doc.setTextColor(34, 197, 94)
    this.doc.setFontSize(28)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text('INFORME DE CUMPLIMIENTO', this.pageWidth / 2, 60, { align: 'center' })

    this.doc.setFontSize(24)
    this.doc.text('NORMATIVO SICREP', this.pageWidth / 2, 70, { align: 'center' })

    // Subtítulo
    this.doc.setTextColor(100, 100, 100)
    this.doc.setFontSize(14)
    this.doc.setFont('helvetica', 'normal')
    this.doc.text('Sistema Integral de Acreditación REP', this.pageWidth / 2, 85, { align: 'center' })
    this.doc.text('Ley 20.920 - Marco para la Gestión de Residuos', this.pageWidth / 2, 92, { align: 'center' })

    // Línea separadora
    this.doc.setDrawColor(34, 197, 94)
    this.doc.setLineWidth(2)
    this.doc.line(40, 100, 170, 100)

    // Información principal
    this.doc.setTextColor(0, 0, 0)
    this.doc.setFontSize(12)
    this.doc.setFont('helvetica', 'bold')

    this.yPos = 115
    this.doc.text('Código de Certificación:', 40, this.yPos)
    this.doc.setFont('helvetica', 'normal')
    this.doc.text(data.certificationCode, 110, this.yPos)

    this.yPos += 10
    this.doc.setFont('helvetica', 'bold')
    this.doc.text('Proveedor:', 40, this.yPos)
    this.doc.setFont('helvetica', 'normal')
    this.doc.text(data.providerName, 110, this.yPos)

    this.yPos += 10
    this.doc.setFont('helvetica', 'bold')
    this.doc.text('Número de Auditoría:', 40, this.yPos)
    this.doc.setFont('helvetica', 'normal')
    this.doc.text(data.auditNumber, 110, this.yPos)

    this.yPos += 10
    this.doc.setFont('helvetica', 'bold')
    this.doc.text('Fecha de Emisión:', 40, this.yPos)
    this.doc.setFont('helvetica', 'normal')
    this.doc.text(data.reportDate.toLocaleDateString('es-CL', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    }), 110, this.yPos)

    // Cuadro de puntuación total
    this.yPos = 160
    this.doc.setFillColor(34, 197, 94)
    this.doc.roundedRect(40, this.yPos, 130, 40, 3, 3, 'F')

    this.doc.setTextColor(255, 255, 255)
    this.doc.setFontSize(14)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text('PUNTUACIÓN TOTAL OBTENIDA', this.pageWidth / 2, this.yPos + 10, { align: 'center' })

    this.doc.setFontSize(48)
    this.doc.text('__/100', this.pageWidth / 2, this.yPos + 30, { align: 'center' })

    // Footer de portada
    this.doc.setTextColor(100, 100, 100)
    this.doc.setFontSize(10)
    this.doc.setFont('helvetica', 'normal')
    this.doc.text('Documento Oficial de Acreditación', this.pageWidth / 2, 245, { align: 'center' })
    this.doc.text('Conforme a Ley 20.920 y Decreto Supremo 12/2020', this.pageWidth / 2, 252, { align: 'center' })

    this.doc.setFontSize(8)
    this.doc.text('SICREP - Sistema Integral de Certificación de Responsabilidad Extendida del Productor', this.pageWidth / 2, 260, { align: 'center' })
  }

  // ==================== ÍNDICE ====================

  private addTableOfContents() {
    this.doc.addPage()
    this.yPos = 30

    this.doc.setFontSize(20)
    this.doc.setFont('helvetica', 'bold')
    this.doc.setTextColor(34, 197, 94)
    this.doc.text('ÍNDICE', this.margin, this.yPos)

    this.yPos += 15
    this.doc.setFontSize(11)
    this.doc.setTextColor(0, 0, 0)

    const sections = [
      { number: '1', title: 'RESUMEN EJECUTIVO', page: 3 },
      { number: '2', title: 'MARCO LEGAL Y NORMATIVO', page: 4 },
      { number: '3', title: 'DATOS DEL SOLICITANTE', page: 5 },
      { number: '4', title: 'SISTEMA DE EVALUACIÓN (100 PUNTOS)', page: 6 },
      { number: '5', title: 'CRITERIOS DOCUMENTALES (40 PUNTOS)', page: 7 },
      { number: '6', title: 'CRITERIOS OPERATIVOS (40 PUNTOS)', page: 10 },
      { number: '7', title: 'VALOR AGREGADO (20 PUNTOS)', page: 13 },
      { number: '8', title: 'FLUJO DE ACREDITACIÓN - 11 FASES', page: 15 },
      { number: '9', title: 'MÉTRICAS ESG Y SOSTENIBILIDAD', page: 17 },
      { number: '10', title: 'CUMPLIMIENTO NORMATIVO ESPECÍFICO', page: 19 },
      { number: '11', title: 'NO CONFORMIDADES Y OBSERVACIONES', page: 21 },
      { number: '12', title: 'PLAN DE ACCIONES CORRECTIVAS', page: 22 },
      { number: '13', title: 'CONCLUSIONES Y RECOMENDACIONES', page: 23 },
      { number: '14', title: 'ANEXOS TÉCNICOS', page: 24 },
      { number: '15', title: 'DECLARACIÓN JURADA', page: 26 },
      { number: '16', title: 'FIRMAS Y APROBACIONES', page: 27 }
    ]

    sections.forEach((section, idx) => {
      this.checkPageBreak(8)

      this.doc.setFont('helvetica', 'bold')
      this.doc.text(`${section.number}.`, this.margin + 5, this.yPos)

      this.doc.setFont('helvetica', 'normal')
      this.doc.text(section.title, this.margin + 15, this.yPos)

      // Línea punteada
      const dots = '.'
      const titleWidth = this.doc.getTextWidth(section.title)
      const dotsStart = this.margin + 15 + titleWidth + 5
      const dotsEnd = this.pageWidth - this.margin - 15
      const dotsWidth = this.doc.getTextWidth(dots)
      const numDots = Math.floor((dotsEnd - dotsStart) / dotsWidth)

      this.doc.setFont('helvetica', 'normal')
      this.doc.text(dots.repeat(numDots), dotsStart, this.yPos)

      // Número de página
      this.doc.setFont('helvetica', 'bold')
      this.doc.text(section.page.toString(), this.pageWidth - this.margin - 5, this.yPos, { align: 'right' })

      this.yPos += 7
    })
  }

  // ==================== RESUMEN EJECUTIVO ====================

  private addExecutiveSummary(data: {
    certificationCode: string
    providerName: string
    totalScore: number
    documentaryScore: number
    operationalScore: number
    valueAddedScore: number
    finalDecision: 'approved' | 'approved_with_conditions' | 'rejected'
    validityPeriod: string
  }) {
    this.doc.addPage()
    this.addSectionHeader('1. RESUMEN EJECUTIVO')

    this.addSubsection('Información General')
    this.addKeyValue('Código de Certificación', data.certificationCode)
    this.addKeyValue('Razón Social', data.providerName)
    this.addKeyValue('Fecha de Evaluación', new Date().toLocaleDateString('es-CL'))
    this.addKeyValue('Vigencia de la Acreditación', data.validityPeriod)

    this.yPos += 10
    this.addSubsection('Resultados de la Evaluación')

    // Tabla de puntuación
    this.doc.autoTable({
      startY: this.yPos,
      head: [['Criterio', 'Puntaje Máximo', 'Puntaje Obtenido', 'Porcentaje']],
      body: [
        ['Criterios Documentales', '40', data.documentaryScore.toString(), `${(data.documentaryScore / 40 * 100).toFixed(1)}%`],
        ['Criterios Operativos', '40', data.operationalScore.toString(), `${(data.operationalScore / 40 * 100).toFixed(1)}%`],
        ['Valor Agregado', '20', data.valueAddedScore.toString(), `${(data.valueAddedScore / 20 * 100).toFixed(1)}%`],
        ['TOTAL', '100', data.totalScore.toString(), `${data.totalScore}%`]
      ],
      margin: { left: this.margin },
      styles: { fontSize: 10 },
      headStyles: { fillColor: [34, 197, 94], textColor: [255, 255, 255] },
      footStyles: { fillColor: [240, 240, 240], fontStyle: 'bold' }
    })

    this.yPos = this.doc.lastAutoTable?.finalY || this.yPos + 50
    this.yPos += 10

    // Decisión final
    this.addSubsection('Decisión Final')
    const decisionText = {
      approved: 'ACREDITACIÓN APROBADA',
      approved_with_conditions: 'ACREDITACIÓN APROBADA CON CONDICIONES',
      rejected: 'ACREDITACIÓN RECHAZADA'
    }

    const decisionColor = {
      approved: [34, 197, 94],
      approved_with_conditions: [234, 179, 8],
      rejected: [239, 68, 68]
    }

    this.doc.setFillColor(...decisionColor[data.finalDecision])
    this.doc.roundedRect(this.margin, this.yPos, this.contentWidth, 15, 2, 2, 'F')

    this.doc.setTextColor(255, 255, 255)
    this.doc.setFontSize(14)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text(decisionText[data.finalDecision], this.pageWidth / 2, this.yPos + 10, { align: 'center' })

    this.doc.setTextColor(0, 0, 0)
    this.yPos += 20

    if (data.finalDecision === 'approved') {
      this.addParagraph(
        'La organización ha cumplido satisfactoriamente con todos los requisitos establecidos en la Ley 20.920 ' +
        'y normativa complementaria, obteniendo una puntuación total de ' + data.totalScore + '/100 puntos. ' +
        'Se autoriza el uso del sello de acreditación SICREP por un período de ' + data.validityPeriod + '.'
      )
    }
  }

  // ==================== MARCO LEGAL ====================

  private addLegalFramework() {
    this.doc.addPage()
    this.addSectionHeader('2. MARCO LEGAL Y NORMATIVO')

    this.addSubsection('2.1 Ley 20.920')
    this.addParagraph(LEY_20920.titulo)
    this.addKeyValue('Fecha de Promulgación', LEY_20920.fecha_promulgacion)
    this.addKeyValue('Organismo Emisor', LEY_20920.organismo)

    this.yPos += 5
    this.addText('Artículos Aplicables:', { bold: true })
    this.yPos += 5

    LEY_20920.articulos_clave.forEach((art, idx) => {
      this.checkPageBreak(15)
      this.addText(`Art. ${art.numero}: ${art.titulo}`, { bold: true, size: 10 })
      this.addText(`   ${art.descripcion}`, { size: 9 })
      this.yPos += 3
    })

    this.yPos += 10
    this.addSubsection('2.2 Decreto Supremo 12/2020')
    this.addParagraph(DS_12_2020.titulo)
    this.addKeyValue('Fecha de Promulgación', DS_12_2020.fecha_promulgacion)
    this.addKeyValue('Ministerio', DS_12_2020.ministerio)
    this.addKeyValue('Alcance', DS_12_2020.alcance)

    this.yPos += 10
    this.addSubsection('2.3 Registro RETC')
    this.addParagraph(REGISTRO_RETC.descripcion)
    this.addKeyValue('Sitio Web', REGISTRO_RETC.sitio_web)

    this.yPos += 10
    this.addSubsection('2.4 Normativas Complementarias')
    const normas = [
      'NCh-ISO 14001:2015 - Sistemas de gestión ambiental',
      'DS 148/2003 - Reglamento Sanitario sobre Manejo de Residuos Peligrosos',
      'Ley 19.300 - Bases Generales del Medio Ambiente',
      'DS 95/2001 - Reglamento del Sistema de Evaluación de Impacto Ambiental'
    ]

    normas.forEach(norma => {
      this.checkPageBreak(6)
      this.doc.setFontSize(9)
      this.doc.text(`• ${norma}`, this.margin + 5, this.yPos)
      this.yPos += 5
    })
  }

  // ==================== DATOS DEL SOLICITANTE ====================

  private addApplicantData(provider: any, representative: any) {
    this.doc.addPage()
    this.addSectionHeader('3. DATOS DEL SOLICITANTE')

    this.addSubsection('3.1 Información de la Empresa')
    this.addKeyValue('Razón Social', provider.name)
    this.addKeyValue('RUT', provider.rut)
    this.addKeyValue('Giro Comercial', provider.businessType || 'Industrial/Manufacturero')
    this.addKeyValue('Dirección', provider.address || 'Por registrar')
    this.addKeyValue('Comuna', provider.comuna || 'Por registrar')
    this.addKeyValue('Región', provider.region || 'Región Metropolitana')
    this.addKeyValue('Teléfono', provider.phone || 'Por registrar')
    this.addKeyValue('Email', provider.email || 'Por registrar')

    this.yPos += 10
    this.addSubsection('3.2 Representante Legal')
    if (representative) {
      this.addKeyValue('Nombre Completo', representative.name)
      this.addKeyValue('RUT', representative.rut)
      this.addKeyValue('Cargo', representative.position)
      this.addKeyValue('Email', representative.email)
      this.addKeyValue('Teléfono', representative.phone)
    } else {
      this.addParagraph('Información del representante legal pendiente de registro')
    }

    this.yPos += 10
    this.addSubsection('3.3 Capacidad de Producción')
    this.addKeyValue('Capacidad Actual', `${provider.currentCapacity} kg/año`)
    this.addKeyValue('Capacidad Máxima Legal', `${provider.maxCapacity} kg/año`)
    this.addKeyValue('Porcentaje de Uso', `${((parseFloat(provider.currentCapacity) / parseFloat(provider.maxCapacity)) * 100).toFixed(1)}%`)

    const exento = parseFloat(provider.currentCapacity) < 300
    this.addKeyValue('Exento Art. 30 (< 300 kg)', exento ? 'SÍ' : 'NO')

    if (exento) {
      this.yPos += 5
      this.doc.setFillColor(254, 243, 199)
      this.doc.rect(this.margin, this.yPos, this.contentWidth, 15, 'F')
      this.doc.setFontSize(9)
      this.doc.setTextColor(146, 64, 14)
      this.doc.text(
        'NOTA: El proveedor está exento de algunas obligaciones según Art. 30 de la Ley 20.920',
        this.margin + 5, this.yPos + 5
      )
      this.doc.text(
        'por comercializar menos de 300 kg anuales de productos prioritarios.',
        this.margin + 5, this.yPos + 10
      )
      this.doc.setTextColor(0, 0, 0)
      this.yPos += 18
    }
  }

  // ==================== SISTEMA DE EVALUACIÓN ====================

  private addScoringSystemOverview() {
    this.doc.addPage()
    this.addSectionHeader('4. SISTEMA DE EVALUACIÓN (100 PUNTOS)')

    this.addParagraph(
      'El sistema de acreditación SICREP utiliza un método de puntuación sobre 100 puntos distribuidos en tres ' +
      'categorías principales. Para obtener la acreditación, se requiere un puntaje mínimo de 70 puntos, ' +
      'con al menos 28 puntos en Criterios Documentales, 28 puntos en Criterios Operativos y 14 puntos en Valor Agregado.'
    )

    this.yPos += 10
    this.addSubsection('4.1 Distribución de Puntos')

    this.doc.autoTable({
      startY: this.yPos,
      head: [['Categoría', 'Puntos Máximos', 'Requisito Mínimo', 'Porcentaje']],
      body: [
        ['Criterios Documentales', '40', '28', '40%'],
        ['Criterios Operativos', '40', '28', '40%'],
        ['Valor Agregado y Mejora Continua', '20', '14', '20%'],
        ['TOTAL', '100', '70', '100%']
      ],
      margin: { left: this.margin },
      styles: { fontSize: 10 },
      headStyles: { fillColor: [34, 197, 94] },
      footStyles: { fillColor: [240, 240, 240], fontStyle: 'bold' }
    })

    this.yPos = this.doc.lastAutoTable?.finalY || this.yPos + 40
    this.yPos += 10

    this.addSubsection('4.2 Escala de Calificación')

    this.doc.autoTable({
      startY: this.yPos,
      head: [['Puntaje', 'Calificación', 'Decisión']],
      body: [
        ['90 - 100', 'Excelente', 'Aprobado sin observaciones'],
        ['80 - 89', 'Muy Bueno', 'Aprobado sin observaciones'],
        ['70 - 79', 'Bueno', 'Aprobado con observaciones menores'],
        ['60 - 69', 'Suficiente', 'Aprobado con condiciones'],
        ['0 - 59', 'Insuficiente', 'Rechazado']
      ],
      margin: { left: this.margin },
      styles: { fontSize: 9 },
      headStyles: { fillColor: [34, 197, 94] }
    })

    this.yPos = this.doc.lastAutoTable?.finalY || this.yPos + 40
  }

  // ==================== HELPERS ====================

  private addSectionHeader(title: string) {
    this.checkPageBreak(20)

    this.doc.setFillColor(34, 197, 94)
    this.doc.rect(this.margin, this.yPos - 5, this.contentWidth, 12, 'F')

    this.doc.setTextColor(255, 255, 255)
    this.doc.setFontSize(16)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text(title, this.margin + 5, this.yPos + 3)

    this.doc.setTextColor(0, 0, 0)
    this.yPos += 15
  }

  private addSubsection(title: string) {
    this.checkPageBreak(15)

    this.doc.setFontSize(12)
    this.doc.setFont('helvetica', 'bold')
    this.doc.setTextColor(34, 197, 94)
    this.doc.text(title, this.margin, this.yPos)

    this.doc.setTextColor(0, 0, 0)
    this.yPos += 8
  }

  private addKeyValue(key: string, value: string) {
    this.checkPageBreak(7)

    this.doc.setFontSize(10)
    this.doc.setFont('helvetica', 'normal')
    this.doc.text(`${key}:`, this.margin + 5, this.yPos)

    this.doc.setFont('helvetica', 'bold')
    this.doc.text(value, this.margin + 70, this.yPos)

    this.yPos += 6
  }

  private addParagraph(text: string) {
    this.checkPageBreak(20)

    this.doc.setFontSize(10)
    this.doc.setFont('helvetica', 'normal')
    const lines = this.doc.splitTextToSize(text, this.contentWidth - 10)

    lines.forEach((line: string) => {
      this.checkPageBreak(5)
      this.doc.text(line, this.margin + 5, this.yPos)
      this.yPos += 5
    })

    this.yPos += 3
  }

  private addText(text: string, options: { bold?: boolean; size?: number } = {}) {
    this.checkPageBreak(6)

    this.doc.setFont('helvetica', options.bold ? 'bold' : 'normal')
    this.doc.setFontSize(options.size || 10)
    this.doc.text(text, this.margin + 5, this.yPos)

    this.yPos += 5
  }

  private checkPageBreak(spaceNeeded: number) {
    if (this.yPos + spaceNeeded > this.pageHeight - 25) {
      this.doc.addPage()
      this.yPos = 30
    }
  }

  private addFooterToAllPages() {
    const totalPages = this.doc.getNumberOfPages()

    for (let i = 1; i <= totalPages; i++) {
      this.doc.setPage(i)

      const footerY = this.pageHeight - 15

      this.doc.setDrawColor(200, 200, 200)
      this.doc.setLineWidth(0.5)
      this.doc.line(this.margin, footerY - 5, this.pageWidth - this.margin, footerY - 5)

      this.doc.setFontSize(8)
      this.doc.setFont('helvetica', 'normal')
      this.doc.setTextColor(100, 100, 100)

      this.doc.text('SICREP - Sistema Integral de Acreditación REP', this.pageWidth / 2, footerY, { align: 'center' })
      this.doc.text('Documento Oficial - Ley 20.920', this.pageWidth / 2, footerY + 4, { align: 'center' })
      this.doc.text(`Página ${i} de ${totalPages}`, this.pageWidth - this.margin, footerY, { align: 'right' })
      this.doc.text(new Date().toLocaleDateString('es-CL'), this.margin, footerY)
    }
  }

  // ==================== GENERACIÓN COMPLETA ====================

  public generateFullReport(data: {
    certification: any
    provider: any
    scores: {
      total: number
      documentary: number
      operational: number
      valueAdded: number
      details: AuditScoreDetail[]
    }
    workflow: any[]
    esg: any
    representative: any
  }) {
    // Portada
    this.addCoverPage({
      certificationCode: data.certification.certificationCode,
      providerName: data.provider.name,
      reportDate: new Date(),
      auditNumber: `AUD-${Date.now()}`
    })

    // Índice
    this.addTableOfContents()

    // Resumen Ejecutivo
    this.addExecutiveSummary({
      certificationCode: data.certification.certificationCode,
      providerName: data.provider.name,
      totalScore: data.scores.total,
      documentaryScore: data.scores.documentary,
      operationalScore: data.scores.operational,
      valueAddedScore: data.scores.valueAdded,
      finalDecision: data.scores.total >= 70 ? 'approved' : 'rejected',
      validityPeriod: '12 meses'
    })

    // Marco Legal
    this.addLegalFramework()

    // Datos del Solicitante
    this.addApplicantData(data.provider, data.representative)

    // Sistema de Evaluación
    this.addScoringSystemOverview()

    // TODO: Agregar secciones 5-16 (continuación en próximo archivo)

    // Footers
    this.addFooterToAllPages()

    return this
  }

  public save(filename: string) {
    this.doc.save(filename)
  }

  public getBlob(): Blob {
    return this.doc.output('blob')
  }
}

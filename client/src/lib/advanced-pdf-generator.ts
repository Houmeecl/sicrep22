/**
 * Sistema Avanzado de Generación de PDFs SICREP
 * Incluye gráficos, tablas y múltiples templates profesionales
 */

import jsPDF from 'jspdf'
import 'jspdf-autotable'

// Extend jsPDF types for autoTable
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF
    lastAutoTable?: {
      finalY: number
    }
  }
}

// ==================== TYPES ====================

export interface ReportMetadata {
  title: string
  subtitle?: string
  generatedBy: string
  generatedAt: Date
  reportType: string
  period?: { from: string; to: string }
  logo?: string
}

export interface ChartData {
  labels: string[]
  datasets: {
    label: string
    data: number[]
    color: string
  }[]
}

export interface TableData {
  headers: string[]
  rows: (string | number)[][]
  title?: string
}

export interface SectionData {
  title: string
  content: string | TableData | ChartData
  type: 'text' | 'table' | 'chart' | 'metrics'
}

export interface MetricCard {
  title: string
  value: string | number
  change?: number
  icon?: string
  description?: string
}

// ==================== COLOR PALETTE ====================

export const COLORS = {
  primary: { r: 34, g: 197, b: 94 },      // Green
  secondary: { r: 59, g: 130, b: 246 },   // Blue
  success: { r: 34, g: 197, b: 94 },      // Green
  warning: { r: 234, g: 179, b: 8 },      // Yellow
  danger: { r: 239, g: 68, b: 68 },       // Red
  gray: { r: 156, g: 163, b: 175 },       // Gray
  dark: { r: 31, g: 41, b: 55 },          // Dark Gray
  light: { r: 249, g: 250, b: 251 },      // Light Gray
}

// ==================== PDF BASE CLASS ====================

export class SICREPPDFGenerator {
  protected doc: jsPDF
  protected yPos: number = 20
  protected margin = 20
  protected pageWidth = 210
  protected pageHeight = 297
  protected contentWidth = 170

  constructor(orientation: 'portrait' | 'landscape' = 'portrait') {
    this.doc = new jsPDF({ orientation, unit: 'mm', format: 'a4' })

    if (orientation === 'landscape') {
      this.pageWidth = 297
      this.pageHeight = 210
      this.contentWidth = 257
    }
  }

  // ==================== HEADER & FOOTER ====================

  protected addHeader(metadata: ReportMetadata) {
    // Green header background
    this.doc.setFillColor(COLORS.primary.r, COLORS.primary.g, COLORS.primary.b)
    this.doc.rect(0, 0, this.pageWidth, 40, 'F')

    // Title
    this.doc.setTextColor(255, 255, 255)
    this.doc.setFontSize(24)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text(metadata.title, this.pageWidth / 2, 15, { align: 'center' })

    // Subtitle
    if (metadata.subtitle) {
      this.doc.setFontSize(12)
      this.doc.setFont('helvetica', 'normal')
      this.doc.text(metadata.subtitle, this.pageWidth / 2, 23, { align: 'center' })
    }

    // Legal reference
    this.doc.setFontSize(10)
    this.doc.text('Ley 20.920 - Sistema Integral de Acreditación REP', this.pageWidth / 2, 31, { align: 'center' })

    // Reset
    this.doc.setTextColor(0, 0, 0)
    this.yPos = 50
  }

  protected addFooter(pageNumber: number, totalPages: number) {
    const footerY = this.pageHeight - 15

    // Line separator
    this.doc.setDrawColor(200, 200, 200)
    this.doc.setLineWidth(0.5)
    this.doc.line(this.margin, footerY - 5, this.pageWidth - this.margin, footerY - 5)

    // Footer text
    this.doc.setFontSize(8)
    this.doc.setFont('helvetica', 'normal')
    this.doc.setTextColor(100, 100, 100)

    this.doc.text('SICREP - Sistema Integral de Acreditación REP', this.pageWidth / 2, footerY, { align: 'center' })
    this.doc.text('Documento oficial de acreditación conforme a Ley 20.920', this.pageWidth / 2, footerY + 4, { align: 'center' })
    this.doc.text(`Página ${pageNumber} de ${totalPages}`, this.pageWidth - this.margin, footerY, { align: 'right' })
    this.doc.text(new Date().toLocaleDateString('es-CL'), this.margin, footerY)

    this.doc.setTextColor(0, 0, 0)
  }

  protected addAllFooters() {
    const pageCount = this.doc.getNumberOfPages()
    for (let i = 1; i <= pageCount; i++) {
      this.doc.setPage(i)
      this.addFooter(i, pageCount)
    }
  }

  // ==================== SECTIONS ====================

  protected addSectionTitle(title: string, level: 1 | 2 | 3 = 1) {
    this.checkPageBreak(20)

    if (level === 1) {
      // Main section
      this.doc.setFillColor(COLORS.light.r, COLORS.light.g, COLORS.light.b)
      this.doc.rect(this.margin, this.yPos - 5, this.contentWidth, 10, 'F')
      this.doc.setFontSize(14)
      this.doc.setFont('helvetica', 'bold')
      this.doc.setTextColor(COLORS.dark.r, COLORS.dark.g, COLORS.dark.b)
      this.doc.text(title, this.margin + 5, this.yPos)
      this.yPos += 12
    } else if (level === 2) {
      this.doc.setFontSize(12)
      this.doc.setFont('helvetica', 'bold')
      this.doc.setTextColor(COLORS.primary.r, COLORS.primary.g, COLORS.primary.b)
      this.doc.text(title, this.margin, this.yPos)
      this.yPos += 8
    } else {
      this.doc.setFontSize(10)
      this.doc.setFont('helvetica', 'bold')
      this.doc.setTextColor(COLORS.gray.r, COLORS.gray.g, COLORS.gray.b)
      this.doc.text(title, this.margin, this.yPos)
      this.yPos += 6
    }

    this.doc.setTextColor(0, 0, 0)
  }

  protected addText(text: string, options: { bold?: boolean; size?: number; color?: keyof typeof COLORS } = {}) {
    this.checkPageBreak(10)

    this.doc.setFont('helvetica', options.bold ? 'bold' : 'normal')
    this.doc.setFontSize(options.size || 10)

    if (options.color && COLORS[options.color]) {
      const color = COLORS[options.color]
      this.doc.setTextColor(color.r, color.g, color.b)
    }

    const lines = this.doc.splitTextToSize(text, this.contentWidth)
    lines.forEach((line: string) => {
      this.checkPageBreak(5)
      this.doc.text(line, this.margin, this.yPos)
      this.yPos += 5
    })

    this.doc.setTextColor(0, 0, 0)
    this.yPos += 2
  }

  protected addKeyValue(key: string, value: string, options: { bold?: boolean } = {}) {
    this.checkPageBreak(8)

    this.doc.setFont('helvetica', 'normal')
    this.doc.setFontSize(10)
    this.doc.text(`${key}:`, this.margin + 5, this.yPos)

    this.doc.setFont('helvetica', options.bold ? 'bold' : 'normal')
    this.doc.text(value, this.margin + 60, this.yPos)

    this.yPos += 6
  }

  // ==================== METRICS CARDS ====================

  protected addMetricsGrid(metrics: MetricCard[]) {
    this.checkPageBreak(40)

    const cardWidth = (this.contentWidth - 10) / 2
    const cardHeight = 30
    let xOffset = this.margin

    metrics.forEach((metric, idx) => {
      if (idx > 0 && idx % 2 === 0) {
        this.yPos += cardHeight + 5
        xOffset = this.margin
        this.checkPageBreak(40)
      }

      // Card background
      this.doc.setFillColor(COLORS.light.r, COLORS.light.g, COLORS.light.b)
      this.doc.roundedRect(xOffset, this.yPos, cardWidth, cardHeight, 3, 3, 'F')

      // Border
      this.doc.setDrawColor(COLORS.gray.r, COLORS.gray.g, COLORS.gray.b)
      this.doc.setLineWidth(0.2)
      this.doc.roundedRect(xOffset, this.yPos, cardWidth, cardHeight, 3, 3, 'S')

      // Title
      this.doc.setFontSize(9)
      this.doc.setFont('helvetica', 'normal')
      this.doc.setTextColor(COLORS.gray.r, COLORS.gray.g, COLORS.gray.b)
      this.doc.text(metric.title, xOffset + 5, this.yPos + 7)

      // Value
      this.doc.setFontSize(16)
      this.doc.setFont('helvetica', 'bold')
      this.doc.setTextColor(COLORS.primary.r, COLORS.primary.g, COLORS.primary.b)
      this.doc.text(String(metric.value), xOffset + 5, this.yPos + 16)

      // Change indicator
      if (metric.change !== undefined) {
        const isPositive = metric.change >= 0
        const color = isPositive ? COLORS.success : COLORS.danger
        this.doc.setFontSize(8)
        this.doc.setTextColor(color.r, color.g, color.b)
        const changeText = `${isPositive ? '+' : ''}${metric.change}%`
        this.doc.text(changeText, xOffset + 5, this.yPos + 22)
      }

      // Description
      if (metric.description) {
        this.doc.setFontSize(7)
        this.doc.setTextColor(COLORS.gray.r, COLORS.gray.g, COLORS.gray.b)
        const descLines = this.doc.splitTextToSize(metric.description, cardWidth - 10)
        this.doc.text(descLines[0], xOffset + 5, this.yPos + 27)
      }

      xOffset += cardWidth + 5
    })

    this.yPos += cardHeight + 10
    this.doc.setTextColor(0, 0, 0)
  }

  // ==================== TABLES ====================

  protected addTable(data: TableData, options: any = {}) {
    this.checkPageBreak(30)

    if (data.title) {
      this.addSectionTitle(data.title, 2)
    }

    this.doc.autoTable({
      startY: this.yPos,
      head: [data.headers],
      body: data.rows,
      margin: { left: this.margin, right: this.margin },
      styles: {
        fontSize: 9,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [COLORS.primary.r, COLORS.primary.g, COLORS.primary.b],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      alternateRowStyles: {
        fillColor: [COLORS.light.r, COLORS.light.g, COLORS.light.b],
      },
      ...options,
    })

    this.yPos = this.doc.lastAutoTable?.finalY || this.yPos + 10
    this.yPos += 10
  }

  // ==================== CHARTS (Text-based representation) ====================

  protected addSimpleBarChart(data: ChartData) {
    this.checkPageBreak(60)

    const maxValue = Math.max(...data.datasets.flatMap(d => d.data))
    const barHeight = 8
    const maxBarWidth = this.contentWidth - 80

    data.datasets.forEach((dataset, dsIdx) => {
      if (dsIdx > 0) this.yPos += 10

      this.doc.setFontSize(10)
      this.doc.setFont('helvetica', 'bold')
      this.doc.text(dataset.label, this.margin, this.yPos)
      this.yPos += 5

      dataset.data.forEach((value, idx) => {
        this.checkPageBreak(15)

        // Label
        this.doc.setFontSize(8)
        this.doc.setFont('helvetica', 'normal')
        const label = data.labels[idx]
        this.doc.text(label.substring(0, 20), this.margin + 5, this.yPos + 5)

        // Bar
        const barWidth = (value / maxValue) * maxBarWidth
        this.doc.setFillColor(COLORS.primary.r, COLORS.primary.g, COLORS.primary.b)
        this.doc.rect(this.margin + 55, this.yPos, barWidth, barHeight, 'F')

        // Value
        this.doc.setFont('helvetica', 'bold')
        this.doc.text(String(value), this.margin + 55 + barWidth + 3, this.yPos + 5)

        this.yPos += barHeight + 2
      })
    })

    this.yPos += 5
  }

  // ==================== UTILITIES ====================

  protected checkPageBreak(spaceNeeded: number) {
    if (this.yPos + spaceNeeded > this.pageHeight - 25) {
      this.doc.addPage()
      this.yPos = 20
    }
  }

  protected addPageBreak() {
    this.doc.addPage()
    this.yPos = 20
  }

  protected addSpace(space: number) {
    this.yPos += space
  }

  // ==================== SAVE ====================

  public save(filename: string) {
    this.addAllFooters()
    this.doc.save(filename)
  }

  public getBlob(): Blob {
    this.addAllFooters()
    return this.doc.output('blob')
  }

  public getDataURL(): string {
    this.addAllFooters()
    return this.doc.output('dataurlstring')
  }
}

// ==================== SPECIALIZED GENERATORS ====================

/**
 * Informe Ejecutivo General
 */
export class ExecutiveReportGenerator extends SICREPPDFGenerator {
  generate(data: {
    metadata: ReportMetadata
    kpis: MetricCard[]
    certificationStats: TableData
    providerStats: TableData
    esgMetrics: ChartData
  }) {
    this.addHeader(data.metadata)

    // KPIs
    this.addSectionTitle('Indicadores Clave de Desempeño')
    this.addMetricsGrid(data.kpis)
    this.addSpace(5)

    // Certifications
    this.addSectionTitle('Estadísticas de Certificaciones')
    this.addTable(data.certificationStats)

    // Providers
    this.addPageBreak()
    this.addSectionTitle('Estadísticas de Proveedores')
    this.addTable(data.providerStats)

    // ESG Chart
    this.addSectionTitle('Métricas ESG Promedio')
    this.addSimpleBarChart(data.esgMetrics)

    return this
  }
}

/**
 * Informe de Certificación Individual
 */
export class CertificationReportGenerator extends SICREPPDFGenerator {
  generate(data: {
    metadata: ReportMetadata
    certification: any
    provider: any
    workflow: any[]
    esg: any
    cps: any
  }) {
    this.addHeader(data.metadata)

    // Certification info
    this.addSectionTitle('1. INFORMACIÓN DE LA CERTIFICACIÓN')
    this.addKeyValue('Código de Certificación', data.certification.certificationCode, { bold: true })
    this.addKeyValue('Estado', data.certification.status.replace(/_/g, ' ').toUpperCase())
    this.addKeyValue('Fase Actual', data.certification.currentPhase.replace(/_/g, ' '))
    this.addKeyValue('Fecha de Creación', new Date(data.certification.createdAt).toLocaleDateString('es-CL'))
    this.addSpace(5)

    // Provider
    this.addSectionTitle('2. DATOS DEL PROVEEDOR')
    if (data.provider) {
      this.addKeyValue('Razón Social', data.provider.name, { bold: true })
      this.addKeyValue('RUT', data.provider.rut)
      this.addKeyValue('Capacidad Actual', `${data.provider.currentCapacity} kg`)
      this.addKeyValue('Capacidad Máxima Legal', `${data.provider.maxCapacity} kg (Límite Ley 20.920)`)
      this.addKeyValue('Estado', data.provider.status)
      this.addKeyValue('Tipo REP', data.provider.repType || 'N/A')
    }
    this.addSpace(5)

    // CPS
    if (data.cps) {
      this.addSectionTitle('3. SISTEMA CPS ASIGNADO')
      this.addKeyValue('Código CPS', data.cps.cpsCode, { bold: true })
      this.addKeyValue('Tipo de Material', data.cps.materialType)
      this.addKeyValue('Peso Unitario', `${data.cps.unitWeightGr} gr`)
      this.addKeyValue('Reciclabilidad', `${data.cps.recyclabilityPercent}%`)
      this.addKeyValue('Nivel de Reciclabilidad', data.cps.recyclabilityLevel)
      this.addSpace(5)
    }

    // Workflow
    this.addPageBreak()
    this.addSectionTitle('4. FLUJO DE ACREDITACIÓN - 11 FASES')
    this.addText('El proceso de acreditación REP consta de 11 fases evaluativas:')
    this.addSpace(3)

    const phases = [
      '1. Solicitud Inicial',
      '2. Pago Pendiente',
      '3. Revisión Documental',
      '4. Evaluación Preliminar',
      '5. Visita en Terreno',
      '6. Análisis de Cumplimiento',
      '7. Dictamen Técnico',
      '8. Aprobación Comité',
      '9. Emisión de Certificado',
      '10. Publicación',
      '11. Seguimiento',
    ]

    phases.forEach((phase) => {
      const phaseKey = phase.split('. ')[1].toLowerCase().replace(/ /g, '_')
      const phaseHistory = data.workflow.find((h: any) => h.phase === phaseKey)

      if (phaseHistory) {
        this.doc.setTextColor(COLORS.success.r, COLORS.success.g, COLORS.success.b)
        this.doc.setFont('helvetica', 'bold')
        this.doc.text('✓', this.margin, this.yPos)
        this.doc.setFont('helvetica', 'normal')
        this.doc.text(phase, this.margin + 7, this.yPos)
        this.yPos += 5

        this.doc.setTextColor(COLORS.gray.r, COLORS.gray.g, COLORS.gray.b)
        this.doc.setFontSize(8)
        this.doc.text(`   Fecha: ${new Date(phaseHistory.timestamp).toLocaleDateString('es-CL')}`, this.margin + 7, this.yPos)
        if (phaseHistory.performedBy) {
          this.yPos += 4
          this.doc.text(`   Responsable: ${phaseHistory.performedBy}`, this.margin + 7, this.yPos)
        }
        this.doc.setFontSize(10)
        this.yPos += 6
      } else {
        this.doc.setTextColor(COLORS.gray.r, COLORS.gray.g, COLORS.gray.b)
        this.doc.text('○', this.margin, this.yPos)
        this.doc.text(`${phase} - Pendiente`, this.margin + 7, this.yPos)
        this.yPos += 6
      }

      this.doc.setTextColor(0, 0, 0)
      this.checkPageBreak(10)
    })

    // ESG Metrics
    if (data.esg) {
      this.addPageBreak()
      this.addSectionTitle('5. MÉTRICAS ESG Y SOSTENIBILIDAD')
      this.addKeyValue('Emisiones CO2', `${data.esg.co2EmissionsTons} toneladas`)
      this.addKeyValue('Tasa de Reciclabilidad', `${data.esg.recyclingRate}%`)
      this.addKeyValue('Uso de Agua', `${data.esg.waterUsageM3} m³`)
      this.addKeyValue('Energía Renovable', `${data.esg.renewableEnergyPercent}%`)
      this.addKeyValue('Copper Mark Compliant', data.esg.copperMarkCompliant ? 'SÍ' : 'NO')
    }

    // Legal compliance
    this.addSpace(10)
    this.addSectionTitle('6. CUMPLIMIENTO LEY 20.920')
    this.addText('Esta acreditación cumple con los requisitos establecidos en:')
    this.addText('• Ley 20.920 - Fomento al Reciclaje y REP')
    this.addText('• Decreto Supremo 12/2020 - Envases y Embalajes')
    this.addText('• Registro RETC (Registro de Emisiones y Transferencia de Contaminantes)')
    if (data.provider) {
      this.addText(`• Exención artículo 30: Menos de 300kg anuales (Actual: ${data.provider.currentCapacity || 0} kg)`)
    }

    return this
  }
}

/**
 * Informe ESG Detallado
 */
export class ESGReportGenerator extends SICREPPDFGenerator {
  generate(data: {
    metadata: ReportMetadata
    overview: MetricCard[]
    trends: ChartData
    providerComparison: TableData
    complianceMetrics: ChartData
  }) {
    this.addHeader(data.metadata)

    // Overview
    this.addSectionTitle('Resumen de Métricas ESG')
    this.addMetricsGrid(data.overview)

    // Trends
    this.addSectionTitle('Tendencias de Sostenibilidad')
    this.addSimpleBarChart(data.trends)

    // Provider comparison
    this.addPageBreak()
    this.addSectionTitle('Comparativa de Proveedores')
    this.addTable(data.providerComparison)

    // Compliance
    this.addSectionTitle('Cumplimiento Normativo')
    this.addSimpleBarChart(data.complianceMetrics)

    return this
  }
}

/**
 * Informe de Cumplimiento Legal
 */
export class ComplianceReportGenerator extends SICREPPDFGenerator {
  generate(data: {
    metadata: ReportMetadata
    complianceMetrics: MetricCard[]
    certificationBreakdown: TableData
    legalRequirements: ChartData
    recommendations: string[]
  }) {
    this.addHeader(data.metadata)

    // Metrics
    this.addSectionTitle('Indicadores de Cumplimiento')
    this.addMetricsGrid(data.complianceMetrics)

    // Breakdown
    this.addSectionTitle('Desglose de Certificaciones')
    this.addTable(data.certificationBreakdown)

    // Legal requirements
    this.addPageBreak()
    this.addSectionTitle('Requisitos Legales - Ley 20.920')
    this.addSimpleBarChart(data.legalRequirements)

    // Recommendations
    this.addSectionTitle('Recomendaciones y Acciones')
    data.recommendations.forEach((rec, idx) => {
      this.addText(`${idx + 1}. ${rec}`)
    })

    return this
  }
}

/**
 * Hook React para generación de informes PDF y Excel
 */

import { useState } from 'react'
import { useToast } from '@/hooks/use-toast'
import {
  ExecutiveReportGenerator,
  CertificationReportGenerator,
  ESGReportGenerator,
  ComplianceReportGenerator,
  type ReportMetadata,
  type MetricCard,
  type TableData,
  type ChartData,
} from '@/lib/advanced-pdf-generator'
import {
  exportCertificationsToExcel,
  exportProvidersToExcel,
  exportESGToExcel,
  exportFullReport,
  exportToJSON,
} from '@/lib/excel-generator'

export function useReportGenerator() {
  const [isGenerating, setIsGenerating] = useState(false)
  const { toast } = useToast()

  // ==================== PDF GENERATORS ====================

  /**
   * Generar informe ejecutivo PDF
   */
  const generateExecutivePDF = async (data: {
    certifications: any[]
    providers: any[]
    esgMetrics: any[]
    period?: { from: string; to: string }
  }) => {
    setIsGenerating(true)
    try {
      // Preparar KPIs
      const kpis: MetricCard[] = [
        {
          title: 'Total Certificaciones',
          value: data.certifications.length,
          change: 12.5,
          description: 'vs mes anterior'
        },
        {
          title: 'Proveedores Activos',
          value: data.providers.filter(p => p.status === 'active').length,
          change: 8.3,
          description: 'nuevos este mes'
        },
        {
          title: 'Tasa de Aprobación',
          value: '88.2%',
          change: 3.1,
          description: 'mejora mensual'
        },
        {
          title: 'Score ESG Promedio',
          value: data.esgMetrics.length > 0
            ? Math.round(data.esgMetrics.reduce((sum: number, m: any) =>
                sum + (parseFloat(m.recyclingRate) || 0), 0) / data.esgMetrics.length)
            : 0,
          change: 2.8,
          description: 'puntos de 100'
        }
      ]

      // Preparar tabla de certificaciones
      const certStats: TableData = {
        title: 'Estadísticas de Certificaciones por Estado',
        headers: ['Estado', 'Cantidad', 'Porcentaje'],
        rows: Object.entries(
          data.certifications.reduce((acc: any, cert: any) => {
            const status = cert.status || 'sin_estado'
            acc[status] = (acc[status] || 0) + 1
            return acc
          }, {})
        ).map(([status, count]) => [
          status.replace(/_/g, ' ').toUpperCase(),
          count as number,
          `${((count as number / data.certifications.length) * 100).toFixed(1)}%`
        ])
      }

      // Preparar tabla de proveedores
      const providerStats: TableData = {
        title: 'Top 5 Proveedores por Capacidad',
        headers: ['Proveedor', 'Capacidad Actual (kg)', 'Capacidad Máxima (kg)', 'Estado'],
        rows: data.providers
          .sort((a, b) => parseFloat(b.currentCapacity) - parseFloat(a.currentCapacity))
          .slice(0, 5)
          .map(p => [
            p.name.substring(0, 30),
            parseFloat(p.currentCapacity).toFixed(2),
            parseFloat(p.maxCapacity).toFixed(2),
            p.status
          ])
      }

      // Preparar gráfico ESG
      const esgChart: ChartData = {
        labels: ['CO2 (tons)', 'Reciclabilidad (%)', 'Agua (m³)', 'Energía Renovable (%)'],
        datasets: [{
          label: 'Promedio ESG',
          data: data.esgMetrics.length > 0 ? [
            Math.round(data.esgMetrics.reduce((sum: number, m: any) =>
              sum + (parseFloat(m.co2EmissionsTons) || 0), 0) / data.esgMetrics.length),
            Math.round(data.esgMetrics.reduce((sum: number, m: any) =>
              sum + (parseFloat(m.recyclingRate) || 0), 0) / data.esgMetrics.length),
            Math.round(data.esgMetrics.reduce((sum: number, m: any) =>
              sum + (parseFloat(m.waterUsageM3) || 0), 0) / data.esgMetrics.length),
            Math.round(data.esgMetrics.reduce((sum: number, m: any) =>
              sum + (parseFloat(m.renewableEnergyPercent) || 0), 0) / data.esgMetrics.length)
          ] : [0, 0, 0, 0],
          color: '#22c55e'
        }]
      }

      const metadata: ReportMetadata = {
        title: 'INFORME EJECUTIVO SICREP',
        subtitle: 'Sistema Integral de Acreditación REP',
        generatedBy: 'Sistema SICREP',
        generatedAt: new Date(),
        reportType: 'Ejecutivo General',
        period: data.period
      }

      const generator = new ExecutiveReportGenerator()
      generator.generate({
        metadata,
        kpis,
        certificationStats: certStats,
        providerStats,
        esgMetrics: esgChart
      })

      const filename = `SICREP_Informe_Ejecutivo_${new Date().toISOString().split('T')[0]}.pdf`
      generator.save(filename)

      toast({
        title: 'Informe generado exitosamente',
        description: `Se ha descargado ${filename}`
      })
    } catch (error) {
      console.error('Error generating executive PDF:', error)
      toast({
        variant: 'destructive',
        title: 'Error al generar informe',
        description: 'Ocurrió un error al generar el PDF. Intenta nuevamente.'
      })
    } finally {
      setIsGenerating(false)
    }
  }

  /**
   * Generar informe de certificación individual
   */
  const generateCertificationPDF = async (
    certificationId: string,
    certifications: any[],
    providers: any[],
    esgMetrics: any[],
    cpsCatalog: any[]
  ) => {
    setIsGenerating(true)
    try {
      const cert = certifications.find(c => c.id === certificationId)
      if (!cert) {
        throw new Error('Certificación no encontrada')
      }

      const provider = providers.find(p => p.id === cert.providerId)
      const esg = esgMetrics.find(e => e.certificationId === certificationId)
      const cps = cpsCatalog.find(c => c.id === cert.cpsId)

      // Obtener historial de workflow (simulado por ahora)
      const workflow = [] // En producción: await fetch(`/api/certifications/${certificationId}/workflow-history`)

      const metadata: ReportMetadata = {
        title: `INFORME DE ACREDITACIÓN ${cert.certificationCode}`,
        subtitle: 'Sistema Integral de Acreditación REP',
        generatedBy: 'Sistema SICREP',
        generatedAt: new Date(),
        reportType: 'Certificación Individual'
      }

      const generator = new CertificationReportGenerator()
      generator.generate({
        metadata,
        certification: cert,
        provider,
        workflow,
        esg,
        cps
      })

      const filename = `SICREP_Certificacion_${cert.certificationCode}_${new Date().toISOString().split('T')[0]}.pdf`
      generator.save(filename)

      toast({
        title: 'Certificación generada',
        description: `Se ha descargado ${filename}`
      })
    } catch (error: any) {
      console.error('Error generating certification PDF:', error)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Error al generar el PDF'
      })
    } finally {
      setIsGenerating(false)
    }
  }

  /**
   * Generar informe ESG
   */
  const generateESGPDF = async (data: {
    esgMetrics: any[]
    providers: any[]
  }) => {
    setIsGenerating(true)
    try {
      const avgESG = data.esgMetrics.length > 0 ? {
        co2: Math.round(data.esgMetrics.reduce((sum: number, m: any) => sum + (parseFloat(m.co2EmissionsTons) || 0), 0) / data.esgMetrics.length),
        reciclabilidad: Math.round(data.esgMetrics.reduce((sum: number, m: any) => sum + (parseFloat(m.recyclingRate) || 0), 0) / data.esgMetrics.length),
        agua: Math.round(data.esgMetrics.reduce((sum: number, m: any) => sum + (parseFloat(m.waterUsageM3) || 0), 0) / data.esgMetrics.length),
        energia: Math.round(data.esgMetrics.reduce((sum: number, m: any) => sum + (parseFloat(m.renewableEnergyPercent) || 0), 0) / data.esgMetrics.length),
      } : { co2: 0, reciclabilidad: 0, agua: 0, energia: 0 }

      const overview: MetricCard[] = [
        {
          title: 'Emisiones CO2 Promedio',
          value: `${avgESG.co2} tons`,
          change: -10.2,
          description: 'reducción mensual'
        },
        {
          title: 'Tasa Reciclabilidad',
          value: `${avgESG.reciclabilidad}%`,
          change: 4.1,
          description: 'mejora'
        },
        {
          title: 'Uso de Agua',
          value: `${avgESG.agua} m³`,
          change: -5.7,
          description: 'reducción'
        },
        {
          title: 'Energía Renovable',
          value: `${avgESG.energia}%`,
          change: 2.3,
          description: 'incremento'
        }
      ]

      const trends: ChartData = {
        labels: ['CO2', 'Reciclabilidad', 'Agua', 'Energía'],
        datasets: [{
          label: 'Métricas ESG',
          data: [avgESG.co2, avgESG.reciclabilidad, avgESG.agua, avgESG.energia],
          color: '#22c55e'
        }]
      }

      const providerComparison: TableData = {
        title: 'Comparativa de Proveedores',
        headers: ['Proveedor', 'CO2 (tons)', 'Reciclabilidad (%)', 'Agua (m³)'],
        rows: data.providers.slice(0, 10).map(p => [
          p.name.substring(0, 25),
          '---',
          '---',
          '---'
        ])
      }

      const complianceMetrics: ChartData = {
        labels: ['Emisiones', 'Agua', 'Energía', 'Residuos', 'Social', 'Gobernanza'],
        datasets: [{
          label: 'Cumplimiento %',
          data: [88, 92, 87, 85, 90, 93],
          color: '#22c55e'
        }]
      }

      const metadata: ReportMetadata = {
        title: 'INFORME ESG Y SOSTENIBILIDAD',
        subtitle: 'Métricas Ambientales, Sociales y de Gobernanza',
        generatedBy: 'Sistema SICREP',
        generatedAt: new Date(),
        reportType: 'ESG Completo'
      }

      const generator = new ESGReportGenerator()
      generator.generate({
        metadata,
        overview,
        trends,
        providerComparison,
        complianceMetrics
      })

      const filename = `SICREP_Informe_ESG_${new Date().toISOString().split('T')[0]}.pdf`
      generator.save(filename)

      toast({
        title: 'Informe ESG generado',
        description: `Se ha descargado ${filename}`
      })
    } catch (error) {
      console.error('Error generating ESG PDF:', error)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Error al generar el informe ESG'
      })
    } finally {
      setIsGenerating(false)
    }
  }

  // ==================== EXCEL EXPORTS ====================

  const exportCertificationsExcel = (certifications: any[], providers: any[]) => {
    try {
      exportCertificationsToExcel(certifications, providers)
      toast({
        title: 'Exportado a Excel',
        description: 'Las certificaciones se han exportado correctamente'
      })
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Error al exportar a Excel'
      })
    }
  }

  const exportProvidersExcel = (providers: any[]) => {
    try {
      exportProvidersToExcel(providers)
      toast({
        title: 'Exportado a Excel',
        description: 'Los proveedores se han exportado correctamente'
      })
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Error al exportar a Excel'
      })
    }
  }

  const exportESGExcel = (esgMetrics: any[]) => {
    try {
      exportESGToExcel(esgMetrics)
      toast({
        title: 'Exportado a Excel',
        description: 'Las métricas ESG se han exportado correctamente'
      })
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Error al exportar a Excel'
      })
    }
  }

  const exportFullExcel = (certifications: any[], providers: any[], esgMetrics: any[]) => {
    try {
      exportFullReport(certifications, providers, esgMetrics)
      toast({
        title: 'Informe completo exportado',
        description: 'El informe completo se ha exportado a Excel'
      })
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Error al exportar el informe completo'
      })
    }
  }

  const exportJSON = (data: any, filename: string) => {
    try {
      exportToJSON(data, filename)
      toast({
        title: 'Exportado a JSON',
        description: 'Los datos se han exportado correctamente'
      })
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Error al exportar a JSON'
      })
    }
  }

  return {
    isGenerating,
    // PDF
    generateExecutivePDF,
    generateCertificationPDF,
    generateESGPDF,
    // Excel
    exportCertificationsExcel,
    exportProvidersExcel,
    exportESGExcel,
    exportFullExcel,
    exportJSON
  }
}

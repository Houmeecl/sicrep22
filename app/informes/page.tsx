'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card'
import { Button } from '@/app/components/ui/button'
import { Input } from '@/app/components/ui/input'
import { Label } from '@/app/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select'
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ComposedChart, Area
} from 'recharts'
import {
  Download, FileText, FileSpreadsheet, FileBarChart,
  TrendingUp, Calendar, Filter, RefreshCw
} from 'lucide-react'

// Datos simulados para informes
const monthlyData = [
  {
    mes: 'Ene 24',
    certificaciones: 42,
    aprobadas: 36,
    rechazadas: 6,
    esgPromedio: 84,
    tiempoPromedio: 12.5,
    costoPromedio: 450000
  },
  {
    mes: 'Feb 24',
    certificaciones: 48,
    aprobadas: 41,
    rechazadas: 7,
    esgPromedio: 85,
    tiempoPromedio: 11.8,
    costoPromedio: 445000
  },
  {
    mes: 'Mar 24',
    certificaciones: 55,
    aprobadas: 47,
    rechazadas: 8,
    esgPromedio: 86,
    tiempoPromedio: 11.2,
    costoPromedio: 440000
  },
  {
    mes: 'Abr 24',
    certificaciones: 51,
    aprobadas: 44,
    rechazadas: 7,
    esgPromedio: 87,
    tiempoPromedio: 10.9,
    costoPromedio: 435000
  },
  {
    mes: 'May 24',
    certificaciones: 58,
    aprobadas: 51,
    rechazadas: 7,
    esgPromedio: 88,
    tiempoPromedio: 10.5,
    costoPromedio: 430000
  },
  {
    mes: 'Jun 24',
    certificaciones: 62,
    aprobadas: 55,
    rechazadas: 7,
    esgPromedio: 89,
    tiempoPromedio: 10.2,
    costoPromedio: 425000
  },
]

const providerComparison = [
  { nombre: 'MinTech SA', certs: 24, promAprobacion: 15.2, esg: 88, cumplimiento: 95 },
  { nombre: 'EcoPackaging', certs: 18, promAprobacion: 13.8, esg: 91, cumplimiento: 92 },
  { nombre: 'GreenSupply', certs: 15, promAprobacion: 16.5, esg: 85, cumplimiento: 88 },
  { nombre: 'SustainCorp', certs: 12, promAprobacion: 18.2, esg: 82, cumplimiento: 85 },
  { nombre: 'CleanMining', certs: 20, promAprobacion: 14.5, esg: 87, cumplimiento: 90 },
]

const complianceData = [
  { categoria: 'Doc. Legales', cumplimiento: 98, objetivo: 95 },
  { categoria: 'Métricas ESG', cumplimiento: 92, objetivo: 90 },
  { categoria: 'Trazabilidad', cumplimiento: 89, objetivo: 85 },
  { categoria: 'Capacidad', cumplimiento: 95, objetivo: 90 },
  { categoria: 'Certificados', cumplimiento: 97, objetivo: 95 },
]

export default function InformesPage() {
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [reportType, setReportType] = useState('executive')
  const [isGenerating, setIsGenerating] = useState(false)

  const handleGeneratePDF = async () => {
    setIsGenerating(true)
    // Simulación de generación de PDF
    setTimeout(() => {
      alert('PDF generado exitosamente!')
      setIsGenerating(false)
    }, 1500)
  }

  const handleExportExcel = () => {
    // Simulación de exportación a Excel
    const csvData = monthlyData.map(row =>
      `${row.mes},${row.certificaciones},${row.aprobadas},${row.rechazadas},${row.esgPromedio}`
    ).join('\n')

    const header = 'Mes,Certificaciones,Aprobadas,Rechazadas,ESG Promedio\n'
    const csv = header + csvData

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `SICREP_Informe_${new Date().toISOString().split('T')[0]}.csv`
    link.click()
  }

  const handleExportJSON = () => {
    const jsonData = JSON.stringify({
      fecha: new Date().toISOString(),
      tipo: reportType,
      datos: {
        mensual: monthlyData,
        proveedores: providerComparison,
        cumplimiento: complianceData
      }
    }, null, 2)

    const blob = new Blob([jsonData], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `SICREP_Datos_${new Date().toISOString().split('T')[0]}.json`
    link.click()
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Centro de Informes Avanzados
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Generación y exportación de informes de acreditación REP
          </p>
        </div>

        {/* Filters Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtros y Configuración
            </CardTitle>
            <CardDescription>
              Personalice el período y alcance del informe
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-4">
              <div className="space-y-2">
                <Label htmlFor="date-from">Fecha Inicio</Label>
                <Input
                  id="date-from"
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date-to">Fecha Fin</Label>
                <Input
                  id="date-to"
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="report-type">Tipo de Informe</Label>
                <Select value={reportType} onValueChange={setReportType}>
                  <SelectTrigger id="report-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="executive">Ejecutivo General</SelectItem>
                    <SelectItem value="detailed">Detallado Completo</SelectItem>
                    <SelectItem value="compliance">Cumplimiento Legal</SelectItem>
                    <SelectItem value="esg">ESG y Sostenibilidad</SelectItem>
                    <SelectItem value="financial">Financiero</SelectItem>
                    <SelectItem value="provider">Por Proveedor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Acciones Rápidas</Label>
                <Button variant="outline" className="w-full" size="sm">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Actualizar Datos
                </Button>
              </div>
            </div>

            {/* Export Buttons */}
            <div className="flex flex-wrap gap-2 pt-2 border-t">
              <Button onClick={handleGeneratePDF} disabled={isGenerating}>
                <Download className="h-4 w-4 mr-2" />
                {isGenerating ? 'Generando...' : 'Generar PDF'}
              </Button>
              <Button variant="secondary" onClick={handleExportExcel}>
                <FileSpreadsheet className="h-4 w-4 mr-2" />
                Exportar Excel/CSV
              </Button>
              <Button variant="secondary" onClick={handleExportJSON}>
                <FileBarChart className="h-4 w-4 mr-2" />
                Exportar JSON
              </Button>
              <Button variant="outline">
                <FileText className="h-4 w-4 mr-2" />
                Enviar por Email
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Reports Tabs */}
        <Tabs defaultValue="trends" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="trends">Tendencias Temporales</TabsTrigger>
            <TabsTrigger value="providers">Análisis Proveedores</TabsTrigger>
            <TabsTrigger value="compliance">Cumplimiento Legal</TabsTrigger>
          </TabsList>

          {/* Trends Tab */}
          <TabsContent value="trends" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Evolución Mensual - Últimos 6 Meses</CardTitle>
                <CardDescription>
                  Análisis comparativo de certificaciones y métricas clave
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <ComposedChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="mes" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Area
                      yAxisId="left"
                      type="monotone"
                      dataKey="certificaciones"
                      fill="#22c55e"
                      stroke="#22c55e"
                      fillOpacity={0.3}
                      name="Total Certificaciones"
                    />
                    <Bar
                      yAxisId="left"
                      dataKey="aprobadas"
                      fill="#3b82f6"
                      name="Aprobadas"
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="esgPromedio"
                      stroke="#eab308"
                      strokeWidth={2}
                      name="ESG Promedio"
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Tiempo Promedio de Aprobación</CardTitle>
                  <CardDescription>Días hábiles por mes</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="mes" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="tiempoPromedio"
                        stroke="#8b5cf6"
                        strokeWidth={2}
                        name="Días Promedio"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Costo Promedio por Certificación</CardTitle>
                  <CardDescription>En pesos chilenos (CLP)</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="mes" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="costoPromedio" fill="#ec4899" name="Costo (CLP)" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Providers Tab */}
          <TabsContent value="providers" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Comparativa de Proveedores - Top 5</CardTitle>
                <CardDescription>
                  Análisis multivariable de desempeño
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={providerComparison} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="nombre" type="category" width={120} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="certs" fill="#22c55e" name="Certificaciones" />
                    <Bar dataKey="esg" fill="#3b82f6" name="Score ESG" />
                    <Bar dataKey="cumplimiento" fill="#eab308" name="% Cumplimiento" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Tabla Detallada de Proveedores</CardTitle>
                <CardDescription>Métricas completas de desempeño</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4">Proveedor</th>
                        <th className="text-center py-3 px-4">Certificaciones</th>
                        <th className="text-center py-3 px-4">Tiempo Prom. (días)</th>
                        <th className="text-center py-3 px-4">ESG Score</th>
                        <th className="text-center py-3 px-4">% Cumplimiento</th>
                        <th className="text-center py-3 px-4">Calificación</th>
                      </tr>
                    </thead>
                    <tbody>
                      {providerComparison.map((provider, idx) => (
                        <tr key={idx} className="border-b hover:bg-gray-50 dark:hover:bg-gray-900">
                          <td className="py-3 px-4 font-medium">{provider.nombre}</td>
                          <td className="text-center py-3 px-4">{provider.certs}</td>
                          <td className="text-center py-3 px-4">{provider.promAprobacion}</td>
                          <td className="text-center py-3 px-4">
                            <span className="font-bold text-blue-600">{provider.esg}</span>
                          </td>
                          <td className="text-center py-3 px-4">
                            <span className="font-bold text-green-600">{provider.cumplimiento}%</span>
                          </td>
                          <td className="text-center py-3 px-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              provider.cumplimiento >= 90
                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                            }`}>
                              {provider.cumplimiento >= 90 ? 'Excelente' : 'Bueno'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Compliance Tab */}
          <TabsContent value="compliance" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Cumplimiento Legal Ley 20.920</CardTitle>
                <CardDescription>
                  Comparativa vs objetivos regulatorios
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={complianceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="categoria" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="objetivo" fill="#94a3b8" name="Objetivo Legal" />
                    <Bar dataKey="cumplimiento" fill="#22c55e" name="Cumplimiento Actual" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Resumen de Cumplimiento</CardTitle>
                  <CardDescription>Indicadores por categoría</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {complianceData.map((item, idx) => (
                    <div key={idx} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">{item.categoria}</span>
                        <span className="text-sm font-bold">
                          {item.cumplimiento}% / {item.objetivo}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                        <div
                          className={`h-2.5 rounded-full ${
                            item.cumplimiento >= item.objetivo ? 'bg-green-500' : 'bg-yellow-500'
                          }`}
                          style={{ width: `${item.cumplimiento}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Alertas y Recomendaciones</CardTitle>
                  <CardDescription>Estado del sistema</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-900">
                    <TrendingUp className="h-5 w-5 text-green-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-green-900 dark:text-green-100">
                        Todas las categorías cumplen objetivos
                      </p>
                      <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                        El sistema mantiene niveles óptimos de cumplimiento
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-900">
                    <Calendar className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                        Próxima auditoría: 15 días
                      </p>
                      <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                        Preparar documentación de cumplimiento trimestral
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-purple-50 dark:bg-purple-950 rounded-lg border border-purple-200 dark:border-purple-900">
                    <FileText className="h-5 w-5 text-purple-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-purple-900 dark:text-purple-100">
                        Documentos actualizados
                      </p>
                      <p className="text-xs text-purple-700 dark:text-purple-300 mt-1">
                        Todos los registros cumplen con normativa vigente
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

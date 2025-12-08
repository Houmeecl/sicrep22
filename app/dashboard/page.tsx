'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts'
import {
  TrendingUp, TrendingDown, Users, FileText, Package,
  Leaf, AlertCircle, CheckCircle, Clock, DollarSign
} from 'lucide-react'

// Datos simulados mejorados
const recentCertifications = [
  { month: 'Jul', cantidad: 45, aprobadas: 38, rechazadas: 7, pendientes: 12 },
  { month: 'Ago', cantidad: 52, aprobadas: 44, rechazadas: 8, pendientes: 15 },
  { month: 'Sep', cantidad: 48, aprobadas: 41, rechazadas: 7, pendientes: 10 },
  { month: 'Oct', cantidad: 61, aprobadas: 53, rechazadas: 8, pendientes: 18 },
  { month: 'Nov', cantidad: 58, aprobadas: 50, rechazadas: 8, pendientes: 14 },
  { month: 'Dic', cantidad: 67, aprobadas: 59, rechazadas: 8, pendientes: 16 },
]

const providerPerformance = [
  { proveedor: 'MinTech SA', cumplimiento: 95, certificaciones: 24, esgScore: 88 },
  { proveedor: 'EcoPackaging', cumplimiento: 92, certificaciones: 18, esgScore: 91 },
  { proveedor: 'GreenSupply', cumplimiento: 88, certificaciones: 15, esgScore: 85 },
  { proveedor: 'SustainCorp', cumplimiento: 85, certificaciones: 12, esgScore: 82 },
  { proveedor: 'CleanMining', cumplimiento: 90, certificaciones: 20, esgScore: 87 },
]

const esgMetricsRadar = [
  { metric: 'CO2', value: 85, fullMark: 100 },
  { metric: 'Agua', value: 92, fullMark: 100 },
  { metric: 'Energía', value: 88, fullMark: 100 },
  { metric: 'Residuos', value: 90, fullMark: 100 },
  { metric: 'Social', value: 87, fullMark: 100 },
  { metric: 'Gobernanza', value: 93, fullMark: 100 },
]

const statusDistribution = [
  { name: 'Aprobadas', value: 285, color: '#22c55e' },
  { name: 'Pendientes', value: 85, color: '#eab308' },
  { name: 'En Revisión', value: 42, color: '#3b82f6' },
  { name: 'Rechazadas', value: 38, color: '#ef4444' },
]

const phaseDistribution = [
  { phase: 'Solicitud', cantidad: 45 },
  { phase: 'Asignación CPS', cantidad: 38 },
  { phase: 'Eval. Docs', cantidad: 32 },
  { phase: 'Eval. Operativa', cantidad: 28 },
  { phase: 'Valor Agregado', cantidad: 24 },
  { phase: 'Revisión Final', cantidad: 20 },
  { phase: 'Certificado', cantidad: 18 },
  { phase: 'NFC', cantidad: 15 },
  { phase: 'Publicación', cantidad: 12 },
  { phase: 'Monitoreo', cantidad: 10 },
]

interface StatCardProps {
  title: string
  value: string | number
  change: number
  icon: any
  description: string
}

function StatCard({ title, value, change, icon: Icon, description }: StatCardProps) {
  const isPositive = change >= 0

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
          {isPositive ? (
            <TrendingUp className="h-3 w-3 text-green-500" />
          ) : (
            <TrendingDown className="h-3 w-3 text-red-500" />
          )}
          <span className={isPositive ? 'text-green-500' : 'text-red-500'}>
            {isPositive ? '+' : ''}{change}%
          </span>
          <span className="ml-1">{description}</span>
        </p>
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Dashboard de Análisis SICREP
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Sistema Integral de Acreditación REP - Análisis en Tiempo Real
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Certificaciones"
            value="450"
            change={12.5}
            icon={FileText}
            description="vs mes anterior"
          />
          <StatCard
            title="Proveedores Activos"
            value="127"
            change={8.3}
            icon={Users}
            description="nuevos este mes"
          />
          <StatCard
            title="Tasa de Aprobación"
            value="88.2%"
            change={3.1}
            icon={CheckCircle}
            description="mejora mensual"
          />
          <StatCard
            title="Score ESG Promedio"
            value="87.5"
            change={2.8}
            icon={Leaf}
            description="puntos de 100"
          />
        </div>

        {/* Main Charts */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Visión General</TabsTrigger>
            <TabsTrigger value="certifications">Certificaciones</TabsTrigger>
            <TabsTrigger value="providers">Proveedores</TabsTrigger>
            <TabsTrigger value="esg">Métricas ESG</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Evolución de Certificaciones</CardTitle>
                  <CardDescription>Últimos 6 meses - Tendencia de crecimiento</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={recentCertifications}>
                      <defs>
                        <linearGradient id="colorAprobadas" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorPendientes" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#eab308" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#eab308" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="aprobadas"
                        stroke="#22c55e"
                        fillOpacity={1}
                        fill="url(#colorAprobadas)"
                        name="Aprobadas"
                      />
                      <Area
                        type="monotone"
                        dataKey="pendientes"
                        stroke="#eab308"
                        fillOpacity={1}
                        fill="url(#colorPendientes)"
                        name="Pendientes"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Distribución por Estado</CardTitle>
                  <CardDescription>Estado actual de todas las certificaciones</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={statusDistribution}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {statusDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Rendimiento por Proveedor - Top 5</CardTitle>
                <CardDescription>Análisis de cumplimiento y certificaciones</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={providerPerformance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="proveedor" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="cumplimiento" fill="#22c55e" name="Cumplimiento %" />
                    <Bar dataKey="esgScore" fill="#3b82f6" name="Score ESG" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Certifications Tab */}
          <TabsContent value="certifications" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Certificaciones por Fase</CardTitle>
                  <CardDescription>Distribución en las 10 fases del proceso REP</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={phaseDistribution} layout="horizontal">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="phase" type="category" width={100} />
                      <Tooltip />
                      <Bar dataKey="cantidad" fill="#22c55e" name="Cantidad" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Tendencia Mensual</CardTitle>
                  <CardDescription>Aprobadas vs Rechazadas</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={recentCertifications}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="aprobadas"
                        stroke="#22c55e"
                        strokeWidth={2}
                        name="Aprobadas"
                      />
                      <Line
                        type="monotone"
                        dataKey="rechazadas"
                        stroke="#ef4444"
                        strokeWidth={2}
                        name="Rechazadas"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Providers Tab */}
          <TabsContent value="providers" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Tabla de Proveedores - Desempeño</CardTitle>
                <CardDescription>Ranking de proveedores por métricas clave</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4">Proveedor</th>
                        <th className="text-center py-3 px-4">Certificaciones</th>
                        <th className="text-center py-3 px-4">Cumplimiento</th>
                        <th className="text-center py-3 px-4">Score ESG</th>
                        <th className="text-center py-3 px-4">Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {providerPerformance.map((provider, idx) => (
                        <tr key={idx} className="border-b hover:bg-gray-50 dark:hover:bg-gray-900">
                          <td className="py-3 px-4 font-medium">{provider.proveedor}</td>
                          <td className="text-center py-3 px-4">{provider.certificaciones}</td>
                          <td className="text-center py-3 px-4">
                            <span className="font-bold text-green-600">{provider.cumplimiento}%</span>
                          </td>
                          <td className="text-center py-3 px-4">
                            <span className="font-bold text-blue-600">{provider.esgScore}</span>
                          </td>
                          <td className="text-center py-3 px-4">
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                              Activo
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

          {/* ESG Tab */}
          <TabsContent value="esg" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Radar de Métricas ESG</CardTitle>
                  <CardDescription>Evaluación multidimensional de sostenibilidad</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <RadarChart data={esgMetricsRadar}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="metric" />
                      <PolarRadiusAxis angle={90} domain={[0, 100]} />
                      <Radar
                        name="Métricas ESG"
                        dataKey="value"
                        stroke="#22c55e"
                        fill="#22c55e"
                        fillOpacity={0.6}
                      />
                      <Tooltip />
                    </RadarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Indicadores de Sostenibilidad</CardTitle>
                  <CardDescription>Promedios del sistema</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {esgMetricsRadar.map((metric, idx) => (
                    <div key={idx} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">{metric.metric}</span>
                        <span className="text-sm font-bold">{metric.value}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-green-500 h-2 rounded-full transition-all"
                          style={{ width: `${metric.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

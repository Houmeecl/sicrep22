'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs'
import { Badge } from '@/app/components/ui/badge'
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ScatterChart, Scatter, ZAxis, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar, ComposedChart, Area
} from 'recharts'
import {
  TrendingUp, TrendingDown, Leaf, Droplets, Wind,
  Zap, Users, Target, AlertTriangle, CheckCircle2,
  Brain, BarChart3, Sparkles
} from 'lucide-react'

// Datos avanzados de ESG
const esgTrends = [
  { mes: 'Ene', co2: 245, agua: 1250, energia: 82, reciclaje: 76, prediccionCO2: 240 },
  { mes: 'Feb', co2: 238, agua: 1180, energia: 84, reciclaje: 78, prediccionCO2: 235 },
  { mes: 'Mar', co2: 232, agua: 1150, energia: 86, reciclaje: 80, prediccionCO2: 230 },
  { mes: 'Abr', co2: 228, agua: 1100, energia: 87, reciclaje: 82, prediccionCO2: 225 },
  { mes: 'May', co2: 225, agua: 1080, energia: 88, reciclaje: 84, prediccionCO2: 220 },
  { mes: 'Jun', co2: 220, agua: 1050, energia: 90, reciclaje: 86, prediccionCO2: 215 },
  { mes: 'Jul (Pred)', co2: null, agua: null, energia: null, reciclaje: null, prediccionCO2: 210 },
  { mes: 'Ago (Pred)', co2: null, agua: null, energia: null, reciclaje: null, prediccionCO2: 205 },
]

const providerESGMatrix = [
  { nombre: 'MinTech SA', esg: 88, certs: 24, impacto: 92, x: 88, y: 92, z: 24 },
  { nombre: 'EcoPackaging', esg: 91, certs: 18, impacto: 89, x: 91, y: 89, z: 18 },
  { nombre: 'GreenSupply', esg: 85, certs: 15, impacto: 86, x: 85, y: 86, z: 15 },
  { nombre: 'SustainCorp', esg: 82, certs: 12, impacto: 84, x: 82, y: 84, z: 12 },
  { nombre: 'CleanMining', esg: 87, certs: 20, impacto: 88, x: 87, y: 88, z: 20 },
  { nombre: 'PureProcess', esg: 90, certs: 16, impacto: 90, x: 90, y: 90, z: 16 },
]

const esgRadarData = [
  { categoria: 'Emisiones', actual: 88, industria: 75, objetivo: 95 },
  { categoria: 'Agua', actual: 92, industria: 78, objetivo: 90 },
  { categoria: 'Energía', actual: 87, industria: 72, objetivo: 90 },
  { categoria: 'Residuos', actual: 85, industria: 70, objetivo: 88 },
  { categoria: 'Social', actual: 90, industria: 80, objetivo: 92 },
  { categoria: 'Gobernanza', actual: 93, industria: 82, objetivo: 95 },
]

const riskAnalysis = [
  {
    area: 'Gestión de Residuos',
    riesgo: 'Bajo',
    probabilidad: 15,
    impacto: 25,
    tendencia: 'down',
    color: '#22c55e'
  },
  {
    area: 'Emisiones CO2',
    riesgo: 'Bajo',
    probabilidad: 20,
    impacto: 30,
    tendencia: 'down',
    color: '#22c55e'
  },
  {
    area: 'Consumo de Agua',
    riesgo: 'Medio',
    probabilidad: 45,
    impacto: 40,
    tendencia: 'stable',
    color: '#eab308'
  },
  {
    area: 'Energía No Renovable',
    riesgo: 'Medio',
    probabilidad: 35,
    impacto: 45,
    tendencia: 'down',
    color: '#eab308'
  },
]

const predictions = [
  {
    metrica: 'Reducción CO2',
    actual: 220,
    pred3m: 205,
    pred6m: 195,
    pred12m: 180,
    unidad: 'tons'
  },
  {
    metrica: 'Score ESG',
    actual: 87.5,
    pred3m: 89.2,
    pred6m: 91.0,
    pred12m: 93.5,
    unidad: 'puntos'
  },
  {
    metrica: 'Tasa Reciclaje',
    actual: 86,
    pred3m: 88,
    pred6m: 90,
    pred12m: 92,
    unidad: '%'
  },
]

interface MetricCardProps {
  title: string
  value: string | number
  change: number
  icon: any
  trend: 'up' | 'down'
  description: string
}

function MetricCard({ title, value, change, icon: Icon, trend, description }: MetricCardProps) {
  const isPositive = (trend === 'up' && change >= 0) || (trend === 'down' && change < 0)

  return (
    <Card className="relative overflow-hidden">
      <div className={`absolute inset-0 bg-gradient-to-br ${
        isPositive ? 'from-green-500/5 to-emerald-500/5' : 'from-red-500/5 to-orange-500/5'
      }`} />
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${isPositive ? 'text-green-500' : 'text-orange-500'}`} />
      </CardHeader>
      <CardContent className="relative">
        <div className="text-2xl font-bold">{value}</div>
        <div className="flex items-center gap-2 mt-1">
          <Badge variant={isPositive ? 'default' : 'destructive'} className="text-xs">
            {isPositive ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
            {Math.abs(change)}%
          </Badge>
          <span className="text-xs text-muted-foreground">{description}</span>
        </div>
      </CardContent>
    </Card>
  )
}

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Analytics ESG Avanzado
              </h1>
              <Badge variant="secondary" className="flex items-center gap-1">
                <Sparkles className="h-3 w-3" />
                Con IA Predictiva
              </Badge>
            </div>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Análisis predictivo y machine learning para métricas de sostenibilidad
            </p>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title="Emisiones CO2 (Tons)"
            value="220"
            change={-10.2}
            icon={Wind}
            trend="down"
            description="vs mes anterior"
          />
          <MetricCard
            title="Uso de Agua (m³)"
            value="1,050"
            change={-5.7}
            icon={Droplets}
            trend="down"
            description="reducción"
          />
          <MetricCard
            title="Energía Renovable"
            value="90%"
            change={2.3}
            icon={Zap}
            trend="up"
            description="incremento"
          />
          <MetricCard
            title="Tasa Reciclaje"
            value="86%"
            change={4.1}
            icon={Leaf}
            trend="up"
            description="mejora"
          />
        </div>

        {/* Main Analytics */}
        <Tabs defaultValue="trends" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="trends">
              <BarChart3 className="h-4 w-4 mr-2" />
              Tendencias
            </TabsTrigger>
            <TabsTrigger value="predictions">
              <Brain className="h-4 w-4 mr-2" />
              Predicciones IA
            </TabsTrigger>
            <TabsTrigger value="matrix">
              <Target className="h-4 w-4 mr-2" />
              Matriz ESG
            </TabsTrigger>
            <TabsTrigger value="risks">
              <AlertTriangle className="h-4 w-4 mr-2" />
              Análisis Riesgos
            </TabsTrigger>
          </TabsList>

          {/* Trends Tab */}
          <TabsContent value="trends" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Evolución Métricas ESG</CardTitle>
                  <CardDescription>
                    Histórico y proyecciones de emisiones CO2
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                    <ComposedChart data={esgTrends}>
                      <defs>
                        <linearGradient id="colorCO2" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#22c55e" stopOpacity={0.1}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="mes" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="co2"
                        stroke="#22c55e"
                        fill="url(#colorCO2)"
                        name="CO2 Real (tons)"
                      />
                      <Line
                        type="monotone"
                        dataKey="prediccionCO2"
                        stroke="#ef4444"
                        strokeDasharray="5 5"
                        strokeWidth={2}
                        name="Predicción IA"
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Radar Comparativo ESG</CardTitle>
                  <CardDescription>
                    Actual vs Industria vs Objetivos
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                    <RadarChart data={esgRadarData}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="categoria" />
                      <PolarRadiusAxis angle={90} domain={[0, 100]} />
                      <Radar
                        name="Actual"
                        dataKey="actual"
                        stroke="#22c55e"
                        fill="#22c55e"
                        fillOpacity={0.6}
                      />
                      <Radar
                        name="Promedio Industria"
                        dataKey="industria"
                        stroke="#94a3b8"
                        fill="#94a3b8"
                        fillOpacity={0.3}
                      />
                      <Radar
                        name="Objetivo"
                        dataKey="objetivo"
                        stroke="#3b82f6"
                        fill="#3b82f6"
                        fillOpacity={0.2}
                      />
                      <Legend />
                      <Tooltip />
                    </RadarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Tendencias Multi-Métrica</CardTitle>
                <CardDescription>Evolución integrada de indicadores clave</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={esgTrends.filter(d => d.co2)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="mes" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="energia"
                      stroke="#eab308"
                      strokeWidth={2}
                      name="Energía Renovable %"
                    />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="reciclaje"
                      stroke="#22c55e"
                      strokeWidth={2}
                      name="Tasa Reciclaje %"
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="agua"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      name="Uso Agua (m³)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Predictions Tab */}
          <TabsContent value="predictions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-purple-500" />
                  Proyecciones con Machine Learning
                </CardTitle>
                <CardDescription>
                  Predicciones a 3, 6 y 12 meses basadas en análisis de tendencias
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4">Métrica</th>
                        <th className="text-center py-3 px-4">Actual</th>
                        <th className="text-center py-3 px-4">3 Meses</th>
                        <th className="text-center py-3 px-4">6 Meses</th>
                        <th className="text-center py-3 px-4">12 Meses</th>
                        <th className="text-center py-3 px-4">Tendencia</th>
                      </tr>
                    </thead>
                    <tbody>
                      {predictions.map((pred, idx) => {
                        const isImproving = pred.metrica === 'Reducción CO2'
                          ? pred.pred12m < pred.actual
                          : pred.pred12m > pred.actual
                        return (
                          <tr key={idx} className="border-b hover:bg-gray-50 dark:hover:bg-gray-900">
                            <td className="py-4 px-4 font-medium">{pred.metrica}</td>
                            <td className="text-center py-4 px-4 font-bold">
                              {pred.actual} <span className="text-xs text-muted-foreground">{pred.unidad}</span>
                            </td>
                            <td className="text-center py-4 px-4">
                              {pred.pred3m} <span className="text-xs text-muted-foreground">{pred.unidad}</span>
                            </td>
                            <td className="text-center py-4 px-4">
                              {pred.pred6m} <span className="text-xs text-muted-foreground">{pred.unidad}</span>
                            </td>
                            <td className="text-center py-4 px-4 font-bold text-primary">
                              {pred.pred12m} <span className="text-xs text-muted-foreground">{pred.unidad}</span>
                            </td>
                            <td className="text-center py-4 px-4">
                              {isImproving ? (
                                <CheckCircle2 className="h-5 w-5 text-green-500 mx-auto" />
                              ) : (
                                <AlertTriangle className="h-5 w-5 text-yellow-500 mx-auto" />
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-3">
              {predictions.map((pred, idx) => (
                <Card key={idx}>
                  <CardHeader>
                    <CardTitle className="text-lg">{pred.metrica}</CardTitle>
                    <CardDescription>Proyección a 12 meses</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between items-baseline">
                        <span className="text-sm text-muted-foreground">Actual</span>
                        <span className="text-2xl font-bold">{pred.actual}</span>
                      </div>
                      <div className="flex justify-between items-baseline">
                        <span className="text-sm text-muted-foreground">Proyección</span>
                        <span className="text-3xl font-bold text-primary">{pred.pred12m}</span>
                      </div>
                      <div className="pt-2 border-t">
                        <div className="flex items-center gap-2 text-sm">
                          {pred.metrica === 'Reducción CO2' ? (
                            <>
                              <TrendingDown className="h-4 w-4 text-green-500" />
                              <span className="text-green-600 dark:text-green-400 font-medium">
                                -{((1 - pred.pred12m / pred.actual) * 100).toFixed(1)}% reducción
                              </span>
                            </>
                          ) : (
                            <>
                              <TrendingUp className="h-4 w-4 text-green-500" />
                              <span className="text-green-600 dark:text-green-400 font-medium">
                                +{((pred.pred12m / pred.actual - 1) * 100).toFixed(1)}% mejora
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Matrix Tab */}
          <TabsContent value="matrix" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Matriz ESG vs Impacto Ambiental</CardTitle>
                <CardDescription>
                  Análisis multidimensional de proveedores (tamaño = certificaciones)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <ScatterChart margin={{ top: 20, right: 20, bottom: 60, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="x"
                      name="Score ESG"
                      label={{ value: 'Score ESG', position: 'bottom' }}
                      domain={[75, 95]}
                    />
                    <YAxis
                      dataKey="y"
                      name="Impacto Ambiental"
                      label={{ value: 'Impacto Ambiental', angle: -90, position: 'insideLeft' }}
                      domain={[75, 95]}
                    />
                    <ZAxis dataKey="z" range={[100, 1000]} name="Certificaciones" />
                    <Tooltip
                      cursor={{ strokeDasharray: '3 3' }}
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload
                          return (
                            <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border">
                              <p className="font-bold">{data.nombre}</p>
                              <p className="text-sm">ESG: {data.esg}</p>
                              <p className="text-sm">Impacto: {data.impacto}</p>
                              <p className="text-sm">Certificaciones: {data.certs}</p>
                            </div>
                          )
                        }
                        return null
                      }}
                    />
                    <Scatter name="Proveedores" data={providerESGMatrix} fill="#22c55e" />
                  </ScatterChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Risks Tab */}
          <TabsContent value="risks" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Matriz de Riesgos Ambientales</CardTitle>
                <CardDescription>
                  Probabilidad vs Impacto - Evaluación de riesgos ESG
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <ScatterChart margin={{ top: 20, right: 20, bottom: 60, left: 60 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      type="number"
                      dataKey="probabilidad"
                      name="Probabilidad"
                      label={{ value: 'Probabilidad de Ocurrencia (%)', position: 'bottom' }}
                      domain={[0, 100]}
                    />
                    <YAxis
                      type="number"
                      dataKey="impacto"
                      name="Impacto"
                      label={{ value: 'Nivel de Impacto (%)', angle: -90, position: 'insideLeft' }}
                      domain={[0, 100]}
                    />
                    <ZAxis range={[400, 400]} />
                    <Tooltip
                      cursor={{ strokeDasharray: '3 3' }}
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload
                          return (
                            <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border">
                              <p className="font-bold">{data.area}</p>
                              <p className="text-sm">Riesgo: {data.riesgo}</p>
                              <p className="text-sm">Probabilidad: {data.probabilidad}%</p>
                              <p className="text-sm">Impacto: {data.impacto}%</p>
                            </div>
                          )
                        }
                        return null
                      }}
                    />
                    <Scatter
                      name="Riesgos"
                      data={riskAnalysis}
                      fill="#8884d8"
                      shape={(props: any) => {
                        const { cx, cy, payload } = props
                        return (
                          <circle
                            cx={cx}
                            cy={cy}
                            r={12}
                            fill={payload.color}
                            stroke="#fff"
                            strokeWidth={2}
                          />
                        )
                      }}
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {riskAnalysis.map((risk, idx) => (
                <Card key={idx} className="border-l-4" style={{ borderLeftColor: risk.color }}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-sm font-medium">{risk.area}</CardTitle>
                      {risk.tendencia === 'down' ? (
                        <TrendingDown className="h-4 w-4 text-green-500" />
                      ) : (
                        <div className="h-4 w-4" />
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-muted-foreground">Nivel de Riesgo</span>
                        <Badge variant={risk.riesgo === 'Bajo' ? 'default' : 'secondary'}>
                          {risk.riesgo}
                        </Badge>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>Probabilidad</span>
                          <span className="font-medium">{risk.probabilidad}%</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                          <div
                            className="h-1.5 rounded-full"
                            style={{ width: `${risk.probabilidad}%`, backgroundColor: risk.color }}
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>Impacto</span>
                          <span className="font-medium">{risk.impacto}%</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                          <div
                            className="h-1.5 rounded-full"
                            style={{ width: `${risk.impacto}%`, backgroundColor: risk.color }}
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

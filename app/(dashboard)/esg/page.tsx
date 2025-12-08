'use client'

import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ScatterChart, Scatter } from "recharts";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { Trash2, Droplet, Wind, Sprout, Shield, Users, ClipboardCheck, type LucideIcon } from "lucide-react";

interface ESGLevel {
  level: number;
  name: string;
  color: string;
  icon: LucideIcon;
  score: number;
  description: string;
}

const esgLevels: ESGLevel[] = [
  {
    level: 1,
    name: "Gestión de Residuos",
    color: "bg-red-500",
    icon: Trash2,
    score: 75,
    description: "Evaluación de gestión de residuos mineros",
  },
  {
    level: 2,
    name: "Uso de Recursos",
    color: "bg-yellow-500",
    icon: Droplet,
    score: 82,
    description: "Consumo de agua y energía",
  },
  {
    level: 3,
    name: "Calidad del Aire",
    color: "bg-green-500",
    icon: Wind,
    score: 88,
    description: "Emisiones atmosféricas",
  },
  {
    level: 4,
    name: "Biodiversidad",
    color: "bg-orange-500",
    icon: Sprout,
    score: 70,
    description: "Impacto en ecosistemas",
  },
  {
    level: 5,
    name: "Seguridad Laboral",
    color: "bg-red-600",
    icon: Shield,
    score: 92,
    description: "Índices de seguridad e higiene",
  },
  {
    level: 6,
    name: "Responsabilidad Social",
    color: "bg-blue-500",
    icon: Users,
    score: 85,
    description: "Impacto en comunidades locales",
  },
  {
    level: 7,
    name: "Gobernanza",
    color: "bg-yellow-600",
    icon: ClipboardCheck,
    score: 80,
    description: "Cumplimiento normativo",
  },
];

const metricsTrend = [
  { month: "Ene", residuos: 75, recursos: 72, aire: 80, biodiversidad: 68, seguridad: 88, social: 82, gobernanza: 78 },
  { month: "Feb", residuos: 76, recursos: 74, aire: 82, biodiversidad: 70, seguridad: 89, social: 83, gobernanza: 79 },
  { month: "Mar", residuos: 77, recursos: 76, aire: 84, biodiversidad: 72, seguridad: 90, social: 84, gobernanza: 80 },
  { month: "Abr", residuos: 75, recursos: 79, aire: 86, biodiversidad: 75, seguridad: 91, social: 85, gobernanza: 81 },
  { month: "May", residuos: 78, recursos: 81, aire: 88, biodiversidad: 77, seguridad: 92, social: 85, gobernanza: 80 },
];

const comparisonData = [
  { name: "Meta", value: 85 },
  { name: "Actual", value: 82 },
];

const COLORS = ["#ef4444", "#eab308"];

export default function ESGDashboardPage() {
  const averageScore = (esgLevels.reduce((sum, item) => sum + item.score, 0) / esgLevels.length).toFixed(1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard ESG - Compliance Law 20.920</h1>
        <p className="text-muted-foreground">Gestión integral de métricas ambientales, sociales y de gobernanza</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {esgLevels.map((level) => {
          const IconComponent = level.icon;
          return (
            <Card key={level.level} className={`${level.color} text-white`} data-testid={`card-esg-level-${level.level}`}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <IconComponent className="w-8 h-8" />
                  <span className="text-lg font-bold opacity-80">Nivel {level.level}</span>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm font-semibold mb-2">{level.name}</p>
                <p className="text-3xl font-bold">{level.score}%</p>
                <p className="text-xs opacity-90 mt-2">{level.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Puntuación General ESG</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-center">
            <div className="text-6xl font-bold text-primary">{averageScore}%</div>
            <p className="text-muted-foreground mt-2">Promedio de cumplimiento normativo</p>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="trends" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="trends" data-testid="tab-trends">Tendencias</TabsTrigger>
          <TabsTrigger value="comparison" data-testid="tab-comparison">Comparativa</TabsTrigger>
          <TabsTrigger value="matrix" data-testid="tab-matrix">Matriz</TabsTrigger>
        </TabsList>

        <TabsContent value="trends">
          <Card>
            <CardHeader>
              <CardTitle>Evolución Mensual de Métricas</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={metricsTrend}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--popover))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px'
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="residuos" stroke="#ef4444" name="Residuos" />
                  <Line type="monotone" dataKey="recursos" stroke="#eab308" name="Recursos" />
                  <Line type="monotone" dataKey="aire" stroke="#22c55e" name="Aire" />
                  <Line type="monotone" dataKey="biodiversidad" stroke="#f97316" name="Biodiversidad" />
                  <Line type="monotone" dataKey="seguridad" stroke="#dc2626" name="Seguridad" />
                  <Line type="monotone" dataKey="social" stroke="#3b82f6" name="Social" />
                  <Line type="monotone" dataKey="gobernanza" stroke="#ca8a04" name="Gobernanza" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comparison">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Vs. Meta Corporativa</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={comparisonData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {COLORS.map((color, index) => (
                        <Cell key={`cell-${index}`} fill={color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Distribución por Nivel</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={esgLevels}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="level" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--popover))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px'
                      }}
                    />
                    <Bar dataKey="score" fill="hsl(var(--primary))" name="Puntuación" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="matrix">
          <Card>
            <CardHeader>
              <CardTitle>Matriz de Riesgos ESG</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="level" name="Nivel" className="text-xs" />
                  <YAxis dataKey="score" name="Puntuación" className="text-xs" />
                  <Tooltip 
                    cursor={{ strokeDasharray: "3 3" }} 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--popover))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px'
                    }}
                  />
                  <Scatter name="Métricas ESG" data={esgLevels} fill="hsl(var(--primary))" />
                </ScatterChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle>Detalles por Nivel</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-4">Nivel</th>
                  <th className="text-left py-2 px-4">Nombre</th>
                  <th className="text-left py-2 px-4">Descripción</th>
                  <th className="text-center py-2 px-4">Puntuación</th>
                  <th className="text-center py-2 px-4">Estado</th>
                </tr>
              </thead>
              <tbody>
                {esgLevels.map((level) => {
                  const IconComponent = level.icon;
                  return (
                    <tr key={level.level} className="border-b hover:bg-muted/50" data-testid={`row-esg-${level.level}`}>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className={`inline-flex items-center justify-center w-8 h-8 rounded text-white ${level.color}`}>
                            <IconComponent className="w-4 h-4" />
                          </span>
                          <span className="font-bold">{level.level}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium">{level.name}</td>
                      <td className="py-3 px-4 text-muted-foreground">{level.description}</td>
                      <td className="py-3 px-4 text-center font-bold">{level.score}%</td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            level.score >= 85
                              ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                              : level.score >= 70
                              ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                              : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                          }`}
                        >
                          {level.score >= 85 ? "Óptimo" : level.score >= 70 ? "Normal" : "Alerta"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

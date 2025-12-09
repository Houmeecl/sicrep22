'use client'

import { useQuery } from "@tanstack/react-query"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card"
import { Badge } from "@/app/components/ui/badge"
import { Button } from "@/app/components/ui/button"
import { motion } from "framer-motion"
import {
  Users,
  Building2,
  Award,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  DollarSign,
  BarChart3,
  FileText,
  Package,
  Shield
} from "lucide-react"
import Link from "next/link"
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

export function AdminDashboard() {
  const { data: apiStats, isLoading } = useQuery({
    queryKey: ["/api/dashboard/enhanced-stats"],
    refetchInterval: 30000, // Refresh every 30 seconds
  })

  const stats = {
    totalUsers: apiStats?.totalProviders || 45,
    activeProviders: apiStats?.activeProviders || 28,
    certifications: apiStats?.totalCertifications || 156,
    monthlyRevenue: apiStats?.monthlyRevenue || 12500000,
    alerts: apiStats?.capacityAlerts || 3,
    pendingApprovals: apiStats?.pendingCertifications || 8,
  }

  const monthlyData = [
    { mes: 'Jul', certs: 12, revenue: 4500 },
    { mes: 'Ago', certs: 18, revenue: 6200 },
    { mes: 'Sep', certs: 22, revenue: 8100 },
    { mes: 'Oct', certs: 28, revenue: 9800 },
    { mes: 'Nov', certs: 35, revenue: 11200 },
    { mes: 'Dic', certs: 41, revenue: 12500 },
  ]

  const recentActivity = [
    { type: "user", message: "Nuevo usuario: juan.perez@empresa.cl", time: "Hace 5 min", icon: Users },
    { type: "cert", message: "Certificación SICREP-2025-089 aprobada", time: "Hace 15 min", icon: Award },
    { type: "alert", message: "Proveedor ABC cerca del límite 300kg", time: "Hace 1 hora", icon: AlertTriangle },
    { type: "payment", message: "Pago recibido: $250,000", time: "Hace 2 horas", icon: DollarSign },
  ]

  const systemHealth = [
    { name: "API Response Time", value: 98, status: "good" },
    { name: "Database Performance", value: 95, status: "good" },
    { name: "NFC Service Uptime", value: 100, status: "excellent" },
    { name: "Email Delivery Rate", value: 87, status: "warning" },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Shield className="w-8 h-8 text-primary" />
            Panel de Administración
          </h1>
          <p className="text-muted-foreground mt-1">
            Control total del sistema SICREP
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/admin/roles">
              <Users className="w-4 h-4 mr-2" />
              Gestionar Roles
            </Link>
          </Button>
          <Button asChild>
            <Link href="/admin/settings">
              <Shield className="w-4 h-4 mr-2" />
              Configuración
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        <Card className="lg:col-span-2 border-2 hover:shadow-lg transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Usuarios Totales</CardTitle>
            <Users className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">+12% vs mes anterior</p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 border-2 hover:shadow-lg transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Proveedores Activos</CardTitle>
            <Building2 className="w-4 h-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeProviders}</div>
            <p className="text-xs text-muted-foreground">+8% vs mes anterior</p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 border-2 hover:shadow-lg transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Certificaciones</CardTitle>
            <Award className="w-4 h-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.certifications}</div>
            <p className="text-xs text-muted-foreground">+15% vs mes anterior</p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 border-2 hover:shadow-lg transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingreso Mensual</CardTitle>
            <DollarSign className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${(stats.monthlyRevenue / 1000000).toFixed(1)}M</div>
            <p className="text-xs text-muted-foreground">+18% vs mes anterior</p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 border-2 hover:shadow-lg transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alertas Activas</CardTitle>
            <AlertTriangle className="w-4 h-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.alerts}</div>
            <p className="text-xs text-muted-foreground">Requieren atención</p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 border-2 hover:shadow-lg transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aprobaciones Pendientes</CardTitle>
            <Clock className="w-4 h-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingApprovals}</div>
            <p className="text-xs text-muted-foreground">Últimas 24 horas</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Monthly Growth */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              Crecimiento Mensual
            </CardTitle>
            <CardDescription>Certificaciones e ingresos</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="colorCerts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="mes" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="certs"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="url(#colorCerts)"
                  name="Certificaciones"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* System Health */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              Estado del Sistema
            </CardTitle>
            <CardDescription>Salud de servicios críticos</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {systemHealth.map((metric, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{metric.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{metric.value}%</span>
                    {metric.status === "excellent" && (
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                    )}
                    {metric.status === "good" && (
                      <CheckCircle2 className="w-4 h-4 text-blue-600" />
                    )}
                    {metric.status === "warning" && (
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                    )}
                  </div>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      metric.status === "excellent"
                        ? "bg-green-600"
                        : metric.status === "good"
                        ? "bg-blue-600"
                        : "bg-amber-600"
                    }`}
                    style={{ width: `${metric.value}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Activity Feed & Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-purple-600" />
                Actividad Reciente
              </CardTitle>
              <CardDescription>Últimos eventos del sistema</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentActivity.map((activity, idx) => {
                  const Icon = activity.icon
                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="flex items-start gap-4 p-3 rounded-lg border hover:border-primary/50 transition-all"
                    >
                      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                        <Icon className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{activity.message}</p>
                        <p className="text-xs text-muted-foreground">{activity.time}</p>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5 text-blue-600" />
              Acciones Rápidas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/admin/users/new">
                <Users className="w-4 h-4 mr-2" />
                Crear Usuario
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/providers/new">
                <Building2 className="w-4 h-4 mr-2" />
                Agregar Proveedor
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/certifications/new">
                <Award className="w-4 h-4 mr-2" />
                Nueva Certificación
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/reports">
                <FileText className="w-4 h-4 mr-2" />
                Generar Reporte
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/admin/roles">
                <Shield className="w-4 h-4 mr-2" />
                Gestionar Roles
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

'use client'

import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { useAuth } from "@/app/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Award,
  Package,
  Building2,
  TrendingUp,
  Bell,
  Calendar,
  FileText,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Loader2
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';

interface StatsData {
  certifications: number;
  providers: number;
  packages: number;
  esgScore: number;
}

interface ActivityItem {
  id: string;
  type: string;
  title: string;
  status: string;
  createdAt: string;
}

// Mock chart data - en producción esto vendría de la API
const mockChartData = [
  { mes: 'Ene', acreditaciones: 12, proveedores: 8 },
  { mes: 'Feb', acreditaciones: 19, proveedores: 12 },
  { mes: 'Mar', acreditaciones: 15, proveedores: 10 },
  { mes: 'Abr', acreditaciones: 25, proveedores: 18 },
  { mes: 'May', acreditaciones: 32, proveedores: 22 },
  { mes: 'Jun', acreditaciones: 38, proveedores: 28 },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { type: "spring", stiffness: 100 }
  }
};

export default function DashboardPage() {
  const { user } = useAuth();

  const { data: stats, isLoading: statsLoading } = useQuery<StatsData>({
    queryKey: ["/api/stats"],
  });

  const { data: activities = [], isLoading: activitiesLoading } = useQuery<ActivityItem[]>({
    queryKey: ["/api/activity"],
  });

  const kpiCards = [
    {
      title: "Acreditaciones",
      value: stats?.certifications ?? 0,
      icon: Award,
      trend: "+12%",
      trendUp: true,
      color: "emerald",
      bgGradient: "from-emerald-500/10 to-emerald-600/5",
      iconBg: "bg-emerald-500/10",
      iconColor: "text-emerald-600 dark:text-emerald-400",
    },
    {
      title: "Proveedores",
      value: stats?.providers ?? 0,
      icon: Building2,
      trend: "+5%",
      trendUp: true,
      color: "blue",
      bgGradient: "from-blue-500/10 to-blue-600/5",
      iconBg: "bg-blue-500/10",
      iconColor: "text-blue-600 dark:text-blue-400",
    },
    {
      title: "Embalajes",
      value: stats?.packages ?? 0,
      icon: Package,
      trend: "+8%",
      trendUp: true,
      color: "violet",
      bgGradient: "from-violet-500/10 to-violet-600/5",
      iconBg: "bg-violet-500/10",
      iconColor: "text-violet-600 dark:text-violet-400",
    },
    {
      title: "Score ESG",
      value: stats?.esgScore ?? 0,
      icon: TrendingUp,
      trend: "+3%",
      trendUp: true,
      color: "amber",
      bgGradient: "from-amber-500/10 to-amber-600/5",
      iconBg: "bg-amber-500/10",
      iconColor: "text-amber-600 dark:text-amber-400",
    },
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "Acreditación":
        return <FileText className="w-4 h-4" />;
      case "Alerta":
        return <Bell className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const getActivityColor = (status: string) => {
    switch (status) {
      case "success":
        return "bg-primary/10 text-primary";
      case "warning":
        return "bg-destructive/10 text-destructive";
      default:
        return "bg-chart-2/10 text-chart-2";
    }
  };

  return (
    <motion.div
      className="space-y-6"
      data-testid="dashboard-page"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* Header Section */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="text-dashboard-title">
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-1" data-testid="text-dashboard-welcome">
            Bienvenido de vuelta, <span className="font-medium text-foreground">{user?.fullName ?? 'Usuario'}</span>
          </p>
        </div>
        <Button size="sm" variant="outline" className="relative" data-testid="button-notifications">
          <Bell className="w-4 h-4 mr-2" />
          Notificaciones
          <Badge variant="destructive" className="ml-2 animate-pulse">3</Badge>
        </Button>
      </motion.div>

      {/* KPI Cards Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4" data-testid="dashboard-kpi-grid">
        {kpiCards.map((kpi, index) => {
          const Icon = kpi.icon;
          const TrendIcon = kpi.trendUp ? ArrowUpRight : ArrowDownRight;
          return (
            <motion.div key={kpi.title} variants={itemVariants}>
              <Card
                data-testid={`card-kpi-${index}`}
                className={`relative overflow-hidden border-2 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 bg-gradient-to-br ${kpi.bgGradient}`}
              >
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {kpi.title}
                  </CardTitle>
                  <div className={`flex items-center justify-center w-12 h-12 rounded-xl ${kpi.iconBg}`}>
                    <Icon className={`w-6 h-6 ${kpi.iconColor}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  {statsLoading ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Cargando...</span>
                    </div>
                  ) : (
                    <>
                      <div className="text-4xl font-bold tracking-tight" data-testid={`text-kpi-value-${index}`}>
                        {kpi.value.toLocaleString()}
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <div className={`flex items-center gap-1 text-xs font-semibold ${kpi.trendUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                          <TrendIcon className="w-3 h-3" />
                          {kpi.trend}
                        </div>
                        <span className="text-xs text-muted-foreground">vs mes anterior</span>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Charts and Activity Section */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Activity Chart */}
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <Card className="border-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-600" />
                  Crecimiento Mensual
                </CardTitle>
                <Badge variant="outline" className="text-xs">
                  Últimos 6 meses
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={mockChartData}>
                  <defs>
                    <linearGradient id="colorAcreditaciones" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--chart-3))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--chart-3))" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorProveedores" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="mes" className="text-xs" />
                  <YAxis className="text-xs" />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--background))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="acreditaciones"
                    stroke="hsl(var(--chart-3))"
                    strokeWidth={2}
                    fill="url(#colorAcreditaciones)"
                    name="Acreditaciones"
                  />
                  <Area
                    type="monotone"
                    dataKey="proveedores"
                    stroke="hsl(var(--chart-2))"
                    strokeWidth={2}
                    fill="url(#colorProveedores)"
                    name="Proveedores"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={itemVariants}>
          <Card className="border-2" data-testid="card-quick-actions">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                Acciones Rápidas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 dark:hover:bg-emerald-950 dark:hover:text-emerald-400 transition-all"
                  data-testid="button-new-certification"
                >
                  <Award className="w-4 h-4 mr-2" />
                  Nueva Acreditación
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 dark:hover:bg-blue-950 dark:hover:text-blue-400 transition-all"
                  data-testid="button-view-providers"
                >
                  <Building2 className="w-4 h-4 mr-2" />
                  Ver Proveedores
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start hover:bg-violet-50 hover:text-violet-700 hover:border-violet-300 dark:hover:bg-violet-950 dark:hover:text-violet-400 transition-all"
                  data-testid="button-reports"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Generar Informe
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start hover:bg-amber-50 hover:text-amber-700 hover:border-amber-300 dark:hover:bg-amber-950 dark:hover:text-amber-400 transition-all"
                  data-testid="button-packages"
                >
                  <Package className="w-4 h-4 mr-2" />
                  Gestionar Embalajes
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div variants={itemVariants}>
        <Card className="border-2" data-testid="card-recent-activity">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-violet-600" />
                Actividad Reciente
              </CardTitle>
              <Button variant="ghost" size="sm" className="text-xs">
                Ver todo
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {activitiesLoading ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Cargando actividad...</p>
              </div>
            ) : activities.length > 0 ? (
              <div className="space-y-3">
                {activities.slice(0, 5).map((activity, idx) => (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex items-start gap-4 p-4 rounded-lg border-2 hover:border-primary/50 hover:bg-accent/50 transition-all cursor-pointer group"
                    data-testid={`activity-${activity.id}`}
                  >
                    <div className={`flex items-center justify-center w-10 h-10 rounded-xl ${getActivityColor(activity.status)} group-hover:scale-110 transition-transform`}>
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="secondary" className="text-xs font-medium">
                          {activity.type}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(activity.createdAt).toLocaleString('es-CL', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <p className="text-sm font-medium group-hover:text-primary transition-colors">
                        {activity.title}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center" data-testid="text-no-activity">
                <Activity className="w-12 h-12 text-muted-foreground/50 mb-3" />
                <p className="text-sm font-medium text-muted-foreground mb-1">No hay actividad reciente</p>
                <p className="text-xs text-muted-foreground">
                  Las actividades aparecerán aquí cuando haya cambios en el sistema
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}

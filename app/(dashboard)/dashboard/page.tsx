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

      <div className="grid gap-6 lg:grid-cols-2">
        <Card data-testid="card-quick-actions">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Acciones Rápidas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              <Button variant="outline" className="justify-start" data-testid="button-new-certification">
                <Award className="w-4 h-4 mr-2" />
                Nueva Acreditación
              </Button>
              <Button variant="outline" className="justify-start" data-testid="button-view-providers">
                <Building2 className="w-4 h-4 mr-2" />
                Ver Proveedores
              </Button>
              <Button variant="outline" className="justify-start" data-testid="button-reports">
                <FileText className="w-4 h-4 mr-2" />
                Generar Informe
              </Button>
              <Button variant="outline" className="justify-start" data-testid="button-packages">
                <Package className="w-4 h-4 mr-2" />
                Gestionar Embalajes
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-recent-activity">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Actividad Reciente
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activities.length > 0 ? (
              <div className="space-y-3">
                {activities.slice(0, 5).map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 p-3 rounded-md border hover-elevate"
                    data-testid={`activity-${activity.id}`}
                  >
                    <div className={`flex items-center justify-center w-8 h-8 rounded-full ${getActivityColor(activity.status)}`}>
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="secondary" className="text-xs">
                          {activity.type}
                        </Badge>
                      </div>
                      <p className="text-sm font-medium">{activity.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(activity.createdAt).toLocaleString('es-CL')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground" data-testid="text-no-activity">
                No hay actividad reciente
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

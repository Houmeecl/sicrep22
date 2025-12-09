'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import { Progress } from "@/app/components/ui/progress";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Award,
  Package,
  Building2,
  TrendingUp,
  TrendingDown,
  Leaf,
  FileCheck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  DollarSign,
  Target,
  Zap,
  Calendar,
  BarChart
} from "lucide-react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart as RechartsBarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

interface EnhancedStats {
  totalCertifications: number;
  activeCertifications: number;
  pendingCertifications: number;
  approvedThisMonth: number;
  certificationGrowth: number;
  totalProviders: number;
  activeProviders: number;
  newProvidersThisMonth: number;
  providerGrowth: number;
  totalPackages: number;
  packagesThisMonth: number;
  totalWeightKg: number;
  averageWeightPerPackage: number;
  averageESGScore: number;
  topESGScore: number;
  carbonReduction: number;
  recyclabilityRate: number;
  monthlyRevenue: number;
  pendingPayments: number;
  capacityAlerts: number;
  documentAlerts: number;
  expiringCertifications: number;
}

export function EnhancedDashboardStats() {
  const { data: stats, isLoading: statsLoading } = useQuery<EnhancedStats>({
    queryKey: ["/api/dashboard/enhanced-stats"],
  });

  const primaryKPIs = [
    {
      title: "Acreditaciones Totales",
      value: stats?.totalCertifications || 0,
      subValue: `${stats?.activeCertifications || 0} activas`,
      change: stats?.certificationGrowth || 0,
      icon: Award,
      bgGradient: "from-emerald-500/10 via-emerald-500/5 to-transparent",
      iconBg: "bg-emerald-500/10",
      iconColor: "text-emerald-600 dark:text-emerald-400",
    },
    {
      title: "Proveedores Activos",
      value: stats?.activeProviders || 0,
      subValue: `${stats?.newProvidersThisMonth || 0} nuevos este mes`,
      change: stats?.providerGrowth || 0,
      icon: Building2,
      bgGradient: "from-blue-500/10 via-blue-500/5 to-transparent",
      iconBg: "bg-blue-500/10",
      iconColor: "text-blue-600 dark:text-blue-400",
    },
    {
      title: "Embalajes Certificados",
      value: stats?.totalPackages || 0,
      subValue: `${(stats?.totalWeightKg || 0).toFixed(1)} kg totales`,
      icon: Package,
      bgGradient: "from-violet-500/10 via-violet-500/5 to-transparent",
      iconBg: "bg-violet-500/10",
      iconColor: "text-violet-600 dark:text-violet-400",
    },
    {
      title: "Score ESG Promedio",
      value: (stats?.averageESGScore || 0).toFixed(1),
      subValue: `Máximo: ${(stats?.topESGScore || 0).toFixed(1)}`,
      icon: Leaf,
      bgGradient: "from-green-500/10 via-green-500/5 to-transparent",
      iconBg: "bg-green-500/10",
      iconColor: "text-green-600 dark:text-green-400",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 100, damping: 15 }
    }
  };

  return (
    <motion.div
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {primaryKPIs.map((kpi) => {
          const Icon = kpi.icon;
          const TrendIcon = (kpi.change || 0) > 0 ? TrendingUp : TrendingDown;

          return (
            <motion.div key={kpi.title} variants={itemVariants}>
              <Card className={`relative overflow-hidden border-2 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 bg-gradient-to-br ${kpi.bgGradient}`}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {kpi.title}
                  </CardTitle>
                  <div className={`flex items-center justify-center w-12 h-12 rounded-xl ${kpi.iconBg}`}>
                    <Icon className={`w-6 h-6 ${kpi.iconColor}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold tracking-tight mb-1">
                    {typeof kpi.value === 'number' && kpi.value > 999
                      ? kpi.value.toLocaleString()
                      : kpi.value}
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">
                    {kpi.subValue}
                  </p>
                  {kpi.change !== undefined && kpi.change !== 0 && (
                    <div className={`flex items-center gap-1 text-xs font-semibold ${
                      kpi.change > 0
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}>
                      <TrendIcon className="w-3 h-3" />
                      {Math.abs(kpi.change)}% vs mes anterior
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <motion.div variants={itemVariants}>
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-600" />
              Objetivos Mensuales
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Acreditaciones (Meta: 50)</span>
                <span className="text-sm font-bold">{stats?.approvedThisMonth || 0}/50</span>
              </div>
              <Progress value={((stats?.approvedThisMonth || 0) / 50) * 100} className="h-2" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Nuevos Proveedores (Meta: 20)</span>
                <span className="text-sm font-bold">{stats?.newProvidersThisMonth || 0}/20</span>
              </div>
              <Progress value={((stats?.newProvidersThisMonth || 0) / 20) * 100} className="h-2" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Score ESG Promedio (Meta: 75)</span>
                <span className="text-sm font-bold">{(stats?.averageESGScore || 0).toFixed(1)}/75</span>
              </div>
              <Progress value={((stats?.averageESGScore || 0) / 75) * 100} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}

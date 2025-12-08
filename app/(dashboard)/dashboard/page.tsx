'use client'

import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { useAuth } from "@/app/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { 
  Award, 
  Package, 
  Building2, 
  TrendingUp, 
  Bell, 
  Calendar, 
  FileText,
  Activity 
} from "lucide-react";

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

export default function DashboardPage() {
  const { user } = useAuth();

  const { data: stats } = useQuery<StatsData>({
    queryKey: ["/api/stats"],
  });

  const { data: activities = [] } = useQuery<ActivityItem[]>({
    queryKey: ["/api/activity"],
  });

  const kpiCards = [
    {
      title: "Acreditaciones",
      value: stats?.certifications ?? 0,
      icon: Award,
      trend: "+12%",
      color: "text-primary",
    },
    {
      title: "Proveedores",
      value: stats?.providers ?? 0,
      icon: Building2,
      trend: "+5%",
      color: "text-chart-2",
    },
    {
      title: "Embalajes",
      value: stats?.packages ?? 0,
      icon: Package,
      trend: "+8%",
      color: "text-chart-3",
    },
    {
      title: "Score ESG",
      value: stats?.esgScore ?? 0,
      icon: TrendingUp,
      trend: "+3%",
      color: "text-chart-4",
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
    <div className="space-y-6" data-testid="dashboard-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-dashboard-title">
            Dashboard
          </h1>
          <p className="text-muted-foreground" data-testid="text-dashboard-welcome">
            Bienvenido, {user?.fullName ?? 'Usuario'}. Resumen de actividad del sistema SICREP.
          </p>
        </div>
        <Button size="sm" variant="outline" data-testid="button-notifications">
          <Bell className="w-4 h-4 mr-2" />
          Notificaciones
          <Badge variant="destructive" className="ml-2">3</Badge>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4" data-testid="dashboard-kpi-grid">
        {kpiCards.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.title} data-testid={`card-kpi-${index}`}>
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {kpi.title}
                </CardTitle>
                <div className={`flex items-center justify-center w-10 h-10 rounded-full bg-muted ${kpi.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold" data-testid={`text-kpi-value-${index}`}>
                  {kpi.value}
                </div>
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                  <span className="text-primary">{kpi.trend}</span>
                  desde el mes pasado
                </p>
              </CardContent>
            </Card>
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

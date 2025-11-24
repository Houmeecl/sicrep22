import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EnhancedKPICard } from "@/components/ui/enhanced-kpi-card";
import { Users, Shield, Settings, Activity, FileCheck, AlertCircle, TrendingUp, BarChart3 } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";

export default function AdminDashboard() {
  const { data: stats } = useQuery<any>({
    queryKey: ["/api/stats"],
  });

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">Panel de Administrador</h1>
          <p className="text-muted-foreground">Control total del sistema SICREP</p>
        </div>
        <Badge variant="default" className="text-sm px-4 py-2" data-testid="badge-system-status">
          Sistema Operativo
        </Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <EnhancedKPICard
          title="Usuarios Activos"
          value={stats?.totalUsers?.toString() || "0"}
          change="+8% este mes"
          trend="up"
          icon={<Users className="h-5 w-5" />}
          subtitle="15 roles configurados"
          variant="gradient-primary"
        />

        <EnhancedKPICard
          title="Certificaciones"
          value={stats?.totalCertifications?.toString() || "0"}
          change="+12% este mes"
          trend="up"
          icon={<FileCheck className="h-5 w-5" />}
          subtitle="En proceso y aprobadas"
          variant="gradient-success"
        />

        <EnhancedKPICard
          title="Proveedores"
          value={stats?.totalProviders?.toString() || "0"}
          change="+5% este mes"
          trend="up"
          icon={<Shield className="h-5 w-5" />}
          subtitle="Certificados activos"
          variant="gradient-primary"
        />

        <Card className="border-2 border-destructive/20 bg-gradient-to-br from-destructive/5 to-transparent animate-fade-in">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alertas Críticas</CardTitle>
            <AlertCircle className="h-5 w-5 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">3</div>
            <p className="text-xs text-muted-foreground mt-1">Requieren atención inmediata</p>
            <div className="mt-3">
              <Link href="/alerts">
                <Button size="sm" variant="destructive" className="w-full" data-testid="button-view-alerts">
                  Ver Alertas
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-2 animate-fade-in">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" />
              Acciones Rápidas
            </CardTitle>
            <CardDescription>Gestión administrativa del sistema</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/user-management">
              <Button className="w-full justify-start hover-elevate" variant="outline" data-testid="button-manage-roles">
                <Users className="h-4 w-4 mr-2" />
                Gestionar Usuarios y Empresas
              </Button>
            </Link>
            <Link href="/providers">
              <Button className="w-full justify-start hover-elevate" variant="outline" data-testid="button-manage-providers">
                <Shield className="h-4 w-4 mr-2" />
                Administrar Proveedores
              </Button>
            </Link>
            <Link href="/certifications">
              <Button className="w-full justify-start hover-elevate" variant="outline" data-testid="button-view-certifications">
                <FileCheck className="h-4 w-4 mr-2" />
                Ver Todas las Certificaciones
              </Button>
            </Link>
            <Link href="/reports">
              <Button className="w-full justify-start hover-elevate" variant="outline" data-testid="button-view-reports">
                <BarChart3 className="h-4 w-4 mr-2" />
                Informes y Reportes
              </Button>
            </Link>
            <Link href="/settings">
              <Button className="w-full justify-start hover-elevate" variant="outline" data-testid="button-system-settings">
                <Settings className="h-4 w-4 mr-2" />
                Configuración del Sistema
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="border-2 animate-fade-in">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-chart-2" />
              Actividad Reciente del Sistema
            </CardTitle>
            <CardDescription>Últimas acciones realizadas</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-3 rounded-lg bg-gradient-to-r from-primary/5 to-transparent border hover-elevate">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 shrink-0">
                  <FileCheck className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">Nueva certificación aprobada</p>
                  <p className="text-xs text-muted-foreground">Proveedor XYZ - Fase 10 completada</p>
                  <Badge variant="outline" className="mt-1 text-xs">hace 2 horas</Badge>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-lg bg-gradient-to-r from-chart-2/5 to-transparent border hover-elevate">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-chart-2/10 shrink-0">
                  <Users className="h-5 w-5 text-chart-2" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">Nuevo usuario registrado</p>
                  <p className="text-xs text-muted-foreground">Evaluador REP - Empresa Minera ABC</p>
                  <Badge variant="outline" className="mt-1 text-xs">hace 4 horas</Badge>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-lg bg-gradient-to-r from-destructive/5 to-transparent border border-destructive/20 hover-elevate">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-destructive/10 shrink-0">
                  <AlertCircle className="h-5 w-5 text-destructive" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">Alerta de cumplimiento</p>
                  <p className="text-xs text-muted-foreground">Proveedor ABC - Capacidad al 95%</p>
                  <Badge variant="destructive" className="mt-1 text-xs">hace 1 día</Badge>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-lg bg-gradient-to-r from-green-500/5 to-transparent border hover-elevate">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-green-500/10 shrink-0">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">Métricas ESG actualizadas</p>
                  <p className="text-xs text-muted-foreground">90% reciclabilidad alcanzado</p>
                  <Badge variant="outline" className="mt-1 text-xs">hace 2 días</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="bg-gradient-to-br from-primary/5 to-transparent border-2 animate-fade-in">
          <CardHeader>
            <CardTitle className="text-lg">Compliance Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Cumplimiento Law 20.920</span>
                <Badge variant="default">100%</Badge>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary" style={{ width: '100%' }} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/5 to-transparent border-2 animate-fade-in">
          <CardHeader>
            <CardTitle className="text-lg">Certificación Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Aprobación mensual</span>
                <Badge variant="outline" className="bg-green-500/10">92%</Badge>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-green-500" style={{ width: '92%' }} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500/5 to-transparent border-2 animate-fade-in">
          <CardHeader>
            <CardTitle className="text-lg">Response Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Tiempo promedio</span>
                <Badge variant="outline" className="bg-amber-500/10">2.3 días</Badge>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-amber-500" style={{ width: '75%' }} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

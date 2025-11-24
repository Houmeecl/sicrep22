import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wrench, FileCheck, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";

export default function TecnicoDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["/api/dashboards/tecnico"],
  });

  if (isLoading) return <div>Cargando...</div>;

  const d = data as any;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Panel de Técnico</h1>
        <p className="text-muted-foreground">Soporte técnico y verificación en terreno</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sistemas Activos</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{d?.activeSystems || 0}</div>
            <p className="text-xs text-muted-foreground">En producción</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tareas Mantenimiento</CardTitle>
            <FileCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{d?.maintenanceTasks || 0}</div>
            <p className="text-xs text-muted-foreground">Pendientes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Salud del Sistema</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{d?.systemHealth || 0}%</div>
            <p className="text-xs text-muted-foreground">Optimal</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Métricas de Sistemas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {d?.systemMetrics?.map((metric: any) => (
              <div key={metric.name} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">{metric.name}</p>
                  <p className="text-sm text-muted-foreground">{metric.uptime}</p>
                </div>
                <Badge variant={metric.status === "Operacional" ? "secondary" : "destructive"}>
                  {metric.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

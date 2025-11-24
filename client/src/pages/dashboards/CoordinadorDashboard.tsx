import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Users, CheckSquare, Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

export default function CoordinadorDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["/api/dashboards/coordinador"],
  });

  if (isLoading) return <div>Cargando...</div>;

  const d = data as any;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Panel de Coordinador</h1>
        <p className="text-muted-foreground">Coordinación de actividades y equipos</p>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Workflows Activos</CardTitle>
            <CheckSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{d?.activeWorkflows || 0}</div>
            <p className="text-xs text-muted-foreground">En progreso</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Equipo</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{d?.teamMembers || 0}</div>
            <p className="text-xs text-muted-foreground">Miembros activos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Según Cronograma</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{d?.onSchedule || 0}%</div>
            <p className="text-xs text-muted-foreground">Esta semana</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Atrasos</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{d?.delays || 0}</div>
            <p className="text-xs text-muted-foreground">Casos criticos</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Estado de Workflows</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {d?.workflowStatus?.map((status: any) => (
              <div key={status.phase} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">{status.phase}</p>
                  <p className="text-sm text-muted-foreground">Activos en esta fase</p>
                </div>
                <div className="text-2xl font-bold">{status.count}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

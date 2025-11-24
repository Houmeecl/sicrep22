import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClipboardList, MapPin, CheckCircle2, XCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

export default function InspectorDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["/api/dashboards/inspector"],
  });

  if (isLoading) return <div>Cargando...</div>;

  const d = data as any;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Panel de Inspector</h1>
        <p className="text-muted-foreground">Inspecciones y verificación de cumplimiento</p>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Programadas</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{d?.plannedInspections || 0}</div>
            <p className="text-xs text-muted-foreground">Próximos 7 días</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completadas</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{d?.completed || 0}</div>
            <p className="text-xs text-muted-foreground">Este mes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hallazgos</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{d?.findings || 0}</div>
            <p className="text-xs text-muted-foreground">Registrados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">No Conformes</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{d?.nonConformities || 0}</div>
            <p className="text-xs text-muted-foreground">Con plan de acción</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Inspecciones Próximas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {d?.inspectionSchedule?.map((inspection: any) => (
              <div key={inspection.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{inspection.provider}</p>
                    <p className="text-sm text-muted-foreground">{inspection.date}</p>
                  </div>
                </div>
                <Badge variant={inspection.priority === "Alta" ? "destructive" : "secondary"}>
                  {inspection.priority}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

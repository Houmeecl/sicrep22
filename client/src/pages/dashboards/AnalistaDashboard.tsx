import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, TrendingUp, FileText, Database } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

export default function AnalistaDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["/api/dashboards/analyst"],
  });

  if (isLoading) return <div>Cargando...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Panel de Analista</h1>
        <p className="text-muted-foreground">Análisis de datos y generación de reportes</p>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reportes Generados</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.reportsGenerated || 0}</div>
            <p className="text-xs text-muted-foreground">Este mes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Datos Procesados</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(data?.dataProcessed || 0) / 1000}K</div>
            <p className="text-xs text-muted-foreground">Registros</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Dashboards Activos</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.activesDashboards || 0}</div>
            <p className="text-xs text-muted-foreground">Personalizados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tendencia</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{data?.trend || 0}%</div>
            <p className="text-xs text-muted-foreground">Certificaciones vs año anterior</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Análisis Recientes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data?.recentAnalysis?.map((analysis: any) => (
              <div key={analysis.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">{analysis.title}</p>
                  <p className="text-sm text-muted-foreground">{analysis.period}</p>
                </div>
                <div className="text-sm font-medium">{analysis.status}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

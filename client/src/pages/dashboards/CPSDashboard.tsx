import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Package2, FileText, Users, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";

export default function CPSDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["/api/dashboards/cps"],
  });

  if (isLoading) return <div>Cargando...</div>;

  const d = data as any;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Panel CPS (Catálogo Productos y Servicios)</h1>
        <p className="text-muted-foreground">Gestión del catálogo de productos certificables</p>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Items en Catálogo</CardTitle>
            <Package2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{d?.catalogItems || 0}</div>
            <p className="text-xs text-muted-foreground">Totales</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Activos</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{d?.activeItems || 0}</div>
            <p className="text-xs text-muted-foreground">Disponibles</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Materiales</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{d?.materialsSupported || 0}</div>
            <p className="text-xs text-muted-foreground">Tipos soportados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reciclabilidad</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{d?.avgRecyclability || 0}%</div>
            <p className="text-xs text-muted-foreground">Promedio</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Acciones del Catálogo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Link href="/cps">
            <Button className="w-full justify-start" data-testid="button-manage-catalog">
              <Package2 className="h-4 w-4 mr-2" />
              Gestionar Catálogo CPS
            </Button>
          </Link>
          <Button className="w-full justify-start" variant="outline" data-testid="button-review-products">
            <FileText className="h-4 w-4 mr-2" />
            Revisar Productos
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

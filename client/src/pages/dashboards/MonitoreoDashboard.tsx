import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Maximize2,
  Settings,
  Download,
  RefreshCw,
  Users,
  Building2,
  TrendingUp,
  Leaf,
  Flame,
  Footprints,
  FileCheck,
  Filter,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// Datos de ejemplo - empresas y usuarios
const COMPANIES = [
  { id: "1", name: "Embalajes Sustentables SpA", score: 87 },
  { id: "2", name: "Reciclajes Industriales Ltda", score: 92 },
  { id: "3", name: "EcoPack Chile SA", score: 78 },
  { id: "4", name: "Green Solutions SpA", score: 85 },
  { id: "5", name: "Sustenta Packaging", score: 81 },
];

const USERS_LIST = [
  { id: "1", name: "Juan Pérez", company: "Embalajes Sustentables SpA", role: "Proveedor" },
  { id: "2", name: "María González", company: "Reciclajes Industriales Ltda", role: "Proveedor" },
  { id: "3", name: "Carlos Rojas", company: "EcoPack Chile SA", role: "Auditor Interno" },
  { id: "4", name: "Ana Silva", company: "Green Solutions SpA", role: "Proveedor" },
];

// Métricas disponibles
const AVAILABLE_METRICS = [
  { id: "esg", name: "Score ESG", icon: Leaf, enabled: true },
  { id: "carbon", name: "Huella de Carbono", icon: Flame, enabled: true },
  { id: "environmental", name: "Huella Ambiental", icon: Footprints, enabled: true },
  { id: "recyclability", name: "Reciclabilidad", icon: TrendingUp, enabled: true },
  { id: "certifications", name: "Certificaciones", icon: FileCheck, enabled: false },
  { id: "compliance", name: "Cumplimiento REP", icon: FileCheck, enabled: false },
];

export default function MonitoreoDashboard() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>(["1", "2", "3"]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [metrics, setMetrics] = useState(AVAILABLE_METRICS);
  const [timeRange, setTimeRange] = useState("month");

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const toggleMetric = (metricId: string) => {
    setMetrics(
      metrics.map((m) => (m.id === metricId ? { ...m, enabled: !m.enabled } : m))
    );
  };

  const toggleCompany = (companyId: string) => {
    setSelectedCompanies((prev) =>
      prev.includes(companyId)
        ? prev.filter((id) => id !== companyId)
        : [...prev, companyId]
    );
  };

  const enabledMetrics = metrics.filter((m) => m.enabled);
  const filteredCompanies = COMPANIES.filter((c) => selectedCompanies.includes(c.id));

  return (
    <div className="space-y-6">
      {/* Header con controles */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Panel de Monitoreo</h1>
          <p className="text-muted-foreground">
            Personaliza y proyecta métricas ESG en tiempo real
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Hoy</SelectItem>
              <SelectItem value="week">Esta Semana</SelectItem>
              <SelectItem value="month">Este Mes</SelectItem>
              <SelectItem value="year">Este Año</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualizar
          </Button>

          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>

          <Button size="sm" onClick={handleFullscreen}>
            <Maximize2 className="h-4 w-4 mr-2" />
            Proyectar
          </Button>
        </div>
      </div>

      {/* Panel de Personalización */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Filtro de Empresas */}
        <Card className="border-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              Empresas ({selectedCompanies.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {COMPANIES.map((company) => (
                <div
                  key={company.id}
                  className="flex items-center space-x-2 p-2 hover:bg-muted rounded-md"
                >
                  <Checkbox
                    id={`company-${company.id}`}
                    checked={selectedCompanies.includes(company.id)}
                    onCheckedChange={() => toggleCompany(company.id)}
                  />
                  <label
                    htmlFor={`company-${company.id}`}
                    className="flex-1 text-sm cursor-pointer"
                  >
                    {company.name}
                    <Badge variant="outline" className="ml-2 text-xs">
                      {company.score}
                    </Badge>
                  </label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Filtro de Usuarios */}
        <Card className="border-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Users className="h-4 w-4" />
              Usuarios ({selectedUsers.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {USERS_LIST.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center space-x-2 p-2 hover:bg-muted rounded-md"
                >
                  <Checkbox
                    id={`user-${user.id}`}
                    checked={selectedUsers.includes(user.id)}
                    onCheckedChange={(checked) =>
                      setSelectedUsers((prev) =>
                        checked
                          ? [...prev, user.id]
                          : prev.filter((id) => id !== user.id)
                      )
                    }
                  />
                  <label
                    htmlFor={`user-${user.id}`}
                    className="flex-1 text-sm cursor-pointer"
                  >
                    {user.name}
                    <div className="text-xs text-muted-foreground">{user.role}</div>
                  </label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Filtro de Métricas */}
        <Card className="border-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Métricas ({enabledMetrics.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {metrics.map((metric) => {
                const Icon = metric.icon;
                return (
                  <div
                    key={metric.id}
                    className="flex items-center space-x-2 p-2 hover:bg-muted rounded-md"
                  >
                    <Checkbox
                      id={`metric-${metric.id}`}
                      checked={metric.enabled}
                      onCheckedChange={() => toggleMetric(metric.id)}
                    />
                    <label
                      htmlFor={`metric-${metric.id}`}
                      className="flex-1 text-sm cursor-pointer flex items-center gap-2"
                    >
                      <Icon className="h-4 w-4" />
                      {metric.name}
                    </label>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dashboard Grid - Métricas Seleccionadas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {enabledMetrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.id} className="hover:shadow-lg transition-shadow border-l-4 border-l-primary">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {metric.name}
                  </CardTitle>
                  <Icon className="h-4 w-4 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {metric.id === "esg" && "84"}
                  {metric.id === "carbon" && "3,421 tCO2e"}
                  {metric.id === "environmental" && "8,945 m²"}
                  {metric.id === "recyclability" && "76%"}
                  {metric.id === "certifications" && "28"}
                  {metric.id === "compliance" && "89%"}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Promedio de {filteredCompanies.length} empresas
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Tabla de Empresas Monitoreadas */}
      <Card>
        <CardHeader>
          <CardTitle>Empresas Monitoreadas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2 text-sm font-semibold">Empresa</th>
                  <th className="text-center p-2 text-sm font-semibold">ESG Score</th>
                  {metrics.find((m) => m.id === "carbon" && m.enabled) && (
                    <th className="text-center p-2 text-sm font-semibold">Carbono</th>
                  )}
                  {metrics.find((m) => m.id === "recyclability" && m.enabled) && (
                    <th className="text-center p-2 text-sm font-semibold">Reciclabilidad</th>
                  )}
                  <th className="text-center p-2 text-sm font-semibold">Estado</th>
                </tr>
              </thead>
              <tbody>
                {filteredCompanies.map((company) => (
                  <tr key={company.id} className="border-b hover:bg-muted/50">
                    <td className="p-3 text-sm font-medium">{company.name}</td>
                    <td className="p-3 text-center">
                      <Badge
                        variant={company.score >= 85 ? "default" : "secondary"}
                        className="text-sm"
                      >
                        {company.score}
                      </Badge>
                    </td>
                    {metrics.find((m) => m.id === "carbon" && m.enabled) && (
                      <td className="p-3 text-center text-sm">
                        {Math.floor(Math.random() * 2000 + 500)} tCO2e
                      </td>
                    )}
                    {metrics.find((m) => m.id === "recyclability" && m.enabled) && (
                      <td className="p-3 text-center text-sm">
                        {Math.floor(Math.random() * 30 + 60)}%
                      </td>
                    )}
                    <td className="p-3 text-center">
                      <Badge variant="outline" className="bg-green-50">
                        Activo
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

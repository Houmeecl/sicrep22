import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Sun, 
  Zap, 
  Thermometer, 
  Activity, 
  MapPin, 
  Grid3X3,
  TrendingUp,
  AlertTriangle,
  CheckCircle2
} from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { SolarPanel, SolarArea } from "@shared/schema";

const mockAreas: SolarArea[] = [
  { id: 1, panelId: 1, name: "Sector A1", coordinates: "N: 40.4168, W: -3.7038", currentOutput: 125, efficiency: 97.5, temperature: 42, irradiance: 850, status: "active", lastUpdated: new Date() },
  { id: 2, panelId: 1, name: "Sector A2", coordinates: "N: 40.4169, W: -3.7039", currentOutput: 118, efficiency: 95.2, temperature: 43, irradiance: 840, status: "active", lastUpdated: new Date() },
  { id: 3, panelId: 1, name: "Sector A3", coordinates: "N: 40.4170, W: -3.7040", currentOutput: 98, efficiency: 88.4, temperature: 48, irradiance: 780, status: "warning", lastUpdated: new Date() },
  { id: 4, panelId: 1, name: "Sector B1", coordinates: "N: 40.4171, W: -3.7041", currentOutput: 122, efficiency: 96.8, temperature: 41, irradiance: 855, status: "active", lastUpdated: new Date() },
  { id: 5, panelId: 1, name: "Sector B2", coordinates: "N: 40.4172, W: -3.7042", currentOutput: 0, efficiency: 0, temperature: 25, irradiance: 800, status: "inactive", lastUpdated: new Date() },
  { id: 6, panelId: 1, name: "Sector B3", coordinates: "N: 40.4173, W: -3.7043", currentOutput: 130, efficiency: 98.9, temperature: 40, irradiance: 865, status: "active", lastUpdated: new Date() },
];

function AreaCard({ area, isSelected, onSelect }: { area: SolarArea; isSelected: boolean; onSelect: () => void }) {
  const statusConfig = {
    active: { color: "bg-green-500", text: "Activo", icon: CheckCircle2 },
    warning: { color: "bg-yellow-500", text: "Advertencia", icon: AlertTriangle },
    inactive: { color: "bg-gray-400", text: "Inactivo", icon: Activity },
    error: { color: "bg-red-500", text: "Error", icon: AlertTriangle },
  };
  
  const config = statusConfig[area.status as keyof typeof statusConfig] || statusConfig.active;
  const StatusIcon = config.icon;

  return (
    <Card 
      className={cn(
        "cursor-pointer transition-all duration-200 hover:shadow-lg border-2",
        isSelected ? "border-primary ring-2 ring-primary/20" : "border-transparent hover:border-primary/50"
      )}
      onClick={onSelect}
      data-testid={`area-card-${area.id}`}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Grid3X3 className="h-4 w-4 text-primary" />
            {area.name}
          </CardTitle>
          <Badge variant="outline" className={cn("text-white border-0", config.color)}>
            <StatusIcon className="h-3 w-3 mr-1" />
            {config.text}
          </Badge>
        </div>
        <CardDescription className="flex items-center gap-1 text-xs">
          <MapPin className="h-3 w-3" />
          {area.coordinates}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="p-2 rounded-lg bg-orange-500/10">
            <div className="flex items-center gap-1 text-orange-600 mb-1">
              <Zap className="h-3 w-3" />
              <span className="text-xs font-medium">Producción</span>
            </div>
            <div className="text-lg font-bold">{area.currentOutput} kW</div>
          </div>
          <div className="p-2 rounded-lg bg-green-500/10">
            <div className="flex items-center gap-1 text-green-600 mb-1">
              <TrendingUp className="h-3 w-3" />
              <span className="text-xs font-medium">Eficiencia</span>
            </div>
            <div className="text-lg font-bold">{area.efficiency}%</div>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <div className="p-2 rounded-lg bg-red-500/10">
            <div className="flex items-center gap-1 text-red-600 mb-1">
              <Thermometer className="h-3 w-3" />
              <span className="text-xs font-medium">Temperatura</span>
            </div>
            <div className="text-lg font-bold">{area.temperature}°C</div>
          </div>
          <div className="p-2 rounded-lg bg-blue-500/10">
            <div className="flex items-center gap-1 text-blue-600 mb-1">
              <Sun className="h-3 w-3" />
              <span className="text-xs font-medium">Irradiancia</span>
            </div>
            <div className="text-lg font-bold">{area.irradiance} W/m²</div>
          </div>
        </div>
        
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted-foreground">Rendimiento del área</span>
            <span className="font-medium">{area.efficiency}%</span>
          </div>
          <Progress value={area.efficiency} className="h-2" />
        </div>
      </CardContent>
    </Card>
  );
}

function AreaDetailPanel({ area }: { area: SolarArea }) {
  return (
    <Card className="h-full border-none shadow-lg bg-gradient-to-br from-card to-muted/30">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <Grid3X3 className="h-5 w-5 text-primary" />
              {area.name} - Detalle
            </CardTitle>
            <CardDescription>Monitoreo en tiempo real del área seleccionada</CardDescription>
          </div>
          <Button variant="outline" size="sm" data-testid="btn-measure-area">
            Trazar y Medir
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <Card className="bg-gradient-to-br from-orange-500/10 to-orange-500/5 border-orange-500/20">
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-orange-600 mb-2">
                <Zap className="h-5 w-5" />
                <span className="text-sm font-semibold uppercase">Producción Actual</span>
              </div>
              <div className="text-3xl font-bold">{area.currentOutput} kW</div>
              <p className="text-xs text-muted-foreground mt-1">Capacidad máxima: 150 kW</p>
              <Progress value={(area.currentOutput / 150) * 100} className="h-2 mt-2" />
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20">
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-green-600 mb-2">
                <TrendingUp className="h-5 w-5" />
                <span className="text-sm font-semibold uppercase">Eficiencia</span>
              </div>
              <div className="text-3xl font-bold">{area.efficiency}%</div>
              <p className="text-xs text-muted-foreground mt-1">Objetivo: 95%</p>
              <Progress value={area.efficiency} className="h-2 mt-2" />
            </CardContent>
          </Card>
        </div>
        
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-muted/50 text-center">
            <Thermometer className="h-6 w-6 text-red-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">{area.temperature}°C</div>
            <div className="text-xs text-muted-foreground">Temperatura Panel</div>
          </div>
          <div className="p-4 rounded-xl bg-muted/50 text-center">
            <Sun className="h-6 w-6 text-yellow-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">{area.irradiance}</div>
            <div className="text-xs text-muted-foreground">Irradiancia (W/m²)</div>
          </div>
          <div className="p-4 rounded-xl bg-muted/50 text-center">
            <Activity className="h-6 w-6 text-blue-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">99.9%</div>
            <div className="text-xs text-muted-foreground">Disponibilidad</div>
          </div>
        </div>
        
        <Card className="bg-muted/30">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Información del Área</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Coordenadas:</span>
              <span className="font-medium">{area.coordinates}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Última actualización:</span>
              <span className="font-medium">{new Date(area.lastUpdated).toLocaleString('es-ES')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">ID del Panel:</span>
              <span className="font-medium">Panel #{area.panelId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Estado:</span>
              <Badge variant={area.status === "active" ? "default" : "secondary"}>
                {area.status === "active" ? "Operativo" : area.status}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}

export default function SolarAreasPage() {
  const [selectedPanel, setSelectedPanel] = useState<number>(1);
  const [selectedArea, setSelectedArea] = useState<SolarArea | null>(mockAreas[0]);
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");

  const { data: panels } = useQuery({
    queryKey: ["solarPanels", 1],
    queryFn: () => api.solarPanels.getByCompany(1),
  });

  const totalOutput = mockAreas.reduce((sum, area) => sum + area.currentOutput, 0);
  const avgEfficiency = mockAreas.filter(a => a.status === "active").reduce((sum, area) => sum + area.efficiency, 0) / mockAreas.filter(a => a.status === "active").length;
  const activeAreas = mockAreas.filter(a => a.status === "active").length;
  const warningAreas = mockAreas.filter(a => a.status === "warning").length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Sun className="h-6 w-6 text-orange-500" />
              Monitoreo Solar por Áreas
            </h2>
            <p className="text-muted-foreground">Visualización detallada de cada sector del panel solar.</p>
          </div>
          <div className="flex gap-3">
            <Select value={selectedPanel.toString()} onValueChange={(v) => setSelectedPanel(parseInt(v))}>
              <SelectTrigger className="w-[200px]" data-testid="select-panel">
                <SelectValue placeholder="Seleccionar panel" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Panel Norte - Sector A</SelectItem>
                <SelectItem value="2">Panel Sur - Sector B</SelectItem>
                <SelectItem value="3">Panel Este - Sector C</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card className="shadow-sm border-l-4 border-l-orange-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Producción Total</CardTitle>
              <Zap className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalOutput} kW</div>
              <p className="text-xs text-muted-foreground">De {mockAreas.length} sectores</p>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-l-4 border-l-green-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Eficiencia Promedio</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgEfficiency.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">Objetivo: 95%</p>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-l-4 border-l-blue-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Áreas Activas</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeAreas} / {mockAreas.length}</div>
              <p className="text-xs text-muted-foreground">Operando normalmente</p>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-l-4 border-l-yellow-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Alertas</CardTitle>
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{warningAreas}</div>
              <p className="text-xs text-muted-foreground">Requieren atención</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="grid" className="space-y-4">
          <TabsList>
            <TabsTrigger value="grid" data-testid="tab-grid">Vista de Cuadrícula</TabsTrigger>
            <TabsTrigger value="detail" data-testid="tab-detail">Vista Detallada</TabsTrigger>
          </TabsList>
          
          <TabsContent value="grid" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {mockAreas.map((area) => (
                <AreaCard 
                  key={area.id} 
                  area={area} 
                  isSelected={selectedArea?.id === area.id}
                  onSelect={() => setSelectedArea(area)}
                />
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="detail" className="space-y-4">
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-1 space-y-3 max-h-[600px] overflow-y-auto pr-2">
                {mockAreas.map((area) => (
                  <Card 
                    key={area.id}
                    className={cn(
                      "cursor-pointer transition-all p-3",
                      selectedArea?.id === area.id 
                        ? "border-primary bg-primary/5" 
                        : "hover:border-primary/50"
                    )}
                    onClick={() => setSelectedArea(area)}
                    data-testid={`area-list-item-${area.id}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "h-2 w-2 rounded-full",
                          area.status === "active" ? "bg-green-500" : 
                          area.status === "warning" ? "bg-yellow-500" : "bg-gray-400"
                        )} />
                        <span className="font-medium">{area.name}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">{area.currentOutput} kW</span>
                    </div>
                  </Card>
                ))}
              </div>
              <div className="lg:col-span-2">
                {selectedArea && <AreaDetailPanel area={selectedArea} />}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

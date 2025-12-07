import { MonitorLayout } from "@/components/layout/monitor-layout";
import { SolarMonitor } from "@/components/widgets/solar-monitor";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Sun, 
  Zap, 
  Battery, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle2,
  ThermometerSun,
  MapPin
} from "lucide-react";
import solarFarmImage from "@assets/generated_images/solar_panel_farm.png";

const solarPanels = [
  { id: "SP-001", name: "Sector Norte A", output: 245, efficiency: 98.5, status: "online", temp: 32 },
  { id: "SP-002", name: "Sector Norte B", output: 238, efficiency: 97.2, status: "online", temp: 31 },
  { id: "SP-003", name: "Sector Sur A", output: 220, efficiency: 95.8, status: "warning", temp: 35 },
  { id: "SP-004", name: "Sector Sur B", output: 232, efficiency: 96.4, status: "online", temp: 33 },
  { id: "SP-005", name: "Sector Este", output: 215, efficiency: 94.2, status: "online", temp: 34 },
  { id: "SP-006", name: "Sector Oeste", output: 228, efficiency: 96.8, status: "online", temp: 32 },
];

export default function MonitorSolar() {
  const totalOutput = solarPanels.reduce((sum, p) => sum + p.output, 0);
  const avgEfficiency = solarPanels.reduce((sum, p) => sum + p.efficiency, 0) / solarPanels.length;
  const onlineCount = solarPanels.filter(p => p.status === "online").length;
  
  return (
    <MonitorLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Sun className="h-6 w-6 text-orange-500" />
              Paneles Solares
            </h2>
            <p className="text-muted-foreground">Monitoreo en tiempo real de generacion solar.</p>
          </div>
          <Badge variant="outline" className="text-lg px-4 py-2 bg-green-500/10 border-green-500/20 text-green-600">
            <CheckCircle2 className="h-5 w-5 mr-2" />
            {onlineCount}/{solarPanels.length} En Linea
          </Badge>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="shadow-sm border-l-4 border-l-orange-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Produccion Total</CardTitle>
              <Zap className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalOutput.toLocaleString()} kW</div>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                <TrendingUp className="h-3 w-3 text-green-500" />
                <span className="text-green-500">+8.5%</span> vs ayer
              </p>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-l-4 border-l-green-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Eficiencia Media</CardTitle>
              <Battery className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgEfficiency.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">rendimiento optimo</p>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-l-4 border-l-blue-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sectores Activos</CardTitle>
              <Sun className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{onlineCount}</div>
              <p className="text-xs text-muted-foreground">de {solarPanels.length} totales</p>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-l-4 border-l-yellow-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Alertas</CardTitle>
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{solarPanels.filter(p => p.status === "warning").length}</div>
              <p className="text-xs text-muted-foreground">requieren atencion</p>
            </CardContent>
          </Card>
        </div>

        <SolarMonitor />

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {solarPanels.map((panel) => (
            <Card 
              key={panel.id} 
              className={`shadow-sm ${panel.status === "warning" ? "border-yellow-500/50" : ""}`}
              data-testid={`panel-${panel.id}`}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="flex items-center gap-2">
                  <div className={`h-2 w-2 rounded-full ${panel.status === "online" ? "bg-green-500" : "bg-yellow-500 animate-pulse"}`} />
                  <CardTitle className="text-sm font-medium">{panel.name}</CardTitle>
                </div>
                <Badge variant="outline" className="text-xs">{panel.id}</Badge>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                      <Zap className="h-3 w-3" />
                      Produccion
                    </div>
                    <div className="text-lg font-bold">{panel.output} kW</div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                      <Battery className="h-3 w-3" />
                      Eficiencia
                    </div>
                    <div className="text-lg font-bold">{panel.efficiency}%</div>
                  </div>
                  <div className="col-span-2">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                      <ThermometerSun className="h-3 w-3" />
                      Temperatura
                    </div>
                    <div className="text-lg font-bold">{panel.temp}C</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="overflow-hidden" data-testid="solar-overview">
          <div className="relative h-[300px] w-full">
            <img 
              src={solarFarmImage} 
              alt="Vista de la Planta Solar" 
              className="absolute inset-0 w-full h-full object-cover brightness-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent">
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <div className="text-white">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Planta Solar SICREP - Norte de Chile
                  </h3>
                  <p className="text-white/80 mt-1">6 sectores activos - Capacidad total: 2.5 MW</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </MonitorLayout>
  );
}

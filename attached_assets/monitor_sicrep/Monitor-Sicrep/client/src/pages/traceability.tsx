import { useState } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { 
  ArrowRight,
  Search,
  Package,
  Factory,
  Truck,
  CheckCircle2,
  Clock,
  AlertCircle,
  Zap,
  Leaf,
  ChevronRight,
  Box,
  RotateCcw,
  FileText
} from "lucide-react";
import { cn } from "@/lib/utils";

const processes = [
  {
    id: 1,
    name: "Producción Paneles Solares",
    status: "completed",
    stages: [
      { name: "Recepción Materias Primas", status: "completed", duration: "2h" },
      { name: "Corte de Células", status: "completed", duration: "4h" },
      { name: "Ensamblaje", status: "completed", duration: "6h" },
      { name: "Control de Calidad", status: "completed", duration: "1h" },
      { name: "Embalaje", status: "completed", duration: "1h" },
    ],
    energyUsed: 450,
    co2Generated: 85,
    inputMaterials: "Silicio, Vidrio Templado, Marco Aluminio",
    outputProducts: "Panel Solar 400W x 50 unidades",
    startedAt: new Date("2024-12-05T08:00:00"),
    completedAt: new Date("2024-12-05T22:00:00"),
  },
  {
    id: 2,
    name: "Instalación Sistema Fotovoltaico",
    status: "in_progress",
    stages: [
      { name: "Preparación Terreno", status: "completed", duration: "8h" },
      { name: "Montaje Estructuras", status: "completed", duration: "16h" },
      { name: "Instalación Paneles", status: "in_progress", duration: "12h" },
      { name: "Cableado Eléctrico", status: "pending", duration: "8h" },
      { name: "Conexión a Red", status: "pending", duration: "4h" },
    ],
    energyUsed: 280,
    co2Generated: 52,
    inputMaterials: "Paneles Solares, Inversores, Cableado",
    outputProducts: "Sistema 20kW Instalado",
    startedAt: new Date("2024-12-04T07:00:00"),
    completedAt: null,
  },
  {
    id: 3,
    name: "Reciclaje Componentes",
    status: "pending",
    stages: [
      { name: "Recogida", status: "pending", duration: "4h" },
      { name: "Clasificación", status: "pending", duration: "2h" },
      { name: "Desmontaje", status: "pending", duration: "6h" },
      { name: "Recuperación Materiales", status: "pending", duration: "8h" },
      { name: "Certificación", status: "pending", duration: "1h" },
    ],
    energyUsed: 0,
    co2Generated: 0,
    inputMaterials: "Paneles Obsoletos x 25",
    outputProducts: "Silicio Recuperado, Aluminio Reciclado",
    startedAt: null,
    completedAt: null,
  },
];

const recentRecords = [
  { id: "TR-2024-001", process: "Producción Lote A45", status: "completed", date: "05/12/2024" },
  { id: "TR-2024-002", process: "Instalación Cliente #123", status: "in_progress", date: "04/12/2024" },
  { id: "TR-2024-003", process: "Mantenimiento Preventivo", status: "completed", date: "03/12/2024" },
  { id: "TR-2024-004", process: "Calibración Equipos", status: "completed", date: "02/12/2024" },
  { id: "TR-2024-005", process: "Auditoría Calidad", status: "pending", date: "06/12/2024" },
];

const statusConfig = {
  completed: { icon: CheckCircle2, color: "text-green-500", bg: "bg-green-500", label: "Completado" },
  in_progress: { icon: Clock, color: "text-blue-500", bg: "bg-blue-500", label: "En Progreso" },
  pending: { icon: AlertCircle, color: "text-gray-400", bg: "bg-gray-400", label: "Pendiente" },
};

function ProcessTimeline({ process }: { process: typeof processes[0] }) {
  return (
    <Card className="shadow-lg">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{process.name}</CardTitle>
            <CardDescription>ID: PRO-{process.id.toString().padStart(4, '0')}</CardDescription>
          </div>
          <Badge 
            variant={process.status === "completed" ? "default" : process.status === "in_progress" ? "secondary" : "outline"}
            className="capitalize"
          >
            {statusConfig[process.status as keyof typeof statusConfig].label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="relative">
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />
          <div className="space-y-4">
            {process.stages.map((stage, i) => {
              const config = statusConfig[stage.status as keyof typeof statusConfig];
              const StageIcon = config.icon;
              return (
                <div key={i} className="relative flex items-start gap-4 pl-10" data-testid={`stage-${i}`}>
                  <div className={cn(
                    "absolute left-2.5 p-1 rounded-full border-2 border-background",
                    config.bg
                  )}>
                    <StageIcon className="h-3 w-3 text-white" />
                  </div>
                  <div className="flex-1 bg-muted/50 rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{stage.name}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          <Clock className="h-3 w-3 mr-1" />
                          {stage.duration}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
            <div className="flex items-center gap-2 text-yellow-600 mb-1">
              <Zap className="h-4 w-4" />
              <span className="text-xs font-semibold">Energía Consumida</span>
            </div>
            <div className="text-xl font-bold">{process.energyUsed} kWh</div>
          </div>
          <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
            <div className="flex items-center gap-2 text-green-600 mb-1">
              <Leaf className="h-4 w-4" />
              <span className="text-xs font-semibold">CO₂ Generado</span>
            </div>
            <div className="text-xl font-bold">{process.co2Generated} kg</div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
            <Box className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <div className="text-xs text-muted-foreground">Materiales de Entrada</div>
              <div className="text-sm font-medium">{process.inputMaterials}</div>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
            <Package className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <div className="text-xs text-muted-foreground">Productos de Salida</div>
              <div className="text-sm font-medium">{process.outputProducts}</div>
            </div>
          </div>
        </div>

        {process.startedAt && (
          <div className="text-xs text-muted-foreground flex items-center justify-between pt-2 border-t">
            <span>Inicio: {process.startedAt.toLocaleString('es-ES')}</span>
            {process.completedAt && (
              <span>Fin: {process.completedAt.toLocaleString('es-ES')}</span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ProcessFlowDiagram() {
  const stages = [
    { icon: Box, label: "Materias Primas", color: "bg-blue-500" },
    { icon: Factory, label: "Producción", color: "bg-orange-500" },
    { icon: CheckCircle2, label: "Control Calidad", color: "bg-green-500" },
    { icon: Package, label: "Embalaje", color: "bg-purple-500" },
    { icon: Truck, label: "Distribución", color: "bg-teal-500" },
  ];

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <RotateCcw className="h-5 w-5 text-primary" />
          Flujo de Proceso
        </CardTitle>
        <CardDescription>Visualización del ciclo de producción completo</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between gap-2 overflow-x-auto py-4">
          {stages.map((stage, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="flex flex-col items-center min-w-[100px]">
                <div className={cn("p-4 rounded-full text-white", stage.color)}>
                  <stage.icon className="h-6 w-6" />
                </div>
                <span className="text-xs text-center mt-2 font-medium">{stage.label}</span>
              </div>
              {i < stages.length - 1 && (
                <ChevronRight className="h-6 w-6 text-muted-foreground flex-shrink-0" />
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default function TraceabilityPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProcess, setSelectedProcess] = useState(processes[0]);

  const completedProcesses = processes.filter(p => p.status === "completed").length;
  const inProgressProcesses = processes.filter(p => p.status === "in_progress").length;
  const totalEnergy = processes.reduce((sum, p) => sum + p.energyUsed, 0);
  const totalCO2 = processes.reduce((sum, p) => sum + p.co2Generated, 0);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <FileText className="h-6 w-6 text-primary" />
              Trazabilidad de Procesos
            </h2>
            <p className="text-muted-foreground">Seguimiento completo del ciclo de vida de productos y procesos.</p>
          </div>
          <div className="relative w-full md:w-[300px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Buscar por ID o nombre..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              data-testid="search-traceability"
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="shadow-sm border-l-4 border-l-green-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Procesos Completados</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedProcesses}</div>
              <p className="text-xs text-muted-foreground">este mes</p>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-l-4 border-l-blue-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">En Progreso</CardTitle>
              <Clock className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{inProgressProcesses}</div>
              <p className="text-xs text-muted-foreground">procesos activos</p>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-l-4 border-l-yellow-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Energía Total</CardTitle>
              <Zap className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalEnergy} kWh</div>
              <p className="text-xs text-muted-foreground">consumida</p>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-l-4 border-l-purple-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Huella CO₂</CardTitle>
              <Leaf className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalCO2} kg</div>
              <p className="text-xs text-muted-foreground">generado</p>
            </CardContent>
          </Card>
        </div>

        <ProcessFlowDiagram />

        <Tabs defaultValue="timeline" className="space-y-4">
          <TabsList>
            <TabsTrigger value="timeline" data-testid="tab-timeline">Línea de Tiempo</TabsTrigger>
            <TabsTrigger value="records" data-testid="tab-records">Registros Recientes</TabsTrigger>
          </TabsList>

          <TabsContent value="timeline" className="space-y-4">
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-1 space-y-3">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Procesos</h3>
                {processes.map((process) => {
                  const config = statusConfig[process.status as keyof typeof statusConfig];
                  const StatusIcon = config.icon;
                  return (
                    <Card 
                      key={process.id}
                      className={cn(
                        "cursor-pointer transition-all",
                        selectedProcess.id === process.id 
                          ? "border-primary bg-primary/5" 
                          : "hover:border-primary/50"
                      )}
                      onClick={() => setSelectedProcess(process)}
                      data-testid={`process-card-${process.id}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <div className={cn("p-2 rounded-full", config.bg)}>
                            <StatusIcon className="h-4 w-4 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium truncate">{process.name}</div>
                            <div className="text-xs text-muted-foreground">
                              {process.stages.filter(s => s.status === "completed").length}/{process.stages.length} etapas
                            </div>
                          </div>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
              <div className="lg:col-span-2">
                <ProcessTimeline process={selectedProcess} />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="records">
            <Card>
              <CardHeader>
                <CardTitle>Registros de Trazabilidad</CardTitle>
                <CardDescription>Historial completo de actividades y procesos</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {recentRecords.map((record, i) => {
                    const config = statusConfig[record.status as keyof typeof statusConfig];
                    const StatusIcon = config.icon;
                    return (
                      <div 
                        key={i}
                        className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                        data-testid={`record-${record.id}`}
                      >
                        <div className="flex items-center gap-4">
                          <StatusIcon className={cn("h-5 w-5", config.color)} />
                          <div>
                            <div className="font-medium">{record.process}</div>
                            <div className="text-xs text-muted-foreground">{record.id}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <Badge variant={record.status === "completed" ? "default" : record.status === "in_progress" ? "secondary" : "outline"}>
                            {config.label}
                          </Badge>
                          <span className="text-sm text-muted-foreground">{record.date}</span>
                          <Button variant="ghost" size="sm">
                            Ver Detalles
                            <ArrowRight className="h-4 w-4 ml-1" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

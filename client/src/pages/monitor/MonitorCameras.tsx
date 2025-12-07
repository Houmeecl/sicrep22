import { MonitorLayout } from "@/components/layout/monitor-layout";
import { CameraFeed } from "@/components/widgets/camera-feed";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Video, 
  Circle, 
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  PlayCircle
} from "lucide-react";
import cctvImage from "@assets/generated_images/cctv_view_of_factory.png";

const cameras = [
  { id: "CAM-001", name: "Nave Principal", location: "Edificio A", status: "recording", resolution: "1080p" },
  { id: "CAM-002", name: "Acceso Norte", location: "Entrada", status: "recording", resolution: "1080p" },
  { id: "CAM-003", name: "Patio Solar", location: "Exterior", status: "recording", resolution: "4K" },
  { id: "CAM-004", name: "Sala Control", location: "Edificio B", status: "warning", resolution: "1080p" },
  { id: "CAM-005", name: "Almacen", location: "Edificio C", status: "recording", resolution: "720p" },
  { id: "CAM-006", name: "Estacionamiento", location: "Exterior", status: "recording", resolution: "1080p" },
];

export default function MonitorCameras() {
  const recordingCount = cameras.filter(c => c.status === "recording").length;
  
  return (
    <MonitorLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Video className="h-6 w-6 text-red-500" />
              Camaras en Vivo
            </h2>
            <p className="text-muted-foreground">Sistema de videovigilancia en tiempo real.</p>
          </div>
          <div className="flex gap-2">
            <Badge variant="destructive" className="animate-pulse">
              <Circle className="h-2 w-2 fill-current mr-2" />
              GRABANDO
            </Badge>
            <Badge variant="outline" className="bg-green-500/10 border-green-500/20 text-green-600">
              <CheckCircle2 className="h-4 w-4 mr-1" />
              {recordingCount}/{cameras.length} Activas
            </Badge>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="shadow-sm border-l-4 border-l-green-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Camaras Activas</CardTitle>
              <Video className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{recordingCount}</div>
              <p className="text-xs text-muted-foreground">grabando</p>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-l-4 border-l-yellow-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Alertas</CardTitle>
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{cameras.filter(c => c.status === "warning").length}</div>
              <p className="text-xs text-muted-foreground">requieren atencion</p>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-l-4 border-l-blue-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Almacenamiento</CardTitle>
              <PlayCircle className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">72%</div>
              <p className="text-xs text-muted-foreground">utilizado</p>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-l-4 border-l-purple-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Dias Grabados</CardTitle>
              <Video className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">30</div>
              <p className="text-xs text-muted-foreground">dias disponibles</p>
            </CardContent>
          </Card>
        </div>

        <CameraFeed />

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {cameras.map((camera) => (
            <Card 
              key={camera.id} 
              className={`shadow-sm overflow-hidden ${camera.status === "warning" ? "border-yellow-500/50" : ""}`}
              data-testid={`camera-card-${camera.id}`}
            >
              <div className="relative h-[180px] bg-black">
                <img 
                  src={cctvImage} 
                  alt={camera.name} 
                  className="absolute inset-0 w-full h-full object-cover opacity-80"
                />
                <div className="absolute inset-0 p-3 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div className="bg-black/70 backdrop-blur-sm text-white px-2 py-1 rounded text-xs font-mono">
                      <div className="flex items-center gap-1">
                        <Circle className={`h-2 w-2 ${camera.status === "recording" ? "fill-green-500 text-green-500" : "fill-yellow-500 text-yellow-500"}`} />
                        <span>{camera.id}</span>
                      </div>
                    </div>
                    <div className="flex gap-1 items-center">
                      <div className="bg-black/70 px-2 py-1 rounded text-white/80 font-mono text-xs">
                        REC
                      </div>
                      <div className="h-3 w-3 rounded-full bg-red-500 animate-pulse" />
                    </div>
                  </div>
                </div>
              </div>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h4 className="font-medium">{camera.name}</h4>
                    <p className="text-xs text-muted-foreground">{camera.location}</p>
                  </div>
                  <Badge variant={camera.status === "recording" ? "default" : "secondary"}>
                    {camera.resolution}
                  </Badge>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    <PlayCircle className="h-4 w-4 mr-1" />
                    Ver
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </MonitorLayout>
  );
}

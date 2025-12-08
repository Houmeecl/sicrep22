"use client";

import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/components/ui/select";
import { Maximize2, Minimize2, RefreshCw, AlertTriangle, Circle, Video, ExternalLink, Grid2x2, LayoutGrid } from "lucide-react";
import { useFullscreen } from "@/app/hooks/use-fullscreen";
import { openStandaloneWindow } from "@/app/lib/window-utils";
import cctvImage from "@/attached_assets/generated_images/cctv_view_of_factory.png";

const cameras = [
  { id: "cam1", name: "Nave Principal", status: "online" },
  { id: "cam2", name: "Acceso Norte", status: "online" },
  { id: "cam3", name: "Patio Solar", status: "online" },
  { id: "cam4", name: "Sala Control", status: "warning" },
];

interface CameraViewProps {
  cam: typeof cameras[0];
  isLarge?: boolean;
}

function CameraView({ cam, isLarge = false }: CameraViewProps) {
  return (
    <div className={`relative bg-black group ${isLarge ? "h-full" : "h-full min-h-[250px]"}`}>
      <img 
        src={cctvImage.src} 
        alt={`Feed ${cam.name}`} 
        className="absolute inset-0 w-full h-full object-cover opacity-90"
      />
      
      <div className="absolute inset-0 p-3 flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <div className={`bg-black/70 backdrop-blur-sm text-white px-3 py-2 rounded-lg font-mono border border-white/20 ${isLarge ? "text-sm" : "text-xs"}`}>
            <div className="flex items-center gap-2 mb-1">
              <Circle className={`h-2 w-2 ${cam.status === 'online' ? 'fill-green-500 text-green-500' : 'fill-yellow-500 text-yellow-500'}`} />
              <span className={cam.status === 'online' ? 'text-green-400' : 'text-yellow-400'}>{cam.id.toUpperCase()}</span>
            </div>
            <div className="text-white/80">{cam.name}</div>
          </div>
          <div className="flex gap-2 items-center">
            <div className={`bg-black/70 px-2 py-1 rounded text-white/80 font-mono ${isLarge ? "text-sm" : "text-xs"}`}>
              REC
            </div>
            <div className={`rounded-full bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)] ${isLarge ? "h-4 w-4" : "h-3 w-3"}`}></div>
          </div>
        </div>
        
        <div className="flex justify-between items-end opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="flex gap-2">
            <Button size="icon" variant="secondary" className={`bg-black/60 hover:bg-black/80 text-white border border-white/20 ${isLarge ? "h-10 w-10" : "h-8 w-8"}`}>
              <RefreshCw className={isLarge ? "h-5 w-5" : "h-4 w-4"} />
            </Button>
            <Button size="icon" variant="secondary" className={`bg-black/60 hover:bg-black/80 text-white border border-white/20 ${isLarge ? "h-10 w-10" : "h-8 w-8"}`}>
              <AlertTriangle className={isLarge ? "h-5 w-5" : "h-4 w-4"} />
            </Button>
          </div>
          <div className="bg-black/70 backdrop-blur-sm px-2 py-1 rounded-lg border border-white/20">
            <div className={`text-white/70 font-mono ${isLarge ? "text-sm" : "text-[10px]"}`}>
              1920x1080 - 30FPS
            </div>
          </div>
        </div>
      </div>

      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.08)_50%)] bg-[length:100%_4px] opacity-30"></div>
    </div>
  );
}

interface CameraFeedProps {
  standalone?: boolean;
}

export function CameraFeed({ standalone = false }: CameraFeedProps) {
  const [isLive, setIsLive] = useState(true);
  const [selectedCam, setSelectedCam] = useState("cam1");
  const [viewMode, setViewMode] = useState<"single" | "grid">(standalone ? "grid" : "single");
  const panelRef = useRef<HTMLDivElement>(null);
  const { isFullscreen, toggleFullscreen } = useFullscreen(panelRef);

  const isLargeView = standalone || isFullscreen;

  return (
    <div 
      ref={panelRef} 
      className={standalone ? "bg-background min-h-screen p-4" : isFullscreen ? "bg-background h-screen w-screen overflow-auto" : ""}
    >
      <Card 
        className={`overflow-hidden border-2 shadow-xl flex flex-col ${standalone ? "h-[calc(100vh-2rem)]" : "h-full"}`} 
        data-testid={standalone ? "standalone-cameras-panel" : "camera-feed-panel"}
      >
        <CardHeader className="flex flex-row items-center justify-between pb-2 border-b bg-card z-10">
          <div className="flex items-center gap-3">
            <div className={`bg-red-500/20 rounded-lg ${isLargeView ? "p-3" : "p-2"}`}>
              <Video className={`text-red-500 ${isLargeView ? "h-7 w-7" : "h-5 w-5"}`} />
            </div>
            <div className="flex items-center gap-2">
              <CardTitle className={`font-bold ${isLargeView ? "text-2xl" : "text-lg"}`}>
                {standalone ? "Sistema de Camaras" : "Camara en Vivo"}
              </CardTitle>
              {isLive && (
                <Badge variant="destructive" className={`animate-pulse font-bold ${isLargeView ? "text-xs h-6 px-3" : "text-[10px] h-5 px-2"}`}>
                  <Circle className="h-1.5 w-1.5 fill-current mr-1" />
                  LIVE
                </Badge>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {standalone && (
              <div className="flex items-center gap-1 bg-muted rounded-lg p-1 mr-2">
                <Button 
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  data-testid="button-view-grid"
                >
                  <Grid2x2 className="h-4 w-4 mr-1" />
                  Cuadricula
                </Button>
                <Button 
                  variant={viewMode === "single" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("single")}
                  data-testid="button-view-single"
                >
                  <LayoutGrid className="h-4 w-4 mr-1" />
                  Individual
                </Button>
              </div>
            )}
            <Select value={selectedCam} onValueChange={setSelectedCam}>
              <SelectTrigger className={`bg-muted/50 border ${isLargeView ? "h-9 w-[160px]" : "h-8 w-[130px] text-xs"}`} data-testid="select-camera">
                <SelectValue placeholder="Camara" />
              </SelectTrigger>
              <SelectContent>
                {cameras.map(cam => (
                  <SelectItem key={cam.id} value={cam.id}>{cam.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {!standalone && (
              <>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8" 
                  onClick={() => openStandaloneWindow('/monitor/cameras', 'SICREP - Camaras')}
                  title="Abrir en ventana nueva"
                  data-testid="button-popout-camera"
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8" 
                  onClick={toggleFullscreen}
                  data-testid="button-fullscreen-camera"
                >
                  {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                </Button>
              </>
            )}
          </div>
        </CardHeader>
        {standalone && viewMode === "grid" ? (
          <CardContent className="p-4 flex-1 min-h-0">
            <div className="grid grid-cols-2 gap-4 h-full">
              {cameras.map(cam => (
                <div key={cam.id} className="rounded-lg overflow-hidden border-2 border-border">
                  <CameraView cam={cam} />
                </div>
              ))}
            </div>
          </CardContent>
        ) : (
          <div className={`relative flex-1 bg-black group ${isLargeView ? "min-h-0" : "min-h-[300px]"}`}>
            <img 
              src={cctvImage.src} 
              alt="Feed en Vivo" 
              className="absolute inset-0 w-full h-full object-cover opacity-90"
            />
            
            <div className="absolute inset-0 p-4 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <div className={`bg-black/70 backdrop-blur-sm text-white px-3 py-2 rounded-lg font-mono border border-white/20 ${isLargeView ? "text-sm" : "text-xs"}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <Circle className="h-2 w-2 fill-green-500 text-green-500" />
                    <span className="text-green-400">{selectedCam.toUpperCase()}</span>
                  </div>
                  <div className="text-white/80">
                    {new Date().toLocaleDateString('es-ES')} {new Date().toLocaleTimeString('es-ES')}
                  </div>
                </div>
                <div className="flex gap-2 items-center">
                  <div className={`bg-black/70 px-2 py-1 rounded text-white/80 font-mono ${isLargeView ? "text-sm" : "text-xs"}`}>
                    REC
                  </div>
                  <div className={`rounded-full bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)] ${isLargeView ? "h-4 w-4" : "h-3 w-3"}`}></div>
                </div>
              </div>
              
              <div className="flex justify-between items-end opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="flex gap-2">
                  <Button size="icon" variant="secondary" className={`bg-black/60 hover:bg-black/80 text-white border border-white/20 ${isLargeView ? "h-11 w-11" : "h-9 w-9"}`} data-testid="button-refresh-camera">
                    <RefreshCw className={isLargeView ? "h-5 w-5" : "h-4 w-4"} />
                  </Button>
                  <Button size="icon" variant="secondary" className={`bg-black/60 hover:bg-black/80 text-white border border-white/20 ${isLargeView ? "h-11 w-11" : "h-9 w-9"}`} data-testid="button-alert-camera">
                    <AlertTriangle className={isLargeView ? "h-5 w-5" : "h-4 w-4"} />
                  </Button>
                </div>
                <div className="bg-black/70 backdrop-blur-sm px-3 py-2 rounded-lg border border-white/20">
                  <div className={`text-white/70 font-mono ${isLargeView ? "text-sm" : "text-[11px]"}`}>
                    1920x1080 - 30FPS - 4.2Mbps
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.08)_50%)] bg-[length:100%_4px] opacity-30"></div>
          </div>
        )}
      </Card>
    </div>
  );
}

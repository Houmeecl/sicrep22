"use client";

import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Sun, Battery, Zap, TrendingUp, Maximize2, Minimize2, Circle, ExternalLink } from "lucide-react";
import { useFullscreen } from "@/app/hooks/use-fullscreen";
import { openStandaloneWindow } from "@/app/lib/window-utils";

const data = [
  { time: "06:00", output: 0, potential: 10 },
  { time: "08:00", output: 120, potential: 150 },
  { time: "10:00", output: 450, potential: 480 },
  { time: "12:00", output: 890, potential: 900 },
  { time: "14:00", output: 820, potential: 850 },
  { time: "16:00", output: 540, potential: 580 },
  { time: "18:00", output: 120, potential: 140 },
  { time: "20:00", output: 0, potential: 0 },
];

interface SolarMonitorProps {
  standalone?: boolean;
}

export function SolarMonitor({ standalone = false }: SolarMonitorProps) {
  const [isMeasuring, setIsMeasuring] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const { isFullscreen, toggleFullscreen } = useFullscreen(panelRef);

  const isLargeView = standalone || isFullscreen;

  return (
    <div 
      ref={panelRef} 
      className={standalone ? "bg-background min-h-screen p-4" : isFullscreen ? "bg-background h-screen w-screen overflow-auto p-4" : ""}
    >
      <Card 
        className={`overflow-hidden border-2 shadow-xl bg-gradient-to-br from-card to-card/80 ${standalone ? "h-[calc(100vh-2rem)]" : isFullscreen ? "h-full" : ""}`} 
        data-testid={standalone ? "standalone-solar-panel" : "solar-monitor-panel"}
      >
        <CardHeader className="flex flex-row items-center justify-between pb-2 border-b">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <div className={`bg-orange-500/20 rounded-lg ${isLargeView ? "p-3" : "p-2"}`}>
                <Sun className={`text-orange-500 ${isLargeView ? "h-8 w-8" : "h-6 w-6"}`} />
              </div>
              <div>
                <CardTitle className={`font-bold flex items-center gap-2 ${isLargeView ? "text-2xl" : "text-xl"}`}>
                  Generacion Solar
                  <div className="flex items-center gap-1 ml-2">
                    <Circle className="h-2 w-2 fill-green-500 text-green-500" />
                    <span className="text-xs text-green-500 font-normal">EN LINEA</span>
                  </div>
                </CardTitle>
                <CardDescription className={isLargeView ? "text-base" : ""}>Rendimiento en tiempo real - Planta A</CardDescription>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant={isMeasuring ? "destructive" : "default"}
              size={isLargeView ? "lg" : "sm"}
              onClick={() => setIsMeasuring(!isMeasuring)}
              data-testid="button-measure-solar"
            >
              {isMeasuring ? "Detener Medicion" : "Trazar y Medir"}
            </Button>
            {!standalone && (
              <>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8" 
                  onClick={() => openStandaloneWindow('/monitor/solar', 'SICREP - Solar')}
                  title="Abrir en ventana nueva"
                  data-testid="button-popout-solar"
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8" 
                  onClick={toggleFullscreen}
                  data-testid="button-fullscreen-solar"
                >
                  {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                </Button>
              </>
            )}
          </div>
        </CardHeader>
        <CardContent className={`p-6 ${standalone ? "flex flex-col h-[calc(100%-100px)]" : isFullscreen ? "flex flex-col h-[calc(100%-80px)]" : ""}`}>
          <div className={`grid grid-cols-3 gap-4 ${isLargeView ? "mb-8 gap-6" : "mb-6"}`}>
            <div className={`rounded-xl bg-orange-500/10 border-2 border-orange-500/30 transition-all hover:border-orange-500/50 ${isLargeView ? "p-6" : "p-5"}`}>
              <div className="flex items-center gap-2 text-orange-600 mb-3">
                <Zap className={isLargeView ? "h-6 w-6" : "h-5 w-5"} />
                <span className={`font-bold uppercase tracking-wider ${isLargeView ? "text-sm" : "text-xs"}`}>Produccion Actual</span>
              </div>
              <div className={`font-bold text-foreground tracking-tight ${isLargeView ? "text-6xl" : "text-4xl"}`}>842</div>
              <div className={`text-muted-foreground mt-1 ${isLargeView ? "text-lg" : "text-sm"}`}>kW</div>
              <div className={`text-muted-foreground mt-2 flex items-center gap-1 ${isLargeView ? "text-sm mt-3" : "text-xs"}`}>
                <TrendingUp className={`text-green-500 ${isLargeView ? "h-4 w-4" : "h-3 w-3"}`} />
                <span className="text-green-500 font-medium">+12%</span> vs ayer
              </div>
            </div>
            <div className={`rounded-xl bg-blue-500/10 border-2 border-blue-500/30 transition-all hover:border-blue-500/50 ${isLargeView ? "p-6" : "p-5"}`}>
              <div className="flex items-center gap-2 text-blue-600 mb-3">
                <Battery className={isLargeView ? "h-6 w-6" : "h-5 w-5"} />
                <span className={`font-bold uppercase tracking-wider ${isLargeView ? "text-sm" : "text-xs"}`}>Almacenamiento</span>
              </div>
              <div className={`font-bold text-foreground tracking-tight ${isLargeView ? "text-6xl" : "text-4xl"}`}>92</div>
              <div className={`text-muted-foreground mt-1 ${isLargeView ? "text-lg" : "text-sm"}`}>%</div>
              <div className={`text-muted-foreground ${isLargeView ? "text-sm mt-3" : "text-xs mt-2"}`}>4.2h autonomia est.</div>
            </div>
            <div className={`rounded-xl bg-green-500/10 border-2 border-green-500/30 transition-all hover:border-green-500/50 ${isLargeView ? "p-6" : "p-5"}`}>
              <div className="flex items-center gap-2 text-green-600 mb-3">
                <Sun className={isLargeView ? "h-6 w-6" : "h-5 w-5"} />
                <span className={`font-bold uppercase tracking-wider ${isLargeView ? "text-sm" : "text-xs"}`}>Eficiencia</span>
              </div>
              <div className={`font-bold text-foreground tracking-tight ${isLargeView ? "text-6xl" : "text-4xl"}`}>98.5</div>
              <div className={`text-muted-foreground mt-1 ${isLargeView ? "text-lg" : "text-sm"}`}>%</div>
              <div className={`text-muted-foreground ${isLargeView ? "text-sm mt-3" : "text-xs mt-2"}`}>Irradiacion optima</div>
            </div>
          </div>

          <div className={`w-full relative ${isLargeView ? "flex-1 min-h-[400px]" : "h-[320px]"}`}>
            {isMeasuring && (
              <div className="absolute inset-0 z-10 bg-background/10 backdrop-blur-[1px] flex items-center justify-center border-2 border-dashed border-primary rounded-lg pointer-events-none animate-pulse">
                <div className={`bg-background/90 rounded-full shadow-lg font-medium text-primary border border-primary/20 ${isLargeView ? "px-6 py-3 text-base" : "px-4 py-2 text-sm"}`}>
                  Modo de Medicion Activo - Seleccione area
                </div>
              </div>
            )}
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorOutput" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-3))" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="hsl(var(--chart-3))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="time" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: isLargeView ? 14 : 12 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: isLargeView ? 14 : 12 }}
                  width={isLargeView ? 60 : 50}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--popover))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)'
                  }}
                  itemStyle={{ color: 'hsl(var(--popover-foreground))' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="output" 
                  stroke="hsl(var(--chart-3))" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorOutput)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="potential" 
                  stroke="hsl(var(--muted-foreground))" 
                  strokeDasharray="5 5" 
                  fill="none" 
                  strokeOpacity={0.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

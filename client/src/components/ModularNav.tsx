import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Leaf,
  Flame,
  Footprints,
  FileCheck,
  Settings,
  Maximize2,
  ChevronRight,
  BarChart3,
} from "lucide-react";
import { Link, useLocation } from "wouter";

export type ModuleId = "esg" | "carbon" | "huella" | "ley-rep" | "admin" | "monitor";

interface Module {
  id: ModuleId;
  name: string;
  description: string;
  icon: any;
  path: string;
  color: string;
  bgGradient: string;
}

const MODULES: Module[] = [
  {
    id: "monitor",
    name: "Monitor ESG",
    description: "Vista general de métricas",
    icon: BarChart3,
    path: "/esg/monitor",
    color: "text-blue-600",
    bgGradient: "from-blue-50 to-blue-100",
  },
  {
    id: "carbon",
    name: "Huella de Carbono",
    description: "Emisiones CO2 y offset",
    icon: Flame,
    path: "/esg/carbon",
    color: "text-orange-600",
    bgGradient: "from-orange-50 to-orange-100",
  },
  {
    id: "huella",
    name: "Huella Ambiental",
    description: "Impacto ambiental total",
    icon: Footprints,
    path: "/esg/huella",
    color: "text-green-600",
    bgGradient: "from-green-50 to-green-100",
  },
  {
    id: "ley-rep",
    name: "Cumplimiento REP",
    description: "Ley 20.920 - Reciclabilidad",
    icon: FileCheck,
    path: "/esg/ley-rep",
    color: "text-purple-600",
    bgGradient: "from-purple-50 to-purple-100",
  },
  {
    id: "esg",
    name: "Dashboard ESG",
    description: "ESG completo",
    icon: Leaf,
    path: "/esg",
    color: "text-teal-600",
    bgGradient: "from-teal-50 to-teal-100",
  },
  {
    id: "admin",
    name: "Administrar",
    description: "Configuración ESG",
    icon: Settings,
    path: "/esg/admin",
    color: "text-gray-600",
    bgGradient: "from-gray-50 to-gray-100",
  },
];

interface ModularNavProps {
  currentModule?: ModuleId;
  onFullscreen?: () => void;
  showFullscreen?: boolean;
}

export default function ModularNav({
  currentModule = "esg",
  onFullscreen,
  showFullscreen = true,
}: ModularNavProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [location] = useLocation();

  const currentModuleData = MODULES.find((m) => m.id === currentModule) || MODULES[0];

  return (
    <div
      className={cn(
        "flex flex-col border-r bg-gradient-to-b from-background to-muted/20 transition-all duration-300",
        isCollapsed ? "w-16" : "w-72"
      )}
    >
      {/* Header */}
      <div className="p-4 border-b bg-primary/5">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <div>
              <h2 className="text-lg font-bold text-primary">Módulos ESG</h2>
              <p className="text-xs text-muted-foreground">SICREP Platform</p>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="h-8 w-8"
          >
            <ChevronRight
              className={cn("h-4 w-4 transition-transform", !isCollapsed && "rotate-180")}
            />
          </Button>
        </div>
      </div>

      {/* Module List */}
      <div className="flex-1 overflow-y-auto p-2">
        <div className="space-y-1">
          {MODULES.map((module) => {
            const Icon = module.icon;
            const isActive = location === module.path;

            return (
              <Link key={module.id} href={module.path}>
                <Button
                  variant={isActive ? "default" : "ghost"}
                  className={cn(
                    "w-full justify-start gap-3 transition-all",
                    isCollapsed && "justify-center px-2",
                    !isActive && "hover:bg-muted"
                  )}
                  title={isCollapsed ? module.name : undefined}
                >
                  <Icon className={cn("h-5 w-5", !isActive && module.color)} />
                  {!isCollapsed && (
                    <div className="flex-1 text-left">
                      <div className="font-medium text-sm">{module.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {module.description}
                      </div>
                    </div>
                  )}
                </Button>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Toggle */}
      {showFullscreen && onFullscreen && !isCollapsed && (
        <div className="p-4 border-t bg-muted/10">
          <Button
            variant="outline"
            className="w-full justify-start gap-2"
            onClick={onFullscreen}
          >
            <Maximize2 className="h-4 w-4" />
            Proyectar en Pantalla Grande
          </Button>
        </div>
      )}

      {/* Footer Info */}
      {!isCollapsed && (
        <div className="p-4 border-t bg-gradient-to-r from-primary/5 to-primary/10">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "flex items-center justify-center w-10 h-10 rounded-lg",
                `bg-gradient-to-br ${currentModuleData.bgGradient}`
              )}
            >
              <currentModuleData.icon className={cn("h-5 w-5", currentModuleData.color)} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold truncate">
                {currentModuleData.name}
              </div>
              <div className="text-xs text-muted-foreground truncate">
                {currentModuleData.description}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

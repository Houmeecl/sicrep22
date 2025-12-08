'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import Link from "next/link";
import { useAuth } from "@/app/lib/auth";
import {
  Shield,
  Users,
  TrendingUp,
  ClipboardCheck,
  FileSearch,
  Building2,
  Truck,
  BarChart3,
  Settings,
  Eye,
  UserCheck,
  Wrench,
  Search,
  Briefcase,
  Leaf,
  Factory,
  Monitor,
  Sun,
  Camera,
  Fingerprint,
  Globe,
} from "lucide-react";

interface PanelInfo {
  id: string;
  title: string;
  description: string;
  role: string;
  path: string;
  icon: any;
  category: "ejecutivo" | "operativo" | "evaluacion" | "proveedor" | "monitoreo";
  features: string[];
  color: string;
}

const panels: PanelInfo[] = [
  {
    id: "admin",
    title: "Panel Administrador",
    description: "Control total del sistema SICREP",
    role: "admin",
    path: "/dashboard/admin",
    icon: Shield,
    category: "ejecutivo",
    features: ["Gestión usuarios", "Configuración", "Reportes RETC", "Auditoría"],
    color: "bg-red-500",
  },
  {
    id: "gerente",
    title: "Panel Gerente General",
    description: "Vista ejecutiva y estratégica",
    role: "gerente_general",
    path: "/dashboard/gerente-general",
    icon: TrendingUp,
    category: "ejecutivo",
    features: ["Ingresos UF", "Cumplimiento", "Crecimiento", "NPS"],
    color: "bg-purple-500",
  },
  {
    id: "manager",
    title: "Panel Manager Operaciones",
    description: "Eficiencia operativa y SLAs",
    role: "manager_operaciones",
    path: "/dashboard/manager-operaciones",
    icon: Briefcase,
    category: "ejecutivo",
    features: ["SLAs", "Productividad", "Equipos", "Métricas"],
    color: "bg-blue-500",
  },
  {
    id: "coordinador",
    title: "Panel Coordinador",
    description: "Coordinación de tareas y equipos",
    role: "coordinador",
    path: "/dashboard/coordinador",
    icon: Users,
    category: "operativo",
    features: ["Asignaciones", "Seguimiento", "Prioridades", "Calendario"],
    color: "bg-cyan-500",
  },
  {
    id: "supervisor",
    title: "Panel Supervisor",
    description: "Supervisión de calidad y alertas",
    role: "supervisor",
    path: "/dashboard/supervisor",
    icon: Eye,
    category: "operativo",
    features: ["Control calidad", "Alertas", "Revisiones", "Escalamiento"],
    color: "bg-amber-500",
  },
  {
    id: "evaluador",
    title: "Panel Evaluador",
    description: "Evaluaciones de acreditación REP",
    role: "evaluador",
    path: "/dashboard/evaluador",
    icon: ClipboardCheck,
    category: "evaluacion",
    features: ["10 fases", "Scoring", "Documentos", "Visitas"],
    color: "bg-green-600",
  },
  {
    id: "auditor",
    title: "Panel Auditor",
    description: "Auditorías internas y externas",
    role: "auditor",
    path: "/dashboard/auditor",
    icon: FileSearch,
    category: "evaluacion",
    features: ["Auditorías", "No conformidades", "Hallazgos", "ISO 14001"],
    color: "bg-indigo-500",
  },
  {
    id: "inspector",
    title: "Panel Inspector",
    description: "Inspecciones en terreno",
    role: "inspector",
    path: "/dashboard/inspector",
    icon: Search,
    category: "evaluacion",
    features: ["Visitas", "Checklist", "Fotos", "Reportes"],
    color: "bg-orange-500",
  },
  {
    id: "tecnico",
    title: "Panel Técnico",
    description: "Verificaciones técnicas NFC/QR",
    role: "tecnico",
    path: "/dashboard/tecnico",
    icon: Wrench,
    category: "evaluacion",
    features: ["NFC", "QR", "Etiquetas", "Incidencias"],
    color: "bg-slate-600",
  },
  {
    id: "analista",
    title: "Panel Analista",
    description: "Análisis de datos y tendencias",
    role: "analista",
    path: "/dashboard/analista",
    icon: BarChart3,
    category: "operativo",
    features: ["Reportes", "Tendencias", "KPIs", "Dashboards"],
    color: "bg-pink-500",
  },
  {
    id: "comite",
    title: "Panel Comité",
    description: "Votaciones y aprobaciones",
    role: "comite",
    path: "/dashboard/comite",
    icon: UserCheck,
    category: "evaluacion",
    features: ["Casos", "Votación", "Actas", "Decisiones"],
    color: "bg-violet-500",
  },
  {
    id: "cps",
    title: "Panel CPS",
    description: "Centro de Procesamiento SICREP",
    role: "cps",
    path: "/dashboard/cps",
    icon: Building2,
    category: "operativo",
    features: ["Procesamiento", "Cola", "Prioridades", "Estados"],
    color: "bg-emerald-600",
  },
  {
    id: "proveedor",
    title: "Panel Proveedor",
    description: "Gestión de acreditaciones propias",
    role: "proveedor",
    path: "/dashboard/proveedor",
    icon: Truck,
    category: "proveedor",
    features: ["Mis despachos", "Acreditaciones", "QR/NFC", "Documentos"],
    color: "bg-green-500",
  },
  {
    id: "sustentabilidad",
    title: "Panel Sustentabilidad Empresas",
    description: "ESG y métricas de sostenibilidad",
    role: "sustentabilidad_empresas",
    path: "/dashboard/sustentabilidad-empresas",
    icon: Leaf,
    category: "proveedor",
    features: ["ESG Score", "Copper Mark", "Huella CO2", "GRI"],
    color: "bg-teal-500",
  },
  {
    id: "cliente-mineria",
    title: "Panel Cliente Minería",
    description: "Vista para empresas mineras",
    role: "cliente_mineria",
    path: "/dashboard/cliente-mineria",
    icon: Factory,
    category: "proveedor",
    features: ["Proveedores", "Compliance", "ESG", "Trazabilidad"],
    color: "bg-yellow-600",
  },
  {
    id: "viewer",
    title: "Panel Viewer",
    description: "Vista de solo lectura",
    role: "viewer",
    path: "/dashboard/viewer",
    icon: Eye,
    category: "proveedor",
    features: ["Consultas", "Estadísticas", "Directorio", "Verificación"],
    color: "bg-gray-500",
  },
];

const monitorPanels = [
  {
    id: "monitor-main",
    title: "Centro de Control",
    description: "Dashboard principal de monitoreo",
    path: "/monitor",
    icon: Monitor,
    features: ["Vista general", "Alertas", "Estados", "Métricas"],
    color: "bg-blue-600",
  },
  {
    id: "monitor-solar",
    title: "Paneles Solares",
    description: "Monitoreo de energía solar",
    path: "/monitor/solar",
    icon: Sun,
    features: ["Generación", "Eficiencia", "CO2 evitado", "Histórico"],
    color: "bg-yellow-500",
  },
  {
    id: "monitor-cameras",
    title: "Cámaras en Vivo",
    description: "Vigilancia de instalaciones",
    path: "/monitor/cameras",
    icon: Camera,
    features: ["Live feed", "Grabaciones", "Zonas", "Alertas"],
    color: "bg-red-600",
  },
  {
    id: "monitor-esg",
    title: "Indicadores ESG",
    description: "Métricas ambientales y sociales",
    path: "/monitor/esg",
    icon: Leaf,
    features: ["Environmental", "Social", "Governance", "Trends"],
    color: "bg-green-600",
  },
  {
    id: "monitor-carbon",
    title: "Huella de Carbono",
    description: "Tracking de emisiones CO2",
    path: "/monitor/carbon",
    icon: Globe,
    features: ["Scope 1/2/3", "Reducción", "Metas", "Compensación"],
    color: "bg-emerald-500",
  },
  {
    id: "monitor-traceability",
    title: "Trazabilidad",
    description: "Cadena de suministro",
    path: "/monitor/traceability",
    icon: Fingerprint,
    features: ["NFC/QR", "Lotes", "Origen", "Destino"],
    color: "bg-indigo-500",
  },
];

const categoryLabels: Record<string, { label: string; description: string }> = {
  ejecutivo: { label: "Ejecutivos", description: "Visión estratégica y control total" },
  operativo: { label: "Operativos", description: "Gestión del día a día" },
  evaluacion: { label: "Evaluación", description: "Proceso de acreditación REP" },
  proveedor: { label: "Proveedores", description: "Autogestión y seguimiento" },
  monitoreo: { label: "Monitoreo", description: "Tiempo real y sostenibilidad" },
};

export default function PanelesSaaS() {
  const { user } = useAuth();

  const groupedPanels = panels.reduce((acc, panel) => {
    if (!acc[panel.category]) acc[panel.category] = [];
    acc[panel.category].push(panel);
    return acc;
  }, {} as Record<string, PanelInfo[]>);

  const canAccessPanel = (panelRole: string) => {
    if (!user) return false;
    if (user.role === "super_admin" || user.role === "admin") return true;
    return user.role === panelRole;
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Paneles SaaS</h1>
          <p className="text-muted-foreground">
            Sistema completo de dashboards SICREP - 16 roles + 6 módulos de monitoreo
          </p>
        </div>
        <Badge variant="outline" className="text-lg px-4 py-2">
          {panels.length + monitorPanels.length} Paneles
        </Badge>
      </div>

      {Object.entries(categoryLabels).slice(0, 4).map(([category, info]) => (
        <div key={category}>
          <div className="mb-4">
            <h2 className="text-xl font-semibold">{info.label}</h2>
            <p className="text-sm text-muted-foreground">{info.description}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {groupedPanels[category]?.map((panel) => (
              <Card
                key={panel.id}
                className={`hover-elevate transition-all ${
                  canAccessPanel(panel.role) ? "" : "opacity-60"
                }`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className={`p-2 rounded-lg ${panel.color}`}>
                      <panel.icon className="h-5 w-5 text-white" />
                    </div>
                    {canAccessPanel(panel.role) ? (
                      <Badge variant="default" className="bg-green-600 text-xs">
                        Acceso
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-xs">
                        Restringido
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-base mt-3">{panel.title}</CardTitle>
                  <CardDescription className="text-xs">
                    {panel.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex flex-wrap gap-1 mb-4">
                    {panel.features.map((feature) => (
                      <Badge key={feature} variant="outline" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                  <Link href={panel.path}>
                    <Button
                      size="sm"
                      className="w-full"
                      variant={canAccessPanel(panel.role) ? "default" : "outline"}
                      disabled={!canAccessPanel(panel.role)}
                      data-testid={`button-panel-${panel.id}`}
                    >
                      {canAccessPanel(panel.role) ? "Abrir Panel" : "Sin Acceso"}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}

      <div>
        <div className="mb-4">
          <h2 className="text-xl font-semibold">{categoryLabels.monitoreo.label}</h2>
          <p className="text-sm text-muted-foreground">{categoryLabels.monitoreo.description}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {monitorPanels.map((panel) => (
            <Card key={panel.id} className="hover-elevate">
              <CardHeader className="pb-2">
                <div className={`p-2 rounded-lg ${panel.color} w-fit`}>
                  <panel.icon className="h-5 w-5 text-white" />
                </div>
                <CardTitle className="text-sm mt-2">{panel.title}</CardTitle>
                <CardDescription className="text-xs line-clamp-2">
                  {panel.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <Link href={panel.path}>
                  <Button
                    size="sm"
                    className="w-full"
                    variant="outline"
                    data-testid={`button-${panel.id}`}
                  >
                    Ver
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <Card className="bg-gradient-to-r from-[#1a5f2a]/10 to-[#1a5f2a]/5 border-[#1a5f2a]/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-[#1a5f2a]" />
            Sistema de Roles SICREP
          </CardTitle>
          <CardDescription>
            Control de acceso basado en roles (RBAC) con 16 perfiles especializados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="p-4 bg-background rounded-lg border">
              <div className="text-2xl font-bold text-[#1a5f2a]">16</div>
              <div className="text-sm text-muted-foreground">Roles definidos</div>
            </div>
            <div className="p-4 bg-background rounded-lg border">
              <div className="text-2xl font-bold text-[#1a5f2a]">6</div>
              <div className="text-sm text-muted-foreground">Módulos monitoreo</div>
            </div>
            <div className="p-4 bg-background rounded-lg border">
              <div className="text-2xl font-bold text-[#1a5f2a]">10</div>
              <div className="text-sm text-muted-foreground">Fases workflow</div>
            </div>
            <div className="p-4 bg-background rounded-lg border">
              <div className="text-2xl font-bold text-[#1a5f2a]">8</div>
              <div className="text-sm text-muted-foreground">PDFs oficiales</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

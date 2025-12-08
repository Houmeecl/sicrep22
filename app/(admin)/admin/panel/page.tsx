'use client'

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { Progress } from "@/app/components/ui/progress";
import { Skeleton } from "@/app/components/ui/skeleton";
import {
  Users,
  Building2,
  FileCheck,
  Package,
  Calendar,
  BarChart3,
  Settings,
  Shield,
  Bell,
  FileText,
  Truck,
  Leaf,
  QrCode,
  Globe,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  Download,
  Plus,
  RefreshCw,
  Eye,
  Edit,
  ChevronRight,
} from "lucide-react";

interface DashboardStats {
  activeCertifications: number;
  totalProviders: number;
  totalCertifiedPackages: number;
  capacityAlerts: number;
}

interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: string;
  active: boolean;
}

interface Provider {
  id: string;
  name: string;
  rut: string;
  email: string;
  status: string;
  currentCapacity: string;
  maxCapacity: string;
}

interface Certification {
  id: string;
  code: string;
  status: string;
  currentPhase: string;
  providerId: string;
  createdAt: string;
}

export default function AdminPanel() {
  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: users, isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const { data: providers, isLoading: providersLoading } = useQuery<Provider[]>({
    queryKey: ["/api/providers"],
  });

  const { data: certifications, isLoading: certsLoading } = useQuery<Certification[]>({
    queryKey: ["/api/certifications"],
  });

  const { data: recentActivity, isLoading: activityLoading } = useQuery<any[]>({
    queryKey: ["/api/activity"],
  });

  const quickActions = [
    { label: "Nueva Acreditación", icon: Plus, href: "/certifications", color: "bg-green-500" },
    { label: "Agregar Proveedor", icon: Building2, href: "/providers", color: "bg-blue-500" },
    { label: "Crear Usuario", icon: Users, href: "/user-management", color: "bg-purple-500" },
    { label: "Generar Informe", icon: FileText, href: "/reports", color: "bg-orange-500" },
  ];

  const adminModules = [
    { name: "Usuarios", description: "Gestión de usuarios y roles", icon: Users, href: "/user-management", count: users?.length || 0 },
    { name: "Proveedores", description: "Proveedores locales registrados", icon: Building2, href: "/providers", count: providers?.length || 0 },
    { name: "Acreditaciones", description: "Certificaciones REP activas", icon: FileCheck, href: "/certifications", count: certifications?.length || 0 },
    { name: "Catálogo CPS", description: "Códigos de empaque", icon: Package, href: "/cps", count: null },
    { name: "Calendario", description: "Programación de evaluaciones", icon: Calendar, href: "/admin/calendar", count: null },
    { name: "Solicitudes", description: "Solicitudes pendientes", icon: Bell, href: "/admin/solicitudes", count: null },
    { name: "Reportes RETC", description: "Informes oficiales", icon: FileText, href: "/reports", count: null },
    { name: "Trazabilidad", description: "Seguimiento NFC/QR", icon: QrCode, href: "/traceability", count: null },
    { name: "ESG & Sostenibilidad", description: "Métricas ambientales", icon: Leaf, href: "/esg", count: null },
    { name: "Despachos", description: "Envíos certificados", icon: Truck, href: "/shipments", count: null },
    { name: "Configuración", description: "Ajustes del sistema", icon: Settings, href: "/login-settings", count: null },
    { name: "Roles & Permisos", description: "Control de acceso", icon: Shield, href: "/roles", count: null },
  ];

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "approved":
      case "emision_certificado":
      case "publicacion":
        return "bg-green-500";
      case "pending":
      case "draft":
      case "solicitud_inicial":
        return "bg-yellow-500";
      case "rejected":
      case "rechazado":
        return "bg-red-500";
      default:
        return "bg-blue-500";
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      draft: "Borrador",
      solicitud_inicial: "Solicitud Inicial",
      revision_documental: "Revisión Documental",
      evaluacion_preliminar: "Evaluación Preliminar",
      visita_terreno: "Visita Terreno",
      analisis_cumplimiento: "Análisis Cumplimiento",
      dictamen_tecnico: "Dictamen Técnico",
      aprobacion_comite: "Aprobación Comité",
      emision_certificado: "Emisión Certificado",
      publicacion: "Publicado",
      approved: "Aprobado",
      rejected: "Rechazado",
      pending: "Pendiente",
    };
    return labels[status] || status;
  };

  return (
    <div className="p-6 space-y-6" data-testid="admin-panel">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-panel-title">Panel de Administración</h1>
          <p className="text-muted-foreground">
            Control total del sistema SICREP - Acreditación REP + Sostenibilidad
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetchStats()} data-testid="button-refresh-stats">
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualizar
          </Button>
          <Button asChild data-testid="button-view-reports">
            <Link href="/reports">
              <BarChart3 className="h-4 w-4 mr-2" />
              Ver Informes
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-stat-certifications">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium">Acreditaciones Activas</CardTitle>
            <FileCheck className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <>
                <div className="text-2xl font-bold" data-testid="text-active-certs">
                  {stats?.activeCertifications || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  <TrendingUp className="h-3 w-3 inline mr-1 text-green-500" />
                  +12% vs mes anterior
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-stat-providers">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium">Proveedores Registrados</CardTitle>
            <Building2 className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <>
                <div className="text-2xl font-bold" data-testid="text-total-providers">
                  {stats?.totalProviders || providers?.length || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  Proveedores locales acreditados
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-stat-packages">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium">Empaques Certificados</CardTitle>
            <Package className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <>
                <div className="text-2xl font-bold" data-testid="text-certified-packages">
                  {stats?.totalCertifiedPackages || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  Códigos CPS activos
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-stat-alerts">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium">Alertas de Capacidad</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <>
                <div className="text-2xl font-bold" data-testid="text-capacity-alerts">
                  {stats?.capacityAlerts || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  Proveedores cerca del límite 300kg
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {quickActions.map((action) => (
          <Button
            key={action.label}
            variant="outline"
            className="h-auto py-4 flex flex-col items-center gap-2"
            asChild
            data-testid={`button-quick-${action.label.toLowerCase().replace(/\s/g, "-")}`}
          >
            <Link href={action.href}>
              <div className={`${action.color} text-white p-2 rounded-full`}>
                <action.icon className="h-5 w-5" />
              </div>
              <span className="font-medium">{action.label}</span>
            </Link>
          </Button>
        ))}
      </div>

      <Tabs defaultValue="modules" className="space-y-4">
        <TabsList>
          <TabsTrigger value="modules" data-testid="tab-modules">Módulos</TabsTrigger>
          <TabsTrigger value="certifications" data-testid="tab-certifications">Acreditaciones</TabsTrigger>
          <TabsTrigger value="providers" data-testid="tab-providers">Proveedores</TabsTrigger>
          <TabsTrigger value="users" data-testid="tab-users">Usuarios</TabsTrigger>
          <TabsTrigger value="activity" data-testid="tab-activity">Actividad</TabsTrigger>
        </TabsList>

        <TabsContent value="modules">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {adminModules.map((module) => (
              <Card
                key={module.name}
                className="hover-elevate cursor-pointer transition-all"
                data-testid={`card-module-${module.name.toLowerCase().replace(/\s/g, "-")}`}
              >
                <Link href={module.href}>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                    <div className="flex items-center gap-3">
                      <div className="bg-primary/10 p-2 rounded-lg">
                        <module.icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-base">{module.name}</CardTitle>
                        <CardDescription className="text-xs">{module.description}</CardDescription>
                      </div>
                    </div>
                    {module.count !== null && (
                      <Badge variant="secondary">{module.count}</Badge>
                    )}
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex items-center justify-end text-sm text-muted-foreground">
                      <span>Acceder</span>
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </div>
                  </CardContent>
                </Link>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="certifications">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle>Acreditaciones REP</CardTitle>
                <CardDescription>Últimas acreditaciones registradas en el sistema</CardDescription>
              </div>
              <Button asChild size="sm" data-testid="button-view-all-certs">
                <Link href="/certifications">Ver Todas</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {certsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : certifications && certifications.length > 0 ? (
                <div className="space-y-3">
                  {certifications.slice(0, 5).map((cert) => (
                    <div
                      key={cert.id}
                      className="flex items-center justify-between p-3 border rounded-lg hover-elevate"
                      data-testid={`row-cert-${cert.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${getStatusColor(cert.status || cert.currentPhase || "")}`} />
                        <div>
                          <p className="font-medium">{cert.code}</p>
                          <p className="text-xs text-muted-foreground">
                            {getStatusLabel(cert.currentPhase || cert.status || "")}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{cert.status}</Badge>
                        <Button variant="ghost" size="icon" asChild>
                          <Link href={`/certifications/${cert.id}`}>
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <FileCheck className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No hay acreditaciones registradas</p>
                  <Button className="mt-4" asChild>
                    <Link href="/certifications">Crear Primera Acreditación</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="providers">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle>Proveedores Locales</CardTitle>
                <CardDescription>Proveedores registrados en la plataforma</CardDescription>
              </div>
              <Button asChild size="sm" data-testid="button-view-all-providers">
                <Link href="/providers">Ver Todos</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {providersLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : providers && providers.length > 0 ? (
                <div className="space-y-3">
                  {providers.slice(0, 5).map((provider) => {
                    const capacityPct = (parseFloat(provider.currentCapacity) / parseFloat(provider.maxCapacity)) * 100;
                    return (
                      <div
                        key={provider.id}
                        className="flex items-center justify-between p-3 border rounded-lg hover-elevate"
                        data-testid={`row-provider-${provider.id}`}
                      >
                        <div className="flex items-center gap-3">
                          <Building2 className="h-8 w-8 text-muted-foreground" />
                          <div>
                            <p className="font-medium">{provider.name}</p>
                            <p className="text-xs text-muted-foreground">{provider.rut}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-sm font-medium">{provider.currentCapacity}/{provider.maxCapacity} kg</p>
                            <Progress value={capacityPct} className="w-24 h-2" />
                          </div>
                          <Badge
                            variant={provider.status === "normal" ? "default" : "destructive"}
                          >
                            {provider.status}
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No hay proveedores registrados</p>
                  <Button className="mt-4" asChild>
                    <Link href="/providers">Agregar Proveedor</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle>Usuarios del Sistema</CardTitle>
                <CardDescription>Administradores, evaluadores y proveedores</CardDescription>
              </div>
              <Button asChild size="sm" data-testid="button-view-all-users">
                <Link href="/user-management">Gestionar Usuarios</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {usersLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : users && users.length > 0 ? (
                <div className="space-y-3">
                  {users.slice(0, 5).map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-3 border rounded-lg hover-elevate"
                      data-testid={`row-user-${user.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="bg-primary/10 p-2 rounded-full">
                          <Users className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{user.fullName}</p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{user.role}</Badge>
                        <Badge variant={user.active ? "default" : "secondary"}>
                          {user.active ? "Activo" : "Inactivo"}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No hay usuarios registrados</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity">
          <Card>
            <CardHeader>
              <CardTitle>Actividad Reciente</CardTitle>
              <CardDescription>Últimas acciones en el sistema</CardDescription>
            </CardHeader>
            <CardContent>
              {activityLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : recentActivity && recentActivity.length > 0 ? (
                <div className="space-y-4">
                  {recentActivity.slice(0, 10).map((activity: any, index: number) => (
                    <div key={activity.id || index} className="flex items-start gap-3">
                      <div className="bg-muted p-2 rounded-full">
                        <Clock className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm">{activity.action || activity.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(activity.createdAt).toLocaleString("es-CL")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No hay actividad reciente</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Sistema SICREP
          </CardTitle>
          <CardDescription>
            Acreditación REP + Certificación de Sostenibilidad para Proveedores Locales
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
              <h4 className="font-medium flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                Acreditación REP
              </h4>
              <p className="text-sm text-muted-foreground mt-1">
                Ley 20.920 Chile - Proceso de 10 fases completo
              </p>
            </div>
            <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
              <h4 className="font-medium flex items-center gap-2">
                <Leaf className="h-4 w-4 text-blue-500" />
                Sostenibilidad
              </h4>
              <p className="text-sm text-muted-foreground mt-1">
                ESG, huella de carbono y bonos verdes
              </p>
            </div>
            <div className="p-4 bg-purple-50 dark:bg-purple-950 rounded-lg">
              <h4 className="font-medium flex items-center gap-2">
                <QrCode className="h-4 w-4 text-purple-500" />
                Trazabilidad
              </h4>
              <p className="text-sm text-muted-foreground mt-1">
                NFC/QR para seguimiento de empaques
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

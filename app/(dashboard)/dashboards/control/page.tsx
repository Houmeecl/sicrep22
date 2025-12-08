"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Switch } from "@/app/components/ui/switch";
import { Label } from "@/app/components/ui/label";
import { Progress } from "@/app/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Power,
  RefreshCw,
  Activity,
  Database,
  Server,
  Shield,
  Bell,
  Settings,
  Play,
  Pause,
  RotateCcw,
  Terminal,
  Cpu,
  HardDrive,
  Wifi,
  Lock,
  Unlock,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/app/components/ui/table";

interface ServiceStatus {
  id: string;
  name: string;
  status: "running" | "stopped" | "error" | "warning";
  uptime: string;
  cpu: number;
  memory: number;
  lastCheck: string;
}

interface SystemAlert {
  id: string;
  type: "error" | "warning" | "info";
  message: string;
  timestamp: string;
  acknowledged: boolean;
}

const SERVICES: ServiceStatus[] = [
  { id: "api", name: "API Principal", status: "running", uptime: "15d 4h 23m", cpu: 12, memory: 34, lastCheck: "hace 30s" },
  { id: "db", name: "Base de Datos PostgreSQL", status: "running", uptime: "30d 2h 15m", cpu: 8, memory: 45, lastCheck: "hace 30s" },
  { id: "blockchain", name: "Servicio Blockchain", status: "warning", uptime: "5d 12h 8m", cpu: 25, memory: 28, lastCheck: "hace 30s" },
  { id: "nfc", name: "Gateway NFC/RFID", status: "running", uptime: "10d 8h 45m", cpu: 5, memory: 12, lastCheck: "hace 30s" },
  { id: "pdf", name: "Generador PDF", status: "running", uptime: "15d 4h 23m", cpu: 3, memory: 18, lastCheck: "hace 30s" },
  { id: "email", name: "Servicio Email", status: "stopped", uptime: "-", cpu: 0, memory: 0, lastCheck: "hace 2h" },
  { id: "backup", name: "Backup Automático", status: "running", uptime: "30d 2h 15m", cpu: 1, memory: 5, lastCheck: "hace 30s" },
];

const ALERTS: SystemAlert[] = [
  { id: "1", type: "warning", message: "Blockchain: Conexión inestable con nodo Ethereum", timestamp: "hace 5 min", acknowledged: false },
  { id: "2", type: "error", message: "Email: Servicio detenido - Reinicio manual requerido", timestamp: "hace 2 horas", acknowledged: false },
  { id: "3", type: "info", message: "Backup completado exitosamente (2.3GB)", timestamp: "hace 4 horas", acknowledged: true },
  { id: "4", type: "warning", message: "CPU uso elevado en API (>80%) durante 5 minutos", timestamp: "hace 6 horas", acknowledged: true },
];

const SYSTEM_SETTINGS = [
  { id: "maintenance", name: "Modo Mantenimiento", description: "Deshabilita acceso público", enabled: false },
  { id: "debug", name: "Modo Debug", description: "Logging detallado habilitado", enabled: true },
  { id: "notifications", name: "Notificaciones Email", description: "Alertas automáticas por email", enabled: true },
  { id: "backup_auto", name: "Backup Automático", description: "Respaldo diario a las 03:00", enabled: true },
  { id: "2fa", name: "2FA Obligatorio", description: "Requiere autenticación de dos factores", enabled: false },
  { id: "api_rate", name: "Rate Limiting API", description: "Límite de 100 req/min por IP", enabled: true },
];

export default function ControlDashboardPage() {
  const [services, setServices] = useState(SERVICES);
  const [alerts, setAlerts] = useState(ALERTS);
  const [settings, setSettings] = useState(SYSTEM_SETTINGS);
  const [refreshing, setRefreshing] = useState(false);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "running":
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case "stopped":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "error":
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "running":
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">Activo</Badge>;
      case "stopped":
        return <Badge variant="destructive">Detenido</Badge>;
      case "error":
        return <Badge variant="destructive">Error</Badge>;
      case "warning":
        return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">Advertencia</Badge>;
      default:
        return <Badge variant="secondary">Desconocido</Badge>;
    }
  };

  const toggleService = (serviceId: string) => {
    setServices(services.map(s => {
      if (s.id === serviceId) {
        return { ...s, status: s.status === "running" ? "stopped" : "running" };
      }
      return s;
    }));
  };

  const acknowledgeAlert = (alertId: string) => {
    setAlerts(alerts.map(a => a.id === alertId ? { ...a, acknowledged: true } : a));
  };

  const toggleSetting = (settingId: string) => {
    setSettings(settings.map(s => s.id === settingId ? { ...s, enabled: !s.enabled } : s));
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  };

  const runningServices = services.filter(s => s.status === "running").length;
  const pendingAlerts = alerts.filter(a => !a.acknowledged).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-control-title">Panel de Control</h1>
          <p className="text-muted-foreground">
            Administración y control del sistema SICREP
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleRefresh} data-testid="button-refresh">
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Actualizar
          </Button>
          <Button variant="outline" size="sm" data-testid="button-terminal">
            <Terminal className="h-4 w-4 mr-2" />
            Consola
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Servicios Activos</CardTitle>
            <Server className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-active-services">{runningServices}/{services.length}</div>
            <Progress value={(runningServices / services.length) * 100} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alertas Pendientes</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-pending-alerts">{pendingAlerts}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {pendingAlerts > 0 ? "Requieren atención" : "Sin alertas pendientes"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Uso CPU</CardTitle>
            <Cpu className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24%</div>
            <Progress value={24} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Uso Memoria</CardTitle>
            <HardDrive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">58%</div>
            <Progress value={58} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="services" className="space-y-4">
        <TabsList>
          <TabsTrigger value="services" data-testid="tab-services">
            <Server className="h-4 w-4 mr-2" />
            Servicios
          </TabsTrigger>
          <TabsTrigger value="alerts" data-testid="tab-alerts">
            <Bell className="h-4 w-4 mr-2" />
            Alertas
            {pendingAlerts > 0 && (
              <Badge variant="destructive" className="ml-2">{pendingAlerts}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="settings" data-testid="tab-settings">
            <Settings className="h-4 w-4 mr-2" />
            Configuración
          </TabsTrigger>
          <TabsTrigger value="security" data-testid="tab-security">
            <Shield className="h-4 w-4 mr-2" />
            Seguridad
          </TabsTrigger>
        </TabsList>

        <TabsContent value="services" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Estado de Servicios</CardTitle>
              <CardDescription>Monitoreo y control de servicios del sistema</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Servicio</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Uptime</TableHead>
                    <TableHead>CPU</TableHead>
                    <TableHead>Memoria</TableHead>
                    <TableHead>Última verificación</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {services.map((service) => (
                    <TableRow key={service.id} data-testid={`row-service-${service.id}`}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(service.status)}
                          {service.name}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(service.status)}</TableCell>
                      <TableCell>{service.uptime}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={service.cpu} className="w-16" />
                          <span className="text-xs">{service.cpu}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={service.memory} className="w-16" />
                          <span className="text-xs">{service.memory}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">{service.lastCheck}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => toggleService(service.id)}
                            data-testid={`button-toggle-${service.id}`}
                          >
                            {service.status === "running" ? (
                              <Pause className="h-4 w-4" />
                            ) : (
                              <Play className="h-4 w-4" />
                            )}
                          </Button>
                          <Button variant="ghost" size="icon" data-testid={`button-restart-${service.id}`}>
                            <RotateCcw className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Alertas del Sistema</CardTitle>
              <CardDescription>Notificaciones y eventos importantes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`flex items-center justify-between p-4 rounded-lg border ${
                      alert.acknowledged ? 'opacity-60' : ''
                    } ${
                      alert.type === 'error' ? 'border-red-200 bg-red-50 dark:bg-red-950 dark:border-red-800' :
                      alert.type === 'warning' ? 'border-yellow-200 bg-yellow-50 dark:bg-yellow-950 dark:border-yellow-800' :
                      'border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800'
                    }`}
                    data-testid={`alert-${alert.id}`}
                  >
                    <div className="flex items-center gap-3">
                      {alert.type === 'error' && <XCircle className="h-5 w-5 text-red-500" />}
                      {alert.type === 'warning' && <AlertTriangle className="h-5 w-5 text-yellow-500" />}
                      {alert.type === 'info' && <CheckCircle2 className="h-5 w-5 text-blue-500" />}
                      <div>
                        <p className="font-medium">{alert.message}</p>
                        <p className="text-sm text-muted-foreground">{alert.timestamp}</p>
                      </div>
                    </div>
                    {!alert.acknowledged && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => acknowledgeAlert(alert.id)}
                        data-testid={`button-ack-${alert.id}`}
                      >
                        Reconocer
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Configuración del Sistema</CardTitle>
              <CardDescription>Ajustes generales y preferencias</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {settings.map((setting) => (
                  <div
                    key={setting.id}
                    className="flex items-center justify-between p-4 rounded-lg border"
                    data-testid={`setting-${setting.id}`}
                  >
                    <div className="space-y-0.5">
                      <Label className="text-base">{setting.name}</Label>
                      <p className="text-sm text-muted-foreground">{setting.description}</p>
                    </div>
                    <Switch
                      checked={setting.enabled}
                      onCheckedChange={() => toggleSetting(setting.id)}
                      data-testid={`switch-${setting.id}`}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="h-5 w-5" />
                  Estado de Seguridad
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Certificado SSL</span>
                  <Badge className="bg-green-100 text-green-800">Válido</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>Firewall</span>
                  <Badge className="bg-green-100 text-green-800">Activo</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>Última auditoría</span>
                  <span className="text-muted-foreground">hace 7 días</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Intentos de login fallidos (24h)</span>
                  <Badge variant="secondary">12</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Actividad Reciente
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                  <span>Backup completado</span>
                  <span className="text-muted-foreground ml-auto">hace 4h</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Lock className="h-4 w-4 text-blue-500" />
                  <span>Certificado renovado</span>
                  <span className="text-muted-foreground ml-auto">hace 2d</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Shield className="h-4 w-4 text-green-500" />
                  <span>Auditoría de seguridad</span>
                  <span className="text-muted-foreground ml-auto">hace 7d</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Database className="h-4 w-4 text-blue-500" />
                  <span>Migración DB completada</span>
                  <span className="text-muted-foreground ml-auto">hace 14d</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Acceso y Sesiones</CardTitle>
              <CardDescription>Control de acceso al sistema</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-3">
                <Button variant="outline" data-testid="button-force-logout">
                  <Unlock className="h-4 w-4 mr-2" />
                  Cerrar todas las sesiones
                </Button>
                <Button variant="outline" data-testid="button-block-access">
                  <Lock className="h-4 w-4 mr-2" />
                  Bloquear acceso temporal
                </Button>
                <Button variant="outline" data-testid="button-audit-log">
                  <Eye className="h-4 w-4 mr-2" />
                  Ver log de auditoría
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

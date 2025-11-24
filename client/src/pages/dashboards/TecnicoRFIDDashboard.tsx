import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Wifi, AlertTriangle, CheckCircle2, Clock, Plus, RefreshCw, Settings } from "lucide-react";

interface RFIDDevice {
  id: string;
  tipo: string;
  modelo: string;
  numeroSerie: string;
  ubicacion: string;
  estado: "online" | "offline" | "en_mantenimiento" | "fuera_servicio" | "diagnostico";
  uptime: number;
  tasaLectura: number;
  latenciaPromedio: number;
  ultimaValidacion: string | null;
}

interface DeviceStats {
  dispositvosTotales: number;
  online: number;
  offline: number;
  enMantenimiento: number;
  porcentajeOnline: string;
  uptimePromedio: string;
  tasaLecturaPromedio: string;
  deviceTypes: {
    lector_fijo: number;
    portal_rfid: number;
    tunel_rfid: number;
    scanner_movil: number;
    middleware: number;
  };
}

export default function TecnicoRFIDDashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<DeviceStats>({
    queryKey: ["/api/rfid-devices-stats"],
  });

  const { data: devices, isLoading: devicesLoading } = useQuery<RFIDDevice[]>({
    queryKey: ["/api/rfid-devices"],
  });

  const getStateIcon = (estado: string) => {
    switch (estado) {
      case "online":
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case "offline":
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case "en_mantenimiento":
        return <Clock className="w-4 h-4 text-yellow-500" />;
      default:
        return <Wifi className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStateColor = (estado: string) => {
    switch (estado) {
      case "online":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "offline":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      case "en_mantenimiento":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  const getDeviceTypeLabel = (tipo: string) => {
    const labels: Record<string, string> = {
      lector_fijo: "Lector Fijo",
      portal_rfid: "Portal RFID",
      tunel_rfid: "Túnel RFID",
      scanner_movil: "Scanner Móvil",
      middleware: "Middleware",
    };
    return labels[tipo] || tipo;
  };

  if (statsLoading) {
    return <div className="p-4">Cargando...</div>;
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Wifi className="w-8 h-8" />
            Dashboard Técnico RFID
          </h1>
          <p className="text-muted-foreground mt-1">Gestión y monitoreo de dispositivos RFID</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" data-testid="button-refresh-devices">
            <RefreshCw className="w-4 h-4 mr-2" />
            Actualizar
          </Button>
          <Button size="sm" data-testid="button-add-device">
            <Plus className="w-4 h-4 mr-2" />
            Nuevo Dispositivo
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Dispositivos Totales
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid="stat-total-devices">
              {stats?.dispositvosTotales || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              Online
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600" data-testid="stat-online-devices">
              {stats?.online || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">{stats?.porcentajeOnline || 0}%</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              Offline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600" data-testid="stat-offline-devices">
              {stats?.offline || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Clock className="w-4 h-4 text-yellow-500" />
              Mantenimiento
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600" data-testid="stat-maintenance-devices">
              {stats?.enMantenimiento || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Métricas de Salud</CardTitle>
            <CardDescription>Rendimiento promedio del sistema</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Uptime Promedio</span>
                <span className="text-sm font-bold" data-testid="metric-uptime">
                  {stats?.uptimePromedio || "0"}%
                </span>
              </div>
              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500"
                  style={{ width: `${parseFloat(stats?.uptimePromedio || "0")}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Tasa de Lectura Promedio</span>
                <span className="text-sm font-bold" data-testid="metric-read-rate">
                  {stats?.tasaLecturaPromedio || "0"}%
                </span>
              </div>
              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500"
                  style={{ width: `${parseFloat(stats?.tasaLecturaPromedio || "0")}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Distribución por Tipo</CardTitle>
            <CardDescription>Dispositivos registrados</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(stats?.deviceTypes || {}).map(([tipo, cantidad]) => (
                <div key={tipo} className="flex items-center justify-between">
                  <span className="text-sm">{getDeviceTypeLabel(tipo)}</span>
                  <Badge variant="outline">{cantidad}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Dispositivos Registrados</CardTitle>
              <CardDescription>Lista completa de dispositivos RFID</CardDescription>
            </div>
            <Button size="sm" variant="ghost" data-testid="button-refresh-list">
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {devicesLoading ? (
            <div>Cargando dispositivos...</div>
          ) : devices && devices.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-semibold">Estado</th>
                    <th className="text-left py-3 px-4 font-semibold">Tipo</th>
                    <th className="text-left py-3 px-4 font-semibold">Modelo</th>
                    <th className="text-left py-3 px-4 font-semibold">Serial</th>
                    <th className="text-left py-3 px-4 font-semibold">Ubicación</th>
                    <th className="text-left py-3 px-4 font-semibold">Uptime</th>
                    <th className="text-left py-3 px-4 font-semibold">Tasa Lectura</th>
                    <th className="text-left py-3 px-4 font-semibold">Latencia</th>
                    <th className="text-right py-3 px-4 font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {devices.map((device) => (
                    <tr key={device.id} className="border-b hover:bg-muted/50" data-testid={`device-row-${device.id}`}>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          {getStateIcon(device.estado)}
                          <Badge className={getStateColor(device.estado)}>{device.estado}</Badge>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm">{getDeviceTypeLabel(device.tipo)}</td>
                      <td className="py-3 px-4 text-sm">{device.modelo}</td>
                      <td className="py-3 px-4 text-sm font-mono text-xs">{device.numeroSerie}</td>
                      <td className="py-3 px-4 text-sm">{device.ubicacion}</td>
                      <td className="py-3 px-4 text-sm">
                        <span className="font-semibold">{device.uptime.toFixed(1)}%</span>
                      </td>
                      <td className="py-3 px-4 text-sm">
                        <span className="font-semibold">{device.tasaLectura.toFixed(1)}%</span>
                      </td>
                      <td className="py-3 px-4 text-sm">{device.latenciaPromedio}ms</td>
                      <td className="py-3 px-4 text-right">
                        <Button size="sm" variant="ghost" data-testid={`button-edit-device-${device.id}`}>
                          <Settings className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>No hay dispositivos registrados</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { Card } from "@/app/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import {
  Activity,
  Zap,
  TrendingUp,
  AlertTriangle,
  Sun,
  Maximize2,
  DollarSign,
  Droplet,
  Leaf,
  MapPin,
  Thermometer,
  Wind,
  Signal
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";

interface MonitoringMetrics {
  solar: {
    panels: Array<{
      panelId: string;
      currentPower: number;
      voltage: number;
      current: number;
      efficiency: number;
      temperature: number;
      timestamp: Date;
    }>;
    totalPower: number;
    avgEfficiency: number;
    panelCount: number;
  };
  energy: {
    latest?: {
      solarProduction: number;
      gridConsumption: number;
      totalConsumption: number;
      solarPercentage: number;
      gridPercentage: number;
      energyLoss: number;
      energyLossValue: number;
      co2Avoided: number;
      timestamp: Date;
    };
    history: Array<any>;
    dailyLoss: {
      energyLoss: number;
      value: number;
    };
  };
  shipments: {
    active: Array<{
      shipmentId: string;
      currentLocation: {
        lat: number;
        lng: number;
        address?: string;
      };
      speed: number;
      temperature: number;
      humidity: number;
      status: string;
      timestamp: Date;
    }>;
    count: number;
  };
  environment: {
    sensors: Array<{
      sensorId: string;
      type: string;
      value: number;
      unit: string;
      status: string;
      location: string;
      timestamp: Date;
    }>;
    critical: Array<any>;
    criticalCount: number;
  };
  timestamp: Date;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

interface SolarAnalysis {
  status: string;
  issues: string[];
}

export default function MonitoreoDashboardPage() {
  const searchParams = useSearchParams();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const { data: metrics, isLoading, error } = useQuery<MonitoringMetrics>({
    queryKey: ["/api/monitoring/current"],
    refetchInterval: 5000,
  });

  const { data: solarAnalysis } = useQuery<SolarAnalysis>({
    queryKey: ["/api/monitoring/solar-analysis"],
    refetchInterval: 30000,
  });

  const openFullscreen = () => {
    const url = '/dashboards/monitoreo?fullscreen=true';
    window.open(url, 'MonitoreoESG', 'width=1920,height=1080,menubar=no,toolbar=no,location=no');
  };

  useEffect(() => {
    setIsFullscreen(searchParams.get('fullscreen') === 'true');
  }, [searchParams]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Activity className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-lg text-muted-foreground">Cargando datos de monitoreo...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <p className="text-lg text-destructive">Error al cargar datos de monitoreo</p>
          <p className="text-sm text-muted-foreground mt-2">
            {error instanceof Error ? error.message : 'Error desconocido'}
          </p>
        </div>
      </div>
    );
  }

  const latest = metrics?.energy.latest;
  const solarData = metrics?.solar;
  const shipmentsData = metrics?.shipments;
  const environmentData = metrics?.environment;

  return (
    <div className={`${isFullscreen ? 'p-6 bg-background min-h-screen' : 'p-6'}`}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Activity className="h-8 w-8 text-primary" />
            Monitoreo ESG en Tiempo Real
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {currentTime.toLocaleString('es-CL', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            })}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <Badge variant="outline" className="text-lg px-4 py-2">
            <Signal className="h-4 w-4 mr-2 animate-pulse text-green-500" />
            LIVE
          </Badge>

          {!isFullscreen && (
            <Button onClick={openFullscreen} variant="outline" data-testid="button-fullscreen">
              <Maximize2 className="h-4 w-4 mr-2" />
              Ventana Completa
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="p-6 border-l-4 border-l-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Energía Solar</p>
              <p className="text-3xl font-bold mt-2" data-testid="text-solar-percentage">
                {latest ? `${latest.solarPercentage.toFixed(1)}%` : 'N/A'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {solarData ? `${(solarData.totalPower / 1000).toFixed(2)} kW` : '0 kW'}
              </p>
            </div>
            <Sun className="h-12 w-12 text-green-500" />
          </div>
        </Card>

        <Card className="p-6 border-l-4 border-l-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Pérdida Energética</p>
              <p className="text-3xl font-bold mt-2 text-red-500" data-testid="text-energy-loss">
                {latest ? `${latest.energyLoss.toFixed(2)} kWh` : 'N/A'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Hoy: {formatCurrency(metrics?.energy.dailyLoss.value || 0)}
              </p>
            </div>
            <AlertTriangle className="h-12 w-12 text-red-500" />
          </div>
        </Card>

        <Card className="p-6 border-l-4 border-l-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">CO₂ Evitado</p>
              <p className="text-3xl font-bold mt-2" data-testid="text-co2-avoided">
                {latest ? `${latest.co2Avoided.toFixed(0)} kg` : 'N/A'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Emisiones reducidas
              </p>
            </div>
            <Leaf className="h-12 w-12 text-blue-500" />
          </div>
        </Card>

        <Card className="p-6 border-l-4 border-l-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Despachos Activos</p>
              <p className="text-3xl font-bold mt-2" data-testid="text-active-shipments">
                {shipmentsData?.count || 0}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                En tránsito
              </p>
            </div>
            <MapPin className="h-12 w-12 text-yellow-500" />
          </div>
        </Card>
      </div>

      <Tabs defaultValue="energy" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="energy" data-testid="tab-energy">Energía Solar</TabsTrigger>
          <TabsTrigger value="losses" data-testid="tab-losses">Pérdidas Energéticas</TabsTrigger>
          <TabsTrigger value="tracking" data-testid="tab-tracking">Trazabilidad</TabsTrigger>
          <TabsTrigger value="environment" data-testid="tab-environment">Sensores Ambientales</TabsTrigger>
        </TabsList>

        <TabsContent value="energy" className="space-y-4 mt-4">
          <Card className="p-6">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Sun className="h-5 w-5" />
              Paneles Solares - Estado en Tiempo Real
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {solarData && solarData.panels.length > 0 ? (
                solarData.panels.map((panel) => (
                  <Card key={panel.panelId} className="p-4 border" data-testid={`panel-card-${panel.panelId}`}>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-sm">{panel.panelId}</h4>
                      <Badge variant={panel.efficiency >= 75 ? "default" : "destructive"}>
                        {panel.efficiency.toFixed(1)}%
                      </Badge>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Potencia:</span>
                        <span className="font-medium">{panel.currentPower}W</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Voltaje:</span>
                        <span className="font-medium">{panel.voltage}V</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Corriente:</span>
                        <span className="font-medium">{panel.current}A</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Temp:</span>
                        <span className={`font-medium ${panel.temperature > 65 ? 'text-red-500' : ''}`}>
                          {panel.temperature}°C
                        </span>
                      </div>
                    </div>
                  </Card>
                ))
              ) : (
                <div className="col-span-full text-center py-8 text-muted-foreground">
                  <Sun className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No hay datos de paneles solares</p>
                  <p className="text-xs mt-1">Envía datos vía API: POST /api/monitoring/solar-panel</p>
                </div>
              )}
            </div>

            {solarAnalysis && solarAnalysis.status === 'needs_attention' && (
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded">
                <h4 className="font-semibold text-yellow-800 mb-2 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Alertas de Rendimiento
                </h4>
                <ul className="text-sm text-yellow-700 space-y-1">
                  {solarAnalysis.issues.map((issue: string, idx: number) => (
                    <li key={idx}>• {issue}</li>
                  ))}
                </ul>
              </div>
            )}
          </Card>

          {latest && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="p-6">
                <h4 className="font-semibold mb-4">Balance Energético</h4>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm">Producción Solar</span>
                      <span className="font-medium">{latest.solarProduction.toFixed(2)} kWh</span>
                    </div>
                    <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-green-500 h-full"
                        style={{ width: `${(latest.solarProduction / latest.totalConsumption) * 100}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm">Consumo de Red</span>
                      <span className="font-medium">{latest.gridConsumption.toFixed(2)} kWh</span>
                    </div>
                    <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-red-500 h-full"
                        style={{ width: `${(latest.gridConsumption / latest.totalConsumption) * 100}%` }}
                      />
                    </div>
                  </div>
                  <div className="pt-2 border-t">
                    <div className="flex justify-between">
                      <span className="font-semibold">Consumo Total</span>
                      <span className="font-bold">{latest.totalConsumption.toFixed(2)} kWh</span>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h4 className="font-semibold mb-4">Impacto Ambiental</h4>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Leaf className="h-8 w-8 text-green-500 mt-1" />
                    <div>
                      <p className="font-medium">{latest.co2Avoided.toFixed(2)} kg CO₂</p>
                      <p className="text-sm text-muted-foreground">Emisiones evitadas</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Sun className="h-8 w-8 text-yellow-500 mt-1" />
                    <div>
                      <p className="font-medium">{latest.solarPercentage.toFixed(1)}%</p>
                      <p className="text-sm text-muted-foreground">Energía renovable</p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="losses" className="space-y-4 mt-4">
          <Card className="p-6">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-red-500" />
              Análisis de Pérdidas Energéticas
            </h3>

            {latest ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="p-4 bg-red-50 border-red-200">
                    <p className="text-sm font-medium text-red-800">Pérdida Actual</p>
                    <p className="text-2xl font-bold text-red-600 mt-2">
                      {latest.energyLoss.toFixed(3)} kWh
                    </p>
                    <p className="text-xs text-red-700 mt-1">
                      ~8% de conversión/transmisión
                    </p>
                  </Card>

                  <Card className="p-4 bg-orange-50 border-orange-200">
                    <p className="text-sm font-medium text-orange-800">Costo de Pérdida</p>
                    <p className="text-2xl font-bold text-orange-600 mt-2">
                      {formatCurrency(latest.energyLossValue)}
                    </p>
                    <p className="text-xs text-orange-700 mt-1">
                      $150 CLP/kWh
                    </p>
                  </Card>

                  <Card className="p-4 bg-yellow-50 border-yellow-200">
                    <p className="text-sm font-medium text-yellow-800">Pérdida Diaria</p>
                    <p className="text-2xl font-bold text-yellow-600 mt-2">
                      {formatCurrency(metrics?.energy.dailyLoss.value || 0)}
                    </p>
                    <p className="text-xs text-yellow-700 mt-1">
                      {(metrics?.energy.dailyLoss.energyLoss || 0).toFixed(2)} kWh hoy
                    </p>
                  </Card>
                </div>

                <Card className="p-6 bg-blue-50">
                  <h4 className="font-semibold text-blue-900 mb-3">Recomendaciones para Reducir Pérdidas</h4>
                  <ul className="space-y-2 text-sm text-blue-800">
                    <li>Optimizar ángulo e inclinación de paneles solares</li>
                    <li>Limpiar paneles regularmente (pérdida 2-5% por suciedad)</li>
                    <li>Verificar conexiones y cableado (resistencia)</li>
                    <li>Mantener temperatura de paneles {'<'}65°C</li>
                    <li>Actualizar inversores a modelos más eficientes ({'>'} 95%)</li>
                    <li>Monitorear sombras en diferentes horas del día</li>
                  </ul>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="p-4">
                    <h4 className="font-semibold mb-3">Proyección Mensual</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Pérdida estimada:</span>
                        <span className="font-medium text-red-600">
                          {(latest.energyLoss * 30).toFixed(2)} kWh
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Costo estimado:</span>
                        <span className="font-medium text-red-600">
                          {formatCurrency(latest.energyLossValue * 30)}
                        </span>
                      </div>
                    </div>
                  </Card>

                  <Card className="p-4">
                    <h4 className="font-semibold mb-3">Proyección Anual</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Pérdida estimada:</span>
                        <span className="font-medium text-red-600">
                          {(latest.energyLoss * 365).toFixed(2)} kWh
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Costo estimado:</span>
                        <span className="font-medium text-red-600">
                          {formatCurrency(latest.energyLossValue * 365)}
                        </span>
                      </div>
                    </div>
                  </Card>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <AlertTriangle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No hay datos de métricas energéticas</p>
                <p className="text-xs mt-1">Envía datos vía API: POST /api/monitoring/energy-metrics</p>
              </div>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="tracking" className="space-y-4 mt-4">
          <Card className="p-6">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Trazabilidad de Despachos en Tiempo Real
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {shipmentsData && shipmentsData.active.length > 0 ? (
                shipmentsData.active.map((shipment) => (
                  <Card key={shipment.shipmentId} className="p-4 border" data-testid={`shipment-card-${shipment.shipmentId}`}>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold">{shipment.shipmentId}</h4>
                      <Badge variant={
                        shipment.status === 'in_transit' ? 'default' :
                        shipment.status === 'delayed' ? 'destructive' : 'secondary'
                      }>
                        {shipment.status}
                      </Badge>
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="text-xs">
                          {shipment.currentLocation.address ||
                           `${shipment.currentLocation.lat.toFixed(4)}, ${shipment.currentLocation.lng.toFixed(4)}`}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        <span>{shipment.speed} km/h</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Thermometer className="h-4 w-4 text-muted-foreground" />
                        <span>{shipment.temperature}°C</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Droplet className="h-4 w-4 text-muted-foreground" />
                        <span>{shipment.humidity}% humedad</span>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t text-xs text-muted-foreground">
                      Actualizado: {new Date(shipment.timestamp).toLocaleTimeString('es-CL')}
                    </div>
                  </Card>
                ))
              ) : (
                <div className="col-span-full text-center py-8 text-muted-foreground">
                  <MapPin className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No hay despachos activos en tránsito</p>
                  <p className="text-xs mt-1">Envía datos vía API: POST /api/monitoring/shipment-tracking</p>
                </div>
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="environment" className="space-y-4 mt-4">
          <Card className="p-6">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Wind className="h-5 w-5" />
              Sensores Ambientales
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {environmentData && environmentData.sensors.length > 0 ? (
                environmentData.sensors.map((sensor) => (
                  <Card key={sensor.sensorId} className="p-4 border" data-testid={`sensor-card-${sensor.sensorId}`}>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-sm">{sensor.sensorId}</h4>
                      <Badge variant={sensor.status === 'normal' ? 'default' : 'destructive'}>
                        {sensor.status}
                      </Badge>
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Tipo:</span>
                        <span className="font-medium">{sensor.type}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Valor:</span>
                        <span className="font-medium">{sensor.value} {sensor.unit}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Ubicación:</span>
                        <span className="font-medium">{sensor.location}</span>
                      </div>
                    </div>
                  </Card>
                ))
              ) : (
                <div className="col-span-full text-center py-8 text-muted-foreground">
                  <Wind className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No hay datos de sensores ambientales</p>
                  <p className="text-xs mt-1">Envía datos vía API: POST /api/monitoring/environment-sensor</p>
                </div>
              )}
            </div>

            {environmentData && environmentData.criticalCount > 0 && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded">
                <h4 className="font-semibold text-red-800 mb-2 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Alertas Críticas ({environmentData.criticalCount})
                </h4>
                <ul className="text-sm text-red-700 space-y-1">
                  {environmentData.critical.map((alert: any, idx: number) => (
                    <li key={idx}>• {alert.message || `Sensor ${alert.sensorId} fuera de rango`}</li>
                  ))}
                </ul>
              </div>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

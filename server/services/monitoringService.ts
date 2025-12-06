/**
 * Servicio de Monitoreo ESG en Tiempo Real
 * Recibe y procesa datos de sensores, dispositivos IoT y sistemas externos
 */

import { logger } from '../logger';

const monitoringLogger = logger.service('monitoring');

export interface SolarPanelData {
  panelId: string;
  currentPower: number; // Watts
  voltage: number; // Volts
  current: number; // Amperes
  efficiency: number; // %
  temperature: number; // °C
  timestamp: Date;
}

export interface EnergyMetrics {
  solarProduction: number; // kWh
  gridConsumption: number; // kWh
  totalConsumption: number; // kWh
  solarPercentage: number; // %
  gridPercentage: number; // %
  energyLoss: number; // kWh perdidos
  energyLossValue: number; // $ CLP valorizado
  co2Avoided: number; // kg CO2
  timestamp: Date;
}

export interface ShipmentTracking {
  shipmentId: string;
  currentLocation: {
    lat: number;
    lng: number;
    address?: string;
  };
  speed: number; // km/h
  temperature: number; // °C
  humidity: number; // %
  status: 'in_transit' | 'delivered' | 'delayed' | 'stopped';
  estimatedArrival?: Date;
  timestamp: Date;
}

export interface EnvironmentalSensor {
  sensorId: string;
  type: 'air_quality' | 'noise' | 'water' | 'waste';
  value: number;
  unit: string;
  status: 'normal' | 'warning' | 'critical';
  location: string;
  timestamp: Date;
}

// In-memory storage para datos de monitoreo (en producción usar Redis o DB)
const monitoringData = {
  solarPanels: new Map<string, SolarPanelData>(),
  energyMetrics: [] as EnergyMetrics[],
  shipmentTracking: new Map<string, ShipmentTracking>(),
  environmentalSensors: new Map<string, EnvironmentalSensor>(),
};

/**
 * Precio promedio energía en Chile (CLP/kWh)
 */
const ENERGY_PRICE_CLP = 150; // ~$150 CLP por kWh

/**
 * Factor de emisión de red eléctrica Chile (kg CO2/kWh)
 */
const GRID_EMISSION_FACTOR = 0.42;

/**
 * Registra datos de panel solar
 */
export function registerSolarPanelData(data: Omit<SolarPanelData, 'timestamp'>): SolarPanelData {
  const entry: SolarPanelData = {
    ...data,
    timestamp: new Date(),
  };

  monitoringData.solarPanels.set(data.panelId, entry);
  monitoringLogger.info(`Panel solar ${data.panelId}: ${data.currentPower}W, ${data.efficiency}% eficiencia`);

  return entry;
}

/**
 * Calcula métricas energéticas incluyendo pérdidas
 */
export function calculateEnergyMetrics(
  solarProduction: number, // kWh producidos
  totalConsumption: number, // kWh consumidos
  systemLoss: number = 0.08 // 8% pérdida típica en conversión/transmisión
): EnergyMetrics {
  // Calcular pérdida energética
  const energyLoss = solarProduction * systemLoss;
  const effectiveSolar = solarProduction - energyLoss;

  // Calcular consumo de red
  const gridConsumption = Math.max(0, totalConsumption - effectiveSolar);

  // Calcular porcentajes
  const solarPercentage = totalConsumption > 0 ? (effectiveSolar / totalConsumption) * 100 : 0;
  const gridPercentage = 100 - solarPercentage;

  // Valorizar pérdida energética
  const energyLossValue = energyLoss * ENERGY_PRICE_CLP;

  // Calcular CO2 evitado
  const co2Avoided = effectiveSolar * GRID_EMISSION_FACTOR;

  const metrics: EnergyMetrics = {
    solarProduction,
    gridConsumption,
    totalConsumption,
    solarPercentage,
    gridPercentage,
    energyLoss,
    energyLossValue,
    co2Avoided,
    timestamp: new Date(),
  };

  // Guardar histórico (mantener últimas 1000 entradas)
  monitoringData.energyMetrics.push(metrics);
  if (monitoringData.energyMetrics.length > 1000) {
    monitoringData.energyMetrics.shift();
  }

  monitoringLogger.info(
    `Métricas energéticas: ${solarPercentage.toFixed(1)}% solar, ` +
    `Pérdida: ${energyLoss.toFixed(2)} kWh ($${energyLossValue.toFixed(0)} CLP)`
  );

  return metrics;
}

/**
 * Registra tracking de despacho
 */
export function registerShipmentTracking(data: Omit<ShipmentTracking, 'timestamp'>): ShipmentTracking {
  const entry: ShipmentTracking = {
    ...data,
    timestamp: new Date(),
  };

  monitoringData.shipmentTracking.set(data.shipmentId, entry);
  monitoringLogger.info(
    `Tracking ${data.shipmentId}: ${data.currentLocation.lat},${data.currentLocation.lng} - ${data.status}`
  );

  return entry;
}

/**
 * Registra datos de sensor ambiental
 */
export function registerEnvironmentalSensor(data: Omit<EnvironmentalSensor, 'timestamp'>): EnvironmentalSensor {
  const entry: EnvironmentalSensor = {
    ...data,
    timestamp: new Date(),
  };

  monitoringData.environmentalSensors.set(data.sensorId, entry);

  if (entry.status === 'critical') {
    monitoringLogger.warn(`Sensor ${data.sensorId} CRÍTICO: ${data.value} ${data.unit} en ${data.location}`);
  }

  return entry;
}

/**
 * Obtiene todas las métricas actuales
 */
export function getCurrentMetrics() {
  // Paneles solares
  const solarPanels = Array.from(monitoringData.solarPanels.values());
  const totalSolarPower = solarPanels.reduce((sum, p) => sum + p.currentPower, 0);
  const avgEfficiency = solarPanels.length > 0
    ? solarPanels.reduce((sum, p) => sum + p.efficiency, 0) / solarPanels.length
    : 0;

  // Métricas energéticas recientes
  const recentEnergyMetrics = monitoringData.energyMetrics.slice(-10);
  const latestEnergy = recentEnergyMetrics[recentEnergyMetrics.length - 1];

  // Tracking de despachos
  const activeShipments = Array.from(monitoringData.shipmentTracking.values())
    .filter(s => s.status === 'in_transit');

  // Sensores ambientales
  const sensors = Array.from(monitoringData.environmentalSensors.values());
  const criticalSensors = sensors.filter(s => s.status === 'critical');

  // Calcular pérdidas acumuladas del día
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayMetrics = monitoringData.energyMetrics.filter(
    m => m.timestamp >= today
  );
  const totalEnergyLossToday = todayMetrics.reduce((sum, m) => sum + m.energyLoss, 0);
  const totalLossValueToday = todayMetrics.reduce((sum, m) => sum + m.energyLossValue, 0);

  return {
    solar: {
      panels: solarPanels,
      totalPower: totalSolarPower,
      avgEfficiency,
      panelCount: solarPanels.length,
    },
    energy: {
      latest: latestEnergy,
      history: recentEnergyMetrics,
      dailyLoss: {
        energyLoss: totalEnergyLossToday,
        value: totalLossValueToday,
      },
    },
    shipments: {
      active: activeShipments,
      count: activeShipments.length,
    },
    environment: {
      sensors,
      critical: criticalSensors,
      criticalCount: criticalSensors.length,
    },
    timestamp: new Date(),
  };
}

/**
 * Obtiene histórico de métricas energéticas
 */
export function getEnergyHistory(hours: number = 24) {
  const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
  return monitoringData.energyMetrics.filter(m => m.timestamp >= cutoff);
}

/**
 * Analiza rendimiento de paneles solares
 */
export function analyzeSolarPerformance() {
  const panels = Array.from(monitoringData.solarPanels.values());

  if (panels.length === 0) {
    return {
      status: 'no_data',
      message: 'No hay datos de paneles solares',
    };
  }

  const underperforming = panels.filter(p => p.efficiency < 75);
  const overheating = panels.filter(p => p.temperature > 65);

  const avgEfficiency = panels.reduce((sum, p) => sum + p.efficiency, 0) / panels.length;
  const totalPower = panels.reduce((sum, p) => sum + p.currentPower, 0);

  const issues: string[] = [];
  if (underperforming.length > 0) {
    issues.push(`${underperforming.length} paneles con baja eficiencia (<75%)`);
  }
  if (overheating.length > 0) {
    issues.push(`${overheating.length} paneles sobrecalentados (>65°C)`);
  }

  return {
    status: issues.length === 0 ? 'optimal' : 'needs_attention',
    avgEfficiency,
    totalPower,
    panelCount: panels.length,
    underperforming,
    overheating,
    issues,
    timestamp: new Date(),
  };
}

/**
 * Limpia datos antiguos (ejecutar periódicamente)
 */
export function cleanOldData(hoursToKeep: number = 72) {
  const cutoff = new Date(Date.now() - hoursToKeep * 60 * 60 * 1000);

  // Limpiar métricas energéticas antiguas
  const beforeCount = monitoringData.energyMetrics.length;
  monitoringData.energyMetrics = monitoringData.energyMetrics.filter(
    m => m.timestamp >= cutoff
  );
  const removed = beforeCount - monitoringData.energyMetrics.length;

  if (removed > 0) {
    monitoringLogger.info(`Limpieza de datos: ${removed} métricas antiguas eliminadas`);
  }

  return { removed, remaining: monitoringData.energyMetrics.length };
}

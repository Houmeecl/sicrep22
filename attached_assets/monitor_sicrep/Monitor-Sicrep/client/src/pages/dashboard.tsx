import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { SolarMonitor } from "@/components/widgets/solar-monitor";
import { CameraFeed } from "@/components/widgets/camera-feed";
import { BlockchainMonitor } from "@/components/widgets/blockchain-monitor";
import { CompanySwitcher } from "@/components/widgets/company-switcher";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Activity, 
  Users, 
  AlertCircle, 
  Zap, 
  ThermometerSun, 
  Gauge, 
  TrendingUp,
  Circle,
  Clock,
  MapPin
} from "lucide-react";
import solarFarmImage from "@assets/generated_images/solar_panel_farm.png";

function StatusIndicator({ status, label }: { status: 'nominal' | 'warning' | 'critical', label: string }) {
  const colors = {
    nominal: 'bg-green-500',
    warning: 'bg-yellow-500',
    critical: 'bg-red-500'
  };
  
  return (
    <div className="flex items-center gap-2">
      <div className={`h-3 w-3 rounded-full ${colors[status]} ${status !== 'nominal' ? 'animate-pulse' : ''}`} />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

function MetricPanel({ 
  icon: Icon, 
  label, 
  value, 
  unit, 
  trend, 
  trendValue, 
  color = "primary",
  size = "default"
}: { 
  icon: React.ElementType, 
  label: string, 
  value: string | number, 
  unit?: string, 
  trend?: 'up' | 'down' | 'stable',
  trendValue?: string,
  color?: 'primary' | 'blue' | 'orange' | 'purple' | 'green',
  size?: 'default' | 'large'
}) {
  const colorClasses = {
    primary: 'text-primary border-primary/30 bg-primary/5',
    blue: 'text-blue-500 border-blue-500/30 bg-blue-500/5',
    orange: 'text-orange-500 border-orange-500/30 bg-orange-500/5',
    purple: 'text-purple-500 border-purple-500/30 bg-purple-500/5',
    green: 'text-green-500 border-green-500/30 bg-green-500/5',
  };

  const iconBg = {
    primary: 'bg-primary/20',
    blue: 'bg-blue-500/20',
    orange: 'bg-orange-500/20',
    purple: 'bg-purple-500/20',
    green: 'bg-green-500/20',
  };

  return (
    <Card className={`border-2 ${colorClasses[color]} transition-all hover:scale-[1.02] hover:shadow-lg`} data-testid={`metric-panel-${label.toLowerCase().replace(/\s/g, '-')}`}>
      <CardContent className={`${size === 'large' ? 'p-6' : 'p-4'}`}>
        <div className="flex items-start justify-between">
          <div className={`${iconBg[color]} p-3 rounded-xl`}>
            <Icon className={`${size === 'large' ? 'h-8 w-8' : 'h-6 w-6'} ${colorClasses[color].split(' ')[0]}`} />
          </div>
          {trend && (
            <div className={`flex items-center gap-1 text-xs font-medium ${
              trend === 'up' ? 'text-green-500' : trend === 'down' ? 'text-red-500' : 'text-muted-foreground'
            }`}>
              {trend === 'up' && <TrendingUp className="h-3 w-3" />}
              {trendValue}
            </div>
          )}
        </div>
        <div className="mt-4">
          <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{label}</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className={`${size === 'large' ? 'text-4xl' : 'text-3xl'} font-bold tracking-tight`}>{value}</span>
            {unit && <span className="text-lg text-muted-foreground">{unit}</span>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const currentTime = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const currentDate = new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Control Room Status Bar */}
        <div className="bg-card border-2 border-border rounded-xl p-4 shadow-lg" data-testid="status-bar">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Circle className="h-3 w-3 fill-green-500 text-green-500" />
                <span className="text-sm font-bold uppercase tracking-wider text-green-500">Sistema Operativo</span>
              </div>
              <div className="hidden md:flex items-center gap-4 text-sm text-muted-foreground">
                <StatusIndicator status="nominal" label="Red Eléctrica" />
                <StatusIndicator status="nominal" label="Comunicaciones" />
                <StatusIndicator status="warning" label="Mantenimiento" />
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-2xl font-mono font-bold tracking-wider" data-testid="system-time">{currentTime}</div>
                <div className="text-xs text-muted-foreground capitalize">{currentDate}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Header with Company Switcher */}
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight" data-testid="page-title">Centro de Control</h2>
            <p className="text-muted-foreground flex items-center gap-2 mt-1">
              <MapPin className="h-4 w-4" />
              Monitorización en tiempo real de todas las instalaciones
            </p>
          </div>
          <div className="w-full md:w-[300px]">
            <CompanySwitcher />
          </div>
        </div>

        {/* Primary Metrics Grid - Large Panels */}
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <MetricPanel 
            icon={Zap} 
            label="Generación Total" 
            value="1,842" 
            unit="kW"
            trend="up"
            trendValue="+12.5%"
            color="orange"
            size="large"
          />
          <MetricPanel 
            icon={Gauge} 
            label="Eficiencia Global" 
            value="98.2" 
            unit="%"
            trend="up"
            trendValue="+2.1%"
            color="green"
            size="large"
          />
          <MetricPanel 
            icon={Users} 
            label="Personal Activo" 
            value="24" 
            unit="personas"
            color="blue"
            size="large"
          />
          <MetricPanel 
            icon={AlertCircle} 
            label="Alertas Activas" 
            value="3" 
            unit="total"
            color="orange"
            size="large"
          />
        </div>

        {/* Secondary Metrics Row */}
        <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
          <MetricPanel 
            icon={ThermometerSun} 
            label="Temperatura" 
            value="32" 
            unit="°C"
            color="orange"
          />
          <MetricPanel 
            icon={Activity} 
            label="CO₂ Ahorrado" 
            value="1,240" 
            unit="kg"
            trend="up"
            trendValue="+8%"
            color="green"
          />
          <MetricPanel 
            icon={Clock} 
            label="Tiempo Activo" 
            value="99.8" 
            unit="%"
            color="primary"
          />
          <MetricPanel 
            icon={Zap} 
            label="Almacenamiento" 
            value="92" 
            unit="%"
            color="blue"
          />
        </div>

        {/* Main Monitoring Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <SolarMonitor />
          </div>
          <div className="lg:col-span-1">
            <CameraFeed />
          </div>
        </div>

        {/* Blockchain Monitoring Panel */}
        <div className="grid grid-cols-1 gap-6">
          <BlockchainMonitor />
        </div>

        {/* Plant Overview Section */}
        <Card className="overflow-hidden border-2 shadow-xl" data-testid="plant-overview">
          <div className="relative h-[350px] w-full">
            <img 
              src={solarFarmImage} 
              alt="Vista de la Planta Solar" 
              className="absolute inset-0 w-full h-full object-cover brightness-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent">
              {/* Top overlay info */}
              <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                <div className="bg-black/60 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/20">
                  <div className="flex items-center gap-2">
                    <Circle className="h-2 w-2 fill-green-500 text-green-500" />
                    <span className="text-white text-sm font-medium">Estado: Nominal</span>
                  </div>
                </div>
                <div className="bg-black/60 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/20 font-mono text-white text-sm">
                  Última actualización: hace 5 min
                </div>
              </div>

              {/* Bottom overlay info */}
              <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between">
                <div className="text-white">
                  <h3 className="text-2xl font-bold">Planta Solar Norte - Sector 4</h3>
                  <p className="text-white/80 mt-1">4,200 paneles activos • Capacidad: 2.5 MW</p>
                </div>
                <div className="flex gap-3">
                  <Button variant="outline" className="bg-white/10 border-white/30 text-white hover:bg-white/20" data-testid="button-view-sector">
                    Ver Detalles del Sector
                  </Button>
                  <Button className="bg-primary text-primary-foreground" data-testid="button-full-map">
                    Mapa Completo
                  </Button>
                </div>
              </div>
            </div>
            
            {/* Interactive Status Dots */}
            <div className="absolute top-1/3 left-1/4">
              <div className="h-5 w-5 bg-green-500 rounded-full border-2 border-white animate-ping absolute" />
              <div className="h-5 w-5 bg-green-500 rounded-full border-2 border-white relative" />
            </div>
            
            <div className="absolute top-1/2 left-1/2">
              <div className="h-5 w-5 bg-green-500 rounded-full border-2 border-white animate-ping absolute" />
              <div className="h-5 w-5 bg-green-500 rounded-full border-2 border-white relative" />
            </div>
            
            <div className="absolute bottom-1/3 right-1/3">
              <div className="h-5 w-5 bg-yellow-500 rounded-full border-2 border-white" />
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EnhancedKPICard } from "@/components/ui/enhanced-kpi-card";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Leaf, Droplet, Zap, TrendingUp, Recycle, TreePine, Factory } from "lucide-react";
import { 
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import { useQuery } from "@tanstack/react-query";

export default function ESG() {
  const { data: metricsData = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/esg-metrics"],
  });

  const latestMetric = metricsData[metricsData.length - 1];
  
  const sparklineDataCO2 = metricsData.slice(-10).map(m => ({ 
    value: parseFloat(m.co2Avoided) 
  }));
  
  const sparklineDataRecycle = metricsData.slice(-10).map(m => ({ 
    value: parseFloat(m.recyclabilityRate) 
  }));
  
  const sparklineDataWater = metricsData.slice(-10).map(m => ({ 
    value: parseFloat(m.waterConserved) 
  }));
  
  const sparklineDataEnergy = metricsData.slice(-10).map(m => ({ 
    value: parseFloat(m.renewableEnergyPercent) 
  }));

  const chartData = metricsData.map((m: any) => ({
    month: m.month.slice(5),
    reciclaje: parseFloat(m.recyclabilityRate),
    emisiones: parseFloat(m.co2Avoided),
    agua: parseFloat(m.waterConserved) / 1000,
    energia: parseFloat(m.renewableEnergyPercent),
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border bg-card p-3 shadow-lg">
          <p className="text-sm font-medium mb-2">Mes {label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <div 
                className="h-3 w-3 rounded-full" 
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-muted-foreground">{entry.name}:</span>
              <span className="font-medium">{entry.value.toFixed(1)}{entry.unit || ''}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Métricas ESG</h1>
          <p className="text-muted-foreground">
            Indicadores de sostenibilidad y cumplimiento ambiental para minería
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-shimmer" data-testid={`skeleton-card-${i}`}>
              <CardHeader className="pb-2">
                <div className="h-4 w-24 bg-muted rounded" />
              </CardHeader>
              <CardContent>
                <div className="h-8 w-32 bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">Métricas ESG</h1>
          <p className="text-muted-foreground">
            Indicadores de sostenibilidad y cumplimiento ambiental para minería
          </p>
        </div>
        {latestMetric && (
          <Badge variant="default" className="text-sm px-4 py-2" data-testid="badge-esg-score">
            ESG Score: 8.7/10
          </Badge>
        )}
      </div>
      
      {latestMetric ? (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <EnhancedKPICard
              title="CO₂ Evitado"
              value={`${parseFloat(latestMetric.co2Avoided).toFixed(0)} ton`}
              change="+18% vs mes anterior"
              trend="up"
              icon={<Leaf className="w-5 h-5" />}
              subtitle="Emisiones reducidas"
              sparklineData={sparklineDataCO2}
              variant="gradient-success"
            />
            <EnhancedKPICard
              title="Tasa de Reciclaje"
              value={`${parseFloat(latestMetric.recyclabilityRate).toFixed(1)}%`}
              change="Meta: 90%"
              trend="up"
              icon={<Recycle className="w-5 h-5" />}
              subtitle="Material recuperado"
              sparklineData={sparklineDataRecycle}
              variant="gradient-primary"
            />
            <EnhancedKPICard
              title="Agua Conservada"
              value={`${parseFloat(latestMetric.waterConserved).toFixed(0)} L`}
              change="+12% vs mes anterior"
              trend="up"
              icon={<Droplet className="w-5 h-5" />}
              subtitle="Ahorro hídrico"
              sparklineData={sparklineDataWater}
              variant="gradient-primary"
            />
            <EnhancedKPICard
              title="Energía Renovable"
              value={`${parseFloat(latestMetric.renewableEnergyPercent).toFixed(0)}%`}
              change="Meta: 75% para 2026"
              trend="neutral"
              icon={<Zap className="w-5 h-5" />}
              subtitle="Fuentes limpias"
              sparklineData={sparklineDataEnergy}
              variant="gradient-warning"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2 animate-fade-in">
              <CardHeader>
                <CardTitle>Tendencia Ambiental - Sector Minería</CardTitle>
                <CardDescription>
                  Evolución de indicadores ESG en los últimos meses
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorReciclaje" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0.1}/>
                      </linearGradient>
                      <linearGradient id="colorEmisiones" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" opacity={0.3} />
                    <XAxis 
                      dataKey="month" 
                      className="text-xs"
                      tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <YAxis 
                      className="text-xs"
                      tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend 
                      wrapperStyle={{ paddingTop: '20px' }}
                      iconType="circle"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="reciclaje" 
                      stroke="hsl(var(--chart-1))" 
                      fillOpacity={1} 
                      fill="url(#colorReciclaje)" 
                      name="% Reciclaje"
                      strokeWidth={2}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="emisiones" 
                      stroke="hsl(var(--chart-2))" 
                      fillOpacity={1} 
                      fill="url(#colorEmisiones)" 
                      name="CO₂ Evitado (ton)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="animate-fade-in">
              <CardHeader>
                <CardTitle>Objetivos ESG 2025</CardTitle>
                <CardDescription>
                  Progreso hacia metas anuales
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col items-center">
                  <ProgressRing
                    value={parseFloat(latestMetric.recyclabilityRate)}
                    max={100}
                    size={140}
                    strokeWidth={12}
                    label="Reciclaje"
                    variant="success"
                  />
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    Meta: 90% materiales reciclados
                  </p>
                </div>

                <div className="flex flex-col items-center">
                  <ProgressRing
                    value={parseFloat(latestMetric.renewableEnergyPercent)}
                    max={100}
                    size={140}
                    strokeWidth={12}
                    label="Energía Limpia"
                    variant="warning"
                  />
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    Meta: 75% energía renovable
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card className="animate-fade-in">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Droplet className="h-5 w-5 text-chart-5" />
                  Conservación de Agua
                </CardTitle>
                <CardDescription>
                  Litros ahorrados por mes (en miles)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" opacity={0.3} />
                    <XAxis 
                      dataKey="month" 
                      className="text-xs"
                      tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <YAxis 
                      className="text-xs"
                      tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar 
                      dataKey="agua" 
                      fill="hsl(var(--chart-5))" 
                      name="Agua (miles L)" 
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="animate-fade-in">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Factory className="h-5 w-5 text-chart-3" />
                  Impacto por Material
                </CardTitle>
                <CardDescription>
                  Distribución de reducción de emisiones
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Metales</span>
                      <span className="font-medium">90% reducción</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-green-500 to-green-600 transition-all"
                        style={{ width: '90%' }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Plásticos</span>
                      <span className="font-medium">65% reducción</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all"
                        style={{ width: '65%' }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Papel/Cartón</span>
                      <span className="font-medium">42% reducción</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-amber-500 to-amber-600 transition-all"
                        style={{ width: '42%' }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Vidrio</span>
                      <span className="font-medium">33% reducción</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-purple-500 to-purple-600 transition-all"
                        style={{ width: '33%' }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                    <p className="text-xs text-muted-foreground">
                      <TreePine className="h-4 w-4 inline mr-1" />
                      El sector minero muestra reducción del 90% en metales reciclados,
                      cumpliendo Law 20.920 para REP
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Leaf className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No hay datos de métricas ESG disponibles</p>
            <p className="text-sm mt-2">Los datos se generarán automáticamente con las certificaciones</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

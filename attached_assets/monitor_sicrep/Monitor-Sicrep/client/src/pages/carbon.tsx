import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { 
  Leaf, 
  Factory, 
  Truck, 
  Zap,
  TrendingDown,
  Target,
  Wind,
  TreePine,
  Building2,
  Flame
} from "lucide-react";
import { cn } from "@/lib/utils";

const carbonSummary = {
  totalEmissions: 1250,
  totalOffset: 890,
  netEmissions: 360,
  reductionTarget: 500,
  reductionProgress: 72,
};

const emissionsByScope = [
  { name: "Alcance 1", value: 320, description: "Emisiones directas", color: "#ef4444" },
  { name: "Alcance 2", value: 480, description: "Electricidad", color: "#f97316" },
  { name: "Alcance 3", value: 450, description: "Cadena de valor", color: "#eab308" },
];

const emissionSources = [
  { source: "Electricidad", emissions: 480, icon: Zap, color: "text-yellow-500", scope: 2 },
  { source: "Transporte", emissions: 180, icon: Truck, color: "text-blue-500", scope: 1 },
  { source: "Procesos Industriales", emissions: 140, icon: Factory, color: "text-gray-500", scope: 1 },
  { source: "Calefacción", emissions: 120, icon: Flame, color: "text-orange-500", scope: 1 },
  { source: "Proveedores", emissions: 250, icon: Building2, color: "text-purple-500", scope: 3 },
  { source: "Distribución", emissions: 80, icon: Truck, color: "text-teal-500", scope: 3 },
];

const offsetProjects = [
  { name: "Reforestación Amazonas", offset: 320, type: "Naturaleza", status: "active" },
  { name: "Energía Eólica", offset: 250, type: "Renovable", status: "active" },
  { name: "Captura Directa CO2", offset: 180, type: "Tecnología", status: "active" },
  { name: "Conservación Bosques", offset: 140, type: "Naturaleza", status: "pending" },
];

const monthlyData = [
  { month: "Ene", emissions: 145, offset: 85, net: 60 },
  { month: "Feb", emissions: 138, offset: 90, net: 48 },
  { month: "Mar", emissions: 152, offset: 95, net: 57 },
  { month: "Abr", emissions: 141, offset: 100, net: 41 },
  { month: "May", emissions: 135, offset: 105, net: 30 },
  { month: "Jun", emissions: 128, offset: 110, net: 18 },
];

const yearlyTrend = [
  { year: "2020", emissions: 2100, offset: 400 },
  { year: "2021", emissions: 1850, offset: 550 },
  { year: "2022", emissions: 1620, offset: 720 },
  { year: "2023", emissions: 1420, offset: 850 },
  { year: "2024", emissions: 1250, offset: 890 },
];

function ScopeCard({ scope, emissions, description, color, percentage }: { 
  scope: string; 
  emissions: number;
  description: string;
  color: string;
  percentage: number;
}) {
  return (
    <Card className="shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">{scope}</CardTitle>
          <Badge variant="outline" style={{ backgroundColor: `${color}20`, borderColor: color, color }}>
            {percentage.toFixed(0)}%
          </Badge>
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{emissions} <span className="text-sm font-normal text-muted-foreground">tCO₂e</span></div>
        <Progress value={percentage} className="h-2 mt-3" style={{ '--progress-color': color } as React.CSSProperties} />
      </CardContent>
    </Card>
  );
}

export default function CarbonPage() {
  const totalEmissions = emissionsByScope.reduce((sum, s) => sum + s.value, 0);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Leaf className="h-6 w-6 text-green-500" />
              Huella de Carbono
            </h2>
            <p className="text-muted-foreground">Monitoreo de emisiones y compensaciones de CO₂.</p>
          </div>
          <div className="flex gap-2">
            <Badge variant="outline" className="text-sm px-3 py-1.5 bg-red-500/10 border-red-500/20 text-red-600">
              <Factory className="h-4 w-4 mr-1" />
              {carbonSummary.totalEmissions} tCO₂e emitidos
            </Badge>
            <Badge variant="outline" className="text-sm px-3 py-1.5 bg-green-500/10 border-green-500/20 text-green-600">
              <TreePine className="h-4 w-4 mr-1" />
              {carbonSummary.totalOffset} tCO₂e compensados
            </Badge>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="shadow-sm border-l-4 border-l-red-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Emisiones Totales</CardTitle>
              <Factory className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{carbonSummary.totalEmissions}</div>
              <p className="text-xs text-muted-foreground">tCO₂e este año</p>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-l-4 border-l-green-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Compensaciones</CardTitle>
              <TreePine className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{carbonSummary.totalOffset}</div>
              <p className="text-xs text-muted-foreground">tCO₂e compensados</p>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-l-4 border-l-blue-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Emisiones Netas</CardTitle>
              <Wind className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{carbonSummary.netEmissions}</div>
              <p className="text-xs text-muted-foreground">tCO₂e pendientes</p>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-l-4 border-l-purple-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Meta de Reducción</CardTitle>
              <Target className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{carbonSummary.reductionProgress}%</div>
              <p className="text-xs text-muted-foreground">del objetivo anual</p>
              <Progress value={carbonSummary.reductionProgress} className="h-2 mt-2" />
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {emissionsByScope.map((scope, i) => (
            <ScopeCard 
              key={i}
              scope={scope.name}
              emissions={scope.value}
              description={scope.description}
              color={scope.color}
              percentage={(scope.value / totalEmissions) * 100}
            />
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingDown className="h-5 w-5 text-green-500" />
                Evolución Mensual
              </CardTitle>
              <CardDescription>Emisiones vs compensaciones mensuales</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyData}>
                    <defs>
                      <linearGradient id="colorEmissions" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorOffset" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="month" 
                      axisLine={false} 
                      tickLine={false}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--popover))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                    <Area 
                      type="monotone" 
                      dataKey="emissions" 
                      name="Emisiones"
                      stroke="#ef4444" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#colorEmissions)" 
                    />
                    <Area 
                      type="monotone" 
                      dataKey="offset" 
                      name="Compensaciones"
                      stroke="#22c55e" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#colorOffset)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Factory className="h-5 w-5 text-primary" />
                Distribución por Alcance
              </CardTitle>
              <CardDescription>Emisiones según protocolo GHG</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={emissionsByScope}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {emissionsByScope.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--popover))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                      formatter={(value: number) => [`${value} tCO₂e`, '']}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="sources" className="space-y-4">
          <TabsList>
            <TabsTrigger value="sources" data-testid="tab-sources">Fuentes de Emisión</TabsTrigger>
            <TabsTrigger value="offsets" data-testid="tab-offsets">Proyectos de Compensación</TabsTrigger>
            <TabsTrigger value="trend" data-testid="tab-trend">Tendencia Anual</TabsTrigger>
          </TabsList>

          <TabsContent value="sources">
            <Card>
              <CardHeader>
                <CardTitle>Desglose de Emisiones por Fuente</CardTitle>
                <CardDescription>Principales fuentes de emisiones de CO₂</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {emissionSources.map((source, i) => (
                    <div 
                      key={i} 
                      className="flex items-center gap-4 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                      data-testid={`source-${source.source.toLowerCase().replace(/\s/g, '-')}`}
                    >
                      <div className={cn("p-2 rounded-lg bg-background", source.color)}>
                        <source.icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium">{source.source}</span>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              Alcance {source.scope}
                            </Badge>
                            <span className="font-bold">{source.emissions} tCO₂e</span>
                          </div>
                        </div>
                        <Progress value={(source.emissions / carbonSummary.totalEmissions) * 100} className="h-2" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="offsets">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TreePine className="h-5 w-5 text-green-500" />
                  Proyectos de Compensación de Carbono
                </CardTitle>
                <CardDescription>Iniciativas activas para neutralizar emisiones</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  {offsetProjects.map((project, i) => (
                    <Card key={i} className="bg-muted/30" data-testid={`offset-project-${i}`}>
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-base">{project.name}</CardTitle>
                          <Badge variant={project.status === "active" ? "default" : "secondary"}>
                            {project.status === "active" ? "Activo" : "Pendiente"}
                          </Badge>
                        </div>
                        <CardDescription>{project.type}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">CO₂ compensado:</span>
                          <span className="text-xl font-bold text-green-600">{project.offset} tCO₂e</span>
                        </div>
                        <Progress 
                          value={(project.offset / carbonSummary.totalOffset) * 100} 
                          className="h-2 mt-3" 
                        />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trend">
            <Card>
              <CardHeader>
                <CardTitle>Tendencia Anual de Emisiones</CardTitle>
                <CardDescription>Evolución histórica de emisiones y compensaciones</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={yearlyTrend}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis 
                        dataKey="year" 
                        axisLine={false} 
                        tickLine={false}
                        tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false}
                        tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--popover))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                        formatter={(value: number) => [`${value} tCO₂e`, '']}
                      />
                      <Legend />
                      <Bar dataKey="emissions" name="Emisiones" fill="#ef4444" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="offset" name="Compensaciones" fill="#22c55e" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

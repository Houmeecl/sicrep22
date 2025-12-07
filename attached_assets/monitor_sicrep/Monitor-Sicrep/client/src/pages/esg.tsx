import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { 
  Leaf, 
  Users, 
  Building2, 
  TrendingUp, 
  Target,
  Award,
  Shield,
  Scale,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { cn } from "@/lib/utils";

const esgScores = {
  environmental: 85,
  social: 78,
  governance: 92,
  overall: 85,
};

const environmentalMetrics = [
  { name: "Emisiones CO2", value: 92, target: 100, unit: "% reducción", status: "on-track" },
  { name: "Energía Renovable", value: 87, target: 100, unit: "% uso", status: "on-track" },
  { name: "Reciclaje", value: 75, target: 90, unit: "% materiales", status: "warning" },
  { name: "Consumo Agua", value: 68, target: 80, unit: "% eficiencia", status: "warning" },
  { name: "Biodiversidad", value: 95, target: 100, unit: "% protegido", status: "on-track" },
];

const socialMetrics = [
  { name: "Seguridad Laboral", value: 98, target: 100, unit: "% cumplimiento", status: "on-track" },
  { name: "Diversidad", value: 65, target: 50, unit: "% objetivo", status: "exceeded" },
  { name: "Capacitación", value: 82, target: 90, unit: "horas/empleado", status: "on-track" },
  { name: "Satisfacción", value: 78, target: 80, unit: "% empleados", status: "warning" },
  { name: "Comunidad", value: 88, target: 85, unit: "% inversión", status: "exceeded" },
];

const governanceMetrics = [
  { name: "Transparencia", value: 95, target: 100, unit: "% reportes", status: "on-track" },
  { name: "Ética", value: 100, target: 100, unit: "% cumplimiento", status: "on-track" },
  { name: "Anti-corrupción", value: 100, target: 100, unit: "% políticas", status: "on-track" },
  { name: "Junta Diversa", value: 78, target: 50, unit: "% independientes", status: "exceeded" },
  { name: "Ciberseguridad", value: 88, target: 95, unit: "% protección", status: "warning" },
];

const radarData = [
  { subject: "Ambiental", A: 85, fullMark: 100 },
  { subject: "Social", A: 78, fullMark: 100 },
  { subject: "Gobernanza", A: 92, fullMark: 100 },
  { subject: "Ética", A: 95, fullMark: 100 },
  { subject: "Innovación", A: 80, fullMark: 100 },
  { subject: "Transparencia", A: 88, fullMark: 100 },
];

const monthlyProgress = [
  { month: "Ene", environmental: 78, social: 72, governance: 88 },
  { month: "Feb", environmental: 80, social: 74, governance: 89 },
  { month: "Mar", environmental: 82, social: 75, governance: 90 },
  { month: "Abr", environmental: 83, social: 76, governance: 90 },
  { month: "May", environmental: 84, social: 77, governance: 91 },
  { month: "Jun", environmental: 85, social: 78, governance: 92 },
];

const pieData = [
  { name: "Ambiental", value: 35, color: "#22c55e" },
  { name: "Social", value: 30, color: "#3b82f6" },
  { name: "Gobernanza", value: 35, color: "#8b5cf6" },
];

function ScoreCard({ title, score, icon: Icon, color, description }: { 
  title: string; 
  score: number; 
  icon: React.ElementType; 
  color: string;
  description: string;
}) {
  const getScoreLabel = (score: number) => {
    if (score >= 90) return { label: "Excelente", variant: "default" as const };
    if (score >= 75) return { label: "Bueno", variant: "secondary" as const };
    if (score >= 60) return { label: "Regular", variant: "outline" as const };
    return { label: "Mejorable", variant: "destructive" as const };
  };

  const scoreInfo = getScoreLabel(score);

  return (
    <Card className={cn("shadow-sm hover:shadow-md transition-shadow border-l-4", color)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-5 w-5 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <div className="text-3xl font-bold">{score}</div>
          <span className="text-sm text-muted-foreground">/ 100</span>
        </div>
        <Badge variant={scoreInfo.variant} className="mt-2">
          {scoreInfo.label}
        </Badge>
        <p className="text-xs text-muted-foreground mt-2">{description}</p>
        <Progress value={score} className="h-2 mt-3" />
      </CardContent>
    </Card>
  );
}

function MetricRow({ metric }: { metric: typeof environmentalMetrics[0] }) {
  const statusConfig = {
    "on-track": { icon: CheckCircle2, color: "text-green-500", bg: "bg-green-500" },
    "warning": { icon: AlertCircle, color: "text-yellow-500", bg: "bg-yellow-500" },
    "exceeded": { icon: Award, color: "text-blue-500", bg: "bg-blue-500" },
    "off-track": { icon: AlertCircle, color: "text-red-500", bg: "bg-red-500" },
  };

  const config = statusConfig[metric.status as keyof typeof statusConfig] || statusConfig["on-track"];
  const StatusIcon = config.icon;
  const progress = Math.min((metric.value / metric.target) * 100, 100);

  return (
    <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors" data-testid={`metric-${metric.name.toLowerCase().replace(/\s/g, '-')}`}>
      <div className={cn("h-2 w-2 rounded-full", config.bg)} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <span className="font-medium text-sm truncate">{metric.name}</span>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold">{metric.value}</span>
            <span className="text-xs text-muted-foreground">/ {metric.target} {metric.unit}</span>
          </div>
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>
      <StatusIcon className={cn("h-4 w-4 flex-shrink-0", config.color)} />
    </div>
  );
}

export default function ESGPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Scale className="h-6 w-6 text-primary" />
              Indicadores ESG
            </h2>
            <p className="text-muted-foreground">Métricas ambientales, sociales y de gobernanza.</p>
          </div>
          <Badge variant="outline" className="text-lg px-4 py-2 bg-primary/10 border-primary/20">
            <Award className="h-5 w-5 mr-2 text-primary" />
            Puntuación Global: {esgScores.overall}/100
          </Badge>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <ScoreCard 
            title="Ambiental (E)" 
            score={esgScores.environmental} 
            icon={Leaf}
            color="border-l-green-500"
            description="Impacto en medio ambiente"
          />
          <ScoreCard 
            title="Social (S)" 
            score={esgScores.social} 
            icon={Users}
            color="border-l-blue-500"
            description="Responsabilidad social"
          />
          <ScoreCard 
            title="Gobernanza (G)" 
            score={esgScores.governance} 
            icon={Building2}
            color="border-l-purple-500"
            description="Ética y transparencia"
          />
          <ScoreCard 
            title="Puntuación Total" 
            score={esgScores.overall} 
            icon={Target}
            color="border-l-primary"
            description="Media ponderada ESG"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Perfil ESG
              </CardTitle>
              <CardDescription>Evaluación multidimensional de sostenibilidad</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="hsl(var(--border))" />
                    <PolarAngleAxis 
                      dataKey="subject" 
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    />
                    <PolarRadiusAxis 
                      angle={30} 
                      domain={[0, 100]} 
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                    />
                    <Radar
                      name="Puntuación"
                      dataKey="A"
                      stroke="hsl(var(--primary))"
                      fill="hsl(var(--primary))"
                      fillOpacity={0.3}
                      strokeWidth={2}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Evolución Mensual
              </CardTitle>
              <CardDescription>Progreso de indicadores ESG en el tiempo</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyProgress}>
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
                      domain={[0, 100]}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--popover))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                    <Bar dataKey="environmental" name="Ambiental" fill="#22c55e" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="social" name="Social" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="governance" name="Gobernanza" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="environmental" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="environmental" className="flex items-center gap-2" data-testid="tab-environmental">
              <Leaf className="h-4 w-4" />
              Ambiental
            </TabsTrigger>
            <TabsTrigger value="social" className="flex items-center gap-2" data-testid="tab-social">
              <Users className="h-4 w-4" />
              Social
            </TabsTrigger>
            <TabsTrigger value="governance" className="flex items-center gap-2" data-testid="tab-governance">
              <Building2 className="h-4 w-4" />
              Gobernanza
            </TabsTrigger>
          </TabsList>

          <TabsContent value="environmental">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Leaf className="h-5 w-5 text-green-500" />
                  Métricas Ambientales
                </CardTitle>
                <CardDescription>Indicadores de impacto ambiental y sostenibilidad</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {environmentalMetrics.map((metric, i) => (
                  <MetricRow key={i} metric={metric} />
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="social">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-500" />
                  Métricas Sociales
                </CardTitle>
                <CardDescription>Indicadores de responsabilidad social corporativa</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {socialMetrics.map((metric, i) => (
                  <MetricRow key={i} metric={metric} />
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="governance">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-purple-500" />
                  Métricas de Gobernanza
                </CardTitle>
                <CardDescription>Indicadores de ética y gobierno corporativo</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {governanceMetrics.map((metric, i) => (
                  <MetricRow key={i} metric={metric} />
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

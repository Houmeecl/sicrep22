import { MonitorLayout } from "@/components/layout/monitor-layout";
import { BlockchainMonitor } from "@/components/widgets/blockchain-monitor";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Link2, 
  Circle, 
  Activity,
  Hash,
  Cpu,
  Leaf
} from "lucide-react";

export default function MonitorBlockchain() {
  return (
    <MonitorLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Link2 className="h-6 w-6 text-purple-500" />
              Monitor Blockchain
            </h2>
            <p className="text-muted-foreground">Red de creditos de carbono en Polygon.</p>
          </div>
          <div className="flex gap-2">
            <Badge variant="outline" className="bg-green-500/10 border-green-500/20 text-green-600">
              <Circle className="h-2 w-2 fill-green-500 mr-2" />
              SINCRONIZADO
            </Badge>
            <Badge variant="outline" className="font-mono">
              Bloque #18,542,367
            </Badge>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="shadow-sm border-l-4 border-l-purple-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Altura del Bloque</CardTitle>
              <Hash className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono">18,542,367</div>
              <p className="text-xs text-muted-foreground">ultimo bloque sincronizado</p>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-l-4 border-l-blue-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">TPS Actual</CardTitle>
              <Activity className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">2,847</div>
              <p className="text-xs text-green-500">+15% vs promedio</p>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-l-4 border-l-orange-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Gas Promedio</CardTitle>
              <Cpu className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">45 Gwei</div>
              <p className="text-xs text-muted-foreground">costo de transaccion</p>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-l-4 border-l-green-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tokens CRBN</CardTitle>
              <Leaf className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1.2M</div>
              <p className="text-xs text-muted-foreground">en circulacion</p>
            </CardContent>
          </Card>
        </div>

        <BlockchainMonitor />

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Contratos Inteligentes</CardTitle>
              <CardDescription>Contratos desplegados en la red SICREP</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <div className="font-medium">CarbonCreditToken</div>
                    <div className="text-xs text-muted-foreground font-mono">0x742d...8f3a</div>
                  </div>
                  <Badge variant="default">Activo</Badge>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <div className="font-medium">TraceabilityRegistry</div>
                    <div className="text-xs text-muted-foreground font-mono">0x9a1c...4e7b</div>
                  </div>
                  <Badge variant="default">Activo</Badge>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <div className="font-medium">ESGValidator</div>
                    <div className="text-xs text-muted-foreground font-mono">0x3f8e...2c9d</div>
                  </div>
                  <Badge variant="default">Activo</Badge>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <div className="font-medium">OffsetBridge</div>
                    <div className="text-xs text-muted-foreground font-mono">0x6b2a...7f1e</div>
                  </div>
                  <Badge variant="secondary">Pausado</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Estadisticas de Red</CardTitle>
              <CardDescription>Metricas de rendimiento de la blockchain</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Tiempo de bloque</span>
                  <span className="font-bold">2.1 segundos</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Transacciones pendientes</span>
                  <span className="font-bold">23</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Nodos validadores</span>
                  <span className="font-bold">100</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Uptime de red</span>
                  <span className="font-bold text-green-500">99.99%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Volumen 24h</span>
                  <span className="font-bold">$2.4M</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MonitorLayout>
  );
}

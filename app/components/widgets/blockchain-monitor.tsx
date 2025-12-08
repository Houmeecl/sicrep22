"use client";

import { useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Progress } from "@/app/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid
} from "recharts";
import { 
  Link2, 
  Maximize2, 
  Minimize2, 
  Circle, 
  ArrowUpRight, 
  ArrowDownLeft,
  Clock,
  Hash,
  Cpu,
  Leaf,
  FileCode,
  Activity,
  CheckCircle2,
  Timer,
  AlertTriangle,
  ExternalLink
} from "lucide-react";
import { useFullscreen } from "@/app/hooks/use-fullscreen";
import { openStandaloneWindow } from "@/app/lib/window-utils";

const transactionData = [
  { time: "00:00", transactions: 124, gasPrice: 45 },
  { time: "04:00", transactions: 89, gasPrice: 32 },
  { time: "08:00", transactions: 256, gasPrice: 68 },
  { time: "12:00", transactions: 342, gasPrice: 85 },
  { time: "16:00", transactions: 198, gasPrice: 52 },
  { time: "20:00", transactions: 167, gasPrice: 48 },
  { time: "24:00", transactions: 145, gasPrice: 42 },
];

const recentTransactions = [
  { id: "0x8a7f...3c2d", type: "mint", amount: "500", asset: "CRBN", status: "confirmed", time: "hace 2 min" },
  { id: "0x2b9e...f8a1", type: "transfer", amount: "1,200", asset: "CRBN", status: "confirmed", time: "hace 5 min" },
  { id: "0x4d6c...1e7b", type: "burn", amount: "250", asset: "CRBN", status: "pending", time: "hace 8 min" },
  { id: "0x9f3a...4c8d", type: "mint", amount: "750", asset: "CRBN", status: "confirmed", time: "hace 12 min" },
  { id: "0x1c5e...9a2f", type: "transfer", amount: "3,400", asset: "CRBN", status: "pending", time: "hace 15 min" },
];

const smartContracts = [
  { name: "CarbonCreditToken", address: "0x742d...8f3a", calls24h: 1247, status: "active" },
  { name: "TraceabilityRegistry", address: "0x9a1c...4e7b", calls24h: 856, status: "active" },
  { name: "ESGValidator", address: "0x3f8e...2c9d", calls24h: 423, status: "active" },
  { name: "OffsetBridge", address: "0x6b2a...7f1e", calls24h: 189, status: "paused" },
];

interface BlockchainMonitorProps {
  standalone?: boolean;
}

export function BlockchainMonitor({ standalone = false }: BlockchainMonitorProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const { isFullscreen, toggleFullscreen } = useFullscreen(panelRef);
  const [activeTab, setActiveTab] = useState("overview");

  const isLargeView = standalone || isFullscreen;

  return (
    <div 
      ref={panelRef} 
      className={standalone ? "bg-background min-h-screen p-4" : isFullscreen ? "bg-background h-screen w-screen overflow-auto p-4" : ""}
    >
      <Card 
        className={`overflow-hidden border-2 shadow-xl bg-gradient-to-br from-card to-card/80 flex flex-col ${standalone ? "h-[calc(100vh-2rem)]" : isFullscreen ? "h-full" : ""}`} 
        data-testid={standalone ? "standalone-blockchain-panel" : "blockchain-monitor-panel"}
      >
        <CardHeader className="flex flex-row items-center justify-between pb-2 border-b">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <div className={`bg-purple-500/20 rounded-lg ${isLargeView ? "p-3" : "p-2"}`}>
                <Link2 className={`text-purple-500 ${isLargeView ? "h-8 w-8" : "h-6 w-6"}`} />
              </div>
              <div>
                <CardTitle className={`font-bold flex items-center gap-2 ${isLargeView ? "text-2xl" : "text-xl"}`}>
                  Monitoreo Blockchain
                  <div className="flex items-center gap-1 ml-2">
                    <Circle className="h-2 w-2 fill-green-500 text-green-500" />
                    <span className={`text-green-500 font-normal ${isLargeView ? "text-sm" : "text-xs"}`}>SINCRONIZADO</span>
                  </div>
                </CardTitle>
                <CardDescription className={isLargeView ? "text-base" : ""}>Red de Creditos de Carbono - Polygon</CardDescription>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={`font-mono ${isLargeView ? "text-sm px-3 py-1" : "text-xs"}`} data-testid="badge-block-height">
              Bloque #18,542,367
            </Badge>
            {!standalone && (
              <>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8" 
                  onClick={() => openStandaloneWindow('/monitor/blockchain', 'SICREP - Blockchain')}
                  title="Abrir en ventana nueva"
                  data-testid="button-popout-blockchain"
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8" 
                  onClick={toggleFullscreen}
                  data-testid="button-fullscreen-blockchain"
                >
                  {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                </Button>
              </>
            )}
          </div>
        </CardHeader>
        <CardContent className={`p-6 ${standalone ? "flex-1 min-h-0 overflow-auto" : isFullscreen ? "flex flex-col h-[calc(100%-80px)]" : ""}`}>
          <Tabs value={activeTab} onValueChange={setActiveTab} className={`w-full ${standalone ? "h-full flex flex-col" : ""}`}>
            <TabsList className="grid w-full grid-cols-4 mb-6">
              <TabsTrigger value="overview" className={isLargeView ? "text-base" : ""} data-testid="tab-overview">General</TabsTrigger>
              <TabsTrigger value="transactions" className={isLargeView ? "text-base" : ""} data-testid="tab-transactions">Transacciones</TabsTrigger>
              <TabsTrigger value="contracts" className={isLargeView ? "text-base" : ""} data-testid="tab-contracts">Contratos</TabsTrigger>
              <TabsTrigger value="carbon" className={isLargeView ? "text-base" : ""} data-testid="tab-carbon">Creditos</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className={`space-y-6 ${standalone ? "flex-1" : ""}`}>
              <div className={`grid grid-cols-2 lg:grid-cols-4 ${isLargeView ? "gap-6" : "gap-4"}`}>
                <div className={`rounded-xl bg-purple-500/10 border-2 border-purple-500/30 transition-all hover:border-purple-500/50 ${isLargeView ? "p-5" : "p-4"}`}>
                  <div className={`flex items-center gap-2 text-purple-600 ${isLargeView ? "mb-3" : "mb-2"}`}>
                    <Hash className={isLargeView ? "h-5 w-5" : "h-4 w-4"} />
                    <span className={`font-bold uppercase tracking-wider ${isLargeView ? "text-sm" : "text-xs"}`}>Altura del Bloque</span>
                  </div>
                  <div className={`font-bold text-foreground tracking-tight font-mono ${isLargeView ? "text-4xl" : "text-2xl"}`}>18,542,367</div>
                  <div className={`text-muted-foreground flex items-center gap-1 ${isLargeView ? "text-sm mt-2" : "text-xs mt-1"}`}>
                    <Clock className={isLargeView ? "h-4 w-4" : "h-3 w-3"} />
                    hace 12 seg
                  </div>
                </div>
                <div className={`rounded-xl bg-blue-500/10 border-2 border-blue-500/30 transition-all hover:border-blue-500/50 ${isLargeView ? "p-5" : "p-4"}`}>
                  <div className={`flex items-center gap-2 text-blue-600 ${isLargeView ? "mb-3" : "mb-2"}`}>
                    <Activity className={isLargeView ? "h-5 w-5" : "h-4 w-4"} />
                    <span className={`font-bold uppercase tracking-wider ${isLargeView ? "text-sm" : "text-xs"}`}>TPS Actual</span>
                  </div>
                  <div className={`font-bold text-foreground tracking-tight ${isLargeView ? "text-4xl" : "text-2xl"}`}>2,847</div>
                  <div className={`text-green-500 ${isLargeView ? "text-sm mt-2" : "text-xs mt-1"}`}>+15% vs promedio</div>
                </div>
                <div className={`rounded-xl bg-orange-500/10 border-2 border-orange-500/30 transition-all hover:border-orange-500/50 ${isLargeView ? "p-5" : "p-4"}`}>
                  <div className={`flex items-center gap-2 text-orange-600 ${isLargeView ? "mb-3" : "mb-2"}`}>
                    <Cpu className={isLargeView ? "h-5 w-5" : "h-4 w-4"} />
                    <span className={`font-bold uppercase tracking-wider ${isLargeView ? "text-sm" : "text-xs"}`}>Gas Promedio</span>
                  </div>
                  <div className={`font-bold text-foreground tracking-tight ${isLargeView ? "text-4xl" : "text-2xl"}`}>45</div>
                  <div className={`text-muted-foreground ${isLargeView ? "text-sm mt-2" : "text-xs mt-1"}`}>Gwei</div>
                </div>
                <div className={`rounded-xl bg-green-500/10 border-2 border-green-500/30 transition-all hover:border-green-500/50 ${isLargeView ? "p-5" : "p-4"}`}>
                  <div className={`flex items-center gap-2 text-green-600 ${isLargeView ? "mb-3" : "mb-2"}`}>
                    <Leaf className={isLargeView ? "h-5 w-5" : "h-4 w-4"} />
                    <span className={`font-bold uppercase tracking-wider ${isLargeView ? "text-sm" : "text-xs"}`}>Tokens CRBN</span>
                  </div>
                  <div className={`font-bold text-foreground tracking-tight ${isLargeView ? "text-4xl" : "text-2xl"}`}>1.2M</div>
                  <div className={`text-muted-foreground ${isLargeView ? "text-sm mt-2" : "text-xs mt-1"}`}>en circulacion</div>
                </div>
              </div>

              <div className={`w-full ${isLargeView ? "min-h-[350px]" : "h-[250px]"}`}>
                <h4 className={`font-medium text-muted-foreground ${isLargeView ? "text-base mb-4" : "text-sm mb-3"}`}>Actividad de Transacciones (24h)</h4>
                <ResponsiveContainer width="100%" height={isLargeView ? 350 : "100%"}>
                  <AreaChart data={transactionData}>
                    <defs>
                      <linearGradient id="colorTx" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--chart-4))" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="hsl(var(--chart-4))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="time" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: isLargeView ? 13 : 11 }}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: isLargeView ? 13 : 11 }}
                      width={isLargeView ? 50 : 40}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--popover))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="transactions" 
                      stroke="hsl(var(--chart-4))" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#colorTx)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>

            <TabsContent value="transactions" className={`space-y-4 ${isLargeView ? "space-y-6" : ""}`}>
              <div className={`grid grid-cols-3 ${isLargeView ? "gap-6 mb-6" : "gap-4 mb-4"}`}>
                <div className={`rounded-lg bg-green-500/10 border border-green-500/30 flex items-center ${isLargeView ? "p-4 gap-4" : "p-3 gap-3"}`}>
                  <CheckCircle2 className={`text-green-500 ${isLargeView ? "h-8 w-8" : "h-5 w-5"}`} />
                  <div>
                    <div className={`font-bold ${isLargeView ? "text-2xl" : "text-lg"}`}>1,247</div>
                    <div className={`text-muted-foreground ${isLargeView ? "text-sm" : "text-xs"}`}>Confirmadas (24h)</div>
                  </div>
                </div>
                <div className={`rounded-lg bg-yellow-500/10 border border-yellow-500/30 flex items-center ${isLargeView ? "p-4 gap-4" : "p-3 gap-3"}`}>
                  <Timer className={`text-yellow-500 ${isLargeView ? "h-8 w-8" : "h-5 w-5"}`} />
                  <div>
                    <div className={`font-bold ${isLargeView ? "text-2xl" : "text-lg"}`}>23</div>
                    <div className={`text-muted-foreground ${isLargeView ? "text-sm" : "text-xs"}`}>Pendientes</div>
                  </div>
                </div>
                <div className={`rounded-lg bg-red-500/10 border border-red-500/30 flex items-center ${isLargeView ? "p-4 gap-4" : "p-3 gap-3"}`}>
                  <AlertTriangle className={`text-red-500 ${isLargeView ? "h-8 w-8" : "h-5 w-5"}`} />
                  <div>
                    <div className={`font-bold ${isLargeView ? "text-2xl" : "text-lg"}`}>2</div>
                    <div className={`text-muted-foreground ${isLargeView ? "text-sm" : "text-xs"}`}>Fallidas</div>
                  </div>
                </div>
              </div>

              <div className={`space-y-2 ${isLargeView ? "space-y-3" : ""}`}>
                <h4 className={`font-medium text-muted-foreground ${isLargeView ? "text-base" : "text-sm"}`}>Transacciones Recientes</h4>
                <div className={`space-y-2 overflow-auto ${isLargeView ? "space-y-3" : "max-h-[300px]"}`}>
                  {recentTransactions.map((tx, index) => (
                    <div 
                      key={tx.id}
                      className={`flex items-center justify-between rounded-lg bg-muted/50 border hover:bg-muted transition-colors ${isLargeView ? "p-4" : "p-3"}`}
                      data-testid={`tx-row-${index}`}
                    >
                      <div className={`flex items-center ${isLargeView ? "gap-4" : "gap-3"}`}>
                        <div className={`rounded-full ${
                          tx.type === 'mint' ? 'bg-green-500/20' : 
                          tx.type === 'burn' ? 'bg-red-500/20' : 'bg-blue-500/20'
                        } ${isLargeView ? "p-3" : "p-2"}`}>
                          {tx.type === 'mint' ? (
                            <ArrowDownLeft className={`text-green-500 ${isLargeView ? "h-5 w-5" : "h-4 w-4"}`} />
                          ) : tx.type === 'burn' ? (
                            <ArrowUpRight className={`text-red-500 ${isLargeView ? "h-5 w-5" : "h-4 w-4"}`} />
                          ) : (
                            <ArrowUpRight className={`text-blue-500 ${isLargeView ? "h-5 w-5" : "h-4 w-4"}`} />
                          )}
                        </div>
                        <div>
                          <div className={`font-mono font-medium ${isLargeView ? "text-base" : "text-sm"}`}>{tx.id}</div>
                          <div className={`text-muted-foreground capitalize ${isLargeView ? "text-sm" : "text-xs"}`}>{tx.type} - {tx.time}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`font-bold ${isLargeView ? "text-lg" : ""}`}>{tx.amount} <span className="text-muted-foreground font-normal">{tx.asset}</span></div>
                        <Badge variant={tx.status === 'confirmed' ? 'default' : 'secondary'} className={isLargeView ? "" : "text-xs"}>
                          {tx.status === 'confirmed' ? 'Confirmada' : 'Pendiente'}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="contracts" className={`space-y-4 ${isLargeView ? "space-y-6" : ""}`}>
              <div className={`space-y-2 ${isLargeView ? "space-y-3" : ""}`}>
                <h4 className={`font-medium text-muted-foreground ${isLargeView ? "text-base" : "text-sm"}`}>Contratos Inteligentes Activos</h4>
                <div className={`space-y-3 ${isLargeView ? "space-y-4" : ""}`}>
                  {smartContracts.map((contract, index) => (
                    <div 
                      key={contract.address}
                      className={`rounded-lg bg-muted/50 border hover:bg-muted transition-colors ${isLargeView ? "p-5" : "p-4"}`}
                      data-testid={`contract-row-${index}`}
                    >
                      <div className={`flex items-center justify-between ${isLargeView ? "mb-3" : "mb-2"}`}>
                        <div className={`flex items-center ${isLargeView ? "gap-3" : "gap-2"}`}>
                          <FileCode className={`text-purple-500 ${isLargeView ? "h-5 w-5" : "h-4 w-4"}`} />
                          <span className={`font-medium ${isLargeView ? "text-lg" : ""}`}>{contract.name}</span>
                          <Badge 
                            variant={contract.status === 'active' ? 'default' : 'secondary'}
                            className={isLargeView ? "" : "text-xs"}
                          >
                            {contract.status === 'active' ? 'Activo' : 'Pausado'}
                          </Badge>
                        </div>
                        <span className={`font-mono text-muted-foreground ${isLargeView ? "text-sm" : "text-xs"}`}>{contract.address}</span>
                      </div>
                      <div className={`flex items-center justify-between ${isLargeView ? "text-base" : "text-sm"}`}>
                        <span className="text-muted-foreground">Llamadas (24h)</span>
                        <span className={`font-bold ${isLargeView ? "text-lg" : ""}`}>{contract.calls24h.toLocaleString()}</span>
                      </div>
                      <Progress value={(contract.calls24h / 1500) * 100} className={`mt-2 ${isLargeView ? "h-2 mt-3" : "h-1"}`} />
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="carbon" className="space-y-6">
              <div className={`grid grid-cols-2 ${isLargeView ? "gap-6" : "gap-4"}`}>
                <div className={`rounded-xl bg-green-500/10 border-2 border-green-500/30 ${isLargeView ? "p-6" : "p-5"}`}>
                  <div className={`flex items-center gap-2 text-green-600 ${isLargeView ? "mb-3" : "mb-3"}`}>
                    <Leaf className={isLargeView ? "h-6 w-6" : "h-5 w-5"} />
                    <span className={`font-bold uppercase tracking-wider ${isLargeView ? "text-sm" : "text-xs"}`}>Tokens Emitidos</span>
                  </div>
                  <div className={`font-bold text-foreground tracking-tight ${isLargeView ? "text-5xl" : "text-3xl"}`}>1,247,500</div>
                  <div className={`text-muted-foreground mt-1 ${isLargeView ? "text-base mt-2" : "text-sm"}`}>CRBN tokens totales</div>
                  <div className={`text-green-500 ${isLargeView ? "mt-4 text-sm" : "mt-3 text-xs"}`}>+12,500 esta semana</div>
                </div>
                <div className={`rounded-xl bg-blue-500/10 border-2 border-blue-500/30 ${isLargeView ? "p-6" : "p-5"}`}>
                  <div className={`flex items-center gap-2 text-blue-600 ${isLargeView ? "mb-3" : "mb-3"}`}>
                    <Activity className={isLargeView ? "h-6 w-6" : "h-5 w-5"} />
                    <span className={`font-bold uppercase tracking-wider ${isLargeView ? "text-sm" : "text-xs"}`}>Tokens Retirados</span>
                  </div>
                  <div className={`font-bold text-foreground tracking-tight ${isLargeView ? "text-5xl" : "text-3xl"}`}>342,100</div>
                  <div className={`text-muted-foreground mt-1 ${isLargeView ? "text-base mt-2" : "text-sm"}`}>CRBN compensados</div>
                  <div className={`text-blue-500 ${isLargeView ? "mt-4 text-sm" : "mt-3 text-xs"}`}>27.4% del total</div>
                </div>
              </div>

              <div className={`rounded-lg bg-muted/50 border ${isLargeView ? "p-5" : "p-4"}`}>
                <h4 className={`font-medium mb-4 ${isLargeView ? "text-base" : "text-sm"}`}>Estado de Tokenizacion</h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className={`text-muted-foreground ${isLargeView ? "" : "text-sm"}`}>Creditos Pendientes de Tokenizar</span>
                    <span className={`font-bold ${isLargeView ? "text-lg" : ""}`}>45,200 tCO2e</span>
                  </div>
                  <Progress value={68} className={isLargeView ? "h-3" : "h-2"} />
                  <div className={`flex items-center justify-between text-muted-foreground ${isLargeView ? "text-sm" : "text-xs"}`}>
                    <span>68% completado</span>
                    <span>ETA: 2 horas</span>
                  </div>
                </div>
              </div>

              <div className={`grid grid-cols-3 ${isLargeView ? "gap-4" : "gap-3"}`}>
                <div className={`rounded-lg bg-muted/30 border text-center ${isLargeView ? "p-4" : "p-3"}`}>
                  <div className={`font-bold ${isLargeView ? "text-3xl" : "text-2xl"}`}>15</div>
                  <div className={`text-muted-foreground ${isLargeView ? "text-sm" : "text-xs"}`}>Proyectos Activos</div>
                </div>
                <div className={`rounded-lg bg-muted/30 border text-center ${isLargeView ? "p-4" : "p-3"}`}>
                  <div className={`font-bold ${isLargeView ? "text-3xl" : "text-2xl"}`}>8</div>
                  <div className={`text-muted-foreground ${isLargeView ? "text-sm" : "text-xs"}`}>Verificadores</div>
                </div>
                <div className={`rounded-lg bg-muted/30 border text-center ${isLargeView ? "p-4" : "p-3"}`}>
                  <div className={`font-bold ${isLargeView ? "text-3xl" : "text-2xl"}`}>124</div>
                  <div className={`text-muted-foreground ${isLargeView ? "text-sm" : "text-xs"}`}>Holders</div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

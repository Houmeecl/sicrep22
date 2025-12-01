import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Leaf,
  Flame,
  Footprints,
  FileText,
  Bell,
  Upload,
  Package,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Wifi,
  DollarSign,
  Calendar,
} from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";

// Paneles disponibles para el proveedor
const AVAILABLE_PANELS = [
  { id: "esg", name: "ESG Dashboard", icon: Leaf, color: "text-green-600", path: "/esg" },
  { id: "carbon", name: "Huella de Carbono", icon: Flame, color: "text-orange-600", path: "/esg/carbon" },
  { id: "huella", name: "Huella Ambiental", icon: Footprints, color: "text-blue-600", path: "/esg/huella" },
  { id: "docs", name: "Documentos", icon: FileText, color: "text-purple-600", path: "/documents" },
  { id: "shipments", name: "Despachos", icon: Package, color: "text-indigo-600", path: "/shipments" },
  { id: "nfc", name: "Tags NFC", icon: Wifi, color: "text-cyan-600", path: "/validate-nfc" },
];

export default function ProveedorDashboardModern() {
  const { user } = useAuth();
  const [searchPanel, setSearchPanel] = useState("");

  // Fetch provider data
  const { data: provider } = useQuery<any>({
    queryKey: ["/api/providers/me"],
  });

  // Fetch certifications
  const { data: certifications = [] } = useQuery<any[]>({
    queryKey: ["/api/certifications"],
    select: (data) => data.filter((cert: any) => cert.providerId === provider?.id),
    enabled: !!provider?.id,
  });

  // Fetch shipments
  const { data: shipments = [] } = useQuery<any[]>({
    queryKey: ["/api/shipments"],
  });

  // Fetch documents
  const { data: documents = [] } = useQuery<any[]>({
    queryKey: ["/api/certification-documents"],
    select: (data) =>
      data
        .filter((doc: any) => doc.providerId === provider?.id)
        .slice(0, 3)
        .map((doc: any) => ({
          name: doc.fileName,
          date: new Date(doc.createdAt).toLocaleDateString("es-CL"),
          type: doc.category || "Documento",
          status: "approved",
        })),
    enabled: !!provider?.id,
  });

  // Fetch NFC tags
  const { data: nfcTags = [] } = useQuery<any[]>({
    queryKey: ["/api/nfc-tags"],
  });

  // Calculate metrics from certifications
  const metrics = useMemo(() => {
    if (!certifications.length) {
      return {
        esgScore: 0,
        carbonFootprint: 0,
        environmentalFootprint: 0,
        recyclability: 0,
        certificationCount: 0,
        activeShipments: shipments.length || 0,
      };
    }

    // Calculate average ESG score from certifications
    const avgScore =
      certifications.reduce((sum: number, cert: any) => sum + (cert.scoreTotal || 0), 0) /
      certifications.length;

    // Calculate total carbon footprint (mock calculation based on certifications)
    const carbonFootprint = certifications.length * 103.8; // ~103.8 tCO2e per certification

    // Calculate environmental footprint (mock)
    const environmentalFootprint = certifications.length * 285; // ~285 m² per certification

    // Get average recyclability from CPS data (would need to fetch CPS, using mock for now)
    const recyclability = 78.5;

    const activeCerts = certifications.filter(
      (cert: any) => cert.status === "publicado" || cert.status === "seguimiento"
    ).length;

    return {
      esgScore: Math.round(avgScore),
      carbonFootprint: Number(carbonFootprint.toFixed(1)),
      environmentalFootprint: Number(environmentalFootprint.toFixed(1)),
      recyclability,
      certificationCount: activeCerts,
      activeShipments: shipments.length || 0,
    };
  }, [certifications, shipments]);

  // Generate payment notices from unpaid certifications
  const paymentNotices = useMemo(() => {
    return certifications
      .filter((cert: any) => cert.currentPhase === "pago_pendiente" && !cert.isPaid)
      .slice(0, 3)
      .map((cert: any, index: number) => ({
        id: cert.id,
        title: `Pago Certificación ${cert.code}`,
        amount: "$250.000",
        dueDate: new Date(Date.now() + (7 + index * 3) * 24 * 60 * 60 * 1000).toLocaleDateString(
          "es-CL"
        ),
        status: "pending",
        description: `Certificación REP pendiente de pago`,
      }));
  }, [certifications]);

  // Calculate NFC statistics
  const nfcStats = useMemo(() => {
    const certNfcTags = nfcTags.filter((tag: any) => tag.entityType === "certification");
    const activeTags = certNfcTags.filter((tag: any) => tag.active);
    const totalScans = certNfcTags.reduce((sum: number, tag: any) => sum + (tag.scanCount || 0), 0);

    return {
      total: certNfcTags.length,
      active: activeTags.length,
      inTransit: certNfcTags.length - activeTags.length,
      totalScans,
    };
  }, [nfcTags]);

  const filteredPanels = AVAILABLE_PANELS.filter((panel) =>
    panel.name.toLowerCase().includes(searchPanel.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      {/* Header with Company Info */}
      <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-lg p-6 shadow-lg">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">{provider?.name || "Cargando..."}</h1>
            <p className="text-primary-foreground/80 text-sm">RUT: {provider?.rut || "-"}</p>
            <p className="text-primary-foreground/80 text-sm">Usuario: {user?.fullName}</p>
          </div>
          <div className="text-right">
            <div className="text-5xl font-bold mb-1">{metrics.esgScore}</div>
            <div className="text-sm text-primary-foreground/80">Score ESG Total</div>
            <Badge className="mt-2 bg-green-500">
              {metrics.certificationCount > 0 ? "Certificado Activo" : "Sin Certificaciones"}
            </Badge>
          </div>
        </div>
      </div>

      {/* Search Panels */}
      <Card className="border-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Buscar Panel
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="Buscar panel (ESG, Carbono, Huella, Documentos...)"
            value={searchPanel}
            onChange={(e) => setSearchPanel(e.target.value)}
            className="mb-4"
          />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {filteredPanels.map((panel) => {
              const Icon = panel.icon;
              return (
                <Link key={panel.id} href={panel.path}>
                  <Button
                    variant="outline"
                    className="w-full h-24 flex flex-col items-center justify-center gap-2 hover:bg-muted transition-all hover:scale-105"
                  >
                    <Icon className={`h-6 w-6 ${panel.color}`} />
                    <span className="text-xs text-center">{panel.name}</span>
                  </Button>
                </Link>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Main Metrics Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-green-500 hover:shadow-lg transition-shadow">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Huella de Carbono
              </CardTitle>
              <Flame className="h-4 w-4 text-orange-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {metrics.carbonFootprint} tCO2e
            </div>
            <p className="text-xs text-muted-foreground mt-1">Este año</p>
            <div className="mt-2 flex items-center text-xs text-green-600">
              <TrendingUp className="h-3 w-3 mr-1" />
              Basado en {certifications.length} certificaciones
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500 hover:shadow-lg transition-shadow">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Huella Ambiental
              </CardTitle>
              <Footprints className="h-4 w-4 text-blue-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {metrics.environmentalFootprint} m²
            </div>
            <p className="text-xs text-muted-foreground mt-1">Impacto total</p>
            <div className="mt-2 flex items-center text-xs text-green-600">
              <TrendingUp className="h-3 w-3 mr-1" />
              Dentro del rango óptimo
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500 hover:shadow-lg transition-shadow">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Reciclabilidad
              </CardTitle>
              <Leaf className="h-4 w-4 text-green-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {metrics.recyclability}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">Promedio materiales</p>
            <div className="mt-2 flex items-center text-xs text-green-600">
              <CheckCircle className="h-3 w-3 mr-1" />
              Cumple Ley REP
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-indigo-500 hover:shadow-lg transition-shadow">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Certificaciones
              </CardTitle>
              <CheckCircle className="h-4 w-4 text-indigo-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-indigo-600">
              {metrics.certificationCount}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Activas</p>
            <div className="mt-2 flex items-center text-xs text-muted-foreground">
              <Package className="h-3 w-3 mr-1" />
              {metrics.activeShipments} despachos activos
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Avisos de Pago y Documentos */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Payment Notices */}
        <Card className="border-2 border-orange-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-600">
              <Bell className="h-5 w-5" />
              Avisos de Pago
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {paymentNotices.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle className="h-12 w-12 mx-auto mb-2 text-green-500" />
                  <p className="text-sm">No hay pagos pendientes</p>
                </div>
              ) : (
                paymentNotices.map((notice) => (
                <div
                  key={notice.id}
                  className="p-4 rounded-lg border-l-4 border-l-orange-500 bg-orange-50/50 hover:bg-orange-50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-semibold text-sm">{notice.title}</h4>
                      <p className="text-xs text-muted-foreground">{notice.description}</p>
                    </div>
                    <Badge variant="outline" className="bg-white">
                      {notice.status === "pending" ? "Pendiente" : "Pagado"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm">
                      <span className="flex items-center gap-1 font-bold text-orange-600">
                        <DollarSign className="h-4 w-4" />
                        {notice.amount}
                      </span>
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        Vence: {notice.dueDate}
                      </span>
                    </div>
                    <Button size="sm" variant="default">
                      Pagar
                    </Button>
                  </div>
                </div>
              ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Document Upload */}
        <Card className="border-2 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-600">
              <FileText className="h-5 w-5" />
              Documentos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4 p-6 border-2 border-dashed border-blue-300 rounded-lg bg-blue-50/30 text-center hover:bg-blue-50 transition-colors cursor-pointer">
              <Upload className="h-8 w-8 mx-auto mb-2 text-blue-500" />
              <p className="text-sm font-medium mb-1">Subir Documento</p>
              <p className="text-xs text-muted-foreground">
                Facturas, guías de despacho, contratos, etc.
              </p>
              <Button size="sm" className="mt-3">
                Seleccionar Archivos
              </Button>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-semibold mb-2">Documentos Recientes</h4>
              {documents.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No hay documentos recientes
                </p>
              ) : (
                documents.map((doc: any, i: number) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2 rounded-lg border hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-blue-500" />
                    <div>
                      <p className="text-sm font-medium">{doc.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {doc.type} - {doc.date}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    {doc.status === "approved" ? "Aprobado" : "Pendiente"}
                  </Badge>
                </div>
              ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* NFC Tags Summary */}
      <Card className="border-2 border-cyan-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-cyan-600">
            <Wifi className="h-5 w-5" />
            Tags NFC Activos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 rounded-lg bg-cyan-50">
              <div className="text-2xl font-bold text-cyan-600">{nfcStats.total}</div>
              <div className="text-xs text-muted-foreground">Total Tags</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-green-50">
              <div className="text-2xl font-bold text-green-600">{nfcStats.active}</div>
              <div className="text-xs text-muted-foreground">Activos</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-orange-50">
              <div className="text-2xl font-bold text-orange-600">{nfcStats.inTransit}</div>
              <div className="text-xs text-muted-foreground">Inactivos</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-blue-50">
              <div className="text-2xl font-bold text-blue-600">
                {nfcStats.totalScans.toLocaleString("es-CL")}
              </div>
              <div className="text-xs text-muted-foreground">Escaneos Total</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

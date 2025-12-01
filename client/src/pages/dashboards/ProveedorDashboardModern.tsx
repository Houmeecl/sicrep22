import { useState } from "react";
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

// Datos reales del proveedor
const PROVIDER_DATA = {
  company: "Embalajes Sustentables SpA",
  rut: "76.543.210-K",
  esgScore: 87,
  carbonFootprint: 1245.5, // tCO2e
  environmentalFootprint: 3421.8, // m²
  recyclability: 78.5, // %
  certifications: 12,
  activeShipments: 45,
};

// Paneles disponibles para el proveedor
const AVAILABLE_PANELS = [
  { id: "esg", name: "ESG Dashboard", icon: Leaf, color: "text-green-600", path: "/esg" },
  { id: "carbon", name: "Huella de Carbono", icon: Flame, color: "text-orange-600", path: "/esg/carbon" },
  { id: "huella", name: "Huella Ambiental", icon: Footprints, color: "text-blue-600", path: "/esg/huella" },
  { id: "docs", name: "Documentos", icon: FileText, color: "text-purple-600", path: "/documents" },
  { id: "shipments", name: "Despachos", icon: Package, color: "text-indigo-600", path: "/shipments" },
  { id: "nfc", name: "Tags NFC", icon: Wifi, color: "text-cyan-600", path: "/validate-nfc" },
];

// Avisos de pago
const PAYMENT_NOTICES = [
  {
    id: 1,
    title: "Pago Certificación REP",
    amount: "$250.000",
    dueDate: "2025-12-15",
    status: "pending",
    description: "Certificación anual REP 2025",
  },
  {
    id: 2,
    title: "Auditoría Semestral",
    amount: "$180.000",
    dueDate: "2025-12-20",
    status: "pending",
    description: "Auditoría de cumplimiento S2 2025",
  },
];

// Documentos recientes
const RECENT_DOCUMENTS = [
  { name: "Factura_Nov_2025.pdf", date: "2025-11-28", type: "Factura", status: "approved" },
  { name: "Guia_Despacho_1234.pdf", date: "2025-11-25", type: "Guía", status: "approved" },
  { name: "Certificado_REP_2024.pdf", date: "2025-11-20", type: "Certificado", status: "approved" },
];

export default function ProveedorDashboardModern() {
  const { user } = useAuth();
  const [searchPanel, setSearchPanel] = useState("");

  const filteredPanels = AVAILABLE_PANELS.filter((panel) =>
    panel.name.toLowerCase().includes(searchPanel.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      {/* Header with Company Info */}
      <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-lg p-6 shadow-lg">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">{PROVIDER_DATA.company}</h1>
            <p className="text-primary-foreground/80 text-sm">RUT: {PROVIDER_DATA.rut}</p>
            <p className="text-primary-foreground/80 text-sm">Usuario: {user?.fullName}</p>
          </div>
          <div className="text-right">
            <div className="text-5xl font-bold mb-1">{PROVIDER_DATA.esgScore}</div>
            <div className="text-sm text-primary-foreground/80">Score ESG Total</div>
            <Badge className="mt-2 bg-green-500">Certificado Activo</Badge>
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
              {PROVIDER_DATA.carbonFootprint} tCO2e
            </div>
            <p className="text-xs text-muted-foreground mt-1">Este año</p>
            <div className="mt-2 flex items-center text-xs text-green-600">
              <TrendingUp className="h-3 w-3 mr-1" />
              -12% vs año anterior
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
              {PROVIDER_DATA.environmentalFootprint} m²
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
              {PROVIDER_DATA.recyclability}%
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
              {PROVIDER_DATA.certifications}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Activas</p>
            <div className="mt-2 flex items-center text-xs text-muted-foreground">
              <Package className="h-3 w-3 mr-1" />
              {PROVIDER_DATA.activeShipments} despachos activos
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
              {PAYMENT_NOTICES.map((notice) => (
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
              ))}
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
              {RECENT_DOCUMENTS.map((doc, i) => (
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
              ))}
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
              <div className="text-2xl font-bold text-cyan-600">156</div>
              <div className="text-xs text-muted-foreground">Total Tags</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-green-50">
              <div className="text-2xl font-bold text-green-600">142</div>
              <div className="text-xs text-muted-foreground">Activos</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-orange-50">
              <div className="text-2xl font-bold text-orange-600">14</div>
              <div className="text-xs text-muted-foreground">En Tránsito</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-blue-50">
              <div className="text-2xl font-bold text-blue-600">2,847</div>
              <div className="text-xs text-muted-foreground">Escaneos Total</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

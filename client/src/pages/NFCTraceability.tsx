import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Scan,
  Package,
  MapPin,
  User,
  Calendar,
  Shield,
  CheckCircle,
  QrCode,
  Hash,
  TrendingUp,
  Factory,
  Leaf,
  Clock
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface NFCTraceabilityData {
  tag: {
    tagId: string;
    type: string;
    active: boolean;
    scanCount: number;
    lastScanned: string;
  };
  certification: {
    code: string;
    status: string;
    currentPhase: string;
    issuedAt: string;
    expiresAt: string;
    scoreTotal: number;
    blockchainHash: string;
  };
  provider: {
    name: string;
    rut: string;
  };
  material: {
    code: string;
    material: string;
    type: string;
    recyclability: number;
  };
  traceability: {
    totalScans: number;
    events: Array<{
      action: string;
      location: string;
      timestamp: string;
      user: string;
    }>;
    workflow: Array<{
      phase: string;
      status: string;
      completedAt: string;
    }>;
  };
}

export default function NFCTraceability() {
  const [tagId, setTagId] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<NFCTraceabilityData | null>(null);
  const { toast } = useToast();

  const handleScan = async () => {
    if (!tagId.trim()) {
      toast({
        title: "Error",
        description: "Por favor ingrese un ID de tag NFC",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/nfc/${tagId}/trace`);

      if (!response.ok) {
        throw new Error("Tag NFC no encontrado");
      }

      const result = await response.json();
      setData(result);

      toast({
        title: "Tag encontrado",
        description: `Tag ${tagId} validado exitosamente`,
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudo obtener información del tag",
        variant: "destructive",
      });
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const getPhaseColor = (status: string) => {
    switch (status) {
      case "completed":
        return "default";
      case "in_progress":
        return "secondary";
      default:
        return "outline";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "publicado":
      case "emision_certificado":
        return "default";
      case "seguimiento":
        return "secondary";
      default:
        return "outline";
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Scan className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Trazabilidad NFC/QR</h1>
          <p className="text-muted-foreground">
            Rastrea el historial completo de certificación y eventos
          </p>
        </div>
      </div>

      {/* Scanner Input */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            Escanear Tag NFC o QR
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Input
              placeholder="Ingrese ID del Tag NFC (ej: NFC-CERT-CL-2025-ABC123)"
              value={tagId}
              onChange={(e) => setTagId(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleScan()}
              className="flex-1"
            />
            <Button onClick={handleScan} disabled={loading}>
              {loading ? (
                <>Buscando...</>
              ) : (
                <>
                  <Scan className="h-4 w-4 mr-2" />
                  Escanear
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {data && (
        <div className="grid gap-6 md:grid-cols-2">
          {/* Tag Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Información del Tag
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Tag ID:</span>
                <Badge variant="outline" className="font-mono">
                  {data.tag.tagId}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Tipo:</span>
                <span className="font-medium">{data.tag.type}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Estado:</span>
                <Badge variant={data.tag.active ? "default" : "destructive"}>
                  {data.tag.active ? "Activo" : "Inactivo"}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Escaneos Totales:</span>
                <Badge variant="secondary">{data.tag.scanCount}</Badge>
              </div>
              {data.tag.lastScanned && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Último Escaneo:</span>
                  <span className="text-sm">
                    {new Date(data.tag.lastScanned).toLocaleDateString("es-CL")}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Certification Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                Certificación REP
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Código:</span>
                <Badge variant="outline" className="font-mono">
                  {data.certification.code}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Estado:</span>
                <Badge variant={getStatusColor(data.certification.status)}>
                  {data.certification.status}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Fase Actual:</span>
                <span className="text-sm font-medium">
                  {data.certification.currentPhase}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Score Total:</span>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  <span className="font-bold text-lg">
                    {data.certification.scoreTotal}/100
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Emisión:</span>
                <span className="text-sm">
                  {new Date(data.certification.issuedAt).toLocaleDateString("es-CL")}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Vencimiento:</span>
                <span className="text-sm">
                  {new Date(data.certification.expiresAt).toLocaleDateString("es-CL")}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Provider Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Factory className="h-5 w-5 text-blue-600" />
                Proveedor
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Razón Social:</div>
                <div className="font-semibold text-lg">{data.provider.name}</div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">RUT:</span>
                <span className="font-mono font-medium">{data.provider.rut}</span>
              </div>
            </CardContent>
          </Card>

          {/* Material Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-orange-600" />
                Material CPS
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Código CPS:</span>
                <Badge variant="outline">{data.material.code}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Material:</span>
                <span className="font-medium">{data.material.material}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Tipo:</span>
                <span className="text-sm">{data.material.type}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Reciclabilidad:</span>
                <div className="flex items-center gap-2">
                  <Leaf className="h-4 w-4 text-green-600" />
                  <span className="font-bold">{data.material.recyclability}%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Blockchain Verification */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Hash className="h-5 w-5 text-purple-600" />
                Verificación Blockchain
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-muted/50 p-3 rounded-lg break-all font-mono text-xs">
                {data.certification.blockchainHash}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Hash único e inmutable registrado en blockchain para garantizar autenticidad
              </p>
            </CardContent>
          </Card>

          {/* Timeline de Eventos */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-blue-600" />
                Historial de Eventos ({data.traceability.totalScans} escaneos)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {data.traceability.events.map((event, index) => (
                  <div key={index} className="flex gap-3 items-start">
                    <div className="flex-shrink-0 w-2 h-2 rounded-full bg-primary mt-2" />
                    <div className="flex-1 pb-3 border-b last:border-0">
                      <div className="flex items-start justify-between mb-1">
                        <div className="font-medium">{event.action}</div>
                        <Badge variant="outline" className="text-xs">
                          {new Date(event.timestamp).toLocaleString("es-CL")}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground flex items-center gap-4">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {event.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {event.user}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Workflow de Certificación */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-green-600" />
                Progreso del Workflow de Certificación
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {data.traceability.workflow.map((phase, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="font-medium">{phase.phase}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={getPhaseColor(phase.status)}>
                        {phase.status}
                      </Badge>
                      {phase.completedAt && (
                        <span className="text-xs text-muted-foreground">
                          {new Date(phase.completedAt).toLocaleDateString("es-CL")}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {!data && !loading && (
        <Card>
          <CardContent className="py-12 text-center">
            <QrCode className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              Escanee un Tag NFC para ver su trazabilidad
            </h3>
            <p className="text-muted-foreground">
              Ingrese el ID del tag en el campo superior y presione "Escanear"
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

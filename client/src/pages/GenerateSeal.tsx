import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Award, Search, FileText, Download } from "lucide-react";
import SicrepSeal from "@/components/SicrepSeal";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";

export default function GenerateSeal() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedCertId, setSelectedCertId] = useState<string>("");
  const [sealSize, setSealSize] = useState<"small" | "medium" | "large">("medium");

  // Fetch provider
  const { data: provider } = useQuery<any>({
    queryKey: ["/api/providers/me"],
    enabled: user?.role === "proveedor",
  });

  // Fetch certifications
  const { data: certifications = [] } = useQuery<any[]>({
    queryKey: ["/api/certifications"],
    select: (data) => {
      if (user?.role === "proveedor" && provider?.id) {
        return data.filter((cert: any) => cert.providerId === provider.id);
      }
      return data;
    },
    enabled: user?.role === "proveedor" ? !!provider?.id : true,
  });

  // Fetch providers for admin
  const { data: providers = [] } = useQuery<any[]>({
    queryKey: ["/api/providers"],
    enabled: user?.role !== "proveedor",
  });

  const selectedCert = certifications.find((c: any) => c.id === selectedCertId);
  const selectedProvider = selectedCert
    ? providers.find((p: any) => p.id === selectedCert.providerId) || provider
    : null;

  const canGenerateSeal = selectedCert && selectedCert.issuedAt;

  const publishedCerts = certifications.filter(
    (cert: any) => cert.status === "publicado" || cert.status === "seguimiento"
  );

  const downloadPDFSeal = async () => {
    if (!selectedCertId) return;

    try {
      const response = await fetch(
        `/api/certifications/${selectedCertId}/seal?size=${sealSize}`
      );

      if (!response.ok) {
        throw new Error("Error al generar el PDF del sello");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Sello-SICREP-${selectedCert?.code}-${sealSize}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "PDF descargado",
        description: "El sello SICREP se ha descargado como PDF",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudo descargar el PDF",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Award className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Generar Sello SICREP</h1>
          <p className="text-muted-foreground">
            Crea adhesivos oficiales para certificados REP
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Configuration Panel */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                Seleccionar Certificación
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Certificación</Label>
                <Select value={selectedCertId} onValueChange={setSelectedCertId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione una certificación" />
                  </SelectTrigger>
                  <SelectContent>
                    {publishedCerts.length === 0 ? (
                      <div className="p-4 text-center text-sm text-muted-foreground">
                        No hay certificaciones publicadas
                      </div>
                    ) : (
                      publishedCerts.map((cert: any) => (
                        <SelectItem key={cert.id} value={cert.id}>
                          {cert.code} - Score: {cert.scoreTotal || 0}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              {selectedCert && (
                <div className="p-4 bg-muted/50 rounded-lg space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Código:</span>
                    <span className="font-medium">{selectedCert.code}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Estado:</span>
                    <span className="font-medium">{selectedCert.status}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Score:</span>
                    <span className="font-bold">{selectedCert.scoreTotal || 0}/100</span>
                  </div>
                  {selectedCert.issuedAt && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Emitido:</span>
                      <span className="font-medium">
                        {new Date(selectedCert.issuedAt).toLocaleDateString("es-CL")}
                      </span>
                    </div>
                  )}
                  {selectedCert.nfcTag && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">NFC Tag:</span>
                      <span className="font-mono text-xs">{selectedCert.nfcTag}</span>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <Label>Tamaño del Sello</Label>
                <Select
                  value={sealSize}
                  onValueChange={(v: any) => setSealSize(v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Pequeño (5x7 cm)</SelectItem>
                    <SelectItem value="medium">Mediano (10x14 cm)</SelectItem>
                    <SelectItem value="large">Grande (15x21 cm)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {!canGenerateSeal && selectedCertId && (
                <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                  <p className="text-sm text-orange-800">
                    ⚠️ Esta certificación aún no ha sido emitida. Solo se pueden
                    generar sellos para certificaciones publicadas.
                  </p>
                </div>
              )}

              {!selectedCertId && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    ℹ️ Selecciona una certificación para generar su sello oficial SICREP
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Instrucciones de Impresión
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <h4 className="font-semibold">Materiales Recomendados:</h4>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Papel adhesivo glossy o semi-glossy</li>
                <li>Impresora de alta calidad (mín. 300 DPI)</li>
                <li>Configuración de color: CMYK o RGB de alta calidad</li>
              </ul>

              <h4 className="font-semibold mt-4">Tamaños de Impresión:</h4>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Pequeño: 5x7 cm (adhesivos de producto)</li>
                <li>Mediano: 10x14 cm (embalajes)</li>
                <li>Grande: 15x21 cm (documentación oficial)</li>
              </ul>

              <h4 className="font-semibold mt-4">Aplicación:</h4>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Limpiar y secar la superficie antes de aplicar</li>
                <li>Aplicar con presión uniforme</li>
                <li>Evitar exposición directa a la luz solar prolongada</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Seal Preview */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Vista Previa del Sello</CardTitle>
            </CardHeader>
            <CardContent>
              {canGenerateSeal && selectedProvider ? (
                <div className="space-y-4">
                  <SicrepSeal
                    certificationCode={selectedCert.code}
                    providerName={selectedProvider.name}
                    nfcTag={selectedCert.nfcTag}
                    qrCode={selectedCert.qrCode}
                    issuedAt={new Date(selectedCert.issuedAt)}
                    expiresAt={selectedCert.expiresAt ? new Date(selectedCert.expiresAt) : undefined}
                    scoreTotal={selectedCert.scoreTotal || 0}
                    status={selectedCert.scoreTotal >= 85 ? "Excelente" : selectedCert.scoreTotal >= 70 ? "Certificado" : "Aprobado"}
                    size={sealSize}
                  />
                  <div className="flex justify-center">
                    <Button onClick={downloadPDFSeal} size="lg" className="min-w-[200px]">
                      <Download className="h-5 w-5 mr-2" />
                      Descargar PDF Profesional
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-96 bg-muted/20 rounded-lg">
                  <div className="text-center text-muted-foreground">
                    <Award className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <p className="font-medium">
                      Selecciona una certificación para generar el sello
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

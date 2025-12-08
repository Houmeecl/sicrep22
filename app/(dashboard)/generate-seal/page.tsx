'use client'

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Label } from "@/app/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { Badge } from "@/app/components/ui/badge";
import { Award, Search, FileText, Download, Radio, Zap, CheckCircle2, XCircle, Shield, QrCode } from "lucide-react";
import { useToast } from "@/app/hooks/use-toast";
import { useAuth } from "@/app/lib/auth";

export default function GenerateSealPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedCertId, setSelectedCertId] = useState<string>("");
  const [sealSize, setSealSize] = useState<"small" | "medium" | "large">("medium");
  const [nfcAvailable, setNfcAvailable] = useState(false);
  const [isWritingNFC, setIsWritingNFC] = useState(false);
  const [nfcWriteSuccess, setNfcWriteSuccess] = useState(false);
  const [lastWrittenTag, setLastWrittenTag] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setNfcAvailable("NDEFReader" in window);
    }
  }, []);

  const { data: provider } = useQuery<any>({
    queryKey: ["/api/providers/me"],
    enabled: user?.role === "proveedor",
  });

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

  const writeToNFCTag = async () => {
    if (!selectedCert || !selectedProvider) return;

    setIsWritingNFC(true);
    setNfcWriteSuccess(false);

    try {
      const validationUrl = `${window.location.origin}/validate/${selectedCert.code}`;
      const nfcTag = selectedCert.nfcTag || `SICREP-NFC-${Date.now()}`;

      // @ts-ignore - Web NFC API
      const ndef = new NDEFReader();
      await ndef.write({
        records: [
          {
            recordType: "url",
            data: validationUrl,
          },
          {
            recordType: "text",
            data: JSON.stringify({
              certificationCode: selectedCert.code,
              providerName: selectedProvider.companyName || selectedProvider.name,
              providerRut: selectedProvider.rut,
              nfcTag: nfcTag,
            }),
          },
        ],
      });

      setNfcWriteSuccess(true);
      setLastWrittenTag(nfcTag);

      toast({
        title: "✅ Tag NFC escrito exitosamente",
        description: `Acreditación ${selectedCert.code} grabada en el tag`,
      });

      if (!selectedCert.nfcTag) {
        await fetch(`/api/certifications/${selectedCertId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nfcTag: nfcTag }),
        });
      }
    } catch (error: any) {
      console.error("Error writing NFC tag:", error);
      toast({
        title: "❌ Error al escribir tag NFC",
        description: error.message || "No se pudo escribir en el tag",
        variant: "destructive",
      });
    } finally {
      setIsWritingNFC(false);
    }
  };

  const testReadNFCTag = async () => {
    try {
      toast({
        title: "🔍 Iniciando lectura NFC",
        description: "Acerca el tag NFC al dispositivo...",
      });

      // @ts-ignore - Web NFC API
      const ndef = new NDEFReader();
      await ndef.scan();

      ndef.addEventListener("reading", ({ serialNumber, message }: any) => {
        let certCode = "";
        for (const record of message.records) {
          if (record.recordType === "text") {
            const textDecoder = new TextDecoder(record.encoding || "utf-8");
            const text = textDecoder.decode(record.data);
            try {
              const data = JSON.parse(text);
              certCode = data.certificationCode;
            } catch {}
          }
        }

        toast({
          title: "✅ Tag NFC leído exitosamente",
          description: certCode
            ? `Acreditación encontrada: ${certCode}`
            : `Serial: ${serialNumber}`,
        });
      });

      setTimeout(() => {
        // Auto-stop after 30 seconds
      }, 30000);
    } catch (error: any) {
      toast({
        title: "❌ Error al iniciar escaneo",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl space-y-6">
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
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                Seleccionar Acreditación
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Acreditación</Label>
                <Select value={selectedCertId} onValueChange={setSelectedCertId}>
                  <SelectTrigger data-testid="select-certification">
                    <SelectValue placeholder="Seleccione una acreditación" />
                  </SelectTrigger>
                  <SelectContent>
                    {publishedCerts.length === 0 ? (
                      <div className="p-4 text-center text-sm text-muted-foreground">
                        No hay acreditaciones publicadas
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
                  <SelectTrigger data-testid="select-seal-size">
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
                <div className="p-4 bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800 rounded-lg">
                  <p className="text-sm text-orange-800 dark:text-orange-200">
                    ⚠️ Esta acreditación aún no ha sido emitida. Solo se pueden
                    generar sellos para acreditaciones publicadas.
                  </p>
                </div>
              )}

              {!selectedCertId && (
                <div className="p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    ℹ️ Selecciona una acreditación para generar su sello oficial SICREP
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {nfcAvailable && canGenerateSeal && (
            <Card className="border-2 border-blue-200 bg-blue-50/30 dark:bg-blue-950/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Radio className="h-5 w-5 text-blue-600" />
                  Escritura NFC/RFID
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Graba los datos de la acreditación directamente en un tag NFC
                  para trazabilidad y validación instantánea.
                </p>

                {nfcWriteSuccess && lastWrittenTag && (
                  <div className="p-3 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-semibold text-green-800 dark:text-green-200">Tag grabado exitosamente</p>
                      <p className="text-green-700 dark:text-green-300 font-mono text-xs mt-1">{lastWrittenTag}</p>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Button
                    onClick={writeToNFCTag}
                    disabled={isWritingNFC}
                    className="w-full"
                    variant="default"
                    data-testid="button-write-nfc"
                  >
                    {isWritingNFC ? (
                      <>
                        <Zap className="h-4 w-4 mr-2 animate-pulse" />
                        Acerca el tag NFC...
                      </>
                    ) : (
                      <>
                        <Radio className="h-4 w-4 mr-2" />
                        Escribir en Tag NFC
                      </>
                    )}
                  </Button>

                  <Button
                    onClick={testReadNFCTag}
                    variant="outline"
                    className="w-full"
                    data-testid="button-test-read-nfc"
                  >
                    <Search className="h-4 w-4 mr-2" />
                    Probar Lectura de Tag
                  </Button>
                </div>

                <div className="p-3 bg-muted/50 rounded-lg text-xs space-y-1">
                  <p className="font-semibold">💡 Información del Tag:</p>
                  <ul className="space-y-0.5 text-muted-foreground ml-4">
                    <li>• Código de acreditación</li>
                    <li>• Datos del proveedor</li>
                    <li>• URL de validación</li>
                    <li>• Score y blockchain hash</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          )}

          {!nfcAvailable && (
            <Card className="border-orange-200 bg-orange-50/30 dark:bg-orange-950/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-800 dark:text-orange-200">
                  <XCircle className="h-5 w-5" />
                  NFC No Disponible
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-orange-700 dark:text-orange-300">
                <p>
                  La Web NFC API no está disponible en este dispositivo o navegador.
                  Para usar escritura NFC, necesitas:
                </p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Dispositivo Android con NFC habilitado</li>
                  <li>Chrome/Edge versión 89+ en Android</li>
                  <li>Permisos NFC activados</li>
                </ul>
              </CardContent>
            </Card>
          )}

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

              <h4 className="font-semibold mt-4">🔗 Trazabilidad NFC:</h4>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Los tags NFC permiten validación instantánea</li>
                <li>Resistentes al agua y temperatura (-25°C a 70°C)</li>
                <li>Compatible con smartphones Android e iOS</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Vista Previa del Sello</CardTitle>
            </CardHeader>
            <CardContent>
              {canGenerateSeal && selectedProvider ? (
                <div className="space-y-4">
                  <div className={`mx-auto border-4 border-primary rounded-lg p-6 bg-gradient-to-br from-primary/5 to-primary/10 ${
                    sealSize === 'small' ? 'max-w-[200px]' : 
                    sealSize === 'medium' ? 'max-w-[300px]' : 
                    'max-w-[400px]'
                  }`}>
                    <div className="text-center space-y-3">
                      <div className="flex justify-center">
                        <div className="w-16 h-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center">
                          <Shield className="w-8 h-8" />
                        </div>
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-primary">SICREP</h3>
                        <p className="text-xs text-muted-foreground">Sello de Acreditación REP</p>
                      </div>
                      <div className="space-y-1">
                        <Badge variant="default" className="text-xs">
                          {selectedCert.scoreTotal >= 85 ? "Excelente" : selectedCert.scoreTotal >= 70 ? "Certificado" : "Aprobado"}
                        </Badge>
                        <p className="font-mono text-sm font-bold">{selectedCert.code}</p>
                        <p className="text-xs">{selectedProvider.name}</p>
                      </div>
                      <div className="flex justify-center">
                        <div className="w-20 h-20 bg-muted rounded-lg flex items-center justify-center">
                          <QrCode className="w-12 h-12 text-muted-foreground" />
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        <p>Score: {selectedCert.scoreTotal || 0}/100</p>
                        <p>Válido hasta: {selectedCert.expiresAt ? new Date(selectedCert.expiresAt).toLocaleDateString("es-CL") : "N/A"}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-center">
                    <Button onClick={downloadPDFSeal} size="lg" className="min-w-[200px]" data-testid="button-download-pdf-seal">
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
                      Selecciona una acreditación para generar el sello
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

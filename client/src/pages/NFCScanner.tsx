import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Scan,
  Wifi,
  CheckCircle,
  XCircle,
  AlertCircle,
  Info,
  Package,
  MapPin,
  Calendar,
  Shield,
  Hash,
  Download,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import QRCode from "qrcode";

interface NFCScanResult {
  tagId: string;
  serialNumber: string;
  data: any;
  timestamp: Date;
  certification?: any;
  provider?: any;
  material?: any;
}

export default function NFCScanner() {
  const { toast } = useToast();
  const [isScanning, setIsScanning] = useState(false);
  const [nfcSupported, setNfcSupported] = useState<boolean | null>(null);
  const [scanResult, setScanResult] = useState<NFCScanResult | null>(null);
  const [scanHistory, setScanHistory] = useState<NFCScanResult[]>([]);

  useEffect(() => {
    // Check if Web NFC API is supported
    if ("NDEFReader" in window) {
      setNfcSupported(true);
    } else {
      setNfcSupported(false);
    }

    // Load scan history from localStorage
    const savedHistory = localStorage.getItem("nfc_scan_history");
    if (savedHistory) {
      try {
        setScanHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Error loading scan history:", e);
      }
    }
  }, []);

  const startNFCScan = async () => {
    if (!nfcSupported) {
      toast({
        title: "NFC no soportado",
        description: "Tu dispositivo no soporta Web NFC API",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsScanning(true);

      // @ts-ignore - Web NFC API
      const ndef = new NDEFReader();
      await ndef.scan();

      toast({
        title: "Escaneo iniciado",
        description: "Acerca tu dispositivo al tag NFC",
      });

      ndef.addEventListener("reading", async ({ message, serialNumber }: any) => {
        setIsScanning(false);

        let tagData: any = {};
        let tagId = "";

        // Parse NDEF message
        for (const record of message.records) {
          if (record.recordType === "text") {
            const textDecoder = new TextDecoder(record.encoding || "utf-8");
            const text = textDecoder.decode(record.data);
            try {
              tagData = JSON.parse(text);
              tagId = tagData.certificationCode || tagData.tagId || "";
            } catch {
              tagData = { text };
            }
          } else if (record.recordType === "url") {
            const textDecoder = new TextDecoder();
            tagData.url = textDecoder.decode(record.data);
          }
        }

        // Fetch certification data from backend
        let certificationData = null;
        if (tagId) {
          try {
            const response = await fetch(`/api/nfc/${tagId}/trace`);
            if (response.ok) {
              certificationData = await response.json();
            }
          } catch (error) {
            console.error("Error fetching certification data:", error);
          }
        }

        const result: NFCScanResult = {
          tagId: tagId || serialNumber,
          serialNumber,
          data: tagData,
          timestamp: new Date(),
          certification: certificationData?.certification,
          provider: certificationData?.provider,
          material: certificationData?.material,
        };

        setScanResult(result);

        // Save to history
        const newHistory = [result, ...scanHistory].slice(0, 10);
        setScanHistory(newHistory);
        localStorage.setItem("nfc_scan_history", JSON.stringify(newHistory));

        // Log scan event to backend
        if (tagId) {
          try {
            await fetch("/api/nfc-events", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                certificationId: certificationData?.certification?.id,
                nfcTag: tagId,
                action: "Escaneo PWA",
                location: "Móvil",
                userName: "Usuario Público",
                metadata: JSON.stringify({ serialNumber, userAgent: navigator.userAgent }),
              }),
            });
          } catch (error) {
            console.error("Error logging scan event:", error);
          }
        }

        toast({
          title: "Tag escaneado",
          description: `Tag ID: ${result.tagId}`,
        });
      });

      ndef.addEventListener("readingerror", () => {
        setIsScanning(false);
        toast({
          title: "Error de lectura",
          description: "No se pudo leer el tag NFC",
          variant: "destructive",
        });
      });
    } catch (error: any) {
      setIsScanning(false);
      toast({
        title: "Error",
        description: error.message || "No se pudo iniciar el escaneo NFC",
        variant: "destructive",
      });
    }
  };

  const stopNFCScan = () => {
    setIsScanning(false);
    toast({
      title: "Escaneo detenido",
      description: "El escaneo NFC ha sido cancelado",
    });
  };

  const clearHistory = () => {
    setScanHistory([]);
    localStorage.removeItem("nfc_scan_history");
    toast({
      title: "Historial borrado",
      description: "El historial de escaneos ha sido eliminado",
    });
  };

  const downloadQRCode = async (tagId: string) => {
    try {
      const qrDataUrl = await QRCode.toDataURL(
        `${window.location.origin}/validate/${tagId}`,
        {
          errorCorrectionLevel: "H",
          type: "image/png",
          width: 512,
          margin: 2,
        }
      );

      const link = document.createElement("a");
      link.href = qrDataUrl;
      link.download = `QR-${tagId}.png`;
      link.click();

      toast({
        title: "QR descargado",
        description: "El código QR ha sido descargado",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo generar el código QR",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-2xl space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Wifi className="h-10 w-10 text-primary" />
          <h1 className="text-4xl font-bold">Escáner NFC</h1>
        </div>
        <p className="text-muted-foreground">
          Escanea tags NFC de certificados SICREP
        </p>
      </div>

      {/* NFC Support Check */}
      {nfcSupported === false && (
        <Alert variant="destructive">
          <XCircle className="h-4 w-4" />
          <AlertTitle>NFC no soportado</AlertTitle>
          <AlertDescription>
            Tu dispositivo o navegador no soporta Web NFC API. Por favor, usa Chrome
            en Android o un dispositivo compatible.
          </AlertDescription>
        </Alert>
      )}

      {nfcSupported === null && (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>Verificando compatibilidad</AlertTitle>
          <AlertDescription>
            Verificando si tu dispositivo soporta NFC...
          </AlertDescription>
        </Alert>
      )}

      {/* Scanner Controls */}
      {nfcSupported && (
        <Card className="border-2 border-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scan className="h-5 w-5" />
              Control de Escaneo
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!isScanning ? (
              <Button
                onClick={startNFCScan}
                size="lg"
                className="w-full h-16 text-lg"
              >
                <Wifi className="h-6 w-6 mr-2" />
                Iniciar Escaneo NFC
              </Button>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-3 p-6 bg-primary/10 rounded-lg animate-pulse">
                  <Wifi className="h-8 w-8 text-primary animate-bounce" />
                  <p className="text-lg font-semibold">
                    Acerca el tag NFC al dispositivo...
                  </p>
                </div>
                <Button
                  onClick={stopNFCScan}
                  variant="outline"
                  size="lg"
                  className="w-full"
                >
                  Cancelar Escaneo
                </Button>
              </div>
            )}

            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription className="text-xs">
                Asegúrate de habilitar NFC en la configuración de tu dispositivo.
                Acerca el tag a la parte trasera de tu teléfono.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      )}

      {/* Scan Result */}
      {scanResult && (
        <Card className="border-2 border-green-500">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                Tag Escaneado
              </CardTitle>
              <Badge variant="default">
                {new Date(scanResult.timestamp).toLocaleTimeString("es-CL")}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Tag Info */}
            <div className="grid gap-3">
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <span className="text-sm text-muted-foreground">Tag ID:</span>
                <span className="font-mono font-medium">{scanResult.tagId}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <span className="text-sm text-muted-foreground">Serial:</span>
                <span className="font-mono text-sm">{scanResult.serialNumber}</span>
              </div>
            </div>

            {/* Certification Info */}
            {scanResult.certification && (
              <div className="space-y-3 pt-3 border-t">
                <h4 className="font-semibold flex items-center gap-2">
                  <Shield className="h-4 w-4 text-primary" />
                  Certificación REP
                </h4>
                <div className="grid gap-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Código:</span>
                    <Badge variant="outline">{scanResult.certification.code}</Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Estado:</span>
                    <Badge>{scanResult.certification.status}</Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Score Total:</span>
                    <span className="font-bold text-lg">
                      {scanResult.certification.scoreTotal}/100
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Provider Info */}
            {scanResult.provider && (
              <div className="space-y-3 pt-3 border-t">
                <h4 className="font-semibold flex items-center gap-2">
                  <Package className="h-4 w-4 text-blue-600" />
                  Proveedor
                </h4>
                <div className="grid gap-2">
                  <div className="text-sm">
                    <div className="font-semibold">{scanResult.provider.name}</div>
                    <div className="text-muted-foreground">
                      RUT: {scanResult.provider.rut}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Material Info */}
            {scanResult.material && (
              <div className="space-y-3 pt-3 border-t">
                <h4 className="font-semibold flex items-center gap-2">
                  <Package className="h-4 w-4 text-orange-600" />
                  Material CPS
                </h4>
                <div className="grid gap-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Código:</span>
                    <span className="font-medium">{scanResult.material.code}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Material:</span>
                    <span className="font-medium">{scanResult.material.material}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Reciclabilidad:</span>
                    <Badge variant="secondary">
                      {scanResult.material.recyclability}%
                    </Badge>
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 pt-3 border-t">
              <Button
                onClick={() => downloadQRCode(scanResult.tagId)}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                <Download className="h-4 w-4 mr-2" />
                Descargar QR
              </Button>
              <Button
                onClick={() => window.open(`/nfc-traceability?tag=${scanResult.tagId}`, "_blank")}
                variant="default"
                size="sm"
                className="flex-1"
              >
                Ver Trazabilidad
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Scan History */}
      {scanHistory.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Historial de Escaneos
              </CardTitle>
              <Button onClick={clearHistory} variant="ghost" size="sm">
                Limpiar
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {scanHistory.map((scan, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => setScanResult(scan)}
                >
                  <div className="flex items-center gap-3">
                    <Wifi className="h-4 w-4 text-primary" />
                    <div>
                      <div className="font-medium text-sm">{scan.tagId}</div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(scan.timestamp).toLocaleString("es-CL")}
                      </div>
                    </div>
                  </div>
                  {scan.certification && (
                    <Badge variant="outline" className="text-xs">
                      {scan.certification.code}
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Install PWA Prompt */}
      <Card className="bg-gradient-to-r from-primary/10 to-primary/5">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-primary mt-0.5" />
            <div className="space-y-2">
              <h4 className="font-semibold">Instalar como App</h4>
              <p className="text-sm text-muted-foreground">
                Instala esta PWA en tu dispositivo para acceso rápido y uso offline.
                Busca la opción "Agregar a pantalla de inicio" en el menú de tu navegador.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

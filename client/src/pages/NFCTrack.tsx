import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Scan,
  CheckCircle,
  XCircle,
  AlertCircle,
  Smartphone,
  Clock,
  Package,
  User,
  CheckCheck,
  Loader,
} from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";

interface ScanData {
  id: string;
  nfcTag: string;
  location: string;
  latitude?: string;
  longitude?: string;
  scannedBy: string;
  scannerName: string;
  isValid: boolean;
  createdAt: string;
  metadata?: {
    certCode?: string;
    providerName?: string;
    material?: string;
  };
}

export default function NFCTrack() {
  const { user } = useAuth();
  const [nfcCode, setNfcCode] = useState("");
  const [location, setLocation] = useState("");
  const [scanData, setScanData] = useState<ScanData | null>(null);
  const [scanHistory, setScanHistory] = useState<ScanData[]>([]);

  // Get current geolocation
  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        setLocation(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
      });
    }
  };

  // Validate NFC
  const validateMutation = useMutation({
    mutationFn: async (code: string) => {
      const response = await fetch(`/api/nfc-tags/${code}`);
      if (!response.ok) throw new Error("Código NFC no encontrado");
      return response.json();
    },
  });

  // Register scan
  const scanMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("No autenticado");
      if (!nfcCode.trim()) throw new Error("Ingrese código NFC");

      const response = await apiRequest(
        "POST",
        "/api/nfc/register-scan",
        {
          nfcTag: nfcCode.trim(),
          location: location || "No especificada",
          scannedBy: user.id,
          scannerName: user.fullName,
          metadata: { timestamp: new Date().toISOString() },
        }
      );

      return response.json();
    },
    onSuccess: (data) => {
      setScanData(data);
      setScanHistory([data, ...scanHistory]);
      setNfcCode("");
      setLocation("");
    },
  });

  const handleScan = async () => {
    if (!nfcCode.trim()) return;
    
    try {
      const nfcTag = await validateMutation.mutateAsync(nfcCode.trim());
      await scanMutation.mutateAsync();
    } catch (error: any) {
      setScanData({
        id: "",
        nfcTag: nfcCode,
        location: location || "No especificada",
        scannedBy: user?.id || "",
        scannerName: user?.fullName || "Desconocido",
        isValid: false,
        createdAt: new Date().toISOString(),
      });
    }
  };

  const isLoading = validateMutation.isPending || scanMutation.isPending;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-chart-2/5 p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-primary text-primary-foreground rounded-lg flex items-center justify-center">
              <Smartphone className="w-8 h-8" />
            </div>
          </div>
          <h1 className="text-4xl font-bold">NFC Tracking</h1>
          <p className="text-muted-foreground text-lg">
            Escanee empaques certificados REP
          </p>
        </div>

        {/* Scan Card */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scan className="h-5 w-5" />
              Nuevo Escaneo
            </CardTitle>
            <CardDescription>
              Ingrese o escanee el código NFC/QR del empaque
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nfc-input">Código NFC/QR</Label>
              <Input
                id="nfc-input"
                placeholder="Ingrese o escanee código..."
                value={nfcCode}
                onChange={(e) => setNfcCode(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleScan()}
                disabled={isLoading}
                data-testid="input-nfc-code"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Ubicación</Label>
              <div className="flex gap-2">
                <Input
                  id="location"
                  placeholder="Lat, Long o descripción"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  disabled={isLoading}
                  data-testid="input-location"
                />
                <Button
                  variant="outline"
                  onClick={getLocation}
                  disabled={isLoading}
                  data-testid="button-get-location"
                >
                  📍
                </Button>
              </div>
            </div>

            <Button
              onClick={handleScan}
              disabled={isLoading || !nfcCode.trim()}
              className="w-full"
              data-testid="button-scan"
            >
              {isLoading ? (
                <>
                  <Loader className="w-4 h-4 mr-2 animate-spin" />
                  Procesando...
                </>
              ) : (
                <>
                  <Scan className="w-4 h-4 mr-2" />
                  Registrar Escaneo
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Result */}
        {scanData && (
          <Card className={scanData.isValid ? "border-2 border-green-500" : "border-2 border-red-500"}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {scanData.isValid ? (
                  <>
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    Escaneo Registrado
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-red-500" />
                    Código Inválido
                  </>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Código NFC</p>
                  <p className="font-mono text-sm">{scanData.nfcTag}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Ubicación</p>
                  <p className="text-sm">{scanData.location}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Usuario</p>
                  <p className="text-sm">{scanData.scannerName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Timestamp</p>
                  <p className="text-sm">
                    {format(new Date(scanData.createdAt), "dd MMM yyyy HH:mm", {
                      locale: es,
                    })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Scan History */}
        {scanHistory.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Historial de Escaneos ({scanHistory.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {scanHistory.map((scan, idx) => (
                <div
                  key={`${scan.id}-${idx}`}
                  className="flex items-center justify-between p-3 border rounded-lg hover-elevate"
                  data-testid={`scan-history-${idx}`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-mono text-sm">{scan.nfcTag}</p>
                      {scan.isValid && (
                        <Badge variant="outline" className="text-green-600">
                          <CheckCheck className="w-3 h-3 mr-1" />
                          Válido
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {scan.location} • {scan.scannerName}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(scan.createdAt), "HH:mm", { locale: es })}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

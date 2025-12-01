import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BlockchainViewer from "@/components/BlockchainViewer";
import { validateChain } from "@/lib/blockchain-client";
import { Search, Download, RefreshCw, Shield } from "lucide-react";
import type { Block } from "@/lib/blockchain-client";

export default function BlockchainTraceability() {
  const [certificationCode, setCertificationCode] = useState("");
  const [searchCode, setSearchCode] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<{
    isValid: boolean;
    invalidBlock?: number;
    error?: string;
  } | null>(null);

  // Fetch blockchain data from API
  const { data: blockchainData, isLoading, refetch } = useQuery<{ blocks: Block[]; certificationCode?: string }>({
    queryKey: ["/api/blockchain", searchCode],
    enabled: !!searchCode,
  });

  const handleSearch = () => {
    setSearchCode(certificationCode);
    setValidationResult(null);
  };

  const handleValidate = async () => {
    if (!blockchainData?.blocks) return;

    setIsValidating(true);
    try {
      const result = await validateChain(blockchainData.blocks);
      setValidationResult(result);
    } catch (error) {
      console.error('Error validando cadena:', error);
      setValidationResult({
        isValid: false,
        error: 'Error al validar la cadena'
      });
    } finally {
      setIsValidating(false);
    }
  };

  const handleExport = () => {
    if (!blockchainData?.blocks) return;

    const exportData = {
      exported: new Date().toISOString(),
      certificationCode: blockchainData.certificationCode,
      blocks: blockchainData.blocks
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blockchain-${blockchainData.certificationCode || 'export'}-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Ejemplo de datos mock para demo
  const mockBlocks: Block[] = [
    {
      hash: "000ab3f5c8d2e1234567890abcdef1234567890abcdef1234567890abcdef123",
      previousHash: "0",
      timestamp: Date.now() - 86400000 * 2,
      data: {
        action: "CREATED",
        certificationCode: "CRT-2024-001",
        providerName: "EcoPackaging Chile",
        providerRut: "76.123.456-7",
        materialType: "Cartón Reciclado",
        weight: "250kg",
        recyclability: 95
      },
      nonce: 12453
    },
    {
      hash: "0004d6e9b2f3a4567890bcdef2345678901cdef234567890cdef1234567890ab",
      previousHash: "000ab3f5c8d2e1234567890abcdef1234567890abcdef1234567890abcdef123",
      timestamp: Date.now() - 86400000,
      data: {
        action: "EVALUATED",
        certificationCode: "CRT-2024-001",
        evaluator: "Juan Pérez",
        scoreDocumentales: 38,
        scoreOperativos: 37,
        scoreValorAgregado: 18,
        scoreTotal: 93,
        status: "APPROVED"
      },
      nonce: 8721
    },
    {
      hash: "000c5f8a1d4e2b567890cdef3456789012def345678901def234567890def012",
      previousHash: "0004d6e9b2f3a4567890bcdef2345678901cdef234567890cdef1234567890ab",
      timestamp: Date.now() - 3600000,
      data: {
        action: "CERTIFIED",
        certificationCode: "CRT-2024-001",
        nfcTag: "SICREP-NFC-001-2024",
        blockchainHash: "000c5f8a1d4e2b567890cdef3456789012def345678901def234567890def012",
        issuedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 31536000000).toISOString()
      },
      nonce: 15234
    }
  ];

  const blocksToDisplay = blockchainData?.blocks || mockBlocks;
  const isValid = validationResult?.isValid ?? true;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Trazabilidad Blockchain</h1>
          <p className="text-muted-foreground">
            Sistema inmutable de verificación criptográfica para certificaciones REP
          </p>
        </div>
      </div>

      <Tabs defaultValue="search" className="space-y-4">
        <TabsList>
          <TabsTrigger value="search">Buscar Certificación</TabsTrigger>
          <TabsTrigger value="demo">Demostración</TabsTrigger>
          <TabsTrigger value="info">Información</TabsTrigger>
        </TabsList>

        <TabsContent value="search" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Buscar Cadena de Bloques</CardTitle>
              <CardDescription>
                Ingresa el código de certificación para ver su historial completo en la blockchain
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <div className="flex-1">
                  <Label htmlFor="cert-code">Código de Certificación</Label>
                  <Input
                    id="cert-code"
                    placeholder="Ej: CRT-2024-001"
                    value={certificationCode}
                    onChange={(e) => setCertificationCode(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  />
                </div>
                <div className="flex items-end gap-2">
                  <Button onClick={handleSearch} disabled={!certificationCode || isLoading}>
                    <Search className="w-4 h-4 mr-2" />
                    Buscar
                  </Button>
                  <Button variant="outline" onClick={() => refetch()} disabled={!searchCode}>
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {searchCode && (
            <>
              {isLoading ? (
                <Card>
                  <CardContent className="flex items-center justify-center py-12">
                    <div className="text-center">
                      <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4" />
                      <p className="text-muted-foreground">Cargando cadena de bloques...</p>
                    </div>
                  </CardContent>
                </Card>
              ) : blockchainData?.blocks ? (
                <BlockchainViewer
                  blocks={blockchainData.blocks}
                  certificationCode={blockchainData.certificationCode}
                  isValid={isValid}
                  onValidate={handleValidate}
                />
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-muted-foreground">
                      No se encontró información blockchain para esta certificación
                    </p>
                  </CardContent>
                </Card>
              )}

              {blockchainData?.blocks && (
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={handleExport}>
                    <Download className="w-4 h-4 mr-2" />
                    Exportar JSON
                  </Button>
                  <Button onClick={handleValidate} disabled={isValidating}>
                    <Shield className="w-4 h-4 mr-2" />
                    {isValidating ? 'Validando...' : 'Validar Integridad'}
                  </Button>
                </div>
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="demo" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Demostración: Certificación CRT-2024-001</CardTitle>
              <CardDescription>
                Ejemplo de cadena de bloques completa para una certificación
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Esta es una cadena de bloques de ejemplo que muestra el ciclo completo de una certificación,
                desde su creación hasta la emisión del certificado.
              </p>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleExport}>
                  <Download className="w-4 h-4 mr-2" />
                  Exportar Ejemplo
                </Button>
              </div>
            </CardContent>
          </Card>

          <BlockchainViewer
            blocks={mockBlocks}
            certificationCode="CRT-2024-001"
            isValid={isValid}
            onValidate={handleValidate}
          />
        </TabsContent>

        <TabsContent value="info" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>¿Qué es la Trazabilidad Blockchain?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Seguridad Criptográfica</h3>
                <p className="text-sm text-muted-foreground">
                  Cada certificación genera una cadena de bloques enlazados criptográficamente usando
                  algoritmo SHA-256. Cualquier modificación en un bloque invalida toda la cadena,
                  garantizando la inmutabilidad de los datos.
                </p>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Prueba de Trabajo (Proof of Work)</h3>
                <p className="text-sm text-muted-foreground">
                  Cada bloque requiere encontrar un "nonce" que genere un hash con dificultad específica
                  (comienza con N ceros). Esto hace computacionalmente costoso modificar la historia.
                </p>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Eventos Rastreados</h3>
                <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                  <li>Creación de certificación</li>
                  <li>Evaluación y scoring</li>
                  <li>Aprobación/Rechazo</li>
                  <li>Emisión de certificado</li>
                  <li>Activación NFC</li>
                  <li>Renovaciones y actualizaciones</li>
                </ul>
              </div>

              <div className="p-4 bg-muted/50 rounded-md">
                <h3 className="font-semibold mb-2">Especificaciones Técnicas</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Algoritmo:</span>
                    <span className="ml-2 font-mono">SHA-256</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Dificultad PoW:</span>
                    <span className="ml-2 font-mono">2 ceros</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Tamaño Hash:</span>
                    <span className="ml-2 font-mono">64 caracteres</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Formato:</span>
                    <span className="ml-2 font-mono">Hexadecimal</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

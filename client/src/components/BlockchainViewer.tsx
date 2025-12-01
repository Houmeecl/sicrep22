import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  CheckCircle,
  XCircle,
  Copy,
  Eye,
  EyeOff,
  Shield,
  Link as LinkIcon,
  Clock,
  Hash,
  Database
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Block {
  hash: string;
  previousHash: string;
  timestamp: number;
  data: Record<string, any>;
  nonce: number;
}

interface BlockchainViewerProps {
  blocks: Block[];
  certificationCode?: string;
  isValid?: boolean;
  onValidate?: () => void;
}

export default function BlockchainViewer({
  blocks,
  certificationCode,
  isValid = true,
  onValidate
}: BlockchainViewerProps) {
  const [expandedBlocks, setExpandedBlocks] = useState<Set<number>>(new Set([blocks.length - 1]));
  const [showFullHashes, setShowFullHashes] = useState(false);
  const { toast } = useToast();

  const toggleBlock = (index: number) => {
    const newExpanded = new Set(expandedBlocks);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedBlocks(newExpanded);
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copiado",
      description: `${label} copiado al portapapeles`,
    });
  };

  const formatHash = (hash: string) => {
    if (!hash) return 'N/A';
    if (showFullHashes) return hash;
    return `${hash.substring(0, 8)}...${hash.substring(hash.length - 8)}`;
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('es-CL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Database className="w-5 h-5" />
                Cadena de Bloques - Trazabilidad
              </CardTitle>
              <CardDescription>
                {certificationCode && `Certificación: ${certificationCode}`}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFullHashes(!showFullHashes)}
              >
                {showFullHashes ? (
                  <>
                    <EyeOff className="w-4 h-4 mr-2" />
                    Ocultar Hashes
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4 mr-2" />
                    Ver Hashes Completos
                  </>
                )}
              </Button>
              {onValidate && (
                <Button
                  variant="default"
                  size="sm"
                  onClick={onValidate}
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Validar Cadena
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Alert variant={isValid ? "default" : "destructive"}>
            {isValid ? (
              <CheckCircle className="h-4 w-4" />
            ) : (
              <XCircle className="h-4 w-4" />
            )}
            <AlertDescription>
              {isValid ? (
                <>
                  <strong>Cadena Válida</strong> - La integridad de todos los bloques ha sido verificada.
                  Contiene {blocks.length} bloque{blocks.length !== 1 ? 's' : ''} enlazados criptográficamente.
                </>
              ) : (
                <>
                  <strong>Cadena Inválida</strong> - Se detectaron inconsistencias en la cadena de bloques.
                  La trazabilidad puede haber sido comprometida.
                </>
              )}
            </AlertDescription>
          </Alert>

          <div className="mt-4 grid grid-cols-3 gap-4">
            <div className="text-center p-3 bg-muted/50 rounded-md">
              <div className="text-2xl font-bold text-primary">{blocks.length}</div>
              <div className="text-xs text-muted-foreground">Bloques</div>
            </div>
            <div className="text-center p-3 bg-muted/50 rounded-md">
              <div className="text-2xl font-bold text-chart-2">
                {blocks[blocks.length - 1]?.nonce || 0}
              </div>
              <div className="text-xs text-muted-foreground">Último Nonce</div>
            </div>
            <div className="text-center p-3 bg-muted/50 rounded-md">
              <Badge variant={isValid ? "default" : "destructive"} className="text-sm">
                {isValid ? "VÁLIDO" : "INVÁLIDO"}
              </Badge>
              <div className="text-xs text-muted-foreground mt-1">Estado</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Blockchain Visualization */}
      <div className="space-y-4">
        {blocks.map((block, index) => {
          const isExpanded = expandedBlocks.has(index);
          const isGenesis = index === 0;
          const isLatest = index === blocks.length - 1;

          return (
            <div key={index} className="relative">
              <Card className={isLatest ? "ring-2 ring-primary" : ""}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary text-primary-foreground font-bold">
                        {index}
                      </div>
                      <div>
                        <CardTitle className="text-lg">
                          {isGenesis ? "Bloque Génesis" : isLatest ? "Bloque Actual" : `Bloque ${index}`}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-2 mt-1">
                          <Clock className="w-3 h-3" />
                          {formatTimestamp(block.timestamp)}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {isLatest && (
                        <Badge variant="default">Último</Badge>
                      )}
                      {isGenesis && (
                        <Badge variant="secondary">Génesis</Badge>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleBlock(index)}
                      >
                        {isExpanded ? "Contraer" : "Expandir"}
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent>
                  {/* Hash del bloque actual */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-md">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <Hash className="w-4 h-4 text-primary flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs text-muted-foreground mb-1">Hash del Bloque</div>
                          <code className="text-xs font-mono break-all">
                            {formatHash(block.hash)}
                          </code>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(block.hash, "Hash")}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>

                    {/* Hash del bloque anterior */}
                    {!isGenesis && (
                      <div className="flex items-center justify-between p-3 bg-muted/30 rounded-md">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <LinkIcon className="w-4 h-4 text-chart-2 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs text-muted-foreground mb-1">Hash Anterior</div>
                            <code className="text-xs font-mono break-all">
                              {formatHash(block.previousHash)}
                            </code>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(block.previousHash, "Hash anterior")}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                    )}

                    {/* Nonce */}
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">Nonce:</span>
                      <Badge variant="outline">{block.nonce}</Badge>
                      <span className="text-xs text-muted-foreground">
                        (Prueba de trabajo)
                      </span>
                    </div>

                    {/* Datos del bloque (expandible) */}
                    {isExpanded && (
                      <>
                        <Separator />
                        <div className="space-y-2">
                          <div className="text-sm font-semibold">Datos del Bloque:</div>
                          <div className="p-3 bg-muted/30 rounded-md">
                            <pre className="text-xs font-mono overflow-x-auto whitespace-pre-wrap">
                              {JSON.stringify(block.data, null, 2)}
                            </pre>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Connector line to next block */}
              {index < blocks.length - 1 && (
                <div className="flex justify-center my-2">
                  <div className="w-0.5 h-8 bg-gradient-to-b from-primary to-chart-2"></div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Technical Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Información Técnica</CardTitle>
        </CardHeader>
        <CardContent className="text-xs space-y-2">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Algoritmo de Hash:</span>
            <span className="font-mono">SHA-256</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Dificultad PoW:</span>
            <span className="font-mono">2 ceros</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Última actualización:</span>
            <span>{formatTimestamp(blocks[blocks.length - 1]?.timestamp || Date.now())}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

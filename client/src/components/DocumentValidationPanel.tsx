import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import { 
  FileCheck, AlertTriangle, CheckCircle, XCircle, Clock, 
  RefreshCw, Eye, Shield, Loader2
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DocumentValidation {
  id: string;
  documentId: string | null;
  requestDocumentId: string | null;
  documentType: string;
  documentUrl: string | null;
  validationType: string;
  status: string;
  confidenceScore: string | null;
  findings: string | null;
  ocrText: string | null;
  evaluatorOverride: boolean;
  evaluatorNotes: string | null;
  validatedBy: string | null;
  validatedAt: string | null;
  createdAt: string;
}

interface Document {
  id: string;
  documentType: string;
  fileName: string | null;
  category?: string;
  status?: string;
  validations?: DocumentValidation[];
}

interface DocumentValidationPanelProps {
  certificationId: string;
  documents: Document[];
  requiredDocumentTypes: string[];
  currentPhase: string;
  userRole?: string;
}

const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  rut_certificate: "Certificado RUT",
  incorporation_cert: "Certificado de Constitución",
  legal_rep_id: "Cédula Representante Legal",
  mutualidad_cert: "Certificado de Mutualidad",
  product_declarations: "Declaraciones de Productos",
  packaging_specifications: "Especificaciones de Embalajes",
  esg_worksheet: "Planilla ESG",
  self_assessment: "Autoevaluación",
  photographic_evidence: "Evidencia Fotográfica",
  audit_report: "Informe de Auditoría",
  digital_signature: "Firma Digital",
  technical_report: "Informe Técnico",
  nfc_delivery_receipt: "Recibo de Entrega NFC",
  retc_xml: "XML RETC",
  final_certificate: "Certificado Final",
  payment_proof: "Comprobante de Pago",
  other: "Otro Documento",
};

const STATUS_CONFIG: Record<string, { icon: any; color: string; label: string }> = {
  pending: { icon: Clock, color: "text-yellow-500", label: "Pendiente" },
  validating: { icon: Loader2, color: "text-blue-500", label: "Validando" },
  valid: { icon: CheckCircle, color: "text-green-500", label: "Válido" },
  invalid: { icon: XCircle, color: "text-red-500", label: "Inválido" },
  requires_review: { icon: Eye, color: "text-orange-500", label: "Requiere Revisión" },
  approved: { icon: Shield, color: "text-green-600", label: "Aprobado" },
  rejected: { icon: XCircle, color: "text-red-600", label: "Rechazado" },
};

export default function DocumentValidationPanel({
  certificationId,
  documents,
  requiredDocumentTypes,
  currentPhase,
  userRole,
}: DocumentValidationPanelProps) {
  const { toast } = useToast();
  const [selectedValidation, setSelectedValidation] = useState<DocumentValidation | null>(null);
  const [overrideDialogOpen, setOverrideDialogOpen] = useState(false);
  const [overrideStatus, setOverrideStatus] = useState<string>("");
  const [overrideNotes, setOverrideNotes] = useState("");

  const canOverride = userRole === "admin" || userRole === "evaluador" || userRole === "auditor";

  const documentIds = documents.map(d => d.id).join(',');
  
  const { data: validations = [], isLoading: validationsLoading, refetch: refetchValidations } = useQuery<DocumentValidation[]>({
    queryKey: ["/api/certifications", certificationId, "validations", documentIds],
    queryFn: async () => {
      if (documents.length === 0) return [];
      
      const allValidations: DocumentValidation[] = [];
      const fetchPromises = documents.map(async (doc) => {
        try {
          const response = await apiRequest("GET", `/api/documents/${doc.id}/validations`);
          return response.json();
        } catch (error) {
          console.error(`Error fetching validations for doc ${doc.id}:`, error);
          return [];
        }
      });
      
      const results = await Promise.all(fetchPromises);
      results.forEach((docValidations: DocumentValidation[]) => {
        if (Array.isArray(docValidations)) {
          allValidations.push(...docValidations);
        }
      });
      
      return allValidations;
    },
    enabled: documents.length > 0,
  });

  const validateMutation = useMutation({
    mutationFn: async ({ documentId, validationType }: { documentId: string; validationType: string }) => {
      return apiRequest("POST", `/api/certifications/${certificationId}/documents/${documentId}/validate`, {
        validationType,
      });
    },
    onSuccess: () => {
      toast({
        title: "Validación iniciada",
        description: "El documento está siendo validado automáticamente.",
      });
      refetchValidations();
      queryClient.invalidateQueries({ queryKey: ["/api/certifications", certificationId] });
    },
    onError: (error: any) => {
      toast({
        title: "Error al validar",
        description: error.message || "No se pudo iniciar la validación del documento.",
        variant: "destructive",
      });
    },
  });

  const overrideMutation = useMutation({
    mutationFn: async ({ validationId, status, notes }: { validationId: string; status: string; notes: string }) => {
      return apiRequest("PATCH", `/api/document-validations/${validationId}/override`, {
        status,
        notes,
      });
    },
    onSuccess: () => {
      toast({
        title: "Override aplicado",
        description: "El estado de validación ha sido actualizado por el evaluador.",
      });
      setOverrideDialogOpen(false);
      setSelectedValidation(null);
      setOverrideNotes("");
      refetchValidations();
      queryClient.invalidateQueries({ queryKey: ["/api/certifications", certificationId] });
    },
    onError: (error: any) => {
      toast({
        title: "Error al aplicar override",
        description: error.message || "No se pudo actualizar el estado de validación.",
        variant: "destructive",
      });
    },
  });

  const getDocumentValidation = (documentId: string): DocumentValidation | undefined => {
    return validations.find(v => v.documentId === documentId);
  };

  const uploadedDocTypes = documents.map(doc => doc.documentType || doc.category || 'other');
  const missingDocuments = requiredDocumentTypes.filter(
    reqType => !uploadedDocTypes.includes(reqType)
  );

  const getConfidenceColor = (score: number): string => {
    if (score >= 80) return "text-green-500";
    if (score >= 60) return "text-yellow-500";
    return "text-red-500";
  };

  const getConfidenceLabel = (score: number): string => {
    if (score >= 80) return "Alta";
    if (score >= 60) return "Media";
    return "Baja";
  };

  const handleValidate = (documentId: string) => {
    validateMutation.mutate({ documentId, validationType: "ocr_check" });
  };

  const handleOpenOverride = (validation: DocumentValidation) => {
    setSelectedValidation(validation);
    setOverrideStatus(validation.status);
    setOverrideDialogOpen(true);
  };

  const handleSubmitOverride = () => {
    if (!selectedValidation || !overrideStatus || !overrideNotes.trim()) {
      toast({
        title: "Campos requeridos",
        description: "Debe seleccionar un estado y proporcionar notas explicativas.",
        variant: "destructive",
      });
      return;
    }
    overrideMutation.mutate({
      validationId: selectedValidation.id,
      status: overrideStatus,
      notes: overrideNotes,
    });
  };

  const validationStats = {
    total: documents.length,
    validated: validations.filter(v => v.status !== "pending" && v.status !== "validating").length,
    valid: validations.filter(v => v.status === "valid" || v.status === "approved").length,
    invalid: validations.filter(v => v.status === "invalid" || v.status === "rejected").length,
    pending: documents.length - validations.length + validations.filter(v => v.status === "pending" || v.status === "validating").length,
  };

  const overallProgress = validationStats.total > 0 
    ? Math.round((validationStats.validated / validationStats.total) * 100) 
    : 0;

  return (
    <div className="space-y-4">
      {missingDocuments.length > 0 && (
        <Alert variant="destructive" data-testid="alert-missing-documents">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Documentos Faltantes</AlertTitle>
          <AlertDescription>
            <p className="mb-2">
              Los siguientes documentos son requeridos para la fase actual ({currentPhase}):
            </p>
            <ul className="list-disc list-inside space-y-1">
              {missingDocuments.map((docType) => (
                <li key={docType} className="text-sm">
                  {DOCUMENT_TYPE_LABELS[docType] || docType}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileCheck className="h-5 w-5" />
              Validación de Documentos
            </CardTitle>
            <CardDescription>
              Estado de validación automática de documentos adjuntos
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetchValidations()}
            disabled={validationsLoading}
            data-testid="button-refresh-validations"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${validationsLoading ? "animate-spin" : ""}`} />
            Actualizar
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4" data-testid="validation-progress">
            <Progress value={overallProgress} className="flex-1" />
            <span className="text-sm text-muted-foreground whitespace-nowrap">
              {validationStats.validated}/{validationStats.total} validados
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center" data-testid="validation-stats">
            <div className="p-2 rounded-lg bg-muted">
              <div className="text-2xl font-bold">{validationStats.total}</div>
              <div className="text-xs text-muted-foreground">Total</div>
            </div>
            <div className="p-2 rounded-lg bg-green-50 dark:bg-green-950">
              <div className="text-2xl font-bold text-green-600">{validationStats.valid}</div>
              <div className="text-xs text-green-600">Válidos</div>
            </div>
            <div className="p-2 rounded-lg bg-red-50 dark:bg-red-950">
              <div className="text-2xl font-bold text-red-600">{validationStats.invalid}</div>
              <div className="text-xs text-red-600">Inválidos</div>
            </div>
            <div className="p-2 rounded-lg bg-yellow-50 dark:bg-yellow-950">
              <div className="text-2xl font-bold text-yellow-600">{validationStats.pending}</div>
              <div className="text-xs text-yellow-600">Pendientes</div>
            </div>
          </div>

          <div className="space-y-2">
            {documents.map((doc) => {
              const validation = getDocumentValidation(doc.id);
              const statusConfig = validation 
                ? STATUS_CONFIG[validation.status] || STATUS_CONFIG.pending
                : STATUS_CONFIG.pending;
              const StatusIcon = statusConfig.icon;
              const confidenceScore = validation?.confidenceScore 
                ? parseFloat(validation.confidenceScore) 
                : null;

              return (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover-elevate"
                  data-testid={`document-validation-row-${doc.id}`}
                >
                  <div className="flex items-center gap-3 flex-1">
                    <StatusIcon className={`h-5 w-5 ${statusConfig.color} ${validation?.status === "validating" ? "animate-spin" : ""}`} />
                    <div>
                      <div className="font-medium text-sm">
                        {DOCUMENT_TYPE_LABELS[doc.documentType] || doc.documentType}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {doc.fileName || "Sin archivo"}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {confidenceScore !== null && (
                      <div className="text-right" data-testid={`confidence-score-${doc.id}`}>
                        <div className={`text-sm font-semibold ${getConfidenceColor(confidenceScore)}`}>
                          {confidenceScore.toFixed(0)}%
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Confianza {getConfidenceLabel(confidenceScore)}
                        </div>
                      </div>
                    )}

                    <Badge variant={validation?.status === "valid" || validation?.status === "approved" ? "default" : "secondary"}>
                      {statusConfig.label}
                    </Badge>

                    {validation?.evaluatorOverride && (
                      <Badge variant="outline" className="text-orange-600 border-orange-600">
                        Override
                      </Badge>
                    )}

                    <div className="flex gap-1">
                      {!validation && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleValidate(doc.id)}
                          disabled={validateMutation.isPending}
                          data-testid={`button-validate-${doc.id}`}
                        >
                          {validateMutation.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <FileCheck className="h-4 w-4" />
                          )}
                        </Button>
                      )}

                      {validation && canOverride && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenOverride(validation)}
                          data-testid={`button-override-${doc.id}`}
                        >
                          <Shield className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {documents.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No hay documentos adjuntos para esta certificación.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={overrideDialogOpen} onOpenChange={setOverrideDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Override de Validación</DialogTitle>
            <DialogDescription>
              Como evaluador, puede modificar el estado de validación de este documento.
              Esta acción quedará registrada en el sistema.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Nuevo Estado</label>
              <Select value={overrideStatus} onValueChange={setOverrideStatus}>
                <SelectTrigger data-testid="select-override-status">
                  <SelectValue placeholder="Seleccione un estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="approved">Aprobado</SelectItem>
                  <SelectItem value="rejected">Rechazado</SelectItem>
                  <SelectItem value="requires_review">Requiere Revisión</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium">Notas del Evaluador (requerido)</label>
              <Textarea
                value={overrideNotes}
                onChange={(e) => setOverrideNotes(e.target.value)}
                placeholder="Explique la razón del override..."
                className="mt-1"
                data-testid="textarea-override-notes"
              />
            </div>

            {selectedValidation && (
              <div className="p-3 bg-muted rounded-lg text-sm">
                <p><strong>Documento:</strong> {DOCUMENT_TYPE_LABELS[selectedValidation.documentType] || selectedValidation.documentType}</p>
                <p><strong>Estado actual:</strong> {STATUS_CONFIG[selectedValidation.status]?.label || selectedValidation.status}</p>
                {selectedValidation.confidenceScore && (
                  <p><strong>Confianza:</strong> {parseFloat(selectedValidation.confidenceScore).toFixed(0)}%</p>
                )}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOverrideDialogOpen(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleSubmitOverride}
              disabled={overrideMutation.isPending || !overrideStatus || !overrideNotes.trim()}
              data-testid="button-confirm-override"
            >
              {overrideMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : null}
              Aplicar Override
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

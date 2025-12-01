import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  CheckCircle,
  Circle,
  Lock,
  DollarSign,
  Clock,
  FileText,
  AlertCircle,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Fases del proceso de certificación estilo ISO
const CERTIFICATION_PHASES = [
  {
    id: "solicitud_inicial",
    name: "Solicitud Inicial",
    description: "Registro y documentación básica",
    requiresPayment: false,
    estimatedDays: 1,
  },
  {
    id: "pago_pendiente",
    name: "Pago de Certificación",
    description: "Pago requerido: $250.000 CLP",
    requiresPayment: true,
    paymentAmount: 250000,
    estimatedDays: 5,
  },
  {
    id: "revision_documental",
    name: "Revisión Documental",
    description: "Análisis de documentación técnica",
    requiresPayment: false,
    estimatedDays: 10,
  },
  {
    id: "evaluacion_preliminar",
    name: "Evaluación Preliminar",
    description: "Evaluación técnica de cumplimiento",
    requiresPayment: false,
    estimatedDays: 7,
  },
  {
    id: "visita_terreno",
    name: "Visita en Terreno",
    description: "Auditoría presencial",
    requiresPayment: false,
    estimatedDays: 15,
  },
  {
    id: "analisis_cumplimiento",
    name: "Análisis de Cumplimiento",
    description: "Análisis de hallazgos y no conformidades",
    requiresPayment: false,
    estimatedDays: 20,
  },
  {
    id: "dictamen_tecnico",
    name: "Dictamen Técnico",
    description: "Dictamen final del auditor",
    requiresPayment: false,
    estimatedDays: 5,
  },
  {
    id: "aprobacion_comite",
    name: "Aprobación Comité",
    description: "Revisión del comité de certificación",
    requiresPayment: false,
    estimatedDays: 7,
  },
  {
    id: "emision_certificado",
    name: "Emisión de Certificado",
    description: "Generación del certificado oficial",
    requiresPayment: false,
    estimatedDays: 3,
  },
  {
    id: "publicacion",
    name: "Publicación",
    description: "Publicación en directorio oficial",
    requiresPayment: false,
    estimatedDays: 2,
  },
  {
    id: "seguimiento",
    name: "Seguimiento Anual",
    description: "Monitoreo continuo y auditorías",
    requiresPayment: false,
    estimatedDays: 365,
  },
];

interface CertificationProgressProps {
  currentPhase: string;
  isPaid: boolean;
  uploadedDocuments: string[];
  completedChecklist: string[];
  onPayment?: () => void;
  onUploadDocuments?: () => void;
}

export default function CertificationProgress({
  currentPhase,
  isPaid,
  uploadedDocuments = [],
  completedChecklist = [],
  onPayment,
  onUploadDocuments,
}: CertificationProgressProps) {
  const currentPhaseIndex = CERTIFICATION_PHASES.findIndex((p) => p.id === currentPhase);
  const progressPercentage = Math.round(
    ((currentPhaseIndex + 1) / CERTIFICATION_PHASES.length) * 100
  );

  const getPhaseStatus = (phaseIndex: number) => {
    if (phaseIndex < currentPhaseIndex) return "completed";
    if (phaseIndex === currentPhaseIndex) return "current";
    return "locked";
  };

  const canAccessPhase = (phase: any, phaseIndex: number) => {
    if (phaseIndex < currentPhaseIndex) return true;
    if (phaseIndex === currentPhaseIndex) return true;
    if (phase.requiresPayment && !isPaid) return false;
    return false;
  };

  return (
    <div className="space-y-6">
      {/* Header con progreso general */}
      <Card className="border-2 border-primary/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">Proceso de Certificación REP</CardTitle>
              <p className="text-muted-foreground mt-1">Estilo ISO 9001/14001</p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold text-primary">{progressPercentage}%</div>
              <p className="text-sm text-muted-foreground">Completado</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={progressPercentage} className="h-3" />
          <div className="flex items-center justify-between mt-2 text-sm text-muted-foreground">
            <span>
              Fase {currentPhaseIndex + 1} de {CERTIFICATION_PHASES.length}
            </span>
            <span>
              Tiempo estimado total: ~75 días
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Fases del proceso */}
      <div className="space-y-3">
        {CERTIFICATION_PHASES.map((phase, index) => {
          const status = getPhaseStatus(index);
          const isLocked = !canAccessPhase(phase, index);

          return (
            <Card
              key={phase.id}
              className={cn(
                "transition-all",
                status === "completed" && "border-green-500 bg-green-50/30",
                status === "current" && "border-primary border-2 shadow-lg",
                isLocked && "opacity-60"
              )}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  {/* Icono de estado */}
                  <div
                    className={cn(
                      "flex items-center justify-center w-10 h-10 rounded-full",
                      status === "completed" && "bg-green-500 text-white",
                      status === "current" && "bg-primary text-primary-foreground",
                      isLocked && "bg-muted"
                    )}
                  >
                    {status === "completed" ? (
                      <CheckCircle className="h-5 w-5" />
                    ) : isLocked ? (
                      <Lock className="h-5 w-5" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </div>

                  {/* Información de la fase */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-lg">{phase.name}</h3>
                      {status === "current" && (
                        <Badge className="animate-pulse">En Progreso</Badge>
                      )}
                      {status === "completed" && (
                        <Badge variant="outline" className="bg-green-50">
                          Completado
                        </Badge>
                      )}
                      {phase.requiresPayment && !isPaid && (
                        <Badge variant="destructive">
                          <DollarSign className="h-3 w-3 mr-1" />
                          Pago Requerido
                        </Badge>
                      )}
                    </div>

                    <p className="text-sm text-muted-foreground mb-2">
                      {phase.description}
                    </p>

                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {phase.estimatedDays} días estimados
                      </span>
                      {status === "current" && phase.requiresPayment && !isPaid && (
                        <span className="flex items-center gap-1 text-orange-600 font-medium">
                          <AlertCircle className="h-3 w-3" />
                          Pago pendiente: ${phase.paymentAmount?.toLocaleString("es-CL")}
                        </span>
                      )}
                    </div>

                    {/* Acciones de la fase actual */}
                    {status === "current" && (
                      <div className="mt-3 flex gap-2">
                        {phase.requiresPayment && !isPaid && (
                          <Button size="sm" onClick={onPayment}>
                            <DollarSign className="h-4 w-4 mr-2" />
                            Realizar Pago
                          </Button>
                        )}
                        {!phase.requiresPayment && (
                          <Button size="sm" variant="outline" onClick={onUploadDocuments}>
                            <FileText className="h-4 w-4 mr-2" />
                            Subir Documentos
                          </Button>
                        )}
                        <Button size="sm" variant="ghost">
                          Ver Requisitos
                          <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Información adicional */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Información del Proceso</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
            <span>Documentos Subidos:</span>
            <Badge>{uploadedDocuments.length}</Badge>
          </div>
          <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
            <span>Checklist Completado:</span>
            <Badge>{completedChecklist.length} items</Badge>
          </div>
          <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
            <span>Estado de Pago:</span>
            <Badge variant={isPaid ? "default" : "destructive"}>
              {isPaid ? "Pagado" : "Pendiente"}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * Field Evaluation Page - Offline-first field audit form
 * Features: checklist, photo capture, geolocation, NFC/QR scan, digital signature
 */

import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  ScrollArea
} from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useOffline } from "@/hooks/use-offline";
import { useAuth } from "@/lib/auth";
import { 
  compressImage, 
  createCompressedPhoto, 
  formatFileSize 
} from "@/lib/image-compression";
import type { 
  FieldEvaluation, 
  FieldPhoto, 
  NFCScanRecord, 
  ChecklistItem 
} from "@/lib/offline-db";
import { 
  Camera, 
  MapPin, 
  Nfc, 
  QrCode,
  PenTool,
  Save,
  Send,
  AlertTriangle,
  CheckCircle,
  XCircle,
  HelpCircle,
  WifiOff,
  Wifi,
  Loader2,
  ArrowLeft,
  Trash2,
  Plus,
  Image as ImageIcon,
  FileText,
  MapPinned,
  Clock,
  User,
  RefreshCw,
} from "lucide-react";

const AUDIT_CHECKLIST_TEMPLATE: Omit<ChecklistItem, "id" | "response">[] = [
  {
    category: "Documentación",
    question: "La empresa cuenta con registros actualizados de declaraciones de embalajes",
    notes: "",
    photoIds: [],
  },
  {
    category: "Documentación",
    question: "Los certificados de materiales están vigentes y accesibles",
    notes: "",
    photoIds: [],
  },
  {
    category: "Documentación",
    question: "Existe trazabilidad documental de los embalajes desde origen",
    notes: "",
    photoIds: [],
  },
  {
    category: "Instalaciones",
    question: "Las áreas de almacenamiento de embalajes están debidamente señalizadas",
    notes: "",
    photoIds: [],
  },
  {
    category: "Instalaciones",
    question: "Los embalajes están almacenados según tipo y material",
    notes: "",
    photoIds: [],
  },
  {
    category: "Instalaciones",
    question: "Existen contenedores diferenciados para residuos de embalajes",
    notes: "",
    photoIds: [],
  },
  {
    category: "Procesos",
    question: "El personal conoce los procedimientos de manejo de embalajes REP",
    notes: "",
    photoIds: [],
  },
  {
    category: "Procesos",
    question: "Se realizan capacitaciones periódicas sobre gestión de residuos",
    notes: "",
    photoIds: [],
  },
  {
    category: "Procesos",
    question: "Existe un responsable designado para cumplimiento REP",
    notes: "",
    photoIds: [],
  },
  {
    category: "Etiquetado",
    question: "Los productos cuentan con etiquetado REP visible",
    notes: "",
    photoIds: [],
  },
  {
    category: "Etiquetado",
    question: "Los tags NFC/QR están correctamente aplicados y funcionales",
    notes: "",
    photoIds: [],
  },
  {
    category: "Etiquetado",
    question: "La información del etiquetado corresponde a las declaraciones",
    notes: "",
    photoIds: [],
  },
  {
    category: "Gestión de Residuos",
    question: "Existe registro de retiro de residuos de embalajes",
    notes: "",
    photoIds: [],
  },
  {
    category: "Gestión de Residuos",
    question: "Los gestores autorizados están debidamente acreditados",
    notes: "",
    photoIds: [],
  },
  {
    category: "Gestión de Residuos",
    question: "Se cumplen las metas de valorización establecidas",
    notes: "",
    photoIds: [],
  },
];

function generateChecklistId(): string {
  return `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export default function FieldEvaluationPage() {
  const params = useParams<{ certId: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const {
    isOnline,
    pendingCount,
    syncing,
    createFieldEvaluation,
    addEvaluationPhoto,
    addEvaluationNFCScan,
    updateEvaluationChecklist,
    completeFieldEvaluation,
    getFieldEvaluation,
    getEvaluationsByCertification,
  } = useOffline();

  const [evaluation, setEvaluation] = useState<FieldEvaluation | null>(null);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [photos, setPhotos] = useState<FieldPhoto[]>([]);
  const [nfcScans, setNfcScans] = useState<NFCScanRecord[]>([]);
  const [notes, setNotes] = useState("");
  const [location, setLocation] = useState<GeolocationPosition | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("checklist");
  const [signatureDialogOpen, setSignatureDialogOpen] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [captureMode, setCaptureMode] = useState<"camera" | "gallery">("camera");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const signatureCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const certificationId = params.certId;

  const initSignatureCanvas = useCallback(() => {
    const canvas = signatureCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = canvas.offsetWidth * 2;
    canvas.height = canvas.offsetHeight * 2;
    ctx.scale(2, 2);
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const { data: certification } = useQuery({
    queryKey: ["/api/certifications", certificationId],
    enabled: !!certificationId,
  });

  useEffect(() => {
    const initEvaluation = async () => {
      if (!certificationId || !user) return;

      setLoading(true);
      try {
        const existingEvals = await getEvaluationsByCertification(certificationId);
        const draftEval = existingEvals.find(e => e.status === "draft" || e.status === "in_progress");

        if (draftEval) {
          setEvaluation(draftEval);
          setChecklist(draftEval.checklist);
          setPhotos(draftEval.photos);
          setNfcScans(draftEval.nfcScans);
          setNotes(draftEval.notes || "");
        } else {
          const initialChecklist: ChecklistItem[] = AUDIT_CHECKLIST_TEMPLATE.map(item => ({
            ...item,
            id: generateChecklistId(),
            response: "pending" as const,
          }));
          setChecklist(initialChecklist);
        }
      } catch (error) {
        console.error("Error loading evaluation:", error);
        toast({
          title: "Error",
          description: "No se pudo cargar la evaluación",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    initEvaluation();
  }, [certificationId, user, getEvaluationsByCertification, toast]);

  useEffect(() => {
    if (signatureDialogOpen && signatureCanvasRef.current) {
      const timer = setTimeout(() => {
        initSignatureCanvas();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [signatureDialogOpen, initSignatureCanvas]);

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation(position);
          setLocationError(null);
        },
        (error) => {
          setLocationError(error.message);
          toast({
            title: "Ubicación no disponible",
            description: "No se pudo obtener la ubicación. Algunas funciones estarán limitadas.",
            variant: "destructive",
          });
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    }
  }, [toast]);

  const handleChecklistChange = useCallback((itemId: string, response: ChecklistItem["response"], itemNotes?: string) => {
    setChecklist(prev => prev.map(item => 
      item.id === itemId 
        ? { ...item, response, notes: itemNotes !== undefined ? itemNotes : item.notes }
        : item
    ));
  }, []);

  const handlePhotoCapture = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    for (const file of Array.from(files)) {
      try {
        const compressedPhoto = await createCompressedPhoto(file, location || undefined);
        setPhotos(prev => [...prev, compressedPhoto]);
        
        toast({
          title: "Foto agregada",
          description: `${formatFileSize(compressedPhoto.sizeBytes)} guardada`,
        });
      } catch (error) {
        console.error("Error capturing photo:", error);
        toast({
          title: "Error",
          description: "No se pudo procesar la foto",
          variant: "destructive",
        });
      }
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleRemovePhoto = (photoId: string) => {
    setPhotos(prev => prev.filter(p => p.id !== photoId));
  };

  const handleNFCScan = async () => {
    if (!("NDEFReader" in window)) {
      toast({
        title: "NFC no disponible",
        description: "Tu dispositivo no soporta Web NFC. Usa el escaneo QR.",
        variant: "destructive",
      });
      return;
    }

    try {
      const ndef = new (window as any).NDEFReader();
      await ndef.scan();

      toast({
        title: "Escaneando NFC",
        description: "Acerca el tag NFC al dispositivo",
      });

      ndef.addEventListener("reading", ({ serialNumber, message }: any) => {
        let tagUrl = "";
        for (const record of message.records) {
          if (record.recordType === "url") {
            const decoder = new TextDecoder();
            tagUrl = decoder.decode(record.data);
          }
        }

        const scanRecord: NFCScanRecord = {
          tagId: serialNumber,
          tagUrl,
          scannedAt: new Date().toISOString(),
          latitude: location?.coords.latitude,
          longitude: location?.coords.longitude,
        };

        setNfcScans(prev => [...prev, scanRecord]);
        
        toast({
          title: "Tag NFC detectado",
          description: `ID: ${serialNumber.substring(0, 16)}...`,
        });
      });
    } catch (error) {
      console.error("NFC error:", error);
      toast({
        title: "Error NFC",
        description: "No se pudo iniciar el escaneo NFC",
        variant: "destructive",
      });
    }
  };

  const handleSaveProgress = async () => {
    if (!certificationId || !user) return;

    setSaving(true);
    try {
      if (!evaluation) {
        if (!location) {
          toast({
            title: "Ubicación requerida",
            description: "Debes permitir el acceso a la ubicación para iniciar la evaluación",
            variant: "destructive",
          });
          setSaving(false);
          return;
        }

        const newEval = await createFieldEvaluation({
          certificationId,
          evaluatorId: user.id?.toString() || "",
          visitDate: new Date().toISOString(),
          location: {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            accuracy: location.coords.accuracy,
          },
          checklist,
          notes,
        });

        if (newEval) {
          setEvaluation(newEval);
          for (const photo of photos) {
            await addEvaluationPhoto(newEval.id, photo);
          }
          for (const scan of nfcScans) {
            await addEvaluationNFCScan(newEval.id, scan);
          }
        }
      } else {
        await updateEvaluationChecklist(evaluation.id, checklist);
        for (const photo of photos.filter(p => !evaluation.photos.some(ep => ep.id === p.id))) {
          await addEvaluationPhoto(evaluation.id, photo);
        }
        for (const scan of nfcScans.filter(s => !evaluation.nfcScans.some(es => es.tagId === s.tagId))) {
          await addEvaluationNFCScan(evaluation.id, scan);
        }
      }

      toast({
        title: "Progreso guardado",
        description: isOnline ? "Datos sincronizados" : "Guardado localmente",
      });
    } catch (error) {
      console.error("Save error:", error);
      toast({
        title: "Error",
        description: "No se pudo guardar el progreso",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSignatureStart = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const canvas = signatureCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let x, y;

    if ("touches" in e) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleSignatureMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;

    const canvas = signatureCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let x, y;

    if ("touches" in e) {
      e.preventDefault();
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleSignatureEnd = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    initSignatureCanvas();
  };

  const handleCompleteEvaluation = async () => {
    const canvas = signatureCanvasRef.current;
    if (!canvas || !evaluation) {
      toast({
        title: "Error",
        description: "Debes guardar el progreso antes de completar",
        variant: "destructive",
      });
      return;
    }

    const signatureDataUrl = canvas.toDataURL("image/png");
    
    const unanswered = checklist.filter(item => item.response === "pending").length;
    if (unanswered > 0) {
      toast({
        title: "Checklist incompleto",
        description: `Hay ${unanswered} preguntas sin responder`,
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const success = await completeFieldEvaluation(evaluation.id, {
        evaluatorSignature: signatureDataUrl,
        signedAt: new Date().toISOString(),
      });

      if (success) {
        setSignatureDialogOpen(false);
        toast({
          title: "Evaluación completada",
          description: isOnline ? "Sincronizando con el servidor..." : "Se sincronizará cuando haya conexión",
        });
        navigate(`/certificaciones/${certificationId}`);
      }
    } catch (error) {
      console.error("Complete error:", error);
      toast({
        title: "Error",
        description: "No se pudo completar la evaluación",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const completedCount = checklist.filter(item => item.response !== "pending").length;
  const progress = checklist.length > 0 ? (completedCount / checklist.length) * 100 : 0;
  const compliantCount = checklist.filter(item => item.response === "compliant").length;
  const nonCompliantCount = checklist.filter(item => item.response === "non_compliant").length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 px-4 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigate(`/certificaciones/${certificationId}`)}
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Evaluación de Terreno</h1>
            <p className="text-muted-foreground">
              Certificación #{certificationId?.substring(0, 8)}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {isOnline ? (
            <Badge variant="outline" className="gap-1">
              <Wifi className="h-3 w-3" />
              Conectado
            </Badge>
          ) : (
            <Badge variant="destructive" className="gap-1">
              <WifiOff className="h-3 w-3" />
              Offline
            </Badge>
          )}
          {pendingCount > 0 && (
            <Badge variant="secondary">{pendingCount} pendientes</Badge>
          )}
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPinned className="h-4 w-4" />
                {location ? (
                  <span>
                    {location.coords.latitude.toFixed(6)}, {location.coords.longitude.toFixed(6)}
                  </span>
                ) : locationError ? (
                  <span className="text-destructive">{locationError}</span>
                ) : (
                  <span>Obteniendo ubicación...</span>
                )}
              </div>
              <Separator orientation="vertical" className="h-4" />
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                {new Date().toLocaleDateString("es-CL")}
              </div>
              <Separator orientation="vertical" className="h-4" />
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <User className="h-4 w-4" />
                {user?.username || "Evaluador"}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => navigator.geolocation.getCurrentPosition(
                  (pos) => setLocation(pos),
                  (err) => setLocationError(err.message)
                )}
                data-testid="button-refresh-location"
              >
                <RefreshCw className="h-4 w-4 mr-1" />
                Actualizar ubicación
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Progreso del checklist</span>
              <span>{completedCount} de {checklist.length} ({Math.round(progress)}%)</span>
            </div>
            <Progress value={progress} className="h-2" />
            <div className="flex gap-4 text-sm">
              <span className="flex items-center gap-1 text-green-600">
                <CheckCircle className="h-4 w-4" /> {compliantCount} Conforme
              </span>
              <span className="flex items-center gap-1 text-red-600">
                <XCircle className="h-4 w-4" /> {nonCompliantCount} No conforme
              </span>
              <span className="flex items-center gap-1 text-muted-foreground">
                <HelpCircle className="h-4 w-4" /> {checklist.filter(i => i.response === "not_applicable").length} N/A
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="checklist" className="gap-1" data-testid="tab-checklist">
            <FileText className="h-4 w-4" />
            <span className="hidden sm:inline">Checklist</span>
          </TabsTrigger>
          <TabsTrigger value="photos" className="gap-1" data-testid="tab-photos">
            <Camera className="h-4 w-4" />
            <span className="hidden sm:inline">Fotos</span>
            {photos.length > 0 && <Badge variant="secondary" className="ml-1">{photos.length}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="nfc" className="gap-1" data-testid="tab-nfc">
            <Nfc className="h-4 w-4" />
            <span className="hidden sm:inline">NFC</span>
            {nfcScans.length > 0 && <Badge variant="secondary" className="ml-1">{nfcScans.length}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="notes" className="gap-1" data-testid="tab-notes">
            <PenTool className="h-4 w-4" />
            <span className="hidden sm:inline">Notas</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="checklist" className="space-y-4">
          <ScrollArea className="h-[500px] pr-4">
            {Object.entries(
              checklist.reduce((acc, item) => {
                if (!acc[item.category]) acc[item.category] = [];
                acc[item.category].push(item);
                return acc;
              }, {} as Record<string, ChecklistItem[]>)
            ).map(([category, items]) => (
              <div key={category} className="mb-6">
                <h3 className="text-lg font-semibold mb-3">{category}</h3>
                <div className="space-y-3">
                  {items.map((item) => (
                    <Card key={item.id} className="p-4">
                      <div className="space-y-3">
                        <p className="text-sm font-medium">{item.question}</p>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            variant={item.response === "compliant" ? "default" : "outline"}
                            onClick={() => handleChecklistChange(item.id, "compliant")}
                            className={item.response === "compliant" ? "bg-green-600 hover:bg-green-700" : ""}
                            data-testid={`button-compliant-${item.id}`}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Conforme
                          </Button>
                          <Button
                            size="sm"
                            variant={item.response === "non_compliant" ? "default" : "outline"}
                            onClick={() => handleChecklistChange(item.id, "non_compliant")}
                            className={item.response === "non_compliant" ? "bg-red-600 hover:bg-red-700" : ""}
                            data-testid={`button-non-compliant-${item.id}`}
                          >
                            <XCircle className="h-4 w-4 mr-1" />
                            No Conforme
                          </Button>
                          <Button
                            size="sm"
                            variant={item.response === "not_applicable" ? "default" : "outline"}
                            onClick={() => handleChecklistChange(item.id, "not_applicable")}
                            data-testid={`button-na-${item.id}`}
                          >
                            <HelpCircle className="h-4 w-4 mr-1" />
                            N/A
                          </Button>
                        </div>
                        {item.response === "non_compliant" && (
                          <Textarea
                            placeholder="Describe la no conformidad..."
                            value={item.notes || ""}
                            onChange={(e) => handleChecklistChange(item.id, item.response, e.target.value)}
                            className="mt-2"
                            data-testid={`textarea-notes-${item.id}`}
                          />
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </ScrollArea>
        </TabsContent>

        <TabsContent value="photos" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Evidencia Fotográfica</CardTitle>
              <CardDescription>
                Captura fotos como evidencia. Las imágenes se comprimen automáticamente.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                capture={captureMode === "camera" ? "environment" : undefined}
                multiple
                onChange={handlePhotoCapture}
                className="hidden"
                data-testid="input-photo"
              />
              
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    setCaptureMode("camera");
                    fileInputRef.current?.click();
                  }}
                  className="flex-1"
                  data-testid="button-capture-camera"
                >
                  <Camera className="h-4 w-4 mr-2" />
                  Tomar Foto
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setCaptureMode("gallery");
                    fileInputRef.current?.click();
                  }}
                  className="flex-1"
                  data-testid="button-select-gallery"
                >
                  <ImageIcon className="h-4 w-4 mr-2" />
                  Galería
                </Button>
              </div>

              {photos.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {photos.map((photo) => (
                    <div 
                      key={photo.id} 
                      className="relative group rounded-lg overflow-hidden border"
                    >
                      <img
                        src={photo.dataUrl}
                        alt="Evidencia"
                        className="w-full h-32 object-cover cursor-pointer"
                        onClick={() => setPhotoPreview(photo.dataUrl)}
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1">
                        {formatFileSize(photo.sizeBytes)}
                        {photo.latitude && photo.longitude && (
                          <MapPin className="h-3 w-3 inline ml-1" />
                        )}
                      </div>
                      <Button
                        size="icon"
                        variant="destructive"
                        className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleRemovePhoto(photo.id)}
                        data-testid={`button-remove-photo-${photo.id}`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <Alert>
                  <Camera className="h-4 w-4" />
                  <AlertTitle>Sin fotos</AlertTitle>
                  <AlertDescription>
                    Captura fotos como evidencia de la evaluación.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="nfc" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Escaneo NFC/QR</CardTitle>
              <CardDescription>
                Escanea los tags NFC o códigos QR de los productos certificados.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Button 
                  onClick={handleNFCScan} 
                  className="flex-1"
                  data-testid="button-scan-nfc"
                >
                  <Nfc className="h-4 w-4 mr-2" />
                  Escanear NFC
                </Button>
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => navigate("/validar-qr")}
                  data-testid="button-scan-qr"
                >
                  <QrCode className="h-4 w-4 mr-2" />
                  Escanear QR
                </Button>
              </div>

              {nfcScans.length > 0 ? (
                <div className="space-y-2">
                  {nfcScans.map((scan, index) => (
                    <Card key={index} className="p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-mono text-sm">
                            {scan.tagId.substring(0, 20)}...
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(scan.scannedAt).toLocaleString("es-CL")}
                          </p>
                        </div>
                        {scan.latitude && scan.longitude && (
                          <Badge variant="outline" className="gap-1">
                            <MapPin className="h-3 w-3" />
                            GPS
                          </Badge>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <Alert>
                  <Nfc className="h-4 w-4" />
                  <AlertTitle>Sin escaneos</AlertTitle>
                  <AlertDescription>
                    Escanea los tags NFC de los productos para verificar su autenticidad.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notes" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Notas Generales</CardTitle>
              <CardDescription>
                Agrega observaciones adicionales sobre la evaluación.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Escribe tus observaciones aquí..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="min-h-[200px]"
                data-testid="textarea-general-notes"
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background border-t">
        <div className="container mx-auto max-w-4xl flex gap-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={handleSaveProgress}
            disabled={saving || syncing}
            data-testid="button-save-progress"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Guardar Progreso
          </Button>
          <Button
            className="flex-1"
            onClick={() => {
              if (!evaluation) {
                handleSaveProgress().then(() => setSignatureDialogOpen(true));
              } else {
                setSignatureDialogOpen(true);
              }
            }}
            disabled={saving || syncing || completedCount < checklist.length}
            data-testid="button-complete-evaluation"
          >
            <Send className="h-4 w-4 mr-2" />
            Completar Evaluación
          </Button>
        </div>
      </div>

      <Dialog open={signatureDialogOpen} onOpenChange={setSignatureDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Firma Digital</DialogTitle>
            <DialogDescription>
              Firma para confirmar la evaluación realizada.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div 
              className="border rounded-lg overflow-hidden bg-white"
              onMouseDown={handleSignatureStart}
              onMouseMove={handleSignatureMove}
              onMouseUp={handleSignatureEnd}
              onMouseLeave={handleSignatureEnd}
              onTouchStart={handleSignatureStart}
              onTouchMove={handleSignatureMove}
              onTouchEnd={handleSignatureEnd}
            >
              <canvas
                ref={signatureCanvasRef}
                className="w-full h-40 touch-none"
                style={{ touchAction: "none" }}
                data-testid="canvas-signature"
              />
            </div>
            
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={clearSignature}
                data-testid="button-clear-signature"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Limpiar
              </Button>
              <Button
                className="flex-1"
                onClick={handleCompleteEvaluation}
                disabled={saving}
                data-testid="button-confirm-signature"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <CheckCircle className="h-4 w-4 mr-2" />
                )}
                Confirmar y Enviar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!photoPreview} onOpenChange={() => setPhotoPreview(null)}>
        <DialogContent className="sm:max-w-2xl p-0">
          {photoPreview && (
            <img
              src={photoPreview}
              alt="Preview"
              className="w-full h-auto max-h-[80vh] object-contain"
            />
          )}
        </DialogContent>
      </Dialog>

      <div className="h-20" />
    </div>
  );
}

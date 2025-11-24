import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { 
  CheckCircle2, 
  Upload, 
  Building2, 
  User, 
  CreditCard, 
  FileText,
  Info,
  ArrowRight,
  ArrowLeft,
  AlertCircle
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { validateRut, formatRut } from "@/lib/rutValidator";
import { Progress } from "@/components/ui/progress";

const inscripcionSchema = z.object({
  companyRut: z.string()
    .min(1, "RUT requerido")
    .refine((val) => validateRut(val), "RUT inválido. Verifique el dígito verificador"),
  companyName: z.string().min(3, "Nombre de empresa requerido"),
  companyEmail: z.string().email("Email inválido"),
  companyPhone: z.string().min(8, "Teléfono requerido"),
  companyAddress: z.string().min(5, "Dirección requerida"),
  industry: z.string().min(1, "Seleccione una industria"),
  nombreFantasia: z.string().optional(),
  mutualidad: z.string().min(1, "Seleccione mutualidad"),
  region: z.string().min(1, "Seleccione región"),
  comuna: z.string().min(1, "Seleccione comuna"),
  emailFacturas: z.string().email("Email para facturas inválido"),
  
  contactName: z.string().min(3, "Nombre del representante requerido"),
  contactCargo: z.string().min(2, "Cargo requerido"),
  contactEmail: z.string().email("Email del contacto inválido"),
  contactEmailConfirm: z.string().email("Confirme el email"),
  contactPhone: z.string().min(8, "Teléfono requerido"),
  
  certificationType: z.enum(["basica", "con_embalajes", "solo_embalajes"]),
  paymentMethod: z.enum(["transferencia", "webpay", "orden_compra"]),
  paymentProof: z.instanceof(File).optional(),
  
  contratoAceptado: z.boolean().refine(val => val === true, "Debe aceptar el contrato"),
}).refine((data) => data.contactEmail === data.contactEmailConfirm, {
  message: "Los emails no coinciden",
  path: ["contactEmailConfirm"],
}).refine((data) => {
  if (data.paymentMethod === 'transferencia' && !data.paymentProof) {
    return false;
  }
  return true;
}, {
  message: "Debe adjuntar el comprobante de pago",
  path: ["paymentProof"],
}).refine((data) => {
  if (data.paymentProof) {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    if (!validTypes.includes(data.paymentProof.type)) {
      return false;
    }
  }
  return true;
}, {
  message: "Formato inválido. Solo se permiten archivos JPG, PNG o PDF",
  path: ["paymentProof"],
}).refine((data) => {
  if (data.paymentProof && data.paymentProof.size > 1024 * 1024) {
    return false;
  }
  return true;
}, {
  message: "El archivo debe pesar menos de 1MB",
  path: ["paymentProof"],
});

type InscripcionFormData = z.infer<typeof inscripcionSchema>;

const REGIONES_CHILE = [
  "Arica y Parinacota",
  "Tarapacá",
  "Antofagasta",
  "Atacama",
  "Coquimbo",
  "Valparaíso",
  "Metropolitana de Santiago",
  "O'Higgins",
  "Maule",
  "Ñuble",
  "Biobío",
  "Araucanía",
  "Los Ríos",
  "Los Lagos",
  "Aysén",
  "Magallanes"
];

const MUTUALIDADES = [
  "Asociación Chilena de Seguridad (ACHS)",
  "Instituto de Seguridad del Trabajo (IST)",
  "Instituto de Seguridad Laboral (ISL - Ex INP)",
  "Mutual de Seguridad C.CH.C.",
  "No Aplica (NA)"
];

const INDUSTRIAS = [
  "Minería",
  "Construcción",
  "Manufactura",
  "Logística y Transporte",
  "Energía",
  "Servicios Industriales",
  "Químicos y Petroquímicos",
  "Alimentos y Bebidas",
  "Forestal",
  "Otra"
];

export default function PublicInscripcion() {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [submittedRequestId, setSubmittedRequestId] = useState<string | null>(null);

  const form = useForm<InscripcionFormData>({
    resolver: zodResolver(inscripcionSchema),
    defaultValues: {
      companyRut: "",
      companyName: "",
      companyEmail: "",
      companyPhone: "",
      companyAddress: "",
      industry: "",
      nombreFantasia: "",
      mutualidad: "",
      region: "",
      comuna: "",
      emailFacturas: "",
      contactName: "",
      contactCargo: "",
      contactEmail: "",
      contactEmailConfirm: "",
      contactPhone: "",
      certificationType: "basica",
      paymentMethod: "transferencia",
      contratoAceptado: false,
    },
    mode: "onChange"
  });

  const certificationType = form.watch("certificationType");
  const paymentMethod = form.watch("paymentMethod");
  
  const paymentDetails = certificationType === "basica"
    ? { uf: "15 UF", clp: "$714,000", desc: "Certificación básica REP" }
    : certificationType === "con_embalajes"
    ? { uf: "20 UF", clp: "$952,000", desc: "Certificación + 30 NFC tags" }
    : { uf: "5 UF", clp: "$238,000", desc: "Solo embalajes (30 NFC)" };

  const submitMutation = useMutation({
    mutationFn: async (data: InscripcionFormData) => {
      const formData = new FormData();

      Object.entries(data).forEach(([key, value]) => {
        if (key !== 'paymentProof' && key !== 'contactEmailConfirm') {
          formData.append(key, value as string);
        }
      });

      formData.append('manualDownloaded', 'true');

      // Send payment proof with specific fieldname so backend can identify it
      if (data.paymentProof) {
        formData.append('paymentProof', data.paymentProof);
      }

      const response = await fetch('/api/public/certification-requests', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Error al enviar la solicitud');
      }

      return response.json();
    },
    onSuccess: (data) => {
      setSubmittedRequestId(data.requestId);
      setCurrentStep(4);
      toast({
        title: "¡Solicitud enviada!",
        description: "Su solicitud ha sido registrada exitosamente.",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    },
  });

  const onSubmit = (data: InscripcionFormData) => {
    submitMutation.mutate(data);
  };

  const handleNext = async () => {
    let fieldsToValidate: (keyof InscripcionFormData)[] = [];
    
    if (currentStep === 1) {
      fieldsToValidate = [
        'companyRut', 'companyName', 'companyEmail', 'companyPhone', 
        'companyAddress', 'industry', 'mutualidad', 'region', 'comuna', 
        'emailFacturas', 'contactName', 'contactCargo', 'contactEmail', 
        'contactEmailConfirm', 'contactPhone', 'contratoAceptado'
      ];
    } else if (currentStep === 2) {
      fieldsToValidate = ['certificationType', 'paymentMethod'];
      if (paymentMethod === 'transferencia') {
        fieldsToValidate.push('paymentProof' as keyof InscripcionFormData);
      }
    }

    const isValid = await form.trigger(fieldsToValidate);
    
    if (isValid) {
      if (currentStep === 2) {
        form.handleSubmit(onSubmit)();
      } else {
        setCurrentStep(currentStep + 1);
      }
    } else {
      toast({
        variant: "destructive",
        title: "Campos incompletos",
        description: "Por favor complete todos los campos requeridos correctamente.",
      });
    }
  };

  const handleBack = () => {
    setCurrentStep(Math.max(1, currentStep - 1));
  };

  const progress = (currentStep / 3) * 100;

  if (submittedRequestId) {
    return (
      <div className="container mx-auto max-w-2xl py-12">
        <Card className="text-center">
          <CardHeader>
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
              <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
            </div>
            <CardTitle className="text-2xl">¡Solicitud Recibida!</CardTitle>
            <CardDescription>
              Código de solicitud: <span className="font-mono font-semibold">{submittedRequestId}</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <Info className="h-4 w-4" />
              <AlertTitle>Próximos pasos</AlertTitle>
              <AlertDescription className="text-left space-y-2">
                <p>1. Nuestro equipo revisará su solicitud y comprobante de pago en las próximas 24-48 horas.</p>
                <p>2. Recibirá un email de confirmación con sus credenciales de acceso.</p>
                <p>3. Una vez aprobada, podrá iniciar el proceso de certificación REP.</p>
              </AlertDescription>
            </Alert>
            <div className="pt-4">
              <p className="text-sm text-muted-foreground">
                Si tiene consultas, contáctenos a <strong>soporte@sicrep.cl</strong>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Inscripción SICREP</h1>
        <p className="text-muted-foreground">
          Sistema Integral de Certificación REP - Registro de Empresas Proveedoras
        </p>
      </div>

      <div className="mb-6">
        <Progress value={progress} className="h-2" />
        <div className="mt-2 flex justify-between text-sm text-muted-foreground">
          <span className={currentStep >= 1 ? "font-semibold text-foreground" : ""}>1. Información</span>
          <span className={currentStep >= 2 ? "font-semibold text-foreground" : ""}>2. Pago</span>
          <span className={currentStep >= 3 ? "font-semibold text-foreground" : ""}>3. Confirmación</span>
        </div>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)}>
        {currentStep === 1 && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Información de la Empresa
                </CardTitle>
                <CardDescription>
                  Complete los datos de su empresa según iniciación de actividades SII
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="companyRut">RUT Empresa *</Label>
                    <Input
                      id="companyRut"
                      data-testid="input-company-rut"
                      placeholder="12.345.678-9"
                      {...form.register("companyRut")}
                      onChange={(e) => {
                        const formatted = formatRut(e.target.value);
                        form.setValue("companyRut", formatted);
                      }}
                    />
                    {form.formState.errors.companyRut && (
                      <p className="text-sm text-destructive">{form.formState.errors.companyRut.message}</p>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Razón Social *</Label>
                    <Input
                      id="companyName"
                      data-testid="input-company-name"
                      placeholder="Ej: Minera Los Andes S.A."
                      {...form.register("companyName")}
                    />
                    {form.formState.errors.companyName && (
                      <p className="text-sm text-destructive">{form.formState.errors.companyName.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="nombreFantasia">Nombre de Fantasía</Label>
                    <Input
                      id="nombreFantasia"
                      data-testid="input-nombre-fantasia"
                      placeholder="Opcional"
                      {...form.register("nombreFantasia")}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="industry">Industria *</Label>
                    <Select onValueChange={(value) => form.setValue("industry", value)}>
                      <SelectTrigger data-testid="select-industry">
                        <SelectValue placeholder="Seleccione industria" />
                      </SelectTrigger>
                      <SelectContent>
                        {INDUSTRIAS.map((ind) => (
                          <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {form.formState.errors.industry && (
                      <p className="text-sm text-destructive">{form.formState.errors.industry.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mutualidad">Mutualidad *</Label>
                  <Select onValueChange={(value) => form.setValue("mutualidad", value)}>
                    <SelectTrigger data-testid="select-mutualidad">
                      <SelectValue placeholder="Seleccione mutualidad" />
                    </SelectTrigger>
                    <SelectContent>
                      {MUTUALIDADES.map((mut) => (
                        <SelectItem key={mut} value={mut}>{mut}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.mutualidad && (
                    <p className="text-sm text-destructive">{form.formState.errors.mutualidad.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="companyAddress">Dirección Casa Matriz *</Label>
                  <Input
                    id="companyAddress"
                    data-testid="input-company-address"
                    placeholder="Ej: Av. Providencia 1234, Oficina 501"
                    {...form.register("companyAddress")}
                  />
                  {form.formState.errors.companyAddress && (
                    <p className="text-sm text-destructive">{form.formState.errors.companyAddress.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="region">Región *</Label>
                    <Select onValueChange={(value) => form.setValue("region", value)}>
                      <SelectTrigger data-testid="select-region">
                        <SelectValue placeholder="Seleccione región" />
                      </SelectTrigger>
                      <SelectContent>
                        {REGIONES_CHILE.map((reg) => (
                          <SelectItem key={reg} value={reg}>{reg}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {form.formState.errors.region && (
                      <p className="text-sm text-destructive">{form.formState.errors.region.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="comuna">Comuna *</Label>
                    <Input
                      id="comuna"
                      data-testid="input-comuna"
                      placeholder="Ej: Providencia"
                      {...form.register("comuna")}
                    />
                    {form.formState.errors.comuna && (
                      <p className="text-sm text-destructive">{form.formState.errors.comuna.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="companyEmail">Email Empresa *</Label>
                    <Input
                      id="companyEmail"
                      data-testid="input-company-email"
                      type="email"
                      placeholder="contacto@empresa.cl"
                      {...form.register("companyEmail")}
                    />
                    {form.formState.errors.companyEmail && (
                      <p className="text-sm text-destructive">{form.formState.errors.companyEmail.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="emailFacturas">Email para Facturas *</Label>
                    <Input
                      id="emailFacturas"
                      data-testid="input-email-facturas"
                      type="email"
                      placeholder="facturacion@empresa.cl"
                      {...form.register("emailFacturas")}
                    />
                    {form.formState.errors.emailFacturas && (
                      <p className="text-sm text-destructive">{form.formState.errors.emailFacturas.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="companyPhone">Teléfono *</Label>
                  <Input
                    id="companyPhone"
                    data-testid="input-company-phone"
                    placeholder="+56 9 1234 5678"
                    {...form.register("companyPhone")}
                  />
                  {form.formState.errors.companyPhone && (
                    <p className="text-sm text-destructive">{form.formState.errors.companyPhone.message}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Representante ante SICREP
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="contactName">Nombre Completo *</Label>
                    <Input
                      id="contactName"
                      data-testid="input-contact-name"
                      placeholder="Ej: Juan Pérez González"
                      {...form.register("contactName")}
                    />
                    {form.formState.errors.contactName && (
                      <p className="text-sm text-destructive">{form.formState.errors.contactName.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contactCargo">Cargo *</Label>
                    <Input
                      id="contactCargo"
                      data-testid="input-contact-cargo"
                      placeholder="Ej: Gerente de Operaciones"
                      {...form.register("contactCargo")}
                    />
                    {form.formState.errors.contactCargo && (
                      <p className="text-sm text-destructive">{form.formState.errors.contactCargo.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="contactEmail">Email *</Label>
                    <Input
                      id="contactEmail"
                      data-testid="input-contact-email"
                      type="email"
                      placeholder="juan.perez@empresa.cl"
                      {...form.register("contactEmail")}
                    />
                    {form.formState.errors.contactEmail && (
                      <p className="text-sm text-destructive">{form.formState.errors.contactEmail.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contactEmailConfirm">Repetir Email *</Label>
                    <Input
                      id="contactEmailConfirm"
                      data-testid="input-contact-email-confirm"
                      type="email"
                      placeholder="juan.perez@empresa.cl"
                      {...form.register("contactEmailConfirm")}
                    />
                    {form.formState.errors.contactEmailConfirm && (
                      <p className="text-sm text-destructive">{form.formState.errors.contactEmailConfirm.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contactPhone">Teléfono *</Label>
                  <Input
                    id="contactPhone"
                    data-testid="input-contact-phone"
                    placeholder="+56 9 1234 5678"
                    {...form.register("contactPhone")}
                  />
                  {form.formState.errors.contactPhone && (
                    <p className="text-sm text-destructive">{form.formState.errors.contactPhone.message}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-start space-x-2">
                  <Checkbox
                    id="contratoAceptado"
                    data-testid="checkbox-contrato"
                    checked={form.watch("contratoAceptado")}
                    onCheckedChange={(checked) => form.setValue("contratoAceptado", checked as boolean)}
                  />
                  <Label htmlFor="contratoAceptado" className="text-sm font-normal cursor-pointer">
                    Declaro haber leído y acepto a plena conformidad el{" "}
                    <a href="/docs/contrato_incorporacion.pdf" target="_blank" className="text-primary underline">
                      Contrato de Incorporación SICREP
                    </a>
                  </Label>
                </div>
                {form.formState.errors.contratoAceptado && (
                  <p className="text-sm text-destructive mt-2">{form.formState.errors.contratoAceptado.message}</p>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Información de Pago
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="certificationType">Tipo de Certificación *</Label>
                  <Select 
                    value={form.watch("certificationType")}
                    onValueChange={(value) => form.setValue("certificationType", value as any)}
                  >
                    <SelectTrigger data-testid="select-certification-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="basica">Certificación Básica - 15 UF + IVA</SelectItem>
                      <SelectItem value="con_embalajes">Certificación + 30 NFC Tags - 20 UF + IVA</SelectItem>
                      <SelectItem value="solo_embalajes">Solo Embalajes (30 NFC) - 5 UF + IVA</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertTitle>Costo Total</AlertTitle>
                  <AlertDescription>
                    <div className="space-y-1 mt-2">
                      <p><strong>{paymentDetails.uf}</strong> (aproximadamente {paymentDetails.clp} CLP)</p>
                      <p className="text-sm">{paymentDetails.desc}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        * Valor UF referencial. Costos adicionales: mantención anual 5 UF
                      </p>
                    </div>
                  </AlertDescription>
                </Alert>

                <div className="space-y-2">
                  <Label htmlFor="paymentMethod">Método de Pago *</Label>
                  <Select 
                    value={form.watch("paymentMethod")}
                    onValueChange={(value) => form.setValue("paymentMethod", value as any)}
                  >
                    <SelectTrigger data-testid="select-payment-method">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="transferencia">Transferencia Bancaria</SelectItem>
                      <SelectItem value="webpay">Webpay Plus (próximamente)</SelectItem>
                      <SelectItem value="orden_compra">Orden de Compra</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {paymentMethod === 'transferencia' && (
                  <Card className="bg-muted/50">
                    <CardHeader>
                      <CardTitle className="text-base">Datos para Transferencia</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                        <div className="font-semibold">Banco:</div>
                        <div>Banco Santander Santiago</div>
                        
                        <div className="font-semibold">Tipo de cuenta:</div>
                        <div>Cuenta Corriente</div>
                        
                        <div className="font-semibold">Número de cuenta:</div>
                        <div>80-01756-1</div>
                        
                        <div className="font-semibold">Titular:</div>
                        <div>Asociación SICREP Chile</div>
                        
                        <div className="font-semibold">RUT:</div>
                        <div>70.372.500-7</div>
                        
                        <div className="font-semibold">Email:</div>
                        <div>pagos@sicrep.cl</div>
                      </div>

                      <Alert className="mt-4">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                          Una vez realizada la transferencia, debe adjuntar el comprobante de pago a continuación.
                        </AlertDescription>
                      </Alert>
                    </CardContent>
                  </Card>
                )}

                {paymentMethod === 'transferencia' && (
                  <div className="space-y-2">
                    <Label htmlFor="paymentProof">Comprobante de Pago *</Label>
                    <Controller
                      name="paymentProof"
                      control={form.control}
                      render={({ field: { onChange, value, ...field } }) => (
                        <Input
                          {...field}
                          id="paymentProof"
                          data-testid="input-payment-proof"
                          type="file"
                          accept=".jpg,.jpeg,.png,.pdf"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) {
                              onChange(undefined);
                              return;
                            }

                            const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
                            const maxSize = 1024 * 1024; // 1MB

                            // Validate file type
                            if (!validTypes.includes(file.type)) {
                              toast({
                                variant: "destructive",
                                title: "Formato inválido",
                                description: "Solo se permiten archivos JPG, PNG o PDF",
                              });
                              e.target.value = "";
                              onChange(undefined);
                              form.setError("paymentProof", {
                                type: "manual",
                                message: "Formato inválido. Solo se permiten archivos JPG, PNG o PDF"
                              });
                              return;
                            }

                            // Validate file size
                            if (file.size > maxSize) {
                              toast({
                                variant: "destructive",
                                title: "Archivo muy grande",
                                description: `El archivo pesa ${(file.size / 1024 / 1024).toFixed(2)}MB. El tamaño máximo es 1MB`,
                              });
                              e.target.value = "";
                              onChange(undefined);
                              form.setError("paymentProof", {
                                type: "manual",
                                message: "El archivo debe pesar menos de 1MB"
                              });
                              return;
                            }

                            // File is valid - commit to form state and clear errors
                            onChange(file);
                            form.clearErrors("paymentProof");
                            toast({
                              title: "Archivo cargado",
                              description: `${file.name} (${(file.size / 1024).toFixed(1)} KB)`,
                            });
                          }}
                        />
                      )}
                    />
                    <p className="text-xs text-muted-foreground">
                      Formatos permitidos: JPG, PNG, PDF. Tamaño máximo: 1MB
                    </p>
                    {form.formState.errors.paymentProof && (
                      <p className="text-sm text-destructive">{form.formState.errors.paymentProof.message}</p>
                    )}
                    {form.watch("paymentProof") && (
                      <div className="text-sm text-green-600 dark:text-green-400 flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4" />
                        {form.watch("paymentProof")?.name} cargado correctamente
                      </div>
                    )}
                  </div>
                )}

                {paymentMethod === 'webpay' && (
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      La integración con Webpay estará disponible próximamente. 
                      Por favor, seleccione transferencia bancaria.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {currentStep === 3 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Resumen de Solicitud
              </CardTitle>
              <CardDescription>Verifique que todos los datos sean correctos</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold mb-2">Empresa</h3>
                <div className="text-sm space-y-1 text-muted-foreground">
                  <p><strong>RUT:</strong> {form.watch("companyRut")}</p>
                  <p><strong>Razón Social:</strong> {form.watch("companyName")}</p>
                  <p><strong>Email:</strong> {form.watch("companyEmail")}</p>
                  <p><strong>Teléfono:</strong> {form.watch("companyPhone")}</p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Representante</h3>
                <div className="text-sm space-y-1 text-muted-foreground">
                  <p><strong>Nombre:</strong> {form.watch("contactName")}</p>
                  <p><strong>Cargo:</strong> {form.watch("contactCargo")}</p>
                  <p><strong>Email:</strong> {form.watch("contactEmail")}</p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Pago</h3>
                <div className="text-sm space-y-1 text-muted-foreground">
                  <p><strong>Tipo:</strong> {
                    certificationType === 'basica' ? 'Certificación Básica' :
                    certificationType === 'con_embalajes' ? 'Certificación + NFC' :
                    'Solo Embalajes'
                  }</p>
                  <p><strong>Monto:</strong> {paymentDetails.uf} ({paymentDetails.clp} CLP aprox.)</p>
                  <p><strong>Método:</strong> {
                    paymentMethod === 'transferencia' ? 'Transferencia Bancaria' :
                    paymentMethod === 'webpay' ? 'Webpay Plus' :
                    'Orden de Compra'
                  }</p>
                  {form.watch("paymentProof") && (
                    <p><strong>Comprobante:</strong> {form.watch("paymentProof")?.name}</p>
                  )}
                </div>
              </div>

              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Al enviar esta solicitud, acepta los términos y condiciones del Contrato de Incorporación SICREP.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        )}

        <div className="flex justify-between mt-6">
          {currentStep > 1 && currentStep < 4 && (
            <Button
              type="button"
              variant="outline"
              onClick={handleBack}
              data-testid="button-back"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Anterior
            </Button>
          )}
          
          {currentStep < 3 && (
            <Button
              type="button"
              onClick={handleNext}
              className="ml-auto"
              data-testid="button-next"
            >
              Siguiente
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          )}

          {currentStep === 3 && (
            <Button
              type="button"
              onClick={handleNext}
              disabled={submitMutation.isPending}
              className="ml-auto"
              data-testid="button-submit"
            >
              {submitMutation.isPending ? "Enviando..." : "Enviar Solicitud"}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}

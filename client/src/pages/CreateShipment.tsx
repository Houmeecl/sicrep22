import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Package,
  Plus,
  Trash2,
  ArrowLeft,
  Calculator,
  Save,
  AlertCircle,
} from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";

interface PackagingComponent {
  material: string;
  description: string;
  unitWeightGr: number;
  quantity: number;
  isRecyclable: boolean;
}

interface CalculationResult {
  totalWeightGr: number;
  recyclableWeightGr: number;
  recyclabilityPercent: number;
  recyclabilityLevel: string;
}

const materials = [
  { value: "papel_carton", label: "Papel/Cartón" },
  { value: "plasticos", label: "Plásticos" },
  { value: "vidrio", label: "Vidrio" },
  { value: "metales", label: "Metales" },
  { value: "madera", label: "Madera" },
  { value: "compuestos", label: "Compuestos" },
  { value: "otros", label: "Otros" },
];

export default function CreateShipment() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const navigate = setLocation;
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [clientName, setClientName] = useState("");
  const [clientRut, setClientRut] = useState("");
  const [notes, setNotes] = useState("");
  const [components, setComponents] = useState<PackagingComponent[]>([
    {
      material: "papel_carton",
      description: "",
      unitWeightGr: 0,
      quantity: 1,
      isRecyclable: true,
    },
  ]);
  const [calculation, setCalculation] = useState<CalculationResult | null>(null);

  // Get provider for current user
  const { data: provider } = useQuery<any>({
    queryKey: ["/api/providers/me"],
    enabled: user?.role === "proveedor",
  });

  // Get all providers for admin/managers
  const { data: providers = [] } = useQuery<any[]>({
    queryKey: ["/api/providers"],
    enabled: user?.role !== "proveedor",
  });

  const [selectedProviderId, setSelectedProviderId] = useState("");

  const createShipmentMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/shipments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Error al crear despacho");
      }

      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "✅ Despacho creado",
        description: `Código: ${data.code}`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/shipments"] });
      navigate(`/shipments/${data.id}`);
    },
    onError: (error: Error) => {
      toast({
        title: "❌ Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const addComponent = () => {
    setComponents([
      ...components,
      {
        material: "papel_carton",
        description: "",
        unitWeightGr: 0,
        quantity: 1,
        isRecyclable: true,
      },
    ]);
  };

  const removeComponent = (index: number) => {
    if (components.length > 1) {
      setComponents(components.filter((_, i) => i !== index));
      setCalculation(null);
    }
  };

  const updateComponent = (index: number, field: keyof PackagingComponent, value: any) => {
    const newComponents = [...components];
    newComponents[index] = { ...newComponents[index], [field]: value };
    setComponents(newComponents);
    setCalculation(null);
  };

  const calculateMetrics = () => {
    // Validate components
    for (const comp of components) {
      if (!comp.description || comp.unitWeightGr <= 0 || comp.quantity <= 0) {
        toast({
          title: "⚠️ Datos incompletos",
          description: "Completa todos los campos de los componentes",
          variant: "destructive",
        });
        return;
      }
    }

    let totalWeightGr = 0;
    let recyclableWeightGr = 0;

    components.forEach((comp) => {
      const totalGr = comp.unitWeightGr * comp.quantity;
      totalWeightGr += totalGr;
      if (comp.isRecyclable) {
        recyclableWeightGr += totalGr;
      }
    });

    const recyclabilityPercent = (recyclableWeightGr / totalWeightGr) * 100;
    const recyclabilityLevel =
      recyclabilityPercent >= 70 ? "Alto" :
      recyclabilityPercent >= 50 ? "Medio" : "Bajo";

    setCalculation({
      totalWeightGr,
      recyclableWeightGr,
      recyclabilityPercent,
      recyclabilityLevel,
    });

    toast({
      title: "✅ Cálculo completado",
      description: `Reciclabilidad: ${recyclabilityPercent.toFixed(1)}% (${recyclabilityLevel})`,
    });
  };

  const handleSubmit = () => {
    if (!clientName) {
      toast({
        title: "⚠️ Datos incompletos",
        description: "Ingresa el nombre del cliente",
        variant: "destructive",
      });
      return;
    }

    if (!calculation) {
      toast({
        title: "⚠️ Calcular primero",
        description: "Calcula las métricas antes de guardar",
        variant: "destructive",
      });
      return;
    }

    const providerId = user?.role === "proveedor" ? provider?.id : selectedProviderId;

    if (!providerId) {
      toast({
        title: "⚠️ Proveedor no seleccionado",
        description: "Selecciona un proveedor",
        variant: "destructive",
      });
      return;
    }

    createShipmentMutation.mutate({
      providerId,
      clientName,
      clientRut: clientRut || undefined,
      components,
      notes: notes || undefined,
    });
  };

  const getRecyclabilityColor = (level: string) => {
    switch (level) {
      case "Alto": return "bg-green-100 text-green-800 border-green-300";
      case "Medio": return "bg-blue-100 text-blue-800 border-blue-300";
      case "Bajo": return "bg-orange-100 text-orange-800 border-orange-300";
      default: return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon"
          onClick={() => navigate("/shipments")}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex items-center gap-3">
          <Package className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">Nuevo Despacho REP</h1>
            <p className="text-muted-foreground">
              Certificación de embalajes y envases
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Form Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Client Information */}
          <Card>
            <CardHeader>
              <CardTitle>Información del Cliente</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {user?.role !== "proveedor" && (
                <div className="space-y-2">
                  <Label>Proveedor *</Label>
                  <Select value={selectedProviderId} onValueChange={setSelectedProviderId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona proveedor" />
                    </SelectTrigger>
                    <SelectContent>
                      {providers.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.companyName || p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="clientName">Nombre del Cliente *</Label>
                <Input
                  id="clientName"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ej: Distribuidora Comercial SA"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="clientRut">RUT del Cliente</Label>
                <Input
                  id="clientRut"
                  value={clientRut}
                  onChange={(e) => setClientRut(e.target.value)}
                  placeholder="Ej: 12.345.678-9"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notas Adicionales</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Observaciones, instrucciones especiales..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Packaging Components */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Componentes de Embalaje</CardTitle>
              <Button onClick={addComponent} size="sm">
                <Plus className="h-4 w-4 mr-1" />
                Agregar
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {components.map((component, index) => (
                <Card key={index} className="border-2">
                  <CardContent className="pt-6">
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="font-semibold">Componente {index + 1}</h4>
                      {components.length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeComponent(index)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Material *</Label>
                        <Select
                          value={component.material}
                          onValueChange={(value) => updateComponent(index, "material", value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {materials.map((mat) => (
                              <SelectItem key={mat.value} value={mat.value}>
                                {mat.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Descripción *</Label>
                        <Input
                          value={component.description}
                          onChange={(e) => updateComponent(index, "description", e.target.value)}
                          placeholder="Ej: Caja de cartón ondulado"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Peso Unitario (gramos) *</Label>
                        <Input
                          type="number"
                          value={component.unitWeightGr || ""}
                          onChange={(e) => updateComponent(index, "unitWeightGr", parseInt(e.target.value) || 0)}
                          placeholder="0"
                          min="0"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Cantidad *</Label>
                        <Input
                          type="number"
                          value={component.quantity}
                          onChange={(e) => updateComponent(index, "quantity", parseInt(e.target.value) || 1)}
                          placeholder="1"
                          min="1"
                        />
                      </div>

                      <div className="flex items-center space-x-2 md:col-span-2">
                        <input
                          type="checkbox"
                          id={`recyclable-${index}`}
                          checked={component.isRecyclable}
                          onChange={(e) => updateComponent(index, "isRecyclable", e.target.checked)}
                          className="rounded border-gray-300"
                        />
                        <Label htmlFor={`recyclable-${index}`} className="cursor-pointer">
                          ♻️ Material reciclable
                        </Label>
                      </div>
                    </div>

                    <div className="mt-4 p-3 bg-muted rounded-lg">
                      <p className="text-sm text-muted-foreground">
                        Peso total: <span className="font-semibold text-foreground">
                          {(component.unitWeightGr * component.quantity).toLocaleString()} gramos
                        </span>
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}

              <Button
                onClick={calculateMetrics}
                variant="default"
                className="w-full"
                size="lg"
              >
                <Calculator className="h-5 w-5 mr-2" />
                Calcular Métricas REP
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Summary Section */}
        <div className="space-y-6">
          {/* Calculation Results */}
          {calculation ? (
            <Card className="border-2 border-primary">
              <CardHeader>
                <CardTitle>Resultados del Cálculo</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Peso Total</p>
                  <p className="text-2xl font-bold">
                    {(calculation.totalWeightGr / 1000).toFixed(2)} kg
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {calculation.totalWeightGr.toLocaleString()} gramos
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Peso Reciclable</p>
                  <p className="text-2xl font-bold text-green-600">
                    {(calculation.recyclableWeightGr / 1000).toFixed(2)} kg
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {calculation.recyclableWeightGr.toLocaleString()} gramos
                  </p>
                </div>

                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground mb-2">Reciclabilidad</p>
                  <div className="flex items-center gap-2">
                    <p className="text-3xl font-bold">
                      {calculation.recyclabilityPercent.toFixed(1)}%
                    </p>
                    <Badge className={`${getRecyclabilityColor(calculation.recyclabilityLevel)} border`}>
                      {calculation.recyclabilityLevel}
                    </Badge>
                  </div>
                </div>

                <div className="pt-4 border-t space-y-2">
                  <div className="flex items-start gap-2 text-sm">
                    <AlertCircle className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <p className="text-muted-foreground">
                      {calculation.recyclabilityPercent >= 70 ? (
                        "✅ Cumple plenamente con Ley REP"
                      ) : calculation.recyclabilityPercent >= 50 ? (
                        "⚠️ Cumple parcialmente - Considera aumentar material reciclable"
                      ) : (
                        "❌ Requiere mejoras para cumplir Ley REP"
                      )}
                    </p>
                  </div>
                </div>

                <Button
                  onClick={handleSubmit}
                  className="w-full"
                  size="lg"
                  disabled={createShipmentMutation.isPending}
                >
                  <Save className="h-5 w-5 mr-2" />
                  {createShipmentMutation.isPending ? "Guardando..." : "Guardar Despacho"}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-2 border-dashed">
              <CardContent className="pt-6">
                <div className="text-center text-muted-foreground space-y-2">
                  <Calculator className="h-12 w-12 mx-auto opacity-50" />
                  <p className="font-medium">Calcula las métricas</p>
                  <p className="text-sm">
                    Completa los componentes y presiona "Calcular Métricas REP"
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Guidelines */}
          <Card>
            <CardHeader>
              <CardTitle>Guía Rápida</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div>
                <p className="font-semibold">📦 Componentes</p>
                <p className="text-muted-foreground">
                  Ingresa todos los materiales de embalaje
                </p>
              </div>
              <div>
                <p className="font-semibold">⚖️ Pesos</p>
                <p className="text-muted-foreground">
                  Peso en gramos por unidad
                </p>
              </div>
              <div>
                <p className="font-semibold">♻️ Reciclabilidad</p>
                <p className="text-muted-foreground">
                  Marca si el material es reciclable
                </p>
              </div>
              <div>
                <p className="font-semibold">📊 Niveles</p>
                <ul className="text-muted-foreground ml-4 mt-1 space-y-1">
                  <li>• Alto: ≥70% reciclable</li>
                  <li>• Medio: 50-69% reciclable</li>
                  <li>• Bajo: &lt;50% reciclable</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

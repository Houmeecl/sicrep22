import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { Package, Search, MapPin, Plus, Clock } from "lucide-react";

export default function PackagingTraceability() {
  const { toast } = useToast();
  const [shipmentCode, setShipmentCode] = useState("");
  const [searchedCode, setSearchedCode] = useState("");
  const [eventType, setEventType] = useState("received");
  const [location, setLocation] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [notes, setNotes] = useState("");

  // Search for shipment
  const { data: shipmentData, isLoading } = useQuery({
    queryKey: ["/api/shipments/trace", searchedCode],
    queryFn: async () => {
      if (!searchedCode) return null;
      const response = await fetch(`/api/shipments/search?code=${searchedCode}`);
      if (!response.ok) {
        // Try to find by QR code in the shipments list
        const shipments = await fetch("/api/shipments").then(r => r.json());
        const found = shipments.find((s: any) => s.code === searchedCode || s.qrCode === searchedCode);
        if (!found) throw new Error("Despacho no encontrado");

        // Get traceability for this shipment
        const traceResponse = await fetch(`/api/shipments/${found.id}/trace`);
        if (!traceResponse.ok) throw new Error("Error al obtener trazabilidad");
        return traceResponse.json();
      }
      return response.json();
    },
    enabled: !!searchedCode,
    retry: false,
  });

  const addTraceEvent = useMutation({
    mutationFn: async (data: any) => {
      if (!shipmentData?.shipment?.code) {
        throw new Error("Primero debe buscar un despacho");
      }

      // Find shipment ID first
      const shipments = await fetch("/api/shipments").then(r => r.json());
      const found = shipments.find((s: any) => s.code === shipmentData.shipment.code);
      if (!found) throw new Error("Despacho no encontrado");

      const response = await fetch(`/api/shipments/${found.id}/trace`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Error al registrar evento");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Evento registrado",
        description: "El evento de trazabilidad ha sido registrado exitosamente",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/shipments/trace", searchedCode] });
      setEventType("received");
      setLocation("");
      setNotes("");
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    },
  });

  const handleSearch = () => {
    if (!shipmentCode.trim()) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Ingrese un código de despacho",
      });
      return;
    }
    setSearchedCode(shipmentCode);
  };

  const handleAddEvent = () => {
    if (!companyName.trim()) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Ingrese el nombre de su empresa",
      });
      return;
    }

    addTraceEvent.mutate({
      eventType,
      location,
      companyName,
      metadata: {
        notes,
        timestamp: new Date().toISOString(),
      },
    });
  };

  const getEventTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      received: "Recibido",
      stored: "Almacenado",
      processed: "Procesado",
      reused: "Reutilizado",
      recycled: "Reciclado",
      disposed: "Desechado",
      delivery: "Entrega",
    };
    return labels[type] || type;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Trazabilidad de Embalajes</h1>
        <p className="text-muted-foreground mt-2">
          Registre eventos de trazabilidad para embalajes recibidos
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Search Panel */}
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Buscar Despacho
            </CardTitle>
            <CardDescription>
              Ingrese el código de despacho o QR
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="shipment-code">Código de Despacho</Label>
              <Input
                id="shipment-code"
                value={shipmentCode}
                onChange={(e) => setShipmentCode(e.target.value)}
                placeholder="Ej: DESP-CL-2025-000001"
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
            </div>

            <Button
              onClick={handleSearch}
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? "Buscando..." : "Buscar"}
            </Button>

            {shipmentData && (
              <div className="mt-4 p-4 bg-muted/50 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Código:</span>
                  <span className="font-mono font-medium">{shipmentData.shipment.code}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Estado:</span>
                  <Badge variant="secondary">{shipmentData.shipment.status}</Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Proveedor:</span>
                  <span className="font-medium">{shipmentData.shipment.providerName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Cliente:</span>
                  <span className="font-medium">{shipmentData.shipment.clientName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Reciclabilidad:</span>
                  <span className="font-bold text-green-600">
                    {Number(shipmentData.shipment.recyclabilityPercent).toFixed(1)}%
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Add Event Panel */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Registrar Evento de Trazabilidad
            </CardTitle>
            <CardDescription>
              Agregue información sobre el manejo del embalaje
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!shipmentData ? (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Busque un despacho para registrar eventos</p>
              </div>
            ) : (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="company-name">Nombre de su Empresa *</Label>
                    <Input
                      id="company-name"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Ej: Empresa Recicladora XYZ"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="event-type">Tipo de Evento *</Label>
                    <Select value={eventType} onValueChange={setEventType}>
                      <SelectTrigger id="event-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="received">Recibido</SelectItem>
                        <SelectItem value="stored">Almacenado</SelectItem>
                        <SelectItem value="processed">Procesado</SelectItem>
                        <SelectItem value="reused">Reutilizado</SelectItem>
                        <SelectItem value="recycled">Reciclado</SelectItem>
                        <SelectItem value="disposed">Desechado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="location">Ubicación</Label>
                    <Input
                      id="location"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Ej: Planta de Reciclaje, Santiago"
                    />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="notes">Notas</Label>
                    <Textarea
                      id="notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Detalles adicionales sobre el evento..."
                      rows={3}
                    />
                  </div>
                </div>

                <Button
                  onClick={handleAddEvent}
                  disabled={addTraceEvent.isPending}
                  className="w-full"
                  size="lg"
                >
                  {addTraceEvent.isPending ? "Registrando..." : "Registrar Evento"}
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Traceability History */}
      {shipmentData && shipmentData.events && shipmentData.events.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Historial de Trazabilidad
            </CardTitle>
            <CardDescription>
              {shipmentData.events.length} evento(s) registrado(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {shipmentData.events.map((event: any, index: number) => (
                <div
                  key={event.id}
                  className="flex gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex flex-col items-center">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <MapPin className="h-5 w-5 text-primary" />
                    </div>
                    {index < shipmentData.events.length - 1 && (
                      <div className="w-0.5 h-full bg-border mt-2"></div>
                    )}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold">{getEventTypeLabel(event.eventType)}</p>
                        <p className="text-sm text-muted-foreground">{event.location}</p>
                      </div>
                      <Badge variant="outline">
                        {new Date(event.timestamp).toLocaleString("es-CL")}
                      </Badge>
                    </div>
                    {event.metadata?.companyName && (
                      <p className="text-sm text-muted-foreground">
                        Empresa: {event.metadata.companyName}
                      </p>
                    )}
                    {event.metadata?.notes && (
                      <p className="text-sm mt-2">{event.metadata.notes}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

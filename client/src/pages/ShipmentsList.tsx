import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Package, Search, Download, Eye, QrCode, CheckCircle, MapPin } from "lucide-react";
import { Link } from "wouter";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { generateCertificatePDF } from "@/lib/pdf-generator";

export default function ShipmentsList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showDeliverDialog, setShowDeliverDialog] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<any>(null);
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [receivedBy, setReceivedBy] = useState("");
  const { toast } = useToast();

  const { data: shipments, isLoading } = useQuery({
    queryKey: ["/api/shipments"],
  });

  const deliverShipment = useMutation({
    mutationFn: async ({ id, receivedBy, notes }: any) => {
      const response = await fetch(`/api/shipments/${id}/deliver`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receivedBy, notes }),
      });
      if (!response.ok) throw new Error("Error al marcar como entregado");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Despacho entregado",
        description: "El despacho ha sido marcado como entregado. Certificado disponible para descarga.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/shipments"] });
      setShowDeliverDialog(false);
      setSelectedShipment(null);
      setDeliveryNotes("");
      setReceivedBy("");
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    },
  });

  const filteredShipments = (shipments as any[])?.filter((shipment: any) =>
    shipment.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    shipment.clientName.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleDownloadPDF = async (shipment: any) => {
    try {
      const [shipm, qrResponse] = await Promise.all([
        fetch(`/api/shipments/${shipment.id}`).then(r => r.json()),
        fetch(`/api/shipments/${shipment.id}/qr-image`).then(r => r.json())
      ]);

      const provider = await fetch(`/api/providers/${shipment.providerId}`).then(r => r.json());

      generateCertificatePDF(
        {
          ...shipment,
          recyclabilityPercent: Number(shipment.recyclabilityPercent),
        },
        provider,
        shipm.components || [],
        qrResponse.qrCodeDataUrl
      );
    } catch (error) {
      console.error("Error generating PDF:", error);
    }
  };

  const handleDownloadCertificate = async (shipmentId: string, shipmentCode: string) => {
    try {
      const response = await fetch(`/api/shipments/${shipmentId}/certificate`);
      if (!response.ok) throw new Error("Error al descargar certificado");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Certificado-Embalaje-${shipmentCode}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Certificado descargado",
        description: "El certificado ambiental ha sido descargado exitosamente",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    }
  };

  const handleMarkAsDelivered = (shipment: any) => {
    setSelectedShipment(shipment);
    setShowDeliverDialog(true);
  };

  const handleConfirmDeliver = () => {
    if (selectedShipment) {
      deliverShipment.mutate({
        id: selectedShipment.id,
        receivedBy,
        notes: deliveryNotes,
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { variant: any; label: string }> = {
      draft: { variant: "secondary", label: "Borrador" },
      certified: { variant: "default", label: "Certificado" },
      in_transit: { variant: "secondary", label: "En Tránsito" },
      delivered: { variant: "default", label: "Entregado" },
      cancelled: { variant: "destructive", label: "Cancelado" },
    };
    
    const statusInfo = statusMap[status] || { variant: "secondary", label: status };
    return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>;
  };

  const getRecyclabilityBadge = (level: string) => {
    const levelMap: Record<string, any> = {
      Alto: "default",
      Medio: "secondary",
      Bajo: "destructive",
    };
    return <Badge variant={levelMap[level] || "secondary"}>{level}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Despachos Certificados</h1>
        <p className="text-muted-foreground mt-2">
          Gestión y consulta de despachos con certificación REP
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por código o cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
            data-testid="input-search-shipments"
          />
        </div>
        <Link href="/packaging">
          <Button data-testid="button-new-shipment">
            <Package className="h-4 w-4 mr-2" />
            Nuevo Despacho
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Lista de Despachos
          </CardTitle>
          <CardDescription>
            Total: {filteredShipments.length} despacho(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              Cargando despachos...
            </div>
          ) : filteredShipments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No se encontraron despachos
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Código</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead className="text-right">Peso Total</TableHead>
                  <TableHead className="text-center">Reciclabilidad</TableHead>
                  <TableHead className="text-center">Nivel</TableHead>
                  <TableHead className="text-center">Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredShipments.map((shipment: any) => (
                  <TableRow key={shipment.id} data-testid={`row-shipment-${shipment.id}`}>
                    <TableCell className="font-mono text-sm">
                      {shipment.code}
                    </TableCell>
                    <TableCell className="font-medium">
                      {shipment.clientName}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {Number(shipment.totalWeightGr).toLocaleString()}g
                    </TableCell>
                    <TableCell className="text-center font-semibold">
                      {Number(shipment.recyclabilityPercent).toFixed(1)}%
                    </TableCell>
                    <TableCell className="text-center">
                      {getRecyclabilityBadge(shipment.recyclabilityLevel)}
                    </TableCell>
                    <TableCell className="text-center">
                      {getStatusBadge(shipment.status)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/validate/${shipment.qrCode}`}>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Ver Trazabilidad"
                            data-testid={`button-view-${shipment.id}`}
                          >
                            <MapPin className="h-4 w-4" />
                          </Button>
                        </Link>
                        {(shipment.status === "certified" || shipment.status === "in_transit") && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleMarkAsDelivered(shipment)}
                            title="Marcar como Entregado"
                            data-testid={`button-deliver-${shipment.id}`}
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                        )}
                        {shipment.status === "delivered" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDownloadCertificate(shipment.id, shipment.code)}
                            title="Descargar Certificado Ambiental"
                            data-testid={`button-certificate-${shipment.id}`}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={showDeliverDialog} onOpenChange={setShowDeliverDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Marcar Despacho como Entregado</DialogTitle>
            <DialogDescription>
              Confirme la recepción del despacho {selectedShipment?.code}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="received-by">Recibido por</Label>
              <Input
                id="received-by"
                value={receivedBy}
                onChange={(e) => setReceivedBy(e.target.value)}
                placeholder="Nombre de quien recibe"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="delivery-notes">Notas de entrega (opcional)</Label>
              <Textarea
                id="delivery-notes"
                value={deliveryNotes}
                onChange={(e) => setDeliveryNotes(e.target.value)}
                placeholder="Observaciones sobre la entrega..."
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeliverDialog(false)}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleConfirmDeliver}
              disabled={deliverShipment.isPending}
            >
              {deliverShipment.isPending ? "Procesando..." : "Confirmar Entrega"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

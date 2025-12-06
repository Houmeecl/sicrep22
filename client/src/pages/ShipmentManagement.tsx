import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Package,
  Plus,
  Search,
  FileText,
  CheckCircle2,
  Clock,
  Truck,
  Download,
  Eye,
} from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";

interface Shipment {
  id: string;
  code: string;
  clientName: string;
  clientRut?: string;
  totalWeightGr: number;
  recyclabilityPercent: number;
  recyclabilityLevel: string;
  status: string;
  certifiedAt?: string;
  createdAt: string;
}

export default function ShipmentManagement() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const navigate = setLocation;
  const [searchTerm, setSearchTerm] = useState("");

  const { data: shipments = [], isLoading } = useQuery<Shipment[]>({
    queryKey: ["/api/shipments"],
  });

  const filteredShipments = shipments.filter((shipment) =>
    shipment.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    shipment.clientName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { label: string; variant: any; icon: any }> = {
      draft: { label: "Borrador", variant: "secondary", icon: Clock },
      certified: { label: "Certificado", variant: "default", icon: CheckCircle2 },
      in_transit: { label: "En Tránsito", variant: "outline", icon: Truck },
      delivered: { label: "Entregado", variant: "outline", icon: CheckCircle2 },
    };

    const config = variants[status] || variants.draft;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  const getRecyclabilityBadge = (percent: number, level: string) => {
    const color =
      percent >= 70 ? "bg-green-100 text-green-800 border-green-300" :
      percent >= 50 ? "bg-blue-100 text-blue-800 border-blue-300" :
      "bg-orange-100 text-orange-800 border-orange-300";

    return (
      <Badge className={`${color} border`}>
        {percent.toFixed(1)}% - {level}
      </Badge>
    );
  };

  const downloadCertificate = async (id: string) => {
    try {
      const response = await fetch(`/api/shipments/${id}/certificate`);
      if (!response.ok) throw new Error("Error al descargar certificado");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Certificado-Embalaje-${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Error downloading certificate:", error);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Package className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">Gestión de Despachos REP</h1>
            <p className="text-muted-foreground">
              Certificación de embalajes y envases
            </p>
          </div>
        </div>
        <Button onClick={() => navigate("/shipments/create")} size="lg">
          <Plus className="h-5 w-5 mr-2" />
          Nuevo Despacho
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Despachos</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{shipments.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Certificados</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {shipments.filter(s => s.status === "certified" || s.status === "delivered").length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Peso Total</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(shipments.reduce((sum, s) => sum + s.totalWeightGr, 0) / 1000).toFixed(1)} kg
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reciclabilidad Prom.</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {shipments.length > 0
                ? (shipments.reduce((sum, s) => sum + parseFloat(s.recyclabilityPercent as any), 0) / shipments.length).toFixed(1)
                : 0}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Despachos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por código o cliente..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              Cargando despachos...
            </div>
          ) : filteredShipments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No se encontraron despachos
            </div>
          ) : (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Código</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Peso Total</TableHead>
                    <TableHead>Reciclabilidad</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Fecha</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredShipments.map((shipment) => (
                    <TableRow key={shipment.id}>
                      <TableCell className="font-mono font-semibold">
                        {shipment.code}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{shipment.clientName}</p>
                          {shipment.clientRut && (
                            <p className="text-xs text-muted-foreground">
                              RUT: {shipment.clientRut}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {(shipment.totalWeightGr / 1000).toFixed(2)} kg
                      </TableCell>
                      <TableCell>
                        {getRecyclabilityBadge(
                          parseFloat(shipment.recyclabilityPercent as any),
                          shipment.recyclabilityLevel
                        )}
                      </TableCell>
                      <TableCell>{getStatusBadge(shipment.status)}</TableCell>
                      <TableCell>
                        {new Date(shipment.createdAt).toLocaleDateString("es-CL")}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(`/shipments/${shipment.id}`)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            Ver
                          </Button>
                          {(shipment.status === "certified" || shipment.status === "delivered") && (
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() => downloadCertificate(shipment.id)}
                            >
                              <Download className="h-4 w-4 mr-1" />
                              PDF
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Input } from "@/app/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import {
  Package,
  TrendingUp,
  Shield,
  FileText,
  Download,
  Search,
  Building2,
  Leaf,
  Flame,
  Footprints,
  BarChart3,
  Filter,
} from "lucide-react";

const CLIENT_COMPANY = {
  name: "Minera Sustentable SA",
  rut: "99.876.543-2",
  type: "Cliente Minería / Sustentabilidad",
};

const CERTIFIED_PROVIDERS = [
  {
    id: "1",
    name: "Embalajes Sustentables SpA",
    rut: "76.543.210-K",
    esgScore: 87,
    certifications: 12,
    shipments: 45,
    carbonFootprint: 1245,
    recyclability: 78,
  },
  {
    id: "2",
    name: "EcoPack Chile SA",
    rut: "76.123.456-7",
    esgScore: 92,
    certifications: 18,
    shipments: 62,
    carbonFootprint: 980,
    recyclability: 85,
  },
  {
    id: "3",
    name: "Green Packaging Ltda",
    rut: "77.654.321-9",
    esgScore: 81,
    certifications: 9,
    shipments: 34,
    carbonFootprint: 1520,
    recyclability: 72,
  },
];

const RECENT_RECEPTIONS = [
  {
    id: "1",
    provider: "Embalajes Sustentables SpA",
    code: "DESP-2025-001234",
    date: "2025-11-28",
    items: 250,
    weight: "1,250 kg",
    recyclability: 82,
    status: "verified",
  },
  {
    id: "2",
    provider: "EcoPack Chile SA",
    code: "DESP-2025-001189",
    date: "2025-11-25",
    items: 180,
    weight: "890 kg",
    recyclability: 88,
    status: "verified",
  },
  {
    id: "3",
    provider: "Green Packaging Ltda",
    code: "DESP-2025-001145",
    date: "2025-11-22",
    items: 320,
    weight: "1,580 kg",
    recyclability: 75,
    status: "verified",
  },
];

export default function SustentabilidadEmpresasDashboardPage() {
  const [searchProvider, setSearchProvider] = useState("");
  const [selectedProvider, setSelectedProvider] = useState<string>("all");
  const [reportType, setReportType] = useState("general");

  const filteredProviders = CERTIFIED_PROVIDERS.filter((p) =>
    p.name.toLowerCase().includes(searchProvider.toLowerCase())
  );

  const filteredReceptions =
    selectedProvider === "all"
      ? RECENT_RECEPTIONS
      : RECENT_RECEPTIONS.filter((r) => {
          const provider = CERTIFIED_PROVIDERS.find((p) => p.id === selectedProvider);
          return r.provider === provider?.name;
        });

  const generateCustomReport = () => {
    alert(`Generando informe ${reportType} personalizado...`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-teal-600 to-teal-500 text-white rounded-lg p-6 shadow-lg">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">{CLIENT_COMPANY.name}</h1>
            <p className="text-teal-100 text-sm">RUT: {CLIENT_COMPANY.rut}</p>
            <Badge className="mt-2 bg-white text-teal-700">
              {CLIENT_COMPANY.type}
            </Badge>
          </div>
          <div className="text-right">
            <div className="text-sm text-teal-100 mb-1">Proveedores Acreditados</div>
            <div className="text-5xl font-bold">{CERTIFIED_PROVIDERS.length}</div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-l-4 border-l-blue-500 hover:shadow-lg transition-shadow">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Recepciones
              </CardTitle>
              <Package className="h-4 w-4 text-blue-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">342</div>
            <p className="text-xs text-muted-foreground mt-1">Este mes</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500 hover:shadow-lg transition-shadow">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Reciclabilidad Promedio
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">82%</div>
            <p className="text-xs text-muted-foreground mt-1">+5% vs mes anterior</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500 hover:shadow-lg transition-shadow">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Huella Total
              </CardTitle>
              <Flame className="h-4 w-4 text-orange-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">3,745 tCO2e</div>
            <p className="text-xs text-muted-foreground mt-1">Proveedores combinados</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500 hover:shadow-lg transition-shadow">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Acreditaciones
              </CardTitle>
              <Shield className="h-4 w-4 text-purple-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">39</div>
            <p className="text-xs text-muted-foreground mt-1">Activas</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-2 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Generar Informe Personalizado
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Tipo de Informe
              </label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger data-testid="select-report-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">Informe General ESG</SelectItem>
                  <SelectItem value="carbon">Huella de Carbono</SelectItem>
                  <SelectItem value="recyclability">Reciclabilidad</SelectItem>
                  <SelectItem value="compliance">Cumplimiento REP</SelectItem>
                  <SelectItem value="custom">Personalizado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Proveedor</label>
              <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                <SelectTrigger data-testid="select-provider">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los Proveedores</SelectItem>
                  {CERTIFIED_PROVIDERS.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button className="w-full" onClick={generateCustomReport} data-testid="button-generate-report">
                <Download className="h-4 w-4 mr-2" />
                Generar y Descargar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Proveedores Acreditados
            </CardTitle>
            <div className="flex items-center gap-2">
              <Input
                placeholder="Buscar proveedor..."
                value={searchProvider}
                onChange={(e) => setSearchProvider(e.target.value)}
                className="w-64"
                data-testid="input-search-provider"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredProviders.map((provider) => (
              <div
                key={provider.id}
                className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                data-testid={`provider-card-${provider.id}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-lg">{provider.name}</h3>
                    <p className="text-sm text-muted-foreground">RUT: {provider.rut}</p>
                  </div>
                  <Badge className="text-lg px-3 py-1">
                    ESG: {provider.esgScore}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                  <div>
                    <div className="text-muted-foreground text-xs">Acreditaciones</div>
                    <div className="font-semibold flex items-center gap-1">
                      <Shield className="h-3 w-3" />
                      {provider.certifications}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-xs">Despachos</div>
                    <div className="font-semibold flex items-center gap-1">
                      <Package className="h-3 w-3" />
                      {provider.shipments}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-xs">Huella Carbono</div>
                    <div className="font-semibold flex items-center gap-1">
                      <Flame className="h-3 w-3 text-orange-500" />
                      {provider.carbonFootprint} tCO2e
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-xs">Reciclabilidad</div>
                    <div className="font-semibold flex items-center gap-1">
                      <Leaf className="h-3 w-3 text-green-500" />
                      {provider.recyclability}%
                    </div>
                  </div>
                  <div className="flex items-end">
                    <Button size="sm" variant="outline" className="w-full" data-testid={`button-details-${provider.id}`}>
                      <BarChart3 className="h-3 w-3 mr-1" />
                      Ver Detalles
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Recepciones Recientes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2 text-sm font-semibold">Proveedor</th>
                  <th className="text-left p-2 text-sm font-semibold">Código</th>
                  <th className="text-center p-2 text-sm font-semibold">Fecha</th>
                  <th className="text-center p-2 text-sm font-semibold">Items</th>
                  <th className="text-center p-2 text-sm font-semibold">Peso</th>
                  <th className="text-center p-2 text-sm font-semibold">Reciclabilidad</th>
                  <th className="text-center p-2 text-sm font-semibold">Estado</th>
                </tr>
              </thead>
              <tbody>
                {filteredReceptions.map((reception) => (
                  <tr key={reception.id} className="border-b hover:bg-muted/50" data-testid={`reception-row-${reception.id}`}>
                    <td className="p-3 text-sm font-medium">{reception.provider}</td>
                    <td className="p-3 text-sm font-mono text-muted-foreground">
                      {reception.code}
                    </td>
                    <td className="p-3 text-center text-sm">{reception.date}</td>
                    <td className="p-3 text-center text-sm">{reception.items}</td>
                    <td className="p-3 text-center text-sm">{reception.weight}</td>
                    <td className="p-3 text-center">
                      <Badge
                        variant={reception.recyclability >= 80 ? "default" : "secondary"}
                      >
                        {reception.recyclability}%
                      </Badge>
                    </td>
                    <td className="p-3 text-center">
                      <Badge variant="outline" className="bg-green-50 text-green-700">
                        Verificado
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

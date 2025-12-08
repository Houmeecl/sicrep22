'use client'

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { Label } from "@/app/components/ui/label";
import { Input } from "@/app/components/ui/input";
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from "recharts";
import { Download, FileText, TrendingUp, Package, Leaf, FileBarChart } from "lucide-react";
import { useToast } from "@/app/hooks/use-toast";
import jsPDF from "jspdf";

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function ReportsPage() {
  const { toast } = useToast();
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedProvider, setSelectedProvider] = useState("all");
  const [selectedCertification, setSelectedCertification] = useState("all");
  const [reportType, setReportType] = useState("executive");

  const { data: certifications = [] } = useQuery<any[]>({
    queryKey: ["/api/certifications"],
  });

  const { data: providers = [] } = useQuery<any[]>({
    queryKey: ["/api/providers"],
  });

  const { data: esgMetrics = [] } = useQuery<any[]>({
    queryKey: ["/api/esg"],
  });

  const { data: cpsCatalog = [] } = useQuery<any[]>({
    queryKey: ["/api/cps"],
  });

  const certificationsByStatus = Object.entries(
    certifications.reduce((acc: any, cert: any) => {
      const status = cert.status || 'sin_estado';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name: name.replace(/_/g, ' '), value }));

  const certificationsByPhase = Object.entries(
    certifications.reduce((acc: any, cert: any) => {
      const phase = cert.currentPhase || 'sin_fase';
      acc[phase] = (acc[phase] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name: name.replace(/_/g, ' '), value }));

  const providersByCapacity = providers.map((p: any) => ({
    name: p.name.substring(0, 20),
    capacidad: parseFloat(p.currentCapacity),
    limite: parseFloat(p.maxCapacity),
    status: p.status,
  }));

  const avgESGMetrics = esgMetrics.length > 0 ? {
    co2: Math.round(esgMetrics.reduce((sum: number, m: any) => sum + (parseFloat(m.co2EmissionsTons) || 0), 0) / esgMetrics.length),
    reciclabilidad: Math.round(esgMetrics.reduce((sum: number, m: any) => sum + (parseFloat(m.recyclingRate) || 0), 0) / esgMetrics.length),
    agua: Math.round(esgMetrics.reduce((sum: number, m: any) => sum + (parseFloat(m.waterUsageM3) || 0), 0) / esgMetrics.length),
    energia: Math.round(esgMetrics.reduce((sum: number, m: any) => sum + (parseFloat(m.renewableEnergyPercent) || 0), 0) / esgMetrics.length),
  } : { co2: 0, reciclabilidad: 0, agua: 0, energia: 0 };

  const esgData = [
    { name: 'CO2 (tons)', value: avgESGMetrics.co2 },
    { name: 'Reciclabilidad (%)', value: avgESGMetrics.reciclabilidad },
    { name: 'Agua (m³)', value: avgESGMetrics.agua },
    { name: 'Energía Renovable (%)', value: avgESGMetrics.energia },
  ];

  const timelineData = certifications
    .reduce((acc: any[], cert: any) => {
      const month = new Date(cert.createdAt).toLocaleDateString('es-CL', { month: 'short', year: '2-digit' });
      const existing = acc.find(d => d.month === month);
      if (existing) {
        existing.acreditaciones += 1;
      } else {
        acc.push({ month, acreditaciones: 1 });
      }
      return acc;
    }, [])
    .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime())
    .slice(-6);

  const generatePDF = (type: string) => {
    const doc = new jsPDF();
    
    doc.setFillColor(34, 197, 94);
    doc.rect(0, 0, 210, 35, "F");
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont("helvetica", "bold");
    doc.text("INFORME SICREP", 105, 15, { align: "center" });
    
    doc.setFontSize(14);
    doc.setFont("helvetica", "normal");
    doc.text("Sistema Integral de Acreditación REP", 105, 23, { align: "center" });
    doc.text("Ley 20.920 - Marco para la Gestión de Residuos", 105, 29, { align: "center" });
    
    doc.setTextColor(0, 0, 0);
    let yPos = 50;
    
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    const reportTitles: any = {
      executive: "Informe Ejecutivo General",
      provider: "Informe por Proveedor",
      compliance: "Informe de Cumplimiento REP",
      esg: "Informe ESG y Sostenibilidad",
    };
    doc.text(reportTitles[type] || "Informe General", 20, yPos);
    
    yPos += 10;
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Fecha de generación: ${new Date().toLocaleDateString('es-CL')}`, 20, yPos);
    
    if (dateFrom && dateTo) {
      yPos += 5;
      doc.text(`Período: ${dateFrom} - ${dateTo}`, 20, yPos);
    }
    
    yPos += 15;
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Estadísticas Generales", 20, yPos);
    
    yPos += 10;
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    
    doc.text(`Total Acreditaciones: ${certifications.length}`, 25, yPos);
    yPos += 7;
    doc.text(`Proveedores Activos: ${providers.length}`, 25, yPos);
    yPos += 7;
    doc.text(`Métricas ESG Registradas: ${esgMetrics.length}`, 25, yPos);
    
    if (certificationsByStatus.length > 0) {
      yPos += 15;
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("Acreditaciones por Estado", 20, yPos);
      
      yPos += 10;
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      
      certificationsByStatus.slice(0, 5).forEach((item) => {
        doc.text(`${item.name}: ${item.value}`, 25, yPos);
        yPos += 6;
      });
    }
    
    if (esgMetrics.length > 0) {
      yPos += 15;
      if (yPos > 250) {
        doc.addPage();
        yPos = 20;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("Métricas ESG Promedio", 20, yPos);
      
      yPos += 10;
      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");
      
      doc.text(`Emisiones CO2: ${avgESGMetrics.co2} toneladas`, 25, yPos);
      yPos += 7;
      doc.text(`Tasa de Reciclabilidad: ${avgESGMetrics.reciclabilidad}%`, 25, yPos);
      yPos += 7;
      doc.text(`Uso de Agua: ${avgESGMetrics.agua} m³`, 25, yPos);
      yPos += 7;
      doc.text(`Energía Renovable: ${avgESGMetrics.energia}%`, 25, yPos);
    }
    
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.5);
      doc.line(20, 280, 190, 280);
      
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 100, 100);
      doc.text("SICREP - Sistema Integral de Acreditación REP", 105, 285, { align: "center" });
      doc.text("Documento generado automáticamente", 105, 290, { align: "center" });
      doc.text(`Página ${i} de ${pageCount}`, 190, 290, { align: "right" });
    }
    
    const fileName = `SICREP_${reportTitles[type]?.replace(/ /g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
    
    toast({
      title: "Informe generado",
      description: `El informe ha sido descargado como ${fileName}`,
    });
  };

  const exportToExcel = () => {
    const csvData = certifications.map((cert: any) => ({
      Código: cert.certificationCode || cert.code,
      Estado: cert.status,
      Fase: cert.currentPhase,
      Proveedor: providers.find((p: any) => p.id === cert.providerId)?.name || 'N/A',
      Fecha: new Date(cert.createdAt).toLocaleDateString('es-CL')
    }));
    
    const headers = Object.keys(csvData[0] || {}).join(',');
    const rows = csvData.map(row => Object.values(row).join(',')).join('\n');
    const csv = `${headers}\n${rows}`;
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SICREP_Datos_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    
    toast({
      title: "Datos exportados",
      description: "Archivo CSV descargado para Excel",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Informes y Reportes</h1>
        <p className="text-muted-foreground">Análisis gráfico y generación de informes oficiales REP</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtros de Reporte</CardTitle>
          <CardDescription>Personalice el período y alcance del informe</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="date-from">Desde</Label>
              <Input
                id="date-from"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                data-testid="input-date-from"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="date-to">Hasta</Label>
              <Input
                id="date-to"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                data-testid="input-date-to"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="provider-select">Proveedor</Label>
              <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                <SelectTrigger id="provider-select" data-testid="select-provider">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los proveedores</SelectItem>
                  {providers.map((p: any) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="report-type">Tipo de Informe</Label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger id="report-type" data-testid="select-report-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="executive">Ejecutivo General</SelectItem>
                  <SelectItem value="provider">Por Proveedor</SelectItem>
                  <SelectItem value="compliance">Cumplimiento REP</SelectItem>
                  <SelectItem value="esg">ESG y Sostenibilidad</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="flex gap-2 mt-4">
            <Button onClick={() => generatePDF(reportType)} data-testid="button-generate-pdf">
              <Download className="w-4 h-4 mr-2" />
              Generar Informe PDF
            </Button>
            <Button 
              variant="secondary" 
              onClick={exportToExcel}
              data-testid="button-export-excel"
            >
              <FileBarChart className="w-4 h-4 mr-2" />
              Exportar a Excel
            </Button>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" data-testid="tab-overview">
            <TrendingUp className="w-4 h-4 mr-2" />
            General
          </TabsTrigger>
          <TabsTrigger value="certifications" data-testid="tab-certifications">
            <FileText className="w-4 h-4 mr-2" />
            Acreditaciones
          </TabsTrigger>
          <TabsTrigger value="providers" data-testid="tab-providers">
            <Package className="w-4 h-4 mr-2" />
            Proveedores
          </TabsTrigger>
          <TabsTrigger value="esg" data-testid="tab-esg">
            <Leaf className="w-4 h-4 mr-2" />
            ESG
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Evolución de Acreditaciones</CardTitle>
                <CardDescription>Últimos 6 meses</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={timelineData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="acreditaciones" stroke="#22c55e" strokeWidth={2} name="Acreditaciones" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Distribución por Estado</CardTitle>
                <CardDescription>Acreditaciones actuales</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={certificationsByStatus}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.name}: ${entry.value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {certificationsByStatus.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="certifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Acreditaciones por Fase del Workflow</CardTitle>
              <CardDescription>10 fases del proceso de acreditación REP</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={certificationsByPhase}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={120} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" fill="#22c55e" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="providers" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Uso de Capacidad por Proveedor</CardTitle>
              <CardDescription>Límite 300kg/año según Ley 20.920</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={providersByCapacity}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={120} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="capacidad" fill="#3b82f6" name="Capacidad Actual (kg)" />
                  <Bar dataKey="limite" fill="#ef4444" name="Límite Legal (kg)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="esg" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Métricas ESG Promedio</CardTitle>
                <CardDescription>Indicadores ambientales y sostenibilidad</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={esgData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#22c55e" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Resumen Sostenibilidad</CardTitle>
                <CardDescription>Indicadores clave</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="text-sm text-muted-foreground">Emisiones CO2 Promedio</p>
                    <p className="text-2xl font-bold">{avgESGMetrics.co2} tons</p>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="text-sm text-muted-foreground">Reciclabilidad Promedio</p>
                    <p className="text-2xl font-bold text-primary">{avgESGMetrics.reciclabilidad}%</p>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="text-sm text-muted-foreground">Uso de Agua</p>
                    <p className="text-2xl font-bold">{avgESGMetrics.agua} m³</p>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="text-sm text-muted-foreground">Energía Renovable</p>
                    <p className="text-2xl font-bold text-primary">{avgESGMetrics.energia}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

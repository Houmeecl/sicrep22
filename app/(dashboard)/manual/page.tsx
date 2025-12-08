'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { Download, FileText, Building2, Factory, Users, Shield, Award, BarChart3, FileCheck, Leaf } from "lucide-react";
import jsPDF from 'jspdf';
import { useToast } from "@/app/hooks/use-toast";

export default function Manual() {
  const { toast } = useToast();

  const generateBorrador = (tipo: 'proveedor' | 'ejecutivo' | 'auditoria') => {
    const doc = new jsPDF();
    
    doc.setFillColor(16, 185, 129);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('SICREP', 20, 25);
    doc.setFontSize(10);
    doc.text('Sistema Integral de Acreditación REP', 20, 32);

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');

    if (tipo === 'proveedor') {
      doc.text('INFORME DE ACREDITACIÓN PROVEEDOR REP', 20, 55);
      
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.text('Nombre Proveedor: ________________________________', 20, 70);
      doc.text('RUT: ________________________________', 20, 80);
      doc.text('Fecha: ________________________________', 20, 90);
      
      doc.setFont('helvetica', 'bold');
      doc.text('1. DATOS DE ACREDITACIÓN', 20, 105);
      doc.setFont('helvetica', 'normal');
      doc.text('Código CPS: ________________________________', 25, 115);
      doc.text('Material: ________________________________', 25, 125);
      doc.text('Peso Total (kg): ________________________________', 25, 135);
      doc.text('Reciclabilidad (%): ________________________________', 25, 145);
      
      doc.setFont('helvetica', 'bold');
      doc.text('2. CUMPLIMIENTO LEY 20.920', 20, 160);
      doc.setFont('helvetica', 'normal');
      doc.text('☐ Exento de metas de recolección (<300kg anuales)', 25, 170);
      doc.text('☐ Reportado a RETC (Registro de Emisiones)', 25, 180);
      doc.text('☐ Documentación técnica completa', 25, 190);
      
      doc.setFont('helvetica', 'bold');
      doc.text('3. TRAZABILIDAD NFC', 20, 205);
      doc.setFont('helvetica', 'normal');
      doc.text('Tag NFC: ________________________________', 25, 215);
      doc.text('Hash Blockchain: ________________________________', 25, 225);
      
      doc.setFont('helvetica', 'bold');
      doc.text('4. FIRMA Y VALIDACIÓN', 20, 240);
      doc.setFont('helvetica', 'normal');
      doc.text('Evaluador: ________________________________', 25, 250);
      doc.text('Fecha Emisión: ________________________________', 25, 260);
      doc.text('Firma: ________________________________', 25, 270);

    } else if (tipo === 'ejecutivo') {
      doc.text('INFORME EJECUTIVO - PLATAFORMA SICREP', 20, 55);
      
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('RESUMEN EJECUTIVO', 20, 70);
      doc.setFont('helvetica', 'normal');
      doc.text('SICREP es la plataforma líder en acreditación REP para la industria minera chilena,', 20, 80);
      doc.text('transformando el cumplimiento de la Ley 20.920 en ventaja competitiva.', 20, 87);
      
      doc.setFont('helvetica', 'bold');
      doc.text('BENEFICIOS PARA MINERAS', 20, 100);
      doc.setFont('helvetica', 'normal');
      doc.text('• Validación instantánea de proveedores acreditados vía NFC/QR', 25, 110);
      doc.text('• Cumplimiento automático de reportes RETC', 25, 118);
      doc.text('• Trazabilidad blockchain inmutable para auditorías', 25, 126);
      doc.text('• Métricas ESG cuantificables (CO₂, reciclaje, agua)', 25, 134);
      doc.text('• Reducción de riesgos SMA (multas 1-10,000 UTA)', 25, 142);
      
      doc.setFont('helvetica', 'bold');
      doc.text('BENEFICIOS PARA PROVEEDORES', 20, 155);
      doc.setFont('helvetica', 'normal');
      doc.text('• Acreditación individual por tipo de embalaje', 25, 165);
      doc.text('• Diferenciación competitiva con sello SICREP', 25, 173);
      doc.text('• Acceso a directorio de proveedores acreditados', 25, 181);
      doc.text('• Dashboard de capacidad (límite 300kg)', 25, 189);
      
      doc.setFont('helvetica', 'bold');
      doc.text('TECNOLOGÍA Y SEGURIDAD', 20, 202);
      doc.setFont('helvetica', 'normal');
      doc.text('• Tags NFC anti-falsificación', 25, 212);
      doc.text('• Códigos QR únicos por despacho', 25, 220);
      doc.text('• Blockchain Polygon Mumbai', 25, 228);
      doc.text('• Cumplimiento Copper Mark', 25, 236);
      
      doc.setFont('helvetica', 'bold');
      doc.text('CONTACTO', 20, 250);
      doc.setFont('helvetica', 'normal');
      doc.text('Email: contacto@sicrep.cl', 25, 260);
      doc.text('Web: www.sicrep.cl', 25, 268);

    } else if (tipo === 'auditoria') {
      doc.text('INFORME DE AUDITORÍA REP - LEY 20.920', 20, 55);
      
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('1. INFORMACIÓN DE AUDITORÍA', 20, 70);
      doc.setFont('helvetica', 'normal');
      doc.text('Auditor: ________________________________', 25, 80);
      doc.text('Entidad Auditada: ________________________________', 25, 90);
      doc.text('Período: ________________________________', 25, 100);
      
      doc.setFont('helvetica', 'bold');
      doc.text('2. VERIFICACIÓN DE ACREDITACIONES', 20, 115);
      doc.setFont('helvetica', 'normal');
      doc.text('Total Acreditaciones Emitidas: ___________', 25, 125);
      doc.text('Acreditaciones Vigentes: ___________', 25, 135);
      doc.text('Acreditaciones Expiradas: ___________', 25, 145);
      
      doc.setFont('helvetica', 'bold');
      doc.text('3. CUMPLIMIENTO NORMATIVO', 20, 160);
      doc.setFont('helvetica', 'normal');
      doc.text('☐ Reportes RETC al día', 25, 170);
      doc.text('☐ Documentación técnica completa', 25, 180);
      doc.text('☐ Trazabilidad NFC verificada', 25, 190);
      doc.text('☐ Blockchain hashes validados', 25, 200);
      
      doc.setFont('helvetica', 'bold');
      doc.text('4. MÉTRICAS ESG', 20, 215);
      doc.setFont('helvetica', 'normal');
      doc.text('CO₂ Evitado (ton): ___________', 25, 225);
      doc.text('Tasa Reciclabilidad (%): ___________', 25, 235);
      doc.text('Agua Conservada (L): ___________', 25, 245);
      
      doc.setFont('helvetica', 'bold');
      doc.text('5. RECOMENDACIONES', 20, 260);
      doc.setFont('helvetica', 'normal');
      doc.text('_________________________________________________________________________', 25, 270);
      doc.text('_________________________________________________________________________', 25, 278);
    }

    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text('SICREP - Sistema Integral de Acreditación REP | Ley 20.920 Chile', 105, 290, { align: 'center' });

    doc.save(`SICREP_Borrador_${tipo}_${new Date().toISOString().split('T')[0]}.pdf`);
    
    toast({
      title: "Borrador generado",
      description: `Plantilla de ${tipo} descargada exitosamente`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-lg bg-gradient-to-br from-primary/10 via-primary/5 to-background p-8 border">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-10 h-10 text-primary" />
            <h1 className="text-4xl font-bold">Manual SICREP</h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-3xl">
            Material profesional para presentar a asociaciones, gremios y grandes empresas mineras
          </p>
        </div>
      </div>

      <Tabs defaultValue="arquitectura" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="arquitectura" data-testid="tab-arquitectura">
            <BarChart3 className="w-4 h-4 mr-2" />
            Arquitectura
          </TabsTrigger>
          <TabsTrigger value="empresas" data-testid="tab-empresas">
            <Factory className="w-4 h-4 mr-2" />
            Grandes Empresas
          </TabsTrigger>
          <TabsTrigger value="asociaciones" data-testid="tab-asociaciones">
            <Users className="w-4 h-4 mr-2" />
            Asociaciones
          </TabsTrigger>
          <TabsTrigger value="borradores" data-testid="tab-borradores">
            <FileText className="w-4 h-4 mr-2" />
            Borradores
          </TabsTrigger>
        </TabsList>

        <TabsContent value="arquitectura" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-6 h-6 text-primary" />
                Arquitectura del Sistema SICREP
              </CardTitle>
              <CardDescription>
                Diagrama de componentes, módulos y flujos de la plataforma
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="border rounded-lg p-6 bg-muted/20">
                <h3 className="text-lg font-semibold mb-4 text-center">Diagrama de Arquitectura</h3>
                <svg viewBox="0 0 800 600" className="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
                  <rect x="50" y="50" width="700" height="100" fill="hsl(var(--primary))" fillOpacity="0.1" stroke="hsl(var(--primary))" strokeWidth="2" rx="8"/>
                  <text x="400" y="85" textAnchor="middle" className="fill-foreground font-bold text-lg">CAPA FRONTEND</text>
                  <text x="120" y="110" className="fill-foreground text-sm">React + TypeScript</text>
                  <text x="350" y="110" className="fill-foreground text-sm">TanStack Query</text>
                  <text x="550" y="110" className="fill-foreground text-sm">shadcn/ui</text>
                  <text x="120" y="130" className="fill-foreground text-sm">Next.js Router</text>
                  <text x="350" y="130" className="fill-foreground text-sm">Next.js Build</text>
                  <text x="550" y="130" className="fill-foreground text-sm">Tailwind CSS</text>
                  
                  <rect x="50" y="200" width="700" height="100" fill="hsl(var(--accent))" fillOpacity="0.1" stroke="hsl(var(--accent))" strokeWidth="2" rx="8"/>
                  <text x="400" y="235" textAnchor="middle" className="fill-foreground font-bold text-lg">CAPA BACKEND</text>
                  <text x="120" y="260" className="fill-foreground text-sm">Express.js</text>
                  <text x="300" y="260" className="fill-foreground text-sm">REST API</text>
                  <text x="450" y="260" className="fill-foreground text-sm">bcrypt Auth</text>
                  <text x="600" y="260" className="fill-foreground text-sm">PDF Generator</text>
                  <text x="120" y="280" className="fill-foreground text-sm">Drizzle ORM</text>
                  <text x="300" y="280" className="fill-foreground text-sm">Storage Layer</text>
                  <text x="450" y="280" className="fill-foreground text-sm">ESG Calculator</text>
                  <text x="600" y="280" className="fill-foreground text-sm">QR Generator</text>
                  
                  <rect x="50" y="350" width="340" height="100" fill="hsl(var(--chart-1))" fillOpacity="0.1" stroke="hsl(var(--chart-1))" strokeWidth="2" rx="8"/>
                  <text x="220" y="385" textAnchor="middle" className="fill-foreground font-bold text-lg">BASE DE DATOS</text>
                  <text x="100" y="410" className="fill-foreground text-sm">PostgreSQL (Neon)</text>
                  <text x="100" y="430" className="fill-foreground text-sm">15+ Tablas</text>
                  
                  <rect x="410" y="350" width="340" height="100" fill="hsl(var(--chart-2))" fillOpacity="0.1" stroke="hsl(var(--chart-2))" strokeWidth="2" rx="8"/>
                  <text x="580" y="385" textAnchor="middle" className="fill-foreground font-bold text-lg">TRAZABILIDAD</text>
                  <text x="460" y="410" className="fill-foreground text-sm">Blockchain (Polygon)</text>
                  <text x="460" y="430" className="fill-foreground text-sm">NFC Tags + QR Codes</text>
                  
                  <rect x="50" y="500" width="700" height="60" fill="hsl(var(--chart-3))" fillOpacity="0.1" stroke="hsl(var(--chart-3))" strokeWidth="2" rx="8"/>
                  <text x="400" y="525" textAnchor="middle" className="fill-foreground font-bold text-lg">INTEGRACIONES EXTERNAS</text>
                  <text x="150" y="545" className="fill-foreground text-sm">RETC</text>
                  <text x="320" y="545" className="fill-foreground text-sm">Copper Mark</text>
                  <text x="500" y="545" className="fill-foreground text-sm">Replit Auth</text>
                  <text x="650" y="545" className="fill-foreground text-sm">Email</text>
                  
                  <path d="M 400 150 L 400 200" stroke="hsl(var(--muted-foreground))" strokeWidth="2" markerEnd="url(#arrowhead)"/>
                  <path d="M 220 300 L 220 350" stroke="hsl(var(--muted-foreground))" strokeWidth="2" markerEnd="url(#arrowhead)"/>
                  <path d="M 580 300 L 580 350" stroke="hsl(var(--muted-foreground))" strokeWidth="2" markerEnd="url(#arrowhead)"/>
                  <path d="M 220 450 L 220 500" stroke="hsl(var(--muted-foreground))" strokeWidth="2" markerEnd="url(#arrowhead)"/>
                  <path d="M 580 450 L 580 500" stroke="hsl(var(--muted-foreground))" strokeWidth="2" markerEnd="url(#arrowhead)"/>
                  
                  <defs>
                    <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto">
                      <polygon points="0 0, 10 5, 0 10" fill="hsl(var(--muted-foreground))" />
                    </marker>
                  </defs>
                </svg>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-4">Módulos y Paneles Disponibles</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <Card className="border-primary/30 hover-elevate">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Shield className="w-4 h-4 text-primary" />
                        Dashboard
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="text-xs space-y-1 text-muted-foreground">
                        <li>• Métricas clave</li>
                        <li>• Actividad reciente</li>
                        <li>• Alertas de capacidad</li>
                        <li>• KPIs ESG</li>
                      </ul>
                    </CardContent>
                  </Card>

                  <Card className="border-primary/30 hover-elevate">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Award className="w-4 h-4 text-primary" />
                        Acreditaciones
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="text-xs space-y-1 text-muted-foreground">
                        <li>• Gestión de solicitudes</li>
                        <li>• Workflow 10 fases</li>
                        <li>• Generación de PDFs</li>
                        <li>• Historial completo</li>
                      </ul>
                    </CardContent>
                  </Card>

                  <Card className="border-primary/30 hover-elevate">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Factory className="w-4 h-4 text-primary" />
                        Proveedores
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="text-xs space-y-1 text-muted-foreground">
                        <li>• Directorio certificado</li>
                        <li>• Control 300kg/año</li>
                        <li>• Estados y alertas</li>
                        <li>• Métricas individuales</li>
                      </ul>
                    </CardContent>
                  </Card>

                  <Card className="border-primary/30 hover-elevate">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <FileCheck className="w-4 h-4 text-primary" />
                        CPS Catalog
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="text-xs space-y-1 text-muted-foreground">
                        <li>• Catálogo de productos</li>
                        <li>• Especificaciones REP</li>
                        <li>• Códigos únicos CPS</li>
                        <li>• Reciclabilidad</li>
                      </ul>
                    </CardContent>
                  </Card>

                  <Card className="border-primary/30 hover-elevate">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Leaf className="w-4 h-4 text-primary" />
                        ESG Metrics
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="text-xs space-y-1 text-muted-foreground">
                        <li>• CO₂ evitado</li>
                        <li>• Tasa reciclabilidad</li>
                        <li>• Agua conservada</li>
                        <li>• Energía renovable</li>
                      </ul>
                    </CardContent>
                  </Card>

                  <Card className="border-primary/30 hover-elevate">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-primary" />
                        Trazabilidad NFC
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="text-xs space-y-1 text-muted-foreground">
                        <li>• Tags NFC únicos</li>
                        <li>• Eventos de escaneo</li>
                        <li>• Blockchain hash</li>
                        <li>• Pasaporte digital</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="empresas" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Factory className="w-6 h-6 text-primary" />
                Propuesta para Grandes Empresas Mineras
              </CardTitle>
              <CardDescription>
                Beneficios y valor agregado para clientes corporativos
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold">Cumplimiento Normativo</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <Badge variant="default">Ley 20.920</Badge>
                      Cumplimiento automático REP
                    </li>
                    <li className="flex items-center gap-2">
                      <Badge variant="secondary">RETC</Badge>
                      Reportes integrados
                    </li>
                    <li className="flex items-center gap-2">
                      <Badge variant="outline">Copper Mark</Badge>
                      Alineación con estándares
                    </li>
                  </ul>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold">Métricas ESG</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Huella de carbono por proveedor</li>
                    <li>• Trazabilidad blockchain inmutable</li>
                    <li>• Dashboard de sostenibilidad</li>
                    <li>• Reportes para inversionistas</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="asociaciones" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-6 h-6 text-primary" />
                Propuesta para Asociaciones y Gremios
              </CardTitle>
              <CardDescription>
                Programa de membresía y certificación grupal
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-3 gap-4">
                <Card className="border-primary/30">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Membresía Básica</CardTitle>
                    <CardDescription>Para asociaciones pequeñas</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="text-sm space-y-2">
                      <li>• Hasta 10 miembros</li>
                      <li>• Certificación básica</li>
                      <li>• Soporte email</li>
                    </ul>
                  </CardContent>
                </Card>

                <Card className="border-primary">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Membresía Pro</CardTitle>
                    <CardDescription>Para gremios medianos</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="text-sm space-y-2">
                      <li>• Hasta 50 miembros</li>
                      <li>• Certificación avanzada</li>
                      <li>• Soporte prioritario</li>
                      <li>• Dashboard grupal</li>
                    </ul>
                  </CardContent>
                </Card>

                <Card className="border-primary/30">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Membresía Enterprise</CardTitle>
                    <CardDescription>Para grandes asociaciones</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="text-sm space-y-2">
                      <li>• Miembros ilimitados</li>
                      <li>• Personalización total</li>
                      <li>• Soporte dedicado</li>
                      <li>• API integración</li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="borradores" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-6 h-6 text-primary" />
                Plantillas de Documentos
              </CardTitle>
              <CardDescription>
                Descargue borradores de informes y documentos oficiales
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <Card className="hover-elevate">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Informe Proveedor REP</CardTitle>
                    <CardDescription className="text-xs">
                      Plantilla para acreditación de proveedores
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      onClick={() => generateBorrador('proveedor')} 
                      className="w-full"
                      data-testid="button-download-proveedor"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Descargar PDF
                    </Button>
                  </CardContent>
                </Card>

                <Card className="hover-elevate">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Informe Ejecutivo</CardTitle>
                    <CardDescription className="text-xs">
                      Presentación para directivos y stakeholders
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      onClick={() => generateBorrador('ejecutivo')} 
                      className="w-full"
                      data-testid="button-download-ejecutivo"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Descargar PDF
                    </Button>
                  </CardContent>
                </Card>

                <Card className="hover-elevate">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Informe de Auditoría</CardTitle>
                    <CardDescription className="text-xs">
                      Plantilla para auditorías internas
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      onClick={() => generateBorrador('auditoria')} 
                      className="w-full"
                      data-testid="button-download-auditoria"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Descargar PDF
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

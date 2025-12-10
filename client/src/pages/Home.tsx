import { useState } from "react";
import LandingHero from "@/components/LandingHero";
import IndustryBackground from "@/components/IndustryBackground";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Shield, Leaf, Zap, Users, CheckCircle, ArrowRight, Calculator, QrCode, Truck, Building2, PackageCheck, Blocks, AlertTriangle, Award, FileText, Download, FileCheck, HelpCircle, Globe, Target } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const [kgPerYear, setKgPerYear] = useState([150]);
  const [selectedClient, setSelectedClient] = useState("BHP Escondida");
  const [orderNumber, setOrderNumber] = useState("");
  const [qrGenerated, setQrGenerated] = useState(false);
  const [qrValidated, setQrValidated] = useState(false);

  const isUnder300 = kgPerYear[0] < 300;
  const riskLevel = kgPerYear[0] < 100 ? "Bajo" : kgPerYear[0] < 200 ? "Medio" : "Alto";
  const fineUTA = kgPerYear[0] < 100 ? 500 : kgPerYear[0] < 200 ? 1500 : 3000;
  const fineCLP = (fineUTA * 831180).toLocaleString('es-CL');

  return (
    <div className="min-h-screen relative">
      {/* Fondo temático con minería, energía eólica y mejillones */}
      <IndustryBackground />

      {/* Contenido principal */}
      <div className="relative z-10">
      <LandingHero />

      {/* Sección: ¿Qué es SICREP? */}
      <section className="relative py-20 border-y overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-chart-2/10 to-background"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-chart-2/5"></div>
        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <div className="text-center mb-12">
            <Badge className="mb-4 text-sm">¿Qué es SICREP?</Badge>
            <h2 className="text-4xl font-bold mb-6">
              Sistema de Certificación y Acreditación REP
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                <strong className="text-foreground">SICREP</strong> es la plataforma digital para
                <strong className="text-primary"> acreditación REP (Responsabilidad Extendida del Productor)</strong> bajo
                la Ley 20.920 de Chile, diseñada para proveedores que venden <strong>menos de 300kg anuales</strong> a mineras.
              </p>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                Cumple 100% con los requisitos exigidos por empresas como BHP, Codelco y otras operadoras mineras. 
                Genera acreditación oficial, reporte RETC y certificados válidos para cumplimiento regulatorio.
              </p>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-background border rounded-lg p-4 text-center">
                  <div className="text-3xl font-bold text-primary mb-1">100%</div>
                  <div className="text-sm text-muted-foreground">Cumplimiento Legal</div>
                </div>
                <div className="bg-background border rounded-lg p-4 text-center">
                  <div className="text-3xl font-bold text-chart-2 mb-1">&lt;300kg</div>
                  <div className="text-sm text-muted-foreground">Proveedores Pequeños</div>
                </div>
                <div className="bg-background border rounded-lg p-4 text-center">
                  <div className="text-3xl font-bold text-chart-3 mb-1">NFC + QR</div>
                  <div className="text-sm text-muted-foreground">Verificación Rápida</div>
                </div>
                <div className="bg-background border rounded-lg p-4 text-center">
                  <div className="text-3xl font-bold text-blue-500 mb-1">RETC</div>
                  <div className="text-sm text-muted-foreground">Reportes Automáticos</div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <Card className="border-l-4 border-l-primary">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Shield className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg mb-2">Requisito Minero</h3>
                      <p className="text-sm text-muted-foreground">
                        Las empresas mineras (BHP, Codelco, etc.) exigen acreditación REP a sus proveedores. 
                        SICREP certifica que cumples 100% con Ley 20.920 y tus obligaciones RETC.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-chart-3">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-chart-3/10 flex items-center justify-center flex-shrink-0">
                      <QrCode className="w-6 h-6 text-chart-3" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg mb-2">Verificación Instantánea</h3>
                      <p className="text-sm text-muted-foreground">
                        Tus proveedores y clientes escanean un código QR o NFC para verificar tu acreditación
                        en tiempo real sin intermediarios.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-chart-2">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-chart-2/10 flex items-center justify-center flex-shrink-0">
                      <Leaf className="w-6 h-6 text-chart-2" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg mb-2">Compliance ESG Total</h3>
                      <p className="text-sm text-muted-foreground">
                        Cumplimiento automático con Copper Mark, Política Minera 2050, ODS de Naciones Unidas,
                        y certificaciones ISO 9001/14001.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <section className="relative py-20 bg-gradient-to-b from-transparent via-primary/5 to-transparent overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-100/20 via-transparent to-transparent dark:from-blue-900/10"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Sección: Todo lo que recibes */}
        <div className="text-center mb-16">
          <Badge className="mb-4 text-sm">Certificación Integral</Badge>
          <h2 className="text-4xl font-bold mb-6">
            Todo lo que recibes con tu<br />
            <span className="text-primary">Acreditación SICREP</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            No solo un certificado. Una plataforma completa de cumplimiento, trazabilidad y reportes
            alineados con los estándares internacionales más exigentes.
          </p>
        </div>

        {/* Grid de Beneficios/Features */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-12">
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <Shield className="w-10 h-10 text-primary mb-2" />
              <CardTitle className="text-xl">Certificado REP Oficial</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>100% alineado con <strong>Ley 20.920</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>Evaluación en <strong>10 fases</strong> con CPS asignado</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>Vigencia 1 año renovable</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>Timbre oficial MMA</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-chart-3/20 bg-chart-3/5">
            <CardHeader>
              <Blocks className="w-10 h-10 text-chart-3 mb-2" />
              <CardTitle className="text-xl">Trazabilidad Blockchain</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-3 mt-0.5 flex-shrink-0" />
                  <span>Registro <strong>inmutable</strong> en blockchain</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-3 mt-0.5 flex-shrink-0" />
                  <span>Código <strong>QR + NFC</strong> por despacho</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-3 mt-0.5 flex-shrink-0" />
                  <span>Verificación instantánea con smartphone</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-3 mt-0.5 flex-shrink-0" />
                  <span>Historial completo de trazabilidad</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-chart-2/20 bg-chart-2/5">
            <CardHeader>
              <Leaf className="w-10 h-10 text-chart-2 mb-2" />
              <CardTitle className="text-xl">Reportes ESG Automáticos</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>Informe <strong>ESG y Huella de Carbono</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>Métricas ambientales en tiempo real</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>KPIs de sostenibilidad</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>Dashboard ESG completo</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-blue-500/20 bg-blue-500/5">
            <CardHeader>
              <Globe className="w-10 h-10 text-blue-500 mb-2" />
              <CardTitle className="text-xl">Alineación ODS ONU</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                  <span>Mapeo automático a <strong>17 ODS</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                  <span>Reporte de contribución por objetivo</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                  <span>Validación Naciones Unidas</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                  <span>Indicadores de impacto social</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-orange-500/20 bg-orange-500/5">
            <CardHeader>
              <Target className="w-10 h-10 text-orange-500 mb-2" />
              <CardTitle className="text-xl">Copper Mark Compliance</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                  <span>Cumplimiento <strong>Copper Mark 2026</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                  <span>Trazabilidad de cadena de suministro</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                  <span>Alineado con Política Minera 2050</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                  <span>Due diligence automatizada</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-chart-1/20 bg-chart-1/5">
            <CardHeader>
              <Award className="w-10 h-10 text-chart-1 mb-2" />
              <CardTitle className="text-xl">Certificados ISO</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-1 mt-0.5 flex-shrink-0" />
                  <span>Certificado <strong>ISO 9001</strong> (Calidad)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-1 mt-0.5 flex-shrink-0" />
                  <span>Certificado <strong>ISO 14001</strong> (Ambiental)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-1 mt-0.5 flex-shrink-0" />
                  <span>Formato internacional homologado</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-1 mt-0.5 flex-shrink-0" />
                  <span>Auditorías y no conformidades</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* CTA Blockchain e Intermedio */}
        <div className="grid gap-6 md:grid-cols-2 mb-16">
          <Card className="bg-gradient-to-br from-chart-3/20 to-primary/20 border-chart-3/40">
            <CardContent className="p-8">
              <Blocks className="w-12 h-12 text-chart-3 mb-4" />
              <h3 className="text-2xl font-bold mb-3">Conoce el Monitoreo Blockchain</h3>
              <p className="text-muted-foreground mb-6">
                Descubre cómo registramos cada certificado y despacho en blockchain
                para garantizar trazabilidad inmutable y verificación instantánea.
              </p>
              <Link href="/traceability">
                <Button size="lg" variant="outline" className="w-full" data-testid="button-blockchain">
                  <Blocks className="w-4 h-4 mr-2" />
                  Ver Trazabilidad Blockchain
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-primary/20 to-chart-2/20 border-primary/40">
            <CardContent className="p-8">
              <Download className="w-12 h-12 text-primary mb-4" />
              <h3 className="text-2xl font-bold mb-3">Descarga Certificados de Muestra</h3>
              <p className="text-muted-foreground mb-6">
                Revisa ejemplos reales de los 8 tipos de documentos PDF que generamos
                automáticamente con tu acreditación.
              </p>
              <a href="#certificados-muestra">
                <Button size="lg" className="w-full bg-primary" data-testid="button-samples">
                  <Download className="w-4 h-4 mr-2" />
                  Ver Certificados de Muestra
                </Button>
              </a>
            </CardContent>
          </Card>
        </div>
        
        <div className="bg-gradient-to-br from-primary/10 via-chart-2/10 to-chart-3/10 rounded-lg p-8 mb-12">
          <div className="max-w-3xl mx-auto text-center">
            <h3 className="text-2xl font-bold mb-4">Sistema de 100 Puntos</h3>
            <div className="grid gap-4 md:grid-cols-3 mb-6">
              <div className="p-4 bg-background/80 backdrop-blur-sm rounded-md">
                <div className="text-3xl font-bold text-primary mb-1">40 pts</div>
                <div className="text-sm font-medium">Documentales</div>
              </div>
              <div className="p-4 bg-background/80 backdrop-blur-sm rounded-md">
                <div className="text-3xl font-bold text-chart-2 mb-1">40 pts</div>
                <div className="text-sm font-medium">Operativos</div>
              </div>
              <div className="p-4 bg-background/80 backdrop-blur-sm rounded-md">
                <div className="text-3xl font-bold text-chart-3 mb-1">20 pts</div>
                <div className="text-sm font-medium">Valor Agregado</div>
              </div>
            </div>
            <p className="text-muted-foreground mb-6">
              Evaluación integral con tres pilares complementarios para garantizar cumplimiento total
            </p>
          </div>
        </div>
        
        <Card className="mb-12">
          <CardHeader>
            <CardTitle>Flujo de Acreditación en 10 Fases</CardTitle>
            <CardDescription>
              Proceso completo desde solicitud hasta monitoreo continuo con SLA definidos
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {[
                "Solicitud Inicial",
                "Asignación CPS",
                "Eval. Documentos",
                "Eval. Operativa",
                "Eval. Valor Agregado",
                "Revisión Final",
                "Emisión Certificado",
                "Activación NFC",
                "Publicación",
                "Monitoreo Continuo"
              ].map((phase, idx) => (
                <div key={idx} className="flex items-center gap-2 p-3 rounded-md bg-muted/50">
                  <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                    {idx + 1}
                  </div>
                  <span className="text-sm font-medium">{phase}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        
        {/* Sección de Pricing mejorada */}
        <div className="py-16">
          <div className="text-center mb-12">
            <Badge className="mb-4">Precio Simple y Transparente</Badge>
            <h2 className="text-4xl font-bold mb-4">
              Inversión que se paga sola
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Modelo transparente. Evita multas de hasta $2.5B CLP.
            </p>
          </div>

          <div className="max-w-2xl mx-auto mb-8">
            <Card className="border-primary border-4 shadow-2xl relative">
              <div className="absolute -top-5 left-1/2 -translate-x-1/2">
                <Badge className="bg-primary text-primary-foreground px-6 py-2 text-base">Todo Incluido</Badge>
              </div>
              <CardHeader className="text-center pb-8 pt-12">
                <CardTitle className="text-3xl mb-3">Servicio de Acreditación SICREP</CardTitle>
                <CardDescription className="text-base">Certificación completa + Monitoreo + Sellos NFC</CardDescription>
                <div className="mt-6">
                  <div className="flex items-center justify-center gap-4">
                    <div className="text-center">
                      <div className="text-5xl font-bold text-primary">15 UF</div>
                      <div className="text-sm text-muted-foreground">Acreditación inicial</div>
                    </div>
                    <div className="text-3xl text-muted-foreground">+</div>
                    <div className="text-center">
                      <div className="text-5xl font-bold text-primary">5 UF</div>
                      <div className="text-sm text-muted-foreground">mensual</div>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6 px-8 pb-8">
                <div className="bg-primary/5 rounded-xl p-6 mb-6">
                  <h3 className="font-bold text-lg mb-4 text-center">Todo lo que recibes:</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-sm"><strong>Certificado REP oficial</strong> vigencia 1 año</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-sm">Evaluación completa <strong>100 puntos</strong></span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-sm">100% cumplimiento <strong>Ley 20.920</strong></span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-sm">Registro <strong>blockchain inmutable</strong></span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-sm"><strong>Sellos NFC</strong> para despachos</span>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-sm"><strong>8 documentos PDF</strong> oficiales</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-sm">Códigos <strong>QR personalizados</strong></span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-sm"><strong>Monitoreo continuo</strong> anual</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-sm">Dashboard <strong>trazabilidad completa</strong></span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-sm font-semibold">Proceso en <strong className="text-primary">15 días</strong></span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h4 className="font-semibold mb-3 text-center">Documentos Incluidos (Originales):</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                    <div className="flex items-center gap-1">
                      <Award className="w-3 h-3 text-primary flex-shrink-0" />
                      <span>Certificado REP</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FileCheck className="w-3 h-3 text-primary flex-shrink-0" />
                      <span>Reporte Evaluación</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Leaf className="w-3 h-3 text-primary flex-shrink-0" />
                      <span>Reporte ESG</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Shield className="w-3 h-3 text-primary flex-shrink-0" />
                      <span>Certificado ISO</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-primary flex-shrink-0" />
                      <span>Green Bond</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <PackageCheck className="w-3 h-3 text-primary flex-shrink-0" />
                      <span>Cert. Embalaje</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <QrCode className="w-3 h-3 text-primary flex-shrink-0" />
                      <span>Sellos SICREP</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FileText className="w-3 h-3 text-primary flex-shrink-0" />
                      <span>Hoja de Sellos</span>
                    </div>
                  </div>
                </div>

                <Link href="/solicitar-certificacion">
                  <Button className="w-full bg-primary text-lg py-6" size="lg">
                    <Shield className="w-5 h-5 mr-2" />
                    Solicitar Acreditación Ahora
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          <div className="text-center mb-8">
            <p className="text-sm text-muted-foreground mb-2">
              <strong>Grandes mineras y proveedores con múltiples faenas:</strong>
            </p>
            <Link href="/presentacion">
              <Button variant="outline" size="lg" className="gap-2">
                Solicitar Plan Enterprise Personalizado
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          <Card className="bg-gradient-to-br from-destructive/10 to-orange-500/10 border-destructive/30 max-w-3xl mx-auto">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <AlertTriangle className="w-8 h-8 text-destructive flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-bold text-lg mb-2">Evita Multas Millonarias</h3>
                  <p className="text-muted-foreground text-sm mb-3">
                    El costo de NO tener acreditación REP puede ser hasta <strong className="text-foreground">3.000 UTA
                    (~$2.500.000.000 CLP)</strong> por incumplimiento de Ley 20.920 o información falsa en RETC.
                  </p>
                  <p className="text-sm">
                    <strong className="text-primary">Con SICREP pagas 15 UF de acreditación + 5 UF/mes</strong> y obtienes certificación completa,
                    monitoreo continuo y sellos NFC. La inversión se recupera evitando una sola multa.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        </div>
      </section>

      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-green-50/50 via-blue-50/30 to-purple-50/40 dark:from-green-950/20 dark:via-blue-950/20 dark:to-purple-950/20"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-chart-2/10 via-transparent to-transparent"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Sección: Cómo Funciona - Flujo de Inscripción y Pago */}
        <div className="py-20 bg-gradient-to-br from-muted/30 to-background rounded-3xl">
          <div className="text-center mb-12">
            <Badge className="mb-4">Proceso Simple y Transparente</Badge>
            <h2 className="text-4xl font-bold mb-4">
              ¿Cómo obtener tu Acreditación REP?
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Desde la solicitud hasta la certificación en 4 pasos claros
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8 mb-12">
            {/* Paso 1 */}
            <div className="relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold z-10">
                1
              </div>
              <Card className="pt-10 h-full border-2 hover:border-primary/50 transition-colors">
                <CardContent className="text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
                    <FileText className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="font-bold text-lg">Solicitud Online</h3>
                  <p className="text-sm text-muted-foreground">
                    Completa el formulario web con tus datos de empresa y sube la documentación inicial requerida.
                  </p>
                  <div className="bg-muted/50 rounded-lg p-3 text-xs text-left">
                    <div className="font-semibold mb-2">Documentos necesarios:</div>
                    <ul className="space-y-1">
                      <li>• RUT de la empresa</li>
                      <li>• Certificado vigencia</li>
                      <li>• Declaración RETC anterior</li>
                      <li>• Detalle de embalajes</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Paso 2 */}
            <div className="relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-chart-2 text-white flex items-center justify-center text-xl font-bold z-10">
                2
              </div>
              <Card className="pt-10 h-full border-2 hover:border-chart-2/50 transition-colors">
                <CardContent className="text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-chart-2/10 flex items-center justify-center mx-auto">
                    <Users className="w-8 h-8 text-chart-2" />
                  </div>
                  <h3 className="font-bold text-lg">Evaluación CPS</h3>
                  <p className="text-sm text-muted-foreground">
                    Se te asigna un Certificador de Proveedores Sostenibles (CPS) que revisa tu documentación.
                  </p>
                  <div className="bg-muted/50 rounded-lg p-3 text-xs text-left">
                    <div className="font-semibold mb-2">Evaluación 100 puntos:</div>
                    <ul className="space-y-1">
                      <li>• 40 pts Documentales</li>
                      <li>• 40 pts Operativos</li>
                      <li>• 20 pts Valor Agregado</li>
                      <li className="text-primary font-semibold">✓ Mínimo 70 pts aprueba</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Paso 3 */}
            <div className="relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-chart-3 text-white flex items-center justify-center text-xl font-bold z-10">
                3
              </div>
              <Card className="pt-10 h-full border-2 hover:border-chart-3/50 transition-colors">
                <CardContent className="text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-chart-3/10 flex items-center justify-center mx-auto">
                    <Award className="w-8 h-8 text-chart-3" />
                  </div>
                  <h3 className="font-bold text-lg">Pago y Emisión</h3>
                  <p className="text-sm text-muted-foreground">
                    Una vez aprobado, realiza el pago de 15 UF (acreditación inicial) y recibe tu certificado digital.
                  </p>
                  <div className="bg-muted/50 rounded-lg p-3 text-xs text-left">
                    <div className="font-semibold mb-2">Métodos de pago:</div>
                    <ul className="space-y-1">
                      <li>• Transferencia bancaria</li>
                      <li>• WebPay (tarjetas)</li>
                      <li>• Facturación empresas</li>
                      <li className="text-primary font-semibold">✓ Todo en 24hrs post-pago</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Paso 4 */}
            <div className="relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-green-500 text-white flex items-center justify-center text-xl font-bold z-10">
                4
              </div>
              <Card className="pt-10 h-full border-2 hover:border-green-500/50 transition-colors">
                <CardContent className="text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-green-500/10 flex items-center justify-center mx-auto">
                    <Blocks className="w-8 h-8 text-green-500" />
                  </div>
                  <h3 className="font-bold text-lg">Activación y Entrega</h3>
                  <p className="text-sm text-muted-foreground">
                    Tu certificado se registra en blockchain y recibes todos los documentos originales y sellos físicos.
                  </p>
                  <div className="bg-muted/50 rounded-lg p-3 text-xs text-left">
                    <div className="font-semibold mb-2">Recibes completo:</div>
                    <ul className="space-y-1">
                      <li>• 8 Documentos PDF originales</li>
                      <li>• Sellos NFC físicos</li>
                      <li>• Códigos QR personalizados</li>
                      <li>• Acceso dashboard + monitoreo</li>
                      <li className="text-green-500 font-semibold">✓ Válido por 1 año</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Timeline visual */}
          <div className="max-w-4xl mx-auto mb-12">
            <Card className="bg-gradient-to-r from-primary/10 via-chart-2/10 to-chart-3/10 border-primary/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="text-center flex-1">
                    <div className="text-2xl font-bold text-primary mb-1">24-48hrs</div>
                    <div className="text-xs text-muted-foreground">Revisión inicial</div>
                  </div>
                  <ArrowRight className="w-6 h-6 text-muted-foreground flex-shrink-0 mx-2" />
                  <div className="text-center flex-1">
                    <div className="text-2xl font-bold text-chart-2 mb-1">5-10 días</div>
                    <div className="text-xs text-muted-foreground">Evaluación CPS</div>
                  </div>
                  <ArrowRight className="w-6 h-6 text-muted-foreground flex-shrink-0 mx-2" />
                  <div className="text-center flex-1">
                    <div className="text-2xl font-bold text-chart-3 mb-1">24hrs</div>
                    <div className="text-xs text-muted-foreground">Post-pago</div>
                  </div>
                  <ArrowRight className="w-6 h-6 text-muted-foreground flex-shrink-0 mx-2" />
                  <div className="text-center flex-1">
                    <div className="text-2xl font-bold text-green-500 mb-1">Inmediato</div>
                    <div className="text-xs text-muted-foreground">Activación</div>
                  </div>
                </div>
                <div className="text-center mt-4 pt-4 border-t">
                  <div className="text-sm font-semibold mb-1">Tiempo Total Promedio</div>
                  <div className="text-3xl font-bold text-primary">15 días</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* CTA Final */}
          <div className="text-center">
            <Link href="/solicitar-certificacion">
              <Button size="lg" className="bg-primary text-lg px-8 py-6">
                <Shield className="w-5 h-5 mr-2" />
                Iniciar Solicitud Ahora
              </Button>
            </Link>
            <p className="text-sm text-muted-foreground mt-4">
              ¿Tienes dudas? <Link href="/presentacion"><span className="text-primary underline hover:no-underline cursor-pointer">Agenda una demo personalizada</span></Link>
            </p>
          </div>
        </div>
        </div>
      </section>

      {/* Sección de Testimonios */}
      <section className="relative py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-amber-50/40 via-orange-50/30 to-pink-50/40 dark:from-amber-950/20 dark:via-orange-950/20 dark:to-pink-950/20"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-12">
            <Badge className="mb-4">Lo Que Dicen Nuestros Clientes</Badge>
            <h2 className="text-4xl font-bold mb-4">
              Empresas que ya confían en SICREP
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Proveedores mineros que ahorraron tiempo y dinero con nuestra plataforma
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3 mb-8">
            <Card className="bg-gradient-to-br from-primary/5 to-chart-2/5">
              <CardContent className="pt-6">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="w-5 h-5 fill-yellow-400" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-muted-foreground mb-4 italic">
                  "Antes tardábamos 4 meses en obtener la acreditación REP. Con SICREP lo logramos en
                  <strong className="text-foreground"> 12 días</strong>. La trazabilidad NFC nos permitió pasar auditoría
                  Copper Mark sin problemas."
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                    <span className="font-bold text-primary text-lg">JM</span>
                  </div>
                  <div>
                    <div className="font-semibold">Juan Méndez</div>
                    <div className="text-sm text-muted-foreground">Gerente General, Envases del Norte</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-chart-2/5 to-chart-3/5">
              <CardContent className="pt-6">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="w-5 h-5 fill-yellow-400" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-muted-foreground mb-4 italic">
                  "Los reportes ESG automáticos son increíbles. Antes gastábamos
                  <strong className="text-foreground"> $3M CLP/año</strong> en consultores externos.
                  Ahora todo se genera automáticamente con datos reales de blockchain."
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-chart-2/20 flex items-center justify-center">
                    <span className="font-bold text-chart-2 text-lg">CR</span>
                  </div>
                  <div>
                    <div className="font-semibold">Carla Rojas</div>
                    <div className="text-sm text-muted-foreground">Jefa Sustentabilidad, Packaging Industrial SpA</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-chart-3/5 to-primary/5">
              <CardContent className="pt-6">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="w-5 h-5 fill-yellow-400" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-muted-foreground mb-4 italic">
                  "Codelco nos exigió trazabilidad completa para seguir como proveedores. SICREP nos salvó.
                  El dashboard nos da visibilidad total de
                  <strong className="text-foreground"> todos nuestros despachos</strong> en tiempo real."
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-chart-3/20 flex items-center justify-center">
                    <span className="font-bold text-chart-3 text-lg">PA</span>
                  </div>
                  <div>
                    <div className="font-semibold">Pedro Acuña</div>
                    <div className="text-sm text-muted-foreground">Director Operaciones, Soluciones Logísticas Ltda.</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Stats adicionales */}
          <Card className="bg-gradient-to-r from-primary/10 to-chart-2/10 border-primary/20">
            <CardContent className="p-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                <div>
                  <div className="text-4xl font-bold text-primary mb-2">98%</div>
                  <div className="text-sm text-muted-foreground">Satisfacción de Clientes</div>
                </div>
                <div>
                  <div className="text-4xl font-bold text-primary mb-2">-87%</div>
                  <div className="text-sm text-muted-foreground">Reducción de Tiempo</div>
                </div>
                <div>
                  <div className="text-4xl font-bold text-primary mb-2">24/7</div>
                  <div className="text-sm text-muted-foreground">Soporte Disponible</div>
                </div>
                <div>
                  <div className="text-4xl font-bold text-primary mb-2">100%</div>
                  <div className="text-sm text-muted-foreground">Aprobación Legal</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        </div>
      </section>

      {/* Calculadora de Cumplimiento REP */}
      <section className="relative py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-bl from-violet-50/40 via-indigo-50/30 to-cyan-50/40 dark:from-violet-950/20 dark:via-indigo-950/20 dark:to-cyan-950/20"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-chart-3/10 via-transparent to-transparent"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
        <Card className="mb-12 backdrop-blur-sm bg-background/95">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <Calculator className="w-12 h-12 text-primary" />
            </div>
            <CardTitle className="text-2xl">Calculadora de Cumplimiento REP</CardTitle>
            <CardDescription>
              Descubre tus obligaciones según la cantidad de embalajes que introduces al mercado
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-medium">Cantidad de embalajes por año</Label>
                <Badge variant="secondary" className="text-lg font-bold">
                  {kgPerYear[0]} kg/año
                </Badge>
              </div>
              <Slider
                value={kgPerYear}
                onValueChange={setKgPerYear}
                max={500}
                step={10}
                className="w-full"
                data-testid="slider-kg-per-year"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0 kg</span>
                <span className="font-medium text-primary">300 kg (límite)</span>
                <span>500 kg</span>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Card className={isUnder300 ? "border-chart-2" : "border-destructive"}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    {isUnder300 ? (
                      <CheckCircle className="w-4 h-4 text-chart-2" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-destructive" />
                    )}
                    Categoría
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-2">
                    {isUnder300 ? "< 300 kg" : "> 300 kg"}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {isUnder300
                      ? "Exento de metas de reciclaje"
                      : "Debe cumplir metas de recolección"}
                  </p>
                </CardContent>
              </Card>

              <Card className={riskLevel === "Bajo" ? "border-chart-2" : riskLevel === "Medio" ? "border-chart-3" : "border-destructive"}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <AlertTriangle className={`w-4 h-4 ${riskLevel === "Bajo" ? "text-chart-2" : riskLevel === "Medio" ? "text-chart-3" : "text-destructive"}`} />
                    Riesgo de Multa
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-2">{riskLevel}</div>
                  <p className="text-sm text-muted-foreground">
                    Hasta {fineUTA.toLocaleString('es-CL')} UTA
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="bg-muted/50 rounded-lg p-6 space-y-3">
              <h4 className="font-semibold flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-primary" />
                Tus Obligaciones REP
              </h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span><strong>Declaración RETC anual</strong> - Antes del 31 de mayo</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span><strong>Información peso y materialidad exacta</strong> por tipo de embalaje</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span><strong>Trazabilidad documentada</strong> - Registros por 7 años</span>
                </li>
                {isUnder300 && (
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                    <span><strong>Acreditación para clientes mineros</strong> - The Copper Mark 2026</span>
                  </li>
                )}
              </ul>
            </div>

            <div className="bg-gradient-to-br from-primary/10 to-chart-2/10 rounded-lg p-6 text-center">
              <h4 className="font-bold text-lg mb-2">💰 Multa Potencial por Incumplimiento</h4>
              <div className="text-4xl font-bold text-destructive mb-2">
                ${fineCLP}
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                {fineUTA.toLocaleString('es-CL')} UTA por no declarar RETC o información falsa
              </p>
              <Link href="/certifications">
                <Button size="lg" data-testid="button-start-from-calculator">
                  <Award className="w-4 h-4 mr-2" />
                  Acreditarme con SICREP
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Demo Interactivo de Trazabilidad NFC/QR */}
        <Card className="mb-12 backdrop-blur-sm bg-background/95">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <QrCode className="w-12 h-12 text-chart-3" />
            </div>
            <CardTitle className="text-2xl">Demo Trazabilidad NFC/QR</CardTitle>
            <CardDescription>
              Simula el flujo completo de acreditación digital de tus despachos
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="generate" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="generate" data-testid="tab-generate-qr">
                  1. Muestra QR
                </TabsTrigger>
                <TabsTrigger value="label" disabled={!qrGenerated} data-testid="tab-view-label">
                  2. Ver Etiqueta
                </TabsTrigger>
                <TabsTrigger value="validate" disabled={!qrGenerated} data-testid="tab-validate-qr">
                  3. Validar QR
                </TabsTrigger>
              </TabsList>

              <TabsContent value="generate" className="space-y-4 mt-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="client-select">Cliente Minero</Label>
                    <select
                      id="client-select"
                      className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                      value={selectedClient}
                      onChange={(e) => setSelectedClient(e.target.value)}
                      data-testid="select-client"
                    >
                      <option>BHP Escondida</option>
                      <option>Codelco Norte</option>
                      <option>Antofagasta Minerals</option>
                      <option>Anglo American Sur</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="order-number">Orden de Compra</Label>
                    <Input
                      id="order-number"
                      placeholder="Ej: OC-BHP-245801"
                      value={orderNumber}
                      onChange={(e) => setOrderNumber(e.target.value)}
                      data-testid="input-order-number"
                    />
                  </div>
                </div>

                <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                  <h4 className="font-semibold text-sm">Embalajes del Despacho</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>12 Cajas cartón</span>
                      <span className="font-medium">5.4 kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span>1 Film stretch</span>
                      <span className="font-medium">0.085 kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span>3 Pallets</span>
                      <span className="font-medium">54 kg</span>
                    </div>
                    <div className="border-t pt-2 mt-2 flex justify-between font-bold">
                      <span>Peso Total</span>
                      <span className="text-primary">59.485 kg</span>
                    </div>
                  </div>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={() => setQrGenerated(true)}
                  disabled={!orderNumber}
                  data-testid="button-generate-qr"
                >
                  <PackageCheck className="w-4 h-4 mr-2" />
                  Ver Muestra de Código QR
                </Button>
              </TabsContent>

              <TabsContent value="label" className="mt-6">
                <div className="max-w-md mx-auto">
                  <Card className="border-2 border-dashed">
                    <CardContent className="pt-6 text-center space-y-4">
                      <div className="flex justify-center">
                        <div className="w-48 h-48 bg-background border-2 border-foreground/20 rounded-lg flex items-center justify-center">
                          <QrCode className="w-32 h-32 text-muted-foreground" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Badge variant="default" className="mb-2">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          SICREP CERTIFICADO
                        </Badge>
                        <div className="font-bold text-lg">PRV-2025-00187-{selectedClient.split(' ')[0].toUpperCase()}</div>
                        <div className="text-sm text-muted-foreground">{selectedClient}</div>
                        <div className="text-sm font-medium">59.5kg | {new Date().toLocaleDateString('es-CL')}</div>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Escanea para validar trazabilidad
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="flex-1" data-testid="button-print-label">
                          Imprimir
                        </Button>
                        <Button variant="outline" size="sm" className="flex-1" data-testid="button-download-label">
                          Descargar PDF
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="validate" className="mt-6">
                {!qrValidated ? (
                  <div className="text-center space-y-4">
                    <div className="flex justify-center">
                      <div className="w-32 h-32 bg-muted rounded-lg flex items-center justify-center">
                        <QrCode className="w-20 h-20 text-muted-foreground" />
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Simula escanear el código QR para validar
                    </p>
                    <Button onClick={() => setQrValidated(true)} size="lg" data-testid="button-simulate-scan">
                      <QrCode className="w-4 h-4 mr-2" />
                      Simular Escaneo
                    </Button>
                  </div>
                ) : (
                  <Card className="border-chart-2 bg-chart-2/5">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-chart-2">
                        <CheckCircle className="w-6 h-6" />
                        CERTIFICADO VÁLIDO
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid gap-3 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Proveedor:</span>
                          <span className="font-medium">Envases del Norte S.A.</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">RUT:</span>
                          <span className="font-medium">76.543.210-K</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Cliente:</span>
                          <span className="font-medium">{selectedClient}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">OC:</span>
                          <span className="font-medium">{orderNumber || "OC-BHP-245801"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Fecha:</span>
                          <span className="font-medium">{new Date().toLocaleString('es-CL')}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Peso:</span>
                          <span className="font-medium">59.5 kg</span>
                        </div>
                      </div>

                      <div className="border-t pt-3">
                        <h5 className="font-semibold text-sm mb-2">Materiales:</h5>
                        <div className="space-y-1 text-sm">
                          <div className="flex justify-between">
                            <span>Cartón</span>
                            <Badge variant="secondary">90.7%</Badge>
                          </div>
                          <div className="flex justify-between">
                            <span>Plástico</span>
                            <Badge variant="secondary">7.1%</Badge>
                          </div>
                          <div className="flex justify-between">
                            <span>Madera</span>
                            <Badge variant="secondary">2.2%</Badge>
                          </div>
                        </div>
                      </div>

                      <div className="border-t pt-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Trazabilidad:</span>
                          <Badge variant="default">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            COMPLETA
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Certificado:</span>
                          <span className="text-xs font-mono">SICREP-CERT-2025-00022</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Vigencia:</span>
                          <span className="text-xs">31/12/2025</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Blockchain:</span>
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-mono">0x7a8f9e2b...c5d6</span>
                            <CheckCircle className="w-3 h-3 text-chart-2" />
                          </div>
                        </div>
                      </div>

                      <div className="bg-background rounded-lg p-3 border">
                        <h5 className="font-semibold text-sm mb-2 flex items-center gap-2">
                          <Blocks className="w-4 h-4 text-chart-3" />
                          Flujo de Trazabilidad
                        </h5>
                        <div className="flex items-center justify-between text-xs">
                          <div className="text-center">
                            <div className="w-10 h-10 rounded-full bg-chart-2 text-white flex items-center justify-center mx-auto mb-1">
                              <PackageCheck className="w-5 h-5" />
                            </div>
                            <div className="font-medium">Bodega</div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-muted-foreground" />
                          <div className="text-center">
                            <div className="w-10 h-10 rounded-full bg-chart-3 text-white flex items-center justify-center mx-auto mb-1">
                              <Truck className="w-5 h-5" />
                            </div>
                            <div className="font-medium">Despacho</div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-muted-foreground" />
                          <div className="text-center">
                            <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-1">
                              <Building2 className="w-5 h-5" />
                            </div>
                            <div className="font-medium">Minera</div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-muted-foreground" />
                          <div className="text-center">
                            <div className="w-10 h-10 rounded-full bg-chart-1 text-white flex items-center justify-center mx-auto mb-1">
                              <Blocks className="w-5 h-5" />
                            </div>
                            <div className="font-medium">Blockchain</div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
        </div>
      </section>

      {/* Sección: App Móvil ReGira */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-teal-50/40 via-emerald-50/30 to-lime-50/40 dark:from-teal-950/20 dark:via-emerald-950/20 dark:to-lime-950/20"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-green-200/20 via-transparent to-transparent dark:from-green-800/10"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Lado izquierdo - Información */}
            <div className="order-2 md:order-1">
              <Badge className="mb-4">App Móvil</Badge>
              <h2 className="text-4xl font-bold mb-6">
                Gestiona tu certificación<br />
                desde tu <span className="text-primary">smartphone</span>
              </h2>
              <p className="text-xl text-muted-foreground mb-8">
                Descarga la app ReGira SICREP y accede a todas las funcionalidades de trazabilidad
                y verificación desde cualquier lugar, incluso sin conexión.
              </p>

              <div className="space-y-4 mb-8">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <QrCode className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold mb-1">Escaneo QR/NFC Instantáneo</h3>
                    <p className="text-sm text-muted-foreground">
                      Verifica certificados en terreno con un simple escaneo. Compatible con todos los smartphones.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-chart-2/10 flex items-center justify-center flex-shrink-0">
                    <Blocks className="w-6 h-6 text-chart-2" />
                  </div>
                  <div>
                    <h3 className="font-bold mb-1">Trazabilidad Blockchain en Vivo</h3>
                    <p className="text-sm text-muted-foreground">
                      Consulta el historial completo de cualquier despacho directamente desde blockchain.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-chart-3/10 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-6 h-6 text-chart-3" />
                  </div>
                  <div>
                    <h3 className="font-bold mb-1">Dashboard Móvil Completo</h3>
                    <p className="text-sm text-muted-foreground">
                      Accede a métricas, reportes ESG y estado de certificación desde tu celular.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center flex-shrink-0">
                    <Zap className="w-6 h-6 text-orange-500" />
                  </div>
                  <div>
                    <h3 className="font-bold mb-1">Modo Offline</h3>
                    <p className="text-sm text-muted-foreground">
                      Funciona sin conexión en faenas remotas. Sincroniza cuando tengas señal.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-4">
                <Button size="lg" className="bg-black hover:bg-black/90 text-white">
                  <svg className="w-6 h-6 mr-2" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                  </svg>
                  App Store
                </Button>
                <Button size="lg" variant="outline" className="border-2">
                  <svg className="w-6 h-6 mr-2" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.5,12.92 20.16,13.19L17.89,14.5L15.39,12L17.89,9.5L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z"/>
                  </svg>
                  Google Play
                </Button>
              </div>

              <p className="text-xs text-muted-foreground mt-4">
                * Disponible para iOS 14+ y Android 8+. PWA web también disponible.
              </p>
            </div>

            {/* Lado derecho - Mockup de la app */}
            <div className="order-1 md:order-2">
              <div className="relative">
                {/* Smartphone mockup */}
                <div className="relative mx-auto w-[280px] md:w-[320px]">
                  <div className="relative z-10 bg-background border-8 border-foreground/10 rounded-[3rem] shadow-2xl overflow-hidden">
                    {/* Notch */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-foreground/10 rounded-b-2xl z-20"></div>

                    {/* Screen content */}
                    <div className="bg-gradient-to-br from-primary/5 to-chart-2/5 p-6 pt-10 pb-8 min-h-[600px]">
                      {/* Header */}
                      <div className="text-center mb-6">
                        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                          <Shield className="w-10 h-10 text-primary" />
                        </div>
                        <h3 className="font-bold text-lg">SICREP Mobile</h3>
                        <p className="text-xs text-muted-foreground">Trazabilidad en Terreno</p>
                      </div>

                      {/* Quick stats */}
                      <div className="grid grid-cols-2 gap-3 mb-6">
                        <div className="bg-background rounded-xl p-3 text-center border">
                          <div className="text-2xl font-bold text-primary">127</div>
                          <div className="text-xs text-muted-foreground">Despachos</div>
                        </div>
                        <div className="bg-background rounded-xl p-3 text-center border">
                          <div className="text-2xl font-bold text-chart-2">98%</div>
                          <div className="text-xs text-muted-foreground">Cumplimiento</div>
                        </div>
                      </div>

                      {/* QR Scanner button */}
                      <Card className="mb-4 bg-primary text-primary-foreground border-0">
                        <CardContent className="p-4 flex items-center justify-center gap-3">
                          <QrCode className="w-6 h-6" />
                          <span className="font-semibold">Escanear QR/NFC</span>
                        </CardContent>
                      </Card>

                      {/* Recent activity */}
                      <div className="space-y-2">
                        <div className="text-xs font-semibold text-muted-foreground mb-2">Actividad Reciente</div>
                        <Card className="border">
                          <CardContent className="p-3 flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-chart-2/10 flex items-center justify-center flex-shrink-0">
                              <CheckCircle className="w-4 h-4 text-chart-2" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-xs font-semibold truncate">Despacho #2458</div>
                              <div className="text-xs text-muted-foreground">Hace 2 horas</div>
                            </div>
                          </CardContent>
                        </Card>
                        <Card className="border">
                          <CardContent className="p-3 flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                              <Award className="w-4 h-4 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-xs font-semibold truncate">Cert. Renovado</div>
                              <div className="text-xs text-muted-foreground">Ayer</div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  </div>

                  {/* Decorative elements */}
                  <div className="absolute -top-8 -right-8 w-32 h-32 bg-primary/10 rounded-full blur-3xl"></div>
                  <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-chart-2/10 rounded-full blur-3xl"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reports and Certificates Section */}
      <section id="certificados-muestra" className="relative py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-100/60 via-gray-50/40 to-zinc-100/50 dark:from-slate-900/40 dark:via-gray-900/30 dark:to-zinc-900/40"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-chart-2/5"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-12">
            <Badge className="mb-4">Documentación Profesional</Badge>
            <h2 className="text-3xl font-bold mb-4">Descarga Certificados de Muestra</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto mb-4">
              Nuestro sistema genera automáticamente 8 tipos de documentos oficiales
              en formato PDF, todos validados y con trazabilidad blockchain.
            </p>
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 max-w-2xl mx-auto">
              <p className="text-sm">
                <strong className="text-primary">Nota:</strong> Los PDFs a continuación son <strong>ejemplos de muestra</strong> para que conozcas
                el formato. Cuando obtengas tu acreditación, recibirás los <strong>documentos originales personalizados</strong> con
                tus datos de empresa, timbre oficial y códigos únicos.
              </p>
            </div>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card className="group hover:shadow-2xl hover:scale-105 transition-all duration-300 border-2 hover:border-primary/50">
              <CardHeader className="text-center">
                <div className="w-20 h-20 rounded-2xl bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center mx-auto mb-4 transition-colors">
                  <Award className="w-12 h-12 text-primary" />
                </div>
                <CardTitle className="text-xl mb-2">Certificado REP Oficial</CardTitle>
                <CardDescription className="text-sm">Acreditación oficial según Ley 20.920</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm space-y-2 text-muted-foreground mb-4">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                    Timbre oficial MMA
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                    Código QR + NFC
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                    Hash blockchain
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                    Vigencia 1 año
                  </li>
                </ul>
                <Button variant="default" className="w-full bg-primary hover:bg-primary/90" asChild>
                  <a href="/prueba/01-certificado-rep-oficial.pdf" target="_blank" rel="noopener noreferrer">
                    <Download className="w-4 h-4 mr-2" />
                    Descargar Muestra
                  </a>
                </Button>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-2xl hover:scale-105 transition-all duration-300 border-2 hover:border-chart-2/50">
              <CardHeader className="text-center">
                <div className="w-20 h-20 rounded-2xl bg-chart-2/10 group-hover:bg-chart-2/20 flex items-center justify-center mx-auto mb-4 transition-colors">
                  <FileCheck className="w-12 h-12 text-chart-2" />
                </div>
                <CardTitle className="text-xl mb-2">Reporte de Evaluación</CardTitle>
                <CardDescription className="text-sm">Informe técnico detallado</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm space-y-2 text-muted-foreground mb-4">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-chart-2 flex-shrink-0" />
                    Scores por categoría
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-chart-2 flex-shrink-0" />
                    Análisis de cumplimiento
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-chart-2 flex-shrink-0" />
                    Recomendaciones
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-chart-2 flex-shrink-0" />
                    Trazabilidad completa
                  </li>
                </ul>
                <Button variant="default" className="w-full bg-chart-2 hover:bg-chart-2/90" asChild>
                  <a href="/prueba/07-reporte-evaluacion.pdf" target="_blank" rel="noopener noreferrer">
                    <Download className="w-4 h-4 mr-2" />
                    Descargar Muestra
                  </a>
                </Button>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-2xl hover:scale-105 transition-all duration-300 border-2 hover:border-chart-1/50">
              <CardHeader className="text-center">
                <div className="w-20 h-20 rounded-2xl bg-chart-1/10 group-hover:bg-chart-1/20 flex items-center justify-center mx-auto mb-4 transition-colors">
                  <Leaf className="w-12 h-12 text-chart-1" />
                </div>
                <CardTitle className="text-xl mb-2">Reporte ESG</CardTitle>
                <CardDescription className="text-sm">Métricas ambientales y sostenibilidad</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm space-y-2 text-muted-foreground mb-4">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-chart-1 flex-shrink-0" />
                    KPIs ambientales
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-chart-1 flex-shrink-0" />
                    Copper Mark
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-chart-1 flex-shrink-0" />
                    Alineación ODS
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-chart-1 flex-shrink-0" />
                    Gráficos de impacto
                  </li>
                </ul>
                <Button variant="default" className="w-full bg-chart-1 hover:bg-chart-1/90" asChild>
                  <a href="/prueba/03-informe-esg-huella-carbono.pdf" target="_blank" rel="noopener noreferrer">
                    <Download className="w-4 h-4 mr-2" />
                    Descargar Muestra
                  </a>
                </Button>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-2xl hover:scale-105 transition-all duration-300 border-2 hover:border-chart-3/50">
              <CardHeader className="text-center">
                <div className="w-20 h-20 rounded-2xl bg-chart-3/10 group-hover:bg-chart-3/20 flex items-center justify-center mx-auto mb-4 transition-colors">
                  <Shield className="w-12 h-12 text-chart-3" />
                </div>
                <CardTitle className="text-xl mb-2">Certificado ISO</CardTitle>
                <CardDescription className="text-sm">Conformidad ISO 9001/14001</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm space-y-2 text-muted-foreground mb-4">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-chart-3 flex-shrink-0" />
                    Formato internacional
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-chart-3 flex-shrink-0" />
                    Auditorías registradas
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-chart-3 flex-shrink-0" />
                    No conformidades
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-chart-3 flex-shrink-0" />
                    Plan de mejora
                  </li>
                </ul>
                <Button variant="default" className="w-full bg-chart-3 hover:bg-chart-3/90" asChild>
                  <a href="/prueba/04-certificado-iso-auditoria.pdf" target="_blank" rel="noopener noreferrer">
                    <Download className="w-4 h-4 mr-2" />
                    Descargar Muestra
                  </a>
                </Button>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-2xl hover:scale-105 transition-all duration-300 border-2 hover:border-green-500/50">
              <CardHeader className="text-center">
                <div className="w-20 h-20 rounded-2xl bg-green-500/10 group-hover:bg-green-500/20 flex items-center justify-center mx-auto mb-4 transition-colors">
                  <Building2 className="w-12 h-12 text-green-500" />
                </div>
                <CardTitle className="text-xl mb-2">Green Bond Certificate</CardTitle>
                <CardDescription className="text-sm">Bonos verdes corporativos</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm space-y-2 text-muted-foreground mb-4">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                    Validación ICMA
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                    Proyectos verdes
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                    Impacto ambiental
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                    Reporte anual
                  </li>
                </ul>
                <Button variant="default" className="w-full bg-green-500 hover:bg-green-500/90" asChild>
                  <a href="/prueba/02-certificado-bono-verde.pdf" target="_blank" rel="noopener noreferrer">
                    <Download className="w-4 h-4 mr-2" />
                    Descargar Muestra
                  </a>
                </Button>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-2xl hover:scale-105 transition-all duration-300 border-2 hover:border-primary/50">
              <CardHeader className="text-center">
                <div className="w-20 h-20 rounded-2xl bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center mx-auto mb-4 transition-colors">
                  <PackageCheck className="w-12 h-12 text-primary" />
                </div>
                <CardTitle className="text-xl mb-2">Certificado Embalaje</CardTitle>
                <CardDescription className="text-sm">Validación packaging sostenible</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm space-y-2 text-muted-foreground mb-4">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                    Composición materiales
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                    % Reciclabilidad
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                    Peso por componente
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                    Código de despacho
                  </li>
                </ul>
                <Button variant="default" className="w-full bg-primary hover:bg-primary/90" asChild>
                  <a href="/prueba/05-certificado-embalaje.pdf" target="_blank" rel="noopener noreferrer">
                    <Download className="w-4 h-4 mr-2" />
                    Descargar Muestra
                  </a>
                </Button>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-2xl hover:scale-105 transition-all duration-300 border-2 hover:border-orange-500/50">
              <CardHeader className="text-center">
                <div className="w-20 h-20 rounded-2xl bg-orange-500/10 group-hover:bg-orange-500/20 flex items-center justify-center mx-auto mb-4 transition-colors">
                  <QrCode className="w-12 h-12 text-orange-500" />
                </div>
                <CardTitle className="text-xl mb-2">Sello SICREP</CardTitle>
                <CardDescription className="text-sm">Etiquetas adhesivas oficiales</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm space-y-2 text-muted-foreground mb-4">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-orange-500 flex-shrink-0" />
                    3 tamaños disponibles
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-orange-500 flex-shrink-0" />
                    QR de validación
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-orange-500 flex-shrink-0" />
                    Logo + Código
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-orange-500 flex-shrink-0" />
                    Listo para imprimir
                  </li>
                </ul>
                <Button variant="default" className="w-full bg-orange-500 hover:bg-orange-500/90" asChild>
                  <a href="/prueba/06a-sello-sicrep-pequeno.pdf" target="_blank" rel="noopener noreferrer">
                    <Download className="w-4 h-4 mr-2" />
                    Descargar Muestra
                  </a>
                </Button>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-2xl hover:scale-105 transition-all duration-300 border-2 hover:border-blue-500/50">
              <CardHeader className="text-center">
                <div className="w-20 h-20 rounded-2xl bg-blue-500/10 group-hover:bg-blue-500/20 flex items-center justify-center mx-auto mb-4 transition-colors">
                  <FileText className="w-12 h-12 text-blue-500" />
                </div>
                <CardTitle className="text-xl mb-2">Hoja de Sellos</CardTitle>
                <CardDescription className="text-sm">Planilla múltiple para impresión</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm space-y-2 text-muted-foreground mb-4">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    30 sellos por hoja
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    Formato A4
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    Corte guiado
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    Optimizado adhesivo
                  </li>
                </ul>
                <Button variant="default" className="w-full bg-blue-500 hover:bg-blue-500/90" asChild>
                  <a href="/prueba/06b-sello-sicrep-mediano.pdf" target="_blank" rel="noopener noreferrer">
                    <Download className="w-4 h-4 mr-2" />
                    Descargar Muestra
                  </a>
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-primary/5 border-primary">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="bg-primary/10 p-3 rounded-lg">
                  <Blocks className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-2">
                    Todos los Documentos con Trazabilidad Blockchain
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    Cada certificado e informe incluye código QR único, tag NFC opcional,
                    y hash blockchain para garantizar autenticidad e inmutabilidad.
                    Los documentos cumplen con estándares internacionales y normativa chilena.
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2" />
                      <span>QR + NFC</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2" />
                      <span>Blockchain Hash</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2" />
                      <span>Firma Digital</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2" />
                      <span>Formato Oficial</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Sección FAQ */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-50/40 via-blue-50/30 to-indigo-50/40 dark:from-sky-950/20 dark:via-blue-950/20 dark:to-indigo-950/20"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-chart-1/5"></div>
        <div className="max-w-4xl mx-auto px-6 relative z-10">
          <div className="text-center mb-12">
            <HelpCircle className="w-12 h-12 text-primary mx-auto mb-4" />
            <h2 className="text-4xl font-bold mb-4">Preguntas Frecuentes</h2>
            <p className="text-xl text-muted-foreground">
              Respuestas a las dudas más comunes sobre SICREP
            </p>
          </div>

          <Accordion type="single" collapsible className="w-full space-y-4">
            <AccordionItem value="item-1" className="bg-background border rounded-lg px-6">
              <AccordionTrigger className="text-left font-semibold hover:no-underline">
                ¿Cuánto tiempo toma obtener la acreditación REP?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Con SICREP, el proceso toma en promedio <strong>15 días</strong> desde la solicitud hasta la emisión del certificado.
                Esto incluye evaluación documental, operativa y de valor agregado. Los procesos manuales tradicionales
                pueden tomar entre 3 y 6 meses.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2" className="bg-background border rounded-lg px-6">
              <AccordionTrigger className="text-left font-semibold hover:no-underline">
                ¿El certificado emitido es válido legalmente?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Sí, absolutamente. Los certificados de SICREP están <strong>100% alineados con la Ley 20.920</strong> de Responsabilidad
                Extendida del Productor (REP) de Chile. Incluyen código QR/NFC para verificación instantánea, 
                registro inmutable en blockchain, y cumplen con los requisitos Copper Mark 2026.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3" className="bg-background border rounded-lg px-6">
              <AccordionTrigger className="text-left font-semibold hover:no-underline">
                ¿Qué pasa si estoy bajo 300 kg/año de embalajes?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Si introduces menos de 300 kg/año al mercado, estás <strong>exento de metas de recolección y reciclaje</strong>.
                Sin embargo, sigues obligado a declarar RETC anualmente y documentar trazabilidad. Además, si vendes a mineras
                certificadas Copper Mark, necesitarás acreditación REP para cumplir con sus requisitos de proveedores.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4" className="bg-background border rounded-lg px-6">
              <AccordionTrigger className="text-left font-semibold hover:no-underline">
                ¿Cómo funciona la trazabilidad NFC?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Cada despacho certificado recibe un <strong>código QR único y opcionalmente un tag NFC</strong>. Al escanear con
                cualquier smartphone, se verifica instantáneamente: certificado del proveedor, peso de materiales, composición,
                cliente destino, fecha de despacho y hash blockchain. Todo el historial queda registrado de forma inmutable.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-5" className="bg-background border rounded-lg px-6">
              <AccordionTrigger className="text-left font-semibold hover:no-underline">
                ¿Qué reportes genera automáticamente la plataforma?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                SICREP genera automáticamente <strong>8 tipos de documentos PDF</strong>: Certificado REP oficial,
                Reporte de Evaluación, Informe ESG y Huella de Carbono, Certificado ISO 9001/14001, Green Bond Certificate,
                Certificado de Embalaje, Sellos SICREP (3 tamaños) y Hojas de Sellos. Todos incluyen QR, NFC y blockchain hash.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-6" className="bg-background border rounded-lg px-6">
              <AccordionTrigger className="text-left font-semibold hover:no-underline">
                ¿Puedo cancelar mi suscripción en cualquier momento?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Sí, no hay permanencia mínima. Puedes cancelar tu plan Professional en cualquier momento sin penalizaciones.
                Los certificados ya emitidos permanecen válidos hasta su fecha de vencimiento (1 año). El plan Starter es
                un pago único por certificado sin suscripción recurrente.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-7" className="bg-background border rounded-lg px-6">
              <AccordionTrigger className="text-left font-semibold hover:no-underline">
                ¿Qué es el sistema de 100 puntos?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Es nuestro método de evaluación integral que divide la acreditación en <strong>3 pilares</strong>:
                <ul className="list-disc ml-6 mt-2 space-y-1">
                  <li><strong>40 puntos Documentales:</strong> Licencias, RUT, registros RETC, declaraciones juradas</li>
                  <li><strong>40 puntos Operativos:</strong> Procesos de gestión, instalaciones, capacitación, auditorías</li>
                  <li><strong>20 puntos Valor Agregado:</strong> Iniciativas ESG, economía circular, innovación sostenible</li>
                </ul>
                Se requiere mínimo <strong>70 puntos totales</strong> para aprobar la acreditación.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-8" className="bg-background border rounded-lg px-6">
              <AccordionTrigger className="text-left font-semibold hover:no-underline">
                ¿SICREP está alineado con Copper Mark?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Sí, completamente. SICREP está diseñado para cumplir con los <strong>requisitos de Copper Mark 2026</strong>
                que exigen trazabilidad de proveedores. Las grandes mineras chilenas (CODELCO, BHP, Antofagasta Minerals)
                están adoptando Copper Mark y exigen que sus proveedores demuestren trazabilidad REP. SICREP también se
                alinea con la <strong>Política Nacional Minera 2050</strong> y los <strong>17 ODS de Naciones Unidas</strong>.
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <div className="text-center mt-12">
            <p className="text-muted-foreground mb-4">
              ¿Tienes otra pregunta?
            </p>
            <Button size="lg" variant="outline">
              Contactar Soporte
            </Button>
          </div>
        </div>
      </section>

      {/* Sección: Quiénes Somos */}
      <section className="bg-gradient-to-br from-primary/5 via-background to-chart-2/5 py-20 border-y">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <Badge className="mb-4">Quiénes Somos</Badge>
            <h2 className="text-4xl font-bold mb-6">
              Impulsando la Minería Sostenible en Chile
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Somos el equipo detrás de SICREP, comprometidos con transformar el cumplimiento ambiental
              en la industria minera chilena mediante tecnología blockchain y certificación digital.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 mb-16">
            <Card className="border-2">
              <CardContent className="p-8">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6 mx-auto">
                  <Target className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-2xl font-bold text-center mb-4">Nuestra Misión</h3>
                <p className="text-muted-foreground text-center leading-relaxed">
                  Facilitar el cumplimiento de la <strong className="text-foreground">Ley REP 20.920</strong> para
                  proveedores mineros, garantizando trazabilidad inmutable y reportes ESG automáticos que impulsen
                  la <strong className="text-foreground">economía circular</strong> y la <strong className="text-foreground">minería sostenible</strong> en Chile.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardContent className="p-8">
                <div className="w-16 h-16 rounded-full bg-chart-2/10 flex items-center justify-center mb-6 mx-auto">
                  <Leaf className="w-8 h-8 text-chart-2" />
                </div>
                <h3 className="text-2xl font-bold text-center mb-4">Nuestra Visión</h3>
                <p className="text-muted-foreground text-center leading-relaxed">
                  Ser la plataforma de referencia en Latinoamérica para acreditación ambiental y trazabilidad
                  blockchain en industrias extractivas, contribuyendo activamente a los <strong className="text-foreground">17 ODS</strong> y
                  la <strong className="text-foreground">Política Nacional Minera 2050</strong>.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="bg-background border-2 rounded-xl p-8 mb-12">
            <h3 className="text-2xl font-bold text-center mb-8">Nuestros Valores</h3>
            <div className="grid md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-4 mx-auto">
                  <Shield className="w-7 h-7 text-primary" />
                </div>
                <h4 className="font-bold mb-2">Transparencia</h4>
                <p className="text-sm text-muted-foreground">
                  Blockchain inmutable y trazabilidad verificable en cada etapa
                </p>
              </div>
              <div className="text-center">
                <div className="w-14 h-14 rounded-full bg-chart-2/10 flex items-center justify-center mb-4 mx-auto">
                  <Zap className="w-7 h-7 text-chart-2" />
                </div>
                <h4 className="font-bold mb-2">Eficiencia</h4>
                <p className="text-sm text-muted-foreground">
                  Reducimos 87% el tiempo de acreditación tradicional
                </p>
              </div>
              <div className="text-center">
                <div className="w-14 h-14 rounded-full bg-chart-3/10 flex items-center justify-center mb-4 mx-auto">
                  <Leaf className="w-7 h-7 text-chart-3" />
                </div>
                <h4 className="font-bold mb-2">Sostenibilidad</h4>
                <p className="text-sm text-muted-foreground">
                  Comprometidos con economía circular y ODS ONU
                </p>
              </div>
              <div className="text-center">
                <div className="w-14 h-14 rounded-full bg-blue-500/10 flex items-center justify-center mb-4 mx-auto">
                  <Users className="w-7 h-7 text-blue-500" />
                </div>
                <h4 className="font-bold mb-2">Colaboración</h4>
                <p className="text-sm text-muted-foreground">
                  Trabajamos con mineras, proveedores y reguladores
                </p>
              </div>
            </div>
          </div>

          <Card className="bg-gradient-to-r from-primary/10 to-chart-2/10 border-primary/20">
            <CardContent className="p-8">
              <div className="flex items-start gap-6">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-8 h-8 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold mb-3">Una empresa de ReGira Innovación</h3>
                  <p className="text-muted-foreground mb-4 leading-relaxed">
                    SICREP es desarrollado por <strong className="text-foreground">ReGira Innovación</strong>,
                    empresa chilena especializada en soluciones tecnológicas para economía circular y sostenibilidad ambiental.
                    Con experiencia en blockchain, IoT (NFC/RFID) y compliance regulatorio, diseñamos herramientas
                    digitales que facilitan la transición hacia una industria minera más responsable.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      Blockchain Enterprise
                    </Badge>
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      Trazabilidad IoT
                    </Badge>
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      Compliance Ambiental
                    </Badge>
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      Reportes ESG
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <footer className="relative border-t mt-16 py-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-primary/5 via-transparent to-transparent"></div>
        <div className="max-w-7xl mx-auto px-6 text-center text-sm text-muted-foreground relative z-10">
          <p>© 2025 SICREP - Sistema de Acreditación REP | Ley 20.920 - República de Chile</p>
          <p className="mt-2">Especializado en Industria Minera y Energía • Trazabilidad NFC • Métricas ESG</p>
        </div>
      </footer>
      </div>
    </div>
  );
}

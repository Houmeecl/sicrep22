'use client'

import { useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card"
import { Button } from "@/app/components/ui/button"
import { Slider } from "@/app/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs"
import { Badge } from "@/app/components/ui/badge"
import { Input } from "@/app/components/ui/input"
import { Label } from "@/app/components/ui/label"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/app/components/ui/accordion"
import { Shield, Leaf, Zap, CheckCircle, ArrowRight, Calculator, QrCode, Truck, Building2, PackageCheck, Blocks, AlertTriangle, Award, FileText, Download, FileCheck, HelpCircle, Globe, Target } from "lucide-react"

export function LandingContent() {
  const [kgPerYear, setKgPerYear] = useState([150])
  const [selectedClient, setSelectedClient] = useState("BHP Escondida")
  const [orderNumber, setOrderNumber] = useState("")
  const [qrGenerated, setQrGenerated] = useState(false)
  const [qrValidated, setQrValidated] = useState(false)

  const isUnder300 = kgPerYear[0] < 300
  const riskLevel = kgPerYear[0] < 100 ? "Bajo" : kgPerYear[0] < 200 ? "Medio" : "Alto"
  const fineUTA = kgPerYear[0] < 100 ? 500 : kgPerYear[0] < 200 ? 1500 : 3000
  const fineCLP = (fineUTA * 831180).toLocaleString('es-CL')

  return (
    <>
      <section className="bg-gradient-to-br from-primary/5 via-chart-2/5 to-background py-20 border-y">
        <div className="max-w-6xl mx-auto px-6">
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

      <section className="max-w-7xl mx-auto px-6 py-20">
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

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-12">
          <Card className="card-hover glass border-primary/30 bg-gradient-to-br from-primary/10 to-primary/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2 group-hover:bg-primary/20 transition-all duration-500" />
            <CardHeader className="relative z-10">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-2 group-hover:bg-primary/30 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <CardTitle className="text-xl group-hover:text-primary transition-colors">Certificado REP Oficial</CardTitle>
            </CardHeader>
            <CardContent className="relative z-10">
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

          <Card className="card-hover glass border-chart-3/30 bg-gradient-to-br from-chart-3/10 to-chart-3/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-chart-3/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2 group-hover:bg-chart-3/20 transition-all duration-500" />
            <CardHeader className="relative z-10">
              <div className="w-12 h-12 rounded-xl bg-chart-3/20 flex items-center justify-center mb-2 group-hover:bg-chart-3/30 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
                <Blocks className="w-6 h-6 text-chart-3" />
              </div>
              <CardTitle className="text-xl group-hover:text-chart-3 transition-colors">Trazabilidad Blockchain</CardTitle>
            </CardHeader>
            <CardContent className="relative z-10">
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

          <Card className="card-hover glass border-chart-2/30 bg-gradient-to-br from-chart-2/10 to-chart-2/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-chart-2/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2 group-hover:bg-chart-2/20 transition-all duration-500" />
            <CardHeader className="relative z-10">
              <div className="w-12 h-12 rounded-xl bg-chart-2/20 flex items-center justify-center mb-2 group-hover:bg-chart-2/30 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
                <Leaf className="w-6 h-6 text-chart-2" />
              </div>
              <CardTitle className="text-xl group-hover:text-chart-2 transition-colors">Reportes ESG Automáticos</CardTitle>
            </CardHeader>
            <CardContent className="relative z-10">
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

          <Card className="card-hover glass border-blue-500/30 bg-gradient-to-br from-blue-500/10 to-blue-500/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2 group-hover:bg-blue-500/20 transition-all duration-500" />
            <CardHeader className="relative z-10">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center mb-2 group-hover:bg-blue-500/30 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
                <Globe className="w-6 h-6 text-blue-500" />
              </div>
              <CardTitle className="text-xl group-hover:text-blue-500 transition-colors">Alineación ODS ONU</CardTitle>
            </CardHeader>
            <CardContent className="relative z-10">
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

          <Card className="card-hover glass border-orange-500/30 bg-gradient-to-br from-orange-500/10 to-orange-500/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2 group-hover:bg-orange-500/20 transition-all duration-500" />
            <CardHeader className="relative z-10">
              <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center mb-2 group-hover:bg-orange-500/30 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
                <Target className="w-6 h-6 text-orange-500" />
              </div>
              <CardTitle className="text-xl group-hover:text-orange-500 transition-colors">Copper Mark Compliance</CardTitle>
            </CardHeader>
            <CardContent className="relative z-10">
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

          <Card className="card-hover glass border-chart-1/30 bg-gradient-to-br from-chart-1/10 to-chart-1/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-chart-1/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2 group-hover:bg-chart-1/20 transition-all duration-500" />
            <CardHeader className="relative z-10">
              <div className="w-12 h-12 rounded-xl bg-chart-1/20 flex items-center justify-center mb-2 group-hover:bg-chart-1/30 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
                <Award className="w-6 h-6 text-chart-1" />
              </div>
              <CardTitle className="text-xl group-hover:text-chart-1 transition-colors">Certificados ISO</CardTitle>
            </CardHeader>
            <CardContent className="relative z-10">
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

        <div className="grid gap-6 md:grid-cols-2 mb-16">
          <Card className="card-hover glass bg-gradient-to-br from-chart-3/20 to-primary/20 border-chart-3/40 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-chart-3/10 to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <CardContent className="p-8 relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-chart-3/20 flex items-center justify-center mb-4 group-hover:bg-chart-3/30 transition-all duration-300 group-hover:scale-110">
                <Blocks className="w-8 h-8 text-chart-3" />
              </div>
              <h3 className="text-2xl font-bold mb-3 group-hover:text-chart-3 transition-colors">Conoce el Monitoreo Blockchain</h3>
              <p className="text-muted-foreground mb-6 group-hover:text-foreground/80 transition-colors">
                Descubre cómo registramos cada certificado y despacho en blockchain
                para garantizar trazabilidad inmutable y verificación instantánea.
              </p>
              <Link href="/traceability">
                <Button size="lg" variant="outline" className="w-full transition-all duration-300 hover:scale-105" data-testid="button-blockchain">
                  <Blocks className="w-4 h-4 mr-2" />
                  Ver Trazabilidad Blockchain
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="card-hover glass bg-gradient-to-br from-primary/20 to-chart-2/20 border-primary/40 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-chart-2/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <CardContent className="p-8 relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mb-4 group-hover:bg-primary/30 transition-all duration-300 group-hover:scale-110">
                <Download className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-2xl font-bold mb-3 group-hover:text-primary transition-colors">Descarga Certificados de Muestra</h3>
              <p className="text-muted-foreground mb-6 group-hover:text-foreground/80 transition-colors">
                Revisa ejemplos reales de los 8 tipos de documentos PDF que generamos
                automáticamente con tu acreditación.
              </p>
              <a href="#certificados-muestra">
                <Button size="lg" className="btn-glow w-full bg-primary transition-all duration-300 hover:scale-105" data-testid="button-samples">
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
            <Card className="card-hover glass border-primary border-4 shadow-2xl glow relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-chart-2/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="absolute shimmer opacity-0 group-hover:opacity-100" />
              <div className="absolute -top-5 left-1/2 -translate-x-1/2 z-20">
                <Badge className="bg-gradient-to-r from-primary to-chart-2 text-primary-foreground px-6 py-2 text-base shadow-lg hover:scale-110 transition-transform duration-300">Todo Incluido</Badge>
              </div>
              <CardHeader className="text-center pb-8 pt-12 relative z-10">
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
                        <span className="text-sm"><strong>Reportes RETC</strong> automáticos</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-sm">Dashboard <strong>ESG en tiempo real</strong></span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-sm"><strong>8 tipos de PDFs</strong> oficiales</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-sm">Soporte <strong>prioritario</strong></span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-sm"><strong>App móvil</strong> incluida</span>
                      </div>
                    </div>
                  </div>
                </div>

                <Link href="/solicitar-certificacion">
                  <Button size="lg" className="btn-glow w-full text-lg py-6 bg-gradient-to-r from-primary to-chart-2 hover:from-primary/90 hover:to-chart-2/90 transition-all duration-300 hover:scale-105 shadow-xl hover:shadow-2xl" data-testid="button-start-certification-main">
                    <Shield className="w-5 h-5 mr-2" />
                    Solicitar Acreditación Ahora
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>

        <Card className="mb-16 border-2">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Calculator className="w-8 h-8 text-primary" />
              <div>
                <CardTitle className="text-2xl">Calculadora de Riesgo REP</CardTitle>
                <CardDescription>
                  Evalúa tu nivel de riesgo según los kg de embalaje que introduces al mercado
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label className="text-lg font-semibold">
                  kg de embalaje por año: <span className="text-primary">{kgPerYear[0]} kg</span>
                </Label>
                <Badge variant={isUnder300 ? "default" : "destructive"}>
                  {isUnder300 ? "Exento de metas" : "Requiere inscripción SIG"}
                </Badge>
              </div>
              <Slider
                value={kgPerYear}
                onValueChange={setKgPerYear}
                max={500}
                min={0}
                step={10}
                className="w-full"
                data-testid="slider-kg"
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>0 kg</span>
                <span className="text-primary font-medium">300 kg (límite exención)</span>
                <span>500 kg</span>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <Card className={`border-2 ${riskLevel === "Bajo" ? "border-chart-2 bg-chart-2/5" : riskLevel === "Medio" ? "border-yellow-500 bg-yellow-500/5" : "border-destructive bg-destructive/5"}`}>
                <CardContent className="p-4 text-center">
                  <AlertTriangle className={`w-8 h-8 mx-auto mb-2 ${riskLevel === "Bajo" ? "text-chart-2" : riskLevel === "Medio" ? "text-yellow-500" : "text-destructive"}`} />
                  <div className="font-bold text-lg">Nivel de Riesgo</div>
                  <div className={`text-2xl font-bold ${riskLevel === "Bajo" ? "text-chart-2" : riskLevel === "Medio" ? "text-yellow-500" : "text-destructive"}`}>
                    {riskLevel}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2">
                <CardContent className="p-4 text-center">
                  <FileText className="w-8 h-8 mx-auto mb-2 text-primary" />
                  <div className="font-bold text-lg">Multa Potencial</div>
                  <div className="text-2xl font-bold text-destructive">
                    {fineUTA} UTA
                  </div>
                  <div className="text-sm text-muted-foreground">
                    ~${fineCLP} CLP
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2 border-primary bg-primary/5">
                <CardContent className="p-4 text-center">
                  <Shield className="w-8 h-8 mx-auto mb-2 text-primary" />
                  <div className="font-bold text-lg">Con SICREP</div>
                  <div className="text-2xl font-bold text-chart-2">
                    100% Protegido
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Cumplimiento garantizado
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-16">
          <CardHeader>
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

        <div className="py-20">
          <div className="grid md:grid-cols-2 gap-12 items-center">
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

            <div className="order-1 md:order-2">
              <div className="relative">
                <div className="relative mx-auto w-[280px] md:w-[320px]">
                  <div className="relative z-10 bg-background border-8 border-foreground/10 rounded-[3rem] shadow-2xl overflow-hidden">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-foreground/10 rounded-b-2xl z-20"></div>

                    <div className="bg-gradient-to-br from-primary/5 to-chart-2/5 p-6 pt-10 pb-8 min-h-[600px]">
                      <div className="text-center mb-6">
                        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                          <Shield className="w-10 h-10 text-primary" />
                        </div>
                        <h3 className="font-bold text-lg">SICREP Mobile</h3>
                        <p className="text-xs text-muted-foreground">Trazabilidad en Terreno</p>
                      </div>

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

                      <Card className="mb-4 bg-primary text-primary-foreground border-0">
                        <CardContent className="p-4 flex items-center justify-center gap-3">
                          <QrCode className="w-6 h-6" />
                          <span className="font-semibold">Escanear QR/NFC</span>
                        </CardContent>
                      </Card>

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

                  <div className="absolute -top-8 -right-8 w-32 h-32 bg-primary/10 rounded-full blur-3xl"></div>
                  <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-chart-2/10 rounded-full blur-3xl"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="certificados-muestra" className="bg-muted/50 py-16">
        <div className="max-w-7xl mx-auto px-6">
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
            <Card className="card-hover glass border-2 border-primary/30 hover:border-primary/60 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2 group-hover:bg-primary/20 transition-all duration-500" />
              <CardHeader className="text-center relative z-10">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 group-hover:from-primary/40 group-hover:to-primary/20 flex items-center justify-center mx-auto mb-4 transition-all duration-300 group-hover:scale-110 group-hover:rotate-6">
                  <Award className="w-12 h-12 text-primary" />
                </div>
                <CardTitle className="text-xl mb-2 group-hover:text-primary transition-colors">Certificado REP Oficial</CardTitle>
                <CardDescription className="text-sm">Acreditación oficial según Ley 20.920</CardDescription>
              </CardHeader>
              <CardContent className="relative z-10">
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
                <Button variant="default" className="w-full bg-gradient-to-r from-primary to-chart-2 hover:from-primary/90 hover:to-chart-2/90 transition-all duration-300 hover:scale-105" asChild>
                  <a href="/prueba/01-certificado-rep-oficial.pdf" target="_blank" rel="noopener noreferrer">
                    <Download className="w-4 h-4 mr-2" />
                    Descargar Muestra
                  </a>
                </Button>
              </CardContent>
            </Card>

            <Card className="card-hover glass border-2 border-chart-2/30 hover:border-chart-2/60 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-chart-2/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2 group-hover:bg-chart-2/20 transition-all duration-500" />
              <CardHeader className="text-center relative z-10">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-chart-2/20 to-chart-2/10 group-hover:from-chart-2/40 group-hover:to-chart-2/20 flex items-center justify-center mx-auto mb-4 transition-all duration-300 group-hover:scale-110 group-hover:rotate-6">
                  <FileCheck className="w-12 h-12 text-chart-2" />
                </div>
                <CardTitle className="text-xl mb-2 group-hover:text-chart-2 transition-colors">Reporte de Evaluación</CardTitle>
                <CardDescription className="text-sm">Informe técnico detallado</CardDescription>
              </CardHeader>
              <CardContent className="relative z-10">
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
                <Button variant="default" className="w-full bg-gradient-to-r from-chart-2 to-chart-1 hover:from-chart-2/90 hover:to-chart-1/90 transition-all duration-300 hover:scale-105" asChild>
                  <a href="/prueba/07-reporte-evaluacion.pdf" target="_blank" rel="noopener noreferrer">
                    <Download className="w-4 h-4 mr-2" />
                    Descargar Muestra
                  </a>
                </Button>
              </CardContent>
            </Card>

            <Card className="card-hover glass border-2 border-chart-1/30 hover:border-chart-1/60 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-chart-1/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2 group-hover:bg-chart-1/20 transition-all duration-500" />
              <CardHeader className="text-center relative z-10">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-chart-1/20 to-chart-1/10 group-hover:from-chart-1/40 group-hover:to-chart-1/20 flex items-center justify-center mx-auto mb-4 transition-all duration-300 group-hover:scale-110 group-hover:rotate-6">
                  <Leaf className="w-12 h-12 text-chart-1" />
                </div>
                <CardTitle className="text-xl mb-2 group-hover:text-chart-1 transition-colors">Reporte ESG</CardTitle>
                <CardDescription className="text-sm">Métricas ambientales y sostenibilidad</CardDescription>
              </CardHeader>
              <CardContent className="relative z-10">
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
                <Button variant="default" className="w-full bg-gradient-to-r from-chart-1 to-chart-2 hover:from-chart-1/90 hover:to-chart-2/90 transition-all duration-300 hover:scale-105" asChild>
                  <a href="/prueba/03-informe-esg-huella-carbono.pdf" target="_blank" rel="noopener noreferrer">
                    <Download className="w-4 h-4 mr-2" />
                    Descargar Muestra
                  </a>
                </Button>
              </CardContent>
            </Card>

            <Card className="card-hover glass border-2 border-chart-3/30 hover:border-chart-3/60 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-chart-3/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2 group-hover:bg-chart-3/20 transition-all duration-500" />
              <CardHeader className="text-center relative z-10">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-chart-3/20 to-chart-3/10 group-hover:from-chart-3/40 group-hover:to-chart-3/20 flex items-center justify-center mx-auto mb-4 transition-all duration-300 group-hover:scale-110 group-hover:rotate-6">
                  <Shield className="w-12 h-12 text-chart-3" />
                </div>
                <CardTitle className="text-xl mb-2 group-hover:text-chart-3 transition-colors">Certificado ISO</CardTitle>
                <CardDescription className="text-sm">Conformidad ISO 9001/14001</CardDescription>
              </CardHeader>
              <CardContent className="relative z-10">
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
                <Button variant="default" className="w-full bg-gradient-to-r from-chart-3 to-primary hover:from-chart-3/90 hover:to-primary/90 transition-all duration-300 hover:scale-105" asChild>
                  <a href="/prueba/04-certificado-iso-auditoria.pdf" target="_blank" rel="noopener noreferrer">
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

      <section className="bg-muted/30 py-20">
        <div className="max-w-4xl mx-auto px-6">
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
                ¿Cómo se integra SICREP con mis sistemas actuales?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                SICREP ofrece <strong>API REST documentada</strong> para integración con ERP, WMS y otros sistemas.
                También soporta webhooks para notificaciones en tiempo real. La app móvil funciona offline y sincroniza
                automáticamente. Nuestro equipo técnico te asiste en la implementación sin costo adicional.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">
            ¿Listo para obtener tu<br />
            <span className="text-primary">Acreditación REP</span>?
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Únete a más de 500 proveedores locales que ya cumplen con la Ley 20.920
            y venden a las principales mineras de Chile.
          </p>
          <Link href="/solicitar-certificacion">
            <Button size="lg" className="btn-glow text-lg px-10 py-6 bg-gradient-to-r from-primary to-chart-2 hover:from-primary/90 hover:to-chart-2/90 transition-all duration-300 hover:scale-110 hover:-translate-y-1 shadow-2xl shadow-primary/50 hover:shadow-primary/70" data-testid="button-final-cta">
              <Shield className="w-5 h-5 mr-2" />
              Solicitar Acreditación Ahora
            </Button>
          </Link>
          <p className="text-sm text-muted-foreground mt-4">
            Proceso 100% online • Certificado en 15 días • Soporte dedicado
          </p>
        </div>
      </section>

      <footer className="bg-muted py-12 px-6 border-t">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <img 
                  src="/sicrep-logo.png" 
                  alt="SICREP" 
                  className="h-10 w-auto"
                />
              </div>
              <p className="text-muted-foreground text-sm max-w-sm">
                Sistema Integral de Acreditación REP y Certificación de Sostenibilidad 
                para proveedores locales de la industria minera.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Enlaces</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/solicitar-certificacion" className="hover:text-foreground">Solicitar Acreditación</Link></li>
                <li><Link href="/verify" className="hover:text-foreground">Verificar Certificado</Link></li>
                <li><Link href="/login" className="hover:text-foreground">Iniciar Sesión</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Contacto</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>acreditacion@sicrep.com</li>
                <li>+56 2 1234 5678</li>
                <li>Santiago, Chile</li>
              </ul>
            </div>
          </div>
          <div className="border-t pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">
              © 2025 SICREP. Todos los derechos reservados.
            </p>
            <p className="text-sm text-muted-foreground">
              Una empresa de <span className="font-medium text-foreground">ReGira Innovación</span>
            </p>
          </div>
        </div>
      </footer>
    </>
  )
}

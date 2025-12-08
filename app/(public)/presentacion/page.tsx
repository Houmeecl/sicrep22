"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import {
  Shield,
  Leaf,
  Zap,
  Users,
  CheckCircle,
  ArrowRight,
  QrCode,
  Truck,
  Building2,
  PackageCheck,
  Blocks,
  Award,
  FileText,
  Download,
  FileCheck,
  BarChart3,
  ClipboardCheck,
  Eye,
  Settings,
  UserCog,
  Search,
  AlertCircle,
  Lock,
  TrendingUp,
  Globe,
  Database,
  Wrench
} from "lucide-react";

export default function Presentacion() {
  return (
    <div className="min-h-screen bg-background">
      <section className="relative bg-gradient-to-br from-primary/10 via-chart-2/5 to-chart-3/10 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-4xl mx-auto">
            <Badge variant="default" className="mb-4">
              Plataforma SaaS de Acreditación REP
            </Badge>
            <h1 className="text-5xl font-bold mb-6">
              SICREP
            </h1>
            <p className="text-xl text-muted-foreground mb-4">
              Sistema Integral de Acreditación REP para Chile
            </p>
            <p className="text-lg text-muted-foreground mb-8">
              Plataforma completa de acreditación bajo Ley 20.920 para la industria minera y energética,
              con trazabilidad NFC, blockchain, métricas ESG y gestión integral de cumplimiento ambiental.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link href="/solicitar-certificacion">
                <Button size="lg">
                  Solicitar Acreditación
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/auto-evaluacion">
                <Button size="lg" variant="outline">
                  Auto-Evaluación Gratuita
                </Button>
              </Link>
              <a href="/api/download/presentacion" download>
                <Button size="lg" variant="secondary">
                  <Download className="w-4 h-4 mr-2" />
                  Descargar Presentación Completa
                </Button>
              </a>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Descarga el documento completo (50+ páginas) con toda la información técnica, casos de uso y sistema de monitoreo
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Funcionalidades Principales</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Sistema completo que cubre todas las necesidades de acreditación REP
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-12">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Shield className="w-12 h-12 text-primary mb-3" />
              <CardTitle>Acreditación REP Legal</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Sistema 100% alineado con Ley 20.920 y normativa MMA. Proceso de acreditación
                en 10 fases con evaluación de 100 puntos (40 documentales + 40 operativos + 20 valor agregado).
              </p>
              <ul className="text-sm space-y-1">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>Certificados oficiales con timbre MMA</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>Workflow de 10 fases con SLA definidos</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>Categorización Verde/Amarillo/Rojo</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Zap className="w-12 h-12 text-chart-3 mb-3" />
              <CardTitle>Trazabilidad NFC + Blockchain</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Sistema de trazabilidad inmutable con códigos QR únicos, tags NFC y registro
                blockchain en Polygon Mumbai. Verificación instantánea por consumidores industriales.
              </p>
              <ul className="text-sm space-y-1">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>QR único por despacho con validación pública</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>Tags NFC para seguimiento en terreno</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>Hash blockchain inmutable</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Leaf className="w-12 h-12 text-chart-1 mb-3" />
              <CardTitle>Métricas ESG y Copper Mark</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Reportes completos de impacto ambiental con factores de emisión científicos,
                alineación con ODS, y certificación Copper Mark para minería responsable.
              </p>
              <ul className="text-sm space-y-1">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>Huella de carbono real (Scope 1, 2, 3)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>Copper Mark con 32 indicadores</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>Reportes PDF con estándares GRI/CDP</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <PackageCheck className="w-12 h-12 text-primary mb-3" />
              <CardTitle>Acreditación de Embalajes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Algoritmo de cálculo automático de peso, materialidad y reciclabilidad por tipo
                de embalaje. Validación de cumplimiento normativo.
              </p>
              <ul className="text-sm space-y-1">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>Catálogo CPS de sistemas certificables</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>Cálculo automático de composición</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>Clasificación según reciclabilidad</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <BarChart3 className="w-12 h-12 text-chart-2 mb-3" />
              <CardTitle>Reportes RETC Automáticos</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Generación automática de reportes para declaración RETC (Registro de Emisiones
                y Transferencias de Contaminantes) con datos exactos de peso y materialidad.
              </p>
              <ul className="text-sm space-y-1">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>Exportación CSV para RETC</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>Cálculo automático por categoría</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>Historial de 7 años</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Users className="w-12 h-12 text-chart-4 mb-3" />
              <CardTitle>Sistema Multi-Rol</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                15 roles de usuario con permisos específicos y workflows personalizados.
                Desde proveedores hasta auditores, cada actor tiene su panel especializado.
              </p>
              <ul className="text-sm space-y-1">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>15 roles con dashboards personalizados</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>Control de acceso granular (RBAC)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5 flex-shrink-0" />
                  <span>Paneles configurables por usuario</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-gradient-to-br from-primary/5 via-chart-2/5 to-chart-3/5">
          <CardHeader>
            <CardTitle className="text-2xl">Características Técnicas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="flex items-start gap-3">
                <Database className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold mb-1">Base de Datos Escalable</h4>
                  <p className="text-sm text-muted-foreground">
                    PostgreSQL serverless (Neon) con Drizzle ORM, soporte para millones de registros
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Lock className="w-6 h-6 text-chart-3 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold mb-1">Seguridad Avanzada</h4>
                  <p className="text-sm text-muted-foreground">
                    Sesiones persistentes, bcrypt, RBAC, rate limiting y filtrado por empresa
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Globe className="w-6 h-6 text-chart-1 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold mb-1">Integraciones Externas</h4>
                  <p className="text-sm text-muted-foreground">
                    Resend (emails), HubSpot (CRM), Notion (tareas), Elasticsearch (búsqueda)
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="bg-muted/30 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Sistema de Roles y Permisos</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              15 roles especializados con accesos y permisos específicos
            </p>
          </div>

          <Tabs defaultValue="administrativos" className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-8">
              <TabsTrigger value="administrativos">Administrativos</TabsTrigger>
              <TabsTrigger value="evaluacion">Evaluación</TabsTrigger>
              <TabsTrigger value="empresariales">Empresariales</TabsTrigger>
              <TabsTrigger value="operativos">Operativos</TabsTrigger>
            </TabsList>

            <TabsContent value="administrativos" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Settings className="w-8 h-8 text-primary" />
                    <div>
                      <CardTitle>Administrador General</CardTitle>
                      <CardDescription>Control total del sistema</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Gestión de usuarios y roles completa</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Acceso a todas las acreditaciones y proveedores</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Configuración del sistema y paneles de control</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Aprobación/rechazo de solicitudes de acreditación</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <UserCog className="w-8 h-8 text-chart-2" />
                    <div>
                      <CardTitle>Gerente General</CardTitle>
                      <CardDescription>Vista ejecutiva y toma de decisiones</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Dashboard ejecutivo con KPIs estratégicos</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Acceso a métricas ESG y reportes consolidados</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Vista de todas las acreditaciones y proveedores</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Wrench className="w-8 h-8 text-chart-3" />
                    <div>
                      <CardTitle>Manager de Operaciones</CardTitle>
                      <CardDescription>Gestión operativa diaria</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Dashboard operacional con alertas y SLA</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Gestión de acreditaciones, embalajes y despachos</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Acceso a sistemas CPS y trazabilidad</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="evaluacion" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <ClipboardCheck className="w-8 h-8 text-primary" />
                    <div>
                      <CardTitle>Evaluador</CardTitle>
                      <CardDescription>Evaluación técnica de acreditaciones</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Dashboard de acreditaciones pendientes de evaluación</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Evaluación documental (40 pts) y operativa (40 pts)</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Avanzar fases del workflow de acreditación</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Descarga y revisión de documentación</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Search className="w-8 h-8 text-chart-2" />
                    <div>
                      <CardTitle>Auditor</CardTitle>
                      <CardDescription>Auditoría completa y verificación</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Dashboard de auditoría con todas las acreditaciones</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Verificación de métricas ESG y Copper Mark</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Trazabilidad completa y validación blockchain</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <BarChart3 className="w-8 h-8 text-chart-1" />
                    <div>
                      <CardTitle>Analista</CardTitle>
                      <CardDescription>Análisis de datos y reportes</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Dashboard analítico con visualizaciones avanzadas</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Métricas ESG detalladas y benchmarking</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Exportación de datos y generación de informes</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="empresariales" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Building2 className="w-8 h-8 text-primary" />
                    <div>
                      <CardTitle>Proveedor</CardTitle>
                      <CardDescription>Empresa acreditada REP</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Dashboard de estado de sus acreditaciones</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Gestión de embalajes y despachos</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Acceso a certificados y métricas ESG propias</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Truck className="w-8 h-8 text-chart-2" />
                    <div>
                      <CardTitle>Cliente Industrial</CardTitle>
                      <CardDescription>Mineras y empresas de energía</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Dashboard industrial con métricas ESG de proveedores</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Validación NFC/QR de productos recibidos</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Reportes Copper Mark y cumplimiento 2026</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="operativos" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Eye className="w-8 h-8 text-primary" />
                    <div>
                      <CardTitle>Validador Público</CardTitle>
                      <CardDescription>Verificación ciudadana</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Verificación de acreditaciones vía QR/NFC</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Vista pública de certificados</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Casos de Uso Reales</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Ejemplos prácticos de cómo funciona SICREP en la industria
          </p>
        </div>

        <div className="space-y-8">
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <PackageCheck className="w-12 h-12 text-primary mb-3" />
                <CardTitle className="text-2xl">Caso: Embalajes Industriales S.A.</CardTitle>
                <CardDescription className="text-base">Proveedor de embalajes para minería</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted/50 rounded-lg p-4">
                  <h4 className="font-semibold mb-2">Perfil</h4>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>Empresa: Embalajes Industriales S.A.</li>
                    <li>Sector: Manufactura de embalajes</li>
                    <li>Producción: 5,000 kg/año de envases</li>
                    <li>Clientes: Mineras del norte de Chile</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-chart-2" />
                    Flujo de Trabajo
                  </h4>
                  <ol className="text-sm space-y-2">
                    <li className="flex gap-2">
                      <span className="font-semibold text-primary">1.</span>
                      <span>Empresa ingresa solicitud de acreditación con documentos</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold text-primary">2.</span>
                      <span>Evaluador SICREP revisa documentación (3 días)</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold text-primary">3.</span>
                      <span>Auditoría in-situ verifica procesos de fabricación</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold text-primary">4.</span>
                      <span>Laboratorio certificado analiza materiales</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold text-primary">5.</span>
                      <span>Sistema calcula score ESG automáticamente (85 pts)</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold text-primary">6.</span>
                      <span>Se emite Certificado REP Oficial con QR y blockchain</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold text-primary">7.</span>
                      <span>Clientes mineros escanean QR al recibir embalajes y validan acreditación en tiempo real</span>
                    </li>
                  </ol>
                </div>

                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <FileCheck className="w-5 h-5 text-chart-1" />
                    Documentos Generados
                  </h4>
                  <div className="grid gap-2">
                    <Button variant="outline" size="sm" asChild className="justify-start">
                      <a href="/prueba/01-certificado-rep-oficial.pdf" target="_blank">
                        <Download className="w-4 h-4 mr-2" />
                        Certificado REP Oficial
                      </a>
                    </Button>
                    <Button variant="outline" size="sm" asChild className="justify-start">
                      <a href="/prueba/05-certificado-embalaje.pdf" target="_blank">
                        <Download className="w-4 h-4 mr-2" />
                        Certificado de Embalaje
                      </a>
                    </Button>
                    <Button variant="outline" size="sm" asChild className="justify-start">
                      <a href="/prueba/06a-sello-sicrep-pequeno.pdf" target="_blank">
                        <Download className="w-4 h-4 mr-2" />
                        Etiquetas QR (Sello SICREP)
                      </a>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <Leaf className="w-12 h-12 text-chart-1 mb-3" />
                <CardTitle className="text-2xl">Caso: Minera con Copper Mark 2026</CardTitle>
                <CardDescription className="text-base">Operación minera implementando Copper Mark</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted/50 rounded-lg p-4">
                  <h4 className="font-semibold mb-2">Perfil</h4>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>Empresa: BHP Escondida</li>
                    <li>Sector: Minería de cobre</li>
                    <li>Objetivo: Cumplir con Copper Mark 2026</li>
                    <li>Requisito: Proveedores acreditados REP</li>
                    <li>Despachos recibidos: 1,200 al año</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-chart-2" />
                    Flujo de Trabajo
                  </h4>
                  <ol className="text-sm space-y-2">
                    <li className="flex gap-2">
                      <span className="font-semibold text-chart-1">1.</span>
                      <span>Minera accede a su dashboard industrial y visualiza métricas ESG de su cadena de suministro</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold text-chart-1">2.</span>
                      <span>Consulta directorio de proveedores acreditados</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold text-chart-1">3.</span>
                      <span>Al recibir despachos, personal de bodega escanea QR de embalajes con smartphone</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold text-chart-1">4.</span>
                      <span>Sistema valida acreditación en tiempo real mostrando: proveedor, RUT, materiales, peso, certificado SICREP, hash blockchain</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold text-chart-1">5.</span>
                      <span>Dashboard actualiza automáticamente métricas ESG: huella de carbono, % reciclabilidad, agua virtual</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold text-chart-1">6.</span>
                      <span>Genera reportes trimestrales de Copper Mark con todos los 32 indicadores de sostenibilidad</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold text-chart-1">7.</span>
                      <span>Exporta datos RETC automáticamente para declaración anual (antes del 31 de mayo)</span>
                    </li>
                  </ol>
                </div>

                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <FileCheck className="w-5 h-5 text-chart-1" />
                    Reportes Generados
                  </h4>
                  <div className="grid gap-2">
                    <Button variant="outline" size="sm" asChild className="justify-start">
                      <a href="/prueba/03-informe-esg-huella-carbono.pdf" target="_blank">
                        <Download className="w-4 h-4 mr-2" />
                        Informe ESG y Huella de Carbono
                      </a>
                    </Button>
                    <Button variant="outline" size="sm" asChild className="justify-start">
                      <a href="/prueba/07-reporte-evaluacion.pdf" target="_blank">
                        <Download className="w-4 h-4 mr-2" />
                        Reporte de Evaluación (Score 88pts)
                      </a>
                    </Button>
                    <Button variant="outline" size="sm" asChild className="justify-start">
                      <a href="/prueba/04-certificado-iso-auditoria.pdf" target="_blank">
                        <Download className="w-4 h-4 mr-2" />
                        Certificado ISO Auditoría
                      </a>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <h3 className="text-2xl font-bold text-center mb-8">8 Tipos de Informes Disponibles</h3>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: Award,
                  title: "Certificado REP Oficial",
                  description: "Acreditación oficial Ley 20.920 con timbre MMA, QR, NFC y blockchain",
                  file: "01-certificado-rep-oficial.pdf",
                  color: "text-primary"
                },
                {
                  icon: Building2,
                  title: "Certificado Bono Verde",
                  description: "Green Bond Certificate validado ICMA para proyectos sostenibles",
                  file: "02-certificado-bono-verde.pdf",
                  color: "text-chart-1"
                },
                {
                  icon: Leaf,
                  title: "Informe ESG",
                  description: "Reporte completo de métricas ESG con huella de carbono y Copper Mark",
                  file: "03-informe-esg-huella-carbono.pdf",
                  color: "text-chart-2"
                },
                {
                  icon: Shield,
                  title: "Certificado ISO",
                  description: "Conformidad ISO 9001/14001 con auditorías y plan de mejora",
                  file: "04-certificado-iso-auditoria.pdf",
                  color: "text-chart-3"
                },
                {
                  icon: PackageCheck,
                  title: "Certificado Embalaje",
                  description: "Validación de packaging con composición, reciclabilidad y peso",
                  file: "05-certificado-embalaje.pdf",
                  color: "text-primary"
                },
                {
                  icon: QrCode,
                  title: "Sello SICREP",
                  description: "Etiquetas adhesivas oficiales con QR en 3 tamaños",
                  file: "06a-sello-sicrep-pequeno.pdf",
                  color: "text-chart-2"
                },
                {
                  icon: FileText,
                  title: "Hoja de Sellos",
                  description: "Planilla múltiple con 30 sellos por hoja A4",
                  file: "06b-sello-sicrep-mediano.pdf",
                  color: "text-chart-1"
                },
                {
                  icon: FileCheck,
                  title: "Reporte Evaluación",
                  description: "Informe técnico detallado con scores, análisis y recomendaciones",
                  file: "07-reporte-evaluacion.pdf",
                  color: "text-chart-3"
                }
              ].map((report, idx) => (
                <Card key={idx} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <report.icon className={`w-10 h-10 ${report.color} mb-2`} />
                    <CardTitle className="text-base">{report.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground mb-3">{report.description}</p>
                    <Button variant="outline" size="sm" className="w-full" asChild>
                      <a href={`/prueba/${report.file}`} target="_blank" rel="noopener noreferrer">
                        <Download className="w-3 h-3 mr-2" />
                        Ver Ejemplo
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16">
        <Card className="bg-gradient-to-br from-primary/20 via-chart-2/15 to-chart-3/15 border-primary">
          <CardContent className="p-12 text-center">
            <h2 className="text-3xl font-bold mb-4">Comienza tu Acreditación Hoy</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Únete a las empresas que ya están certificadas y cumpliendo con la Ley 20.920.
              Sistema completo de acreditación REP con trazabilidad blockchain y métricas ESG.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link href="/solicitar-certificacion">
                <Button size="lg" className="text-lg px-8">
                  Solicitar Acreditación
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link href="/auto-evaluacion">
                <Button size="lg" variant="outline" className="text-lg px-8">
                  Auto-Evaluación Gratuita
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="secondary" className="text-lg px-8">
                  Acceder al Sistema
                </Button>
              </Link>
            </div>
            <div className="grid gap-4 md:grid-cols-3 mt-12 text-left">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-chart-2 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold mb-1">15 UF Acreditación Inicial</h4>
                  <p className="text-sm text-muted-foreground">Pago único por certificado</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-chart-2 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold mb-1">5 UF/mes Plataforma</h4>
                  <p className="text-sm text-muted-foreground">Trazabilidad y reportes ilimitados</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-chart-2 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold mb-1">Soporte 24/7</h4>
                  <p className="text-sm text-muted-foreground">Equipo técnico especializado</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <footer className="border-t py-8">
        <div className="max-w-7xl mx-auto px-6 text-center text-sm text-muted-foreground">
          <p className="font-semibold mb-2">SICREP - Sistema Integral de Acreditación REP</p>
          <p>Ley 20.920 - República de Chile</p>
          <p className="mt-2">Especializado en Industria Minera y Energía</p>
          <p className="mt-4">Trazabilidad NFC + Blockchain • Métricas ESG • Copper Mark</p>
        </div>
      </footer>
    </div>
  );
}

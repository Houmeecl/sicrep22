import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { Link } from "wouter";

export default function Presentacion() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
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

      {/* Funcionalidades Principales */}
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

        {/* Características Técnicas */}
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

      {/* Roles y Permisos */}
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

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Award className="w-8 h-8 text-chart-3" />
                    <div>
                      <CardTitle>Certificador CPS</CardTitle>
                      <CardDescription>Acreditación de Productos y Servicios</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Dashboard CPS con sistemas certificables</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Gestión del catálogo CPS</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Acreditación de embalajes específicos</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="empresariales" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <PackageCheck className="w-8 h-8 text-primary" />
                    <div>
                      <CardTitle>Proveedor Acreditado</CardTitle>
                      <CardDescription>Empresas proveedoras de embalajes</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Dashboard de proveedor con sus acreditaciones</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Gestión de despachos propios (filtrado por RUT)</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Validación de QR de sus productos</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Descarga de certificados y reportes</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Building2 className="w-8 h-8 text-chart-2" />
                    <div>
                      <CardTitle>Cliente Minería / Energía</CardTitle>
                      <CardDescription>Consumidores industriales de embalajes</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Dashboard industrial con despachos recibidos</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Métricas ESG de su operación (Copper Mark)</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Directorio de proveedores acreditados</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Validación QR/NFC de embalajes recibidos</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Leaf className="w-8 h-8 text-chart-1" />
                    <div>
                      <CardTitle>Sustentabilidad Empresas</CardTitle>
                      <CardDescription>Gerentes de sustentabilidad corporativa</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Dashboard de sustentabilidad con KPIs ESG</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Reportes de huella de carbono y agua</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Alineación con ODS y estándares internacionales</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="operativos" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Wrench className="w-8 h-8 text-primary" />
                    <div>
                      <CardTitle>Técnico</CardTitle>
                      <CardDescription>Soporte técnico y operaciones</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Dashboard técnico con tareas asignadas</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Validación QR/NFC en terreno</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Evaluaciones técnicas</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Eye className="w-8 h-8 text-chart-2" />
                    <div>
                      <CardTitle>Inspector</CardTitle>
                      <CardDescription>Inspección en terreno y validación</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Dashboard de inspección con rondas programadas</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Acreditaciones para inspección en campo</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Trazabilidad NFC con dispositivo móvil</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Users className="w-8 h-8 text-chart-3" />
                    <div>
                      <CardTitle>Supervisor</CardTitle>
                      <CardDescription>Supervisión de equipos operativos</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Supervisión de técnicos e inspectores</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Validación de trabajos en terreno</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Escalamiento de incidencias</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Users className="w-8 h-8 text-chart-1" />
                    <div>
                      <CardTitle>Coordinador</CardTitle>
                      <CardDescription>Coordinación inter-áreas</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Coordinación entre equipos de evaluación</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Seguimiento de acreditaciones asignadas</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Gestión de calendarios y plazos</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Shield className="w-8 h-8 text-primary" />
                    <div>
                      <CardTitle>Comité REP</CardTitle>
                      <CardDescription>Comité de aprobación final</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Aprobación final de acreditaciones</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Revisión de casos especiales</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-chart-2 mt-0.5" />
                      <span>Decisiones sobre apelaciones</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Flujo de Acreditación */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Flujo de Acreditación en 10 Fases</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Proceso completo desde solicitud inicial hasta monitoreo continuo
          </p>
        </div>

        <div className="space-y-6">
          {[
            {
              phase: 1,
              name: "Solicitud Inicial",
              sla: "Inmediato",
              responsible: "Sistema",
              description: "Empresa solicita acreditación completando formulario público con datos legales y documentación (e-RUT, Certificado RETC, Certificado SMA). Carga opcional de documentos.",
              deliverables: "Solicitud registrada, documentos cargados (opcional)"
            },
            {
              phase: 2,
              name: "Revisión Documental",
              sla: "3 días hábiles",
              responsible: "Admin / Evaluador",
              description: "Verificación de completitud y validez de documentación legal. Aprobación o rechazo de solicitud. Si se aprueba, se crea automáticamente: provider + user + certification.",
              deliverables: "Solicitud aprobada/rechazada, credenciales temporales enviadas por email (Resend)"
            },
            {
              phase: 3,
              name: "Evaluación Preliminar (40 pts Documentales)",
              sla: "5 días hábiles",
              responsible: "Evaluador",
              description: "Evaluación documental según checklist oficial: POE información a clientes (4pts CRÍTICO), POE manejo de embalajes (3pts), POE retorno de embalajes (3pts), Plan de gestión REP (5pts), etc. Total: 40 puntos.",
              deliverables: "Score documental, observaciones, decisión (APROBAR/RECHAZAR/CON OBSERVACIONES)"
            },
            {
              phase: 4,
              name: "Visita en Terreno (40 pts Operativos)",
              sla: "7 días hábiles",
              responsible: "Inspector / Auditor",
              description: "Inspección en terreno de instalaciones y procesos operativos. Evaluación según checklist: almacenamiento (8pts), registros (8pts), capacitación personal (6pts), trazabilidad (6pts), segregación (6pts), limpieza (6pts).",
              deliverables: "Score operativo, informe de inspección con fotos, recomendaciones"
            },
            {
              phase: 5,
              name: "Análisis de Cumplimiento (100 pts Total)",
              sla: "3 días hábiles",
              responsible: "Analista",
              description: "Consolidación de puntajes: Documental (40 pts) + Operativo (40 pts) + Valor Agregado (20 pts). Categorización: Verde (>=85pts), Amarillo (70-84pts), Rojo (<70pts).",
              deliverables: "Reporte consolidado de evaluación con score total y categorización"
            },
            {
              phase: 6,
              name: "Dictamen Técnico",
              sla: "2 días hábiles",
              responsible: "Auditor / CPS",
              description: "Emisión de dictamen técnico final. Revisión de toda la documentación, scores y conformidades. Decisión final sobre aprobación de certificado.",
              deliverables: "Dictamen técnico firmado con recomendación final"
            },
            {
              phase: 7,
              name: "Aprobación Comité",
              sla: "5 días hábiles",
              responsible: "Comité de Evaluación",
              description: "Revisión por comité multidisciplinario. Aprobación final de acreditación. Puede requerir información adicional o solicitar correcciones.",
              deliverables: "Acta de comité con aprobación/rechazo/solicitud de información"
            },
            {
              phase: 8,
              name: "Emisión Certificado",
              sla: "2 días hábiles",
              responsible: "Sistema / Admin",
              description: "Generación automática de Certificado Oficial REP en PDF con: timbre MMA, código QR único, código NFC, hash blockchain, alineación ODS, firma digital cuando disponible. Vigencia: 12 meses.",
              deliverables: "Certificado Oficial REP descargable (PDF), notificación al proveedor"
            },
            {
              phase: 9,
              name: "Publicación",
              sla: "1 día hábil",
              responsible: "Sistema",
              description: "Publicación en directorio público de proveedores acreditados. Sincronización automática con HubSpot (CRM) creando: empresa, contacto y deal. Registro inmutable en blockchain (Polygon Mumbai).",
              deliverables: "Proveedor visible en directorio público, transacción blockchain confirmada"
            },
            {
              phase: 10,
              name: "Seguimiento y Monitoreo Continuo",
              sla: "12 meses",
              responsible: "Supervisor / Coordinador",
              description: "Monitoreo continuo durante vigencia del certificado. Seguimiento de despachos, validación de QR/NFC, alertas de vencimiento (30 días antes), renovación anual.",
              deliverables: "Reportes mensuales, alertas de renovación, métricas de uso"
            }
          ].map((item, idx) => (
            <Card key={idx} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground text-xl font-bold">
                      {item.phase}
                    </div>
                    <div>
                      <CardTitle className="text-xl">{item.name}</CardTitle>
                      <CardDescription className="flex gap-4 mt-1">
                        <Badge variant="outline">SLA: {item.sla}</Badge>
                        <Badge variant="secondary">Responsable: {item.responsible}</Badge>
                      </CardDescription>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">
                  {item.description}
                </p>
                <div className="bg-muted/50 rounded-lg p-3">
                  <h5 className="text-xs font-semibold text-muted-foreground mb-1">Entregables:</h5>
                  <p className="text-sm">{item.deliverables}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="mt-8 bg-gradient-to-br from-primary/10 to-chart-2/10">
          <CardContent className="p-8 text-center">
            <h3 className="text-2xl font-bold mb-4">Sistema de Puntuación: 100 Puntos</h3>
            <div className="grid gap-6 md:grid-cols-3 mb-6">
              <div className="p-6 bg-background/80 backdrop-blur-sm rounded-lg">
                <div className="text-5xl font-bold text-primary mb-2">40 pts</div>
                <div className="font-medium text-lg mb-2">Documentales</div>
                <div className="text-sm text-muted-foreground">POE, Plan REP, Registros</div>
              </div>
              <div className="p-6 bg-background/80 backdrop-blur-sm rounded-lg">
                <div className="text-5xl font-bold text-chart-2 mb-2">40 pts</div>
                <div className="font-medium text-lg mb-2">Operativos</div>
                <div className="text-sm text-muted-foreground">Almacenamiento, Trazabilidad</div>
              </div>
              <div className="p-6 bg-background/80 backdrop-blur-sm rounded-lg">
                <div className="text-5xl font-bold text-chart-3 mb-2">20 pts</div>
                <div className="font-medium text-lg mb-2">Valor Agregado</div>
                <div className="text-sm text-muted-foreground">ESG, Innovación, Copper Mark</div>
              </div>
            </div>
            <div className="flex justify-center gap-4 text-sm">
              <Badge variant="default" className="bg-chart-2 text-lg py-2 px-4">
                Verde: ≥ 85 pts
              </Badge>
              <Badge variant="default" className="bg-chart-3 text-lg py-2 px-4">
                Amarillo: 70-84 pts
              </Badge>
              <Badge variant="destructive" className="text-lg py-2 px-4">
                Rojo: &lt; 70 pts
              </Badge>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Casos de Uso e Informes */}
      <section className="bg-muted/30 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Casos de Uso e Informes</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              Ejemplos reales de uso de la plataforma y documentos generados
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-2 mb-12">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <Building2 className="w-12 h-12 text-primary mb-3" />
                <CardTitle className="text-2xl">Caso: Proveedor de Embalajes para Minería</CardTitle>
                <CardDescription className="text-base">Empresa proveedora de cajas de cartón acreditadas</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted/50 rounded-lg p-4">
                  <h4 className="font-semibold mb-2">Perfil (ejemplo ilustrativo)</h4>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>• Empresa: Envases del Norte S.A.</li>
                    <li>• RUT: 76.543.210-K</li>
                    <li>• Productos: Cajas de cartón, film stretch, pallets</li>
                    <li>• Clientes: BHP, Codelco, Anglo American</li>
                    <li>• Volumen: 245 kg/año embalajes</li>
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
                      <span>Solicita acreditación completando formulario con datos legales y documentos</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold text-primary">2.</span>
                      <span>Admin revisa solicitud y aprueba. Sistema crea automáticamente cuenta de usuario y acreditación inicial.</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold text-primary">3.</span>
                      <span>Recibe credenciales temporales por email (Resend) y accede a su dashboard de proveedor</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold text-primary">4.</span>
                      <span>Evaluador revisa documentación (40 pts) e inspector visita terreno (40 pts). Total: 88 pts = Verde</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold text-primary">5.</span>
                      <span>Comité aprueba acreditación. Sistema genera Certificado Oficial REP con QR y registra en blockchain</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold text-primary">6.</span>
                      <span>Proveedor descarga certificado, etiquetas QR, y comienza a despachar con códigos de trazabilidad</span>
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
                    <li>• Empresa: BHP Escondida</li>
                    <li>• Sector: Minería de cobre</li>
                    <li>• Objetivo: Cumplir con Copper Mark 2026</li>
                    <li>• Requisito: Proveedores acreditados REP</li>
                    <li>• Despachos recibidos: 1,200 al año</li>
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

          {/* Tipos de Informes */}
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

      {/* CTA Final */}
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

      {/* Footer */}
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

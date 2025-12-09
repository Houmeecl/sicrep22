'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card"
import { Badge } from "@/app/components/ui/badge"
import { Button } from "@/app/components/ui/button"
import { Progress } from "@/app/components/ui/progress"
import { useQuery } from "@tanstack/react-query"
import { motion } from "framer-motion"
import {
  Package,
  FileText,
  Upload,
  CheckCircle2,
  Clock,
  AlertTriangle,
  TrendingUp,
  Award,
  Calendar,
  BarChart3,
  ArrowRight,
  Plus
} from "lucide-react"
import Link from "next/link"

export function ProveedorDashboard() {
  const { data: apiStats, isLoading } = useQuery({
    queryKey: ["/api/dashboard/provider-stats"],
    refetchInterval: 30000, // Refresh every 30 seconds
  })

  const stats = {
    certifications: apiStats?.certifications || 3,
    activeCertifications: apiStats?.activeCertifications || 2,
    pendingDocuments: 5, // TODO: Add to API
    completedDocuments: 12, // TODO: Add to API
    esgScore: apiStats?.esgScore || 72,
    nextDeadline: "2025-12-15", // TODO: Calculate from API
  }

  // Use API data or fallback to mock data
  const certifications = apiStats?.recentCertifications?.length > 0
    ? apiStats.recentCertifications
    : [
        {
          id: "1",
          code: "SICREP-CERT-2025-001",
          status: "revision_documental",
          progress: 45,
          createdAt: "2025-11-01",
          module: "packaging",
          currentPhase: "revision_documental"
        },
        {
          id: "2",
          code: "SICREP-CERT-2025-002",
          status: "evaluacion_preliminar",
          progress: 65,
          createdAt: "2025-10-15",
          module: "rep",
          currentPhase: "evaluacion_preliminar"
        },
      ]

  const pendingDocuments = [
    { name: "Declaración jurada peso anual", dueDate: "2025-12-15", priority: "high" },
    { name: "Ficha técnica embalaje", dueDate: "2025-12-18", priority: "medium" },
    { name: "Certificado reciclabilidad", dueDate: "2025-12-20", priority: "medium" },
  ]

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      draft: "Borrador",
      solicitud_inicial: "Solicitud Inicial",
      revision_documental: "Revisión Documental",
      evaluacion_preliminar: "Evaluación Preliminar",
      emision_certificado: "Emisión Certificado",
      publicacion: "Publicado",
    }
    return labels[status] || status
  }

  const getStatusColor = (status: string) => {
    if (status === "publicacion") return "bg-green-500"
    if (status === "emision_certificado") return "bg-blue-500"
    if (status === "draft") return "bg-gray-500"
    return "bg-amber-500"
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Mi Panel de Proveedor</h1>
          <p className="text-muted-foreground mt-1">
            Gestiona tus certificaciones y documentos
          </p>
        </div>
        <Button asChild className="gap-2">
          <Link href="/certifications/new">
            <Plus className="w-4 h-4" />
            Nueva Acreditación
          </Link>
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-2 hover:border-primary/50 transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Certificaciones</CardTitle>
            <Award className="w-4 h-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.certifications}</div>
            <p className="text-xs text-muted-foreground">
              {stats.activeCertifications} activas
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-primary/50 transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Documentos Pendientes</CardTitle>
            <Clock className="w-4 h-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingDocuments}</div>
            <p className="text-xs text-muted-foreground">
              {stats.completedDocuments} completados
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-primary/50 transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Score ESG</CardTitle>
            <TrendingUp className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.esgScore}</div>
            <p className="text-xs text-muted-foreground">
              +5 vs mes anterior
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-primary/50 transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Próxima Entrega</CardTitle>
            <Calendar className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Date(stats.nextDeadline).toLocaleDateString('es-CL', { day: '2-digit', month: 'short' })}
            </div>
            <p className="text-xs text-muted-foreground">
              En 3 días
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Mis Certificaciones */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="border-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-emerald-600" />
                    Mis Certificaciones
                  </CardTitle>
                  <CardDescription>Estado actual de tus acreditaciones</CardDescription>
                </div>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/certifications">
                    Ver todas
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {certifications.map((cert, idx) => (
                <motion.div
                  key={cert.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="p-4 rounded-lg border-2 hover:border-primary/50 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-500/10">
                        <Award className="w-6 h-6 text-emerald-600" />
                      </div>
                      <div>
                        <div className="font-semibold">{cert.code}</div>
                        <div className="text-xs text-muted-foreground">
                          Creado: {new Date(cert.createdAt).toLocaleDateString('es-CL')}
                        </div>
                      </div>
                    </div>
                    <Badge className={`${getStatusColor(cert.status)} text-white`}>
                      {getStatusLabel(cert.status)}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Progreso</span>
                      <span className="font-semibold">{cert.progress}%</span>
                    </div>
                    <Progress value={cert.progress} className="h-2" />
                  </div>
                </motion.div>
              ))}
            </CardContent>
          </Card>

          {/* Acciones Rápidas */}
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                Acciones Rápidas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                  <Link href="/shipments/new">
                    <Package className="w-5 h-5" />
                    <span className="text-sm">Nuevo Despacho</span>
                  </Link>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                  <Link href="/documents">
                    <FileText className="w-5 h-5" />
                    <span className="text-sm">Mis Documentos</span>
                  </Link>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                  <Link href="/esg">
                    <TrendingUp className="w-5 h-5" />
                    <span className="text-sm">Score ESG</span>
                  </Link>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                  <Link href="/reports">
                    <BarChart3 className="w-5 h-5" />
                    <span className="text-sm">Reportes</span>
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - Documentos Pendientes */}
        <div className="space-y-4">
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-amber-600" />
                Documentos Pendientes
              </CardTitle>
              <CardDescription>Documentos por subir</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {pendingDocuments.map((doc, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="p-3 rounded-lg border hover:border-amber-500/50 transition-all cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 ${
                      doc.priority === 'high'
                        ? 'text-red-600'
                        : 'text-amber-600'
                    }`}>
                      {doc.priority === 'high' ? (
                        <AlertTriangle className="w-5 h-5" />
                      ) : (
                        <Clock className="w-5 h-5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm">{doc.name}</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Vence: {new Date(doc.dueDate).toLocaleDateString('es-CL')}
                      </div>
                    </div>
                  </div>
                  <Button size="sm" className="w-full mt-3" variant="outline">
                    <Upload className="w-3 h-3 mr-2" />
                    Subir Documento
                  </Button>
                </motion.div>
              ))}
            </CardContent>
          </Card>

          {/* Ayuda */}
          <Card className="border-2 bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
            <CardHeader>
              <CardTitle className="text-blue-900 dark:text-blue-100 text-lg">
                ¿Necesitas Ayuda?
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Estamos aquí para ayudarte con tu proceso de certificación
              </p>
              <Button className="w-full" variant="outline">
                Contactar Soporte
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

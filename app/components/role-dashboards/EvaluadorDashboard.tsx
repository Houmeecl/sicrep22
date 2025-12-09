'use client'

import { useQuery } from "@tanstack/react-query"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card"
import { Badge } from "@/app/components/ui/badge"
import { Button } from "@/app/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs"
import { motion } from "framer-motion"
import {
  FileCheck,
  ClipboardCheck,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Calendar,
  Users,
  TrendingUp,
  Eye,
  MessageSquare
} from "lucide-react"
import Link from "next/link"

export function EvaluadorDashboard() {
  const { data: apiStats, isLoading } = useQuery({
    queryKey: ["/api/dashboard/evaluator-stats"],
    refetchInterval: 30000, // Refresh every 30 seconds
  })

  const stats = {
    assignedCertifications: apiStats?.assignedCertifications || 12,
    pendingReviews: apiStats?.pendingReviews || 5,
    completedThisMonth: apiStats?.completedThisMonth || 8,
    averageReviewTime: apiStats?.averageReviewTime || 3.5,
  }

  // Use API data or fallback to mock data
  const assignedTasks = apiStats?.assignedTasks || [
    {
      id: "1",
      code: "SICREP-CERT-2025-045",
      provider: "Empresa ABC S.A.",
      phase: "revision_documental",
      priority: "high",
      dueDate: "2025-12-16",
      documentsTotal: 8,
      documentsReviewed: 3,
    },
    {
      id: "2",
      code: "SICREP-CERT-2025-046",
      provider: "Industrias XYZ Ltda.",
      phase: "evaluacion_preliminar",
      priority: "medium",
      dueDate: "2025-12-18",
      documentsTotal: 6,
      documentsReviewed: 6,
    },
    {
      id: "3",
      code: "SICREP-CERT-2025-047",
      provider: "Proveedor Local 123",
      phase: "revision_documental",
      priority: "low",
      dueDate: "2025-12-20",
      documentsTotal: 5,
      documentsReviewed: 0,
    },
  ]

  const recentDecisions = [
    { cert: "SICREP-CERT-2025-042", decision: "approved", date: "2025-12-10" },
    { cert: "SICREP-CERT-2025-043", decision: "rejected", date: "2025-12-09" },
    { cert: "SICREP-CERT-2025-044", decision: "approved", date: "2025-12-08" },
  ]

  const getPriorityColor = (priority: string) => {
    if (priority === "high") return "text-red-600 bg-red-50 border-red-200"
    if (priority === "medium") return "text-amber-600 bg-amber-50 border-amber-200"
    return "text-blue-600 bg-blue-50 border-blue-200"
  }

  const getPriorityIcon = (priority: string) => {
    if (priority === "high") return <AlertTriangle className="w-3 h-3" />
    if (priority === "medium") return <Clock className="w-3 h-3" />
    return <CheckCircle2 className="w-3 h-3" />
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Panel de Evaluador</h1>
        <p className="text-muted-foreground mt-1">
          Gestiona tus evaluaciones y revisiones pendientes
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-2 hover:border-primary/50 transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Asignadas</CardTitle>
            <FileCheck className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.assignedCertifications}</div>
            <p className="text-xs text-muted-foreground">
              En proceso
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-primary/50 transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
            <Clock className="w-4 h-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingReviews}</div>
            <p className="text-xs text-muted-foreground">
              Requieren revisión
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-primary/50 transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completadas</CardTitle>
            <CheckCircle2 className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completedThisMonth}</div>
            <p className="text-xs text-muted-foreground">
              Este mes
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-primary/50 transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tiempo Promedio</CardTitle>
            <TrendingUp className="w-4 h-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.averageReviewTime} días</div>
            <p className="text-xs text-muted-foreground">
              Por revisión
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending" className="gap-2">
            <Clock className="w-4 h-4" />
            Pendientes ({stats.pendingReviews})
          </TabsTrigger>
          <TabsTrigger value="in-progress" className="gap-2">
            <FileCheck className="w-4 h-4" />
            En Progreso
          </TabsTrigger>
          <TabsTrigger value="completed" className="gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Completadas
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          <div className="grid gap-4">
            {assignedTasks.map((task, idx) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card className="border-2 hover:border-primary/50 hover:shadow-lg transition-all cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-blue-500/10">
                          <FileCheck className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold">{task.code}</h3>
                            <Badge variant="outline" className={getPriorityColor(task.priority)}>
                              {getPriorityIcon(task.priority)}
                              <span className="ml-1">{task.priority}</span>
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            Proveedor: {task.provider}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              Vence: {new Date(task.dueDate).toLocaleDateString('es-CL')}
                            </div>
                            <div className="flex items-center gap-1">
                              <ClipboardCheck className="w-3 h-3" />
                              Documentos: {task.documentsReviewed}/{task.documentsTotal}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" asChild>
                          <Link href={`/evaluaciones/${task.id}`}>
                            <Eye className="w-4 h-4 mr-2" />
                            Revisar
                          </Link>
                        </Button>
                        <Button size="sm" asChild>
                          <Link href={`/evaluaciones/${task.id}/evaluate`}>
                            <CheckCircle2 className="w-4 h-4 mr-2" />
                            Evaluar
                          </Link>
                        </Button>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Progreso de revisión</span>
                        <span className="font-semibold">
                          {Math.round((task.documentsReviewed / task.documentsTotal) * 100)}%
                        </span>
                      </div>
                      <div className="h-2 bg-secondary rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600 transition-all"
                          style={{ width: `${(task.documentsReviewed / task.documentsTotal) * 100}%` }}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="in-progress">
          <Card>
            <CardContent className="p-12 text-center">
              <FileCheck className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                No hay evaluaciones en progreso en este momento
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Decisiones Recientes</CardTitle>
              <CardDescription>Últimas evaluaciones completadas</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentDecisions.map((decision, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-4 rounded-lg border hover:border-primary/50 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      {decision.decision === "approved" ? (
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600" />
                      )}
                      <div>
                        <div className="font-medium">{decision.cert}</div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(decision.date).toLocaleDateString('es-CL')}
                        </div>
                      </div>
                    </div>
                    <Badge variant={decision.decision === "approved" ? "default" : "destructive"}>
                      {decision.decision === "approved" ? "Aprobado" : "Rechazado"}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quick Stats */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              Proveedores Activos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-2">24</div>
            <p className="text-sm text-muted-foreground">
              En proceso de certificación
            </p>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-purple-600" />
              Comentarios Pendientes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-2">7</div>
            <p className="text-sm text-muted-foreground">
              Requieren respuesta
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

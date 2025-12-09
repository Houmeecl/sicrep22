'use client'

import { useAuth } from '@/app/lib/auth'
import { AdminDashboard } from './AdminDashboard'
import { EvaluadorDashboard } from './EvaluadorDashboard'
import { ProveedorDashboard } from './ProveedorDashboard'
import { EnhancedDashboardStats } from '../EnhancedDashboardStats'

/**
 * Router que muestra el dashboard apropiado según el rol del usuario
 */
export function RoleDashboardRouter() {
  const { user } = useAuth()

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Cargando...</p>
      </div>
    )
  }

  // Admin roles - dashboard completo con estadísticas
  if (
    user.role === 'super_admin' ||
    user.role === 'admin' ||
    user.role === 'gerente_general' ||
    user.role === 'manager_operaciones'
  ) {
    return <AdminDashboard />
  }

  // Evaluadores - dashboard de evaluación
  if (
    user.role === 'evaluador' ||
    user.role === 'auditor' ||
    user.role === 'auditor_interno' ||
    user.role === 'inspector' ||
    user.role === 'supervisor'
  ) {
    return <EvaluadorDashboard />
  }

  // Proveedores - dashboard de proveedor
  if (user.role === 'proveedor') {
    return <ProveedorDashboard />
  }

  // Comité - vista de certificaciones pendientes
  if (user.role === 'comite') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Panel de Comité</h1>
          <p className="text-muted-foreground mt-1">
            Certificaciones pendientes de aprobación
          </p>
        </div>
        <EnhancedDashboardStats />
      </div>
    )
  }

  // Analista - dashboard con métricas
  if (user.role === 'analista' || user.role === 'monitoreo') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Panel de Análisis</h1>
          <p className="text-muted-foreground mt-1">
            Métricas y reportes del sistema
          </p>
        </div>
        <EnhancedDashboardStats />
      </div>
    )
  }

  // Roles técnicos y soporte
  if (
    user.role === 'cps' ||
    user.role === 'coordinador' ||
    user.role === 'tecnico'
  ) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Panel de {user.role === 'cps' ? 'CPS' : user.role === 'coordinador' ? 'Coordinación' : 'Técnico'}
          </h1>
          <p className="text-muted-foreground mt-1">
            Gestión operativa del sistema
          </p>
        </div>
        <EnhancedDashboardStats />
      </div>
    )
  }

  // Empresas mineras
  if (user.role === 'sustentabilidad_empresas') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Portal de Proveedores</h1>
          <p className="text-muted-foreground mt-1">
            Consulta de proveedores certificados
          </p>
        </div>
        <EnhancedDashboardStats />
      </div>
    )
  }

  // Viewer - solo lectura
  if (user.role === 'viewer') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Panel de Visualización</h1>
          <p className="text-muted-foreground mt-1">
            Vista general del sistema (solo lectura)
          </p>
        </div>
        <EnhancedDashboardStats />
      </div>
    )
  }

  // Fallback - dashboard genérico
  return <EnhancedDashboardStats />
}

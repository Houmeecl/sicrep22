'use client'

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card"
import { Badge } from "@/app/components/ui/badge"
import { Button } from "@/app/components/ui/button"
import { Input } from "@/app/components/ui/input"
import { Label } from "@/app/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/app/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs"
import {
  Shield,
  User,
  Users,
  CheckCircle2,
  XCircle,
  Edit,
  Trash2,
  Plus,
  Search,
  AlertTriangle,
  ChevronDown
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

// Role definitions matching permissions.ts
const ROLE_NAMES: Record<string, string> = {
  super_admin: "Super Administrador",
  admin: "Administrador",
  gerente_general: "Gerente General",
  manager_operaciones: "Manager de Operaciones",
  cps: "Gestor CPS",
  evaluador: "Evaluador",
  auditor: "Auditor Externo",
  auditor_interno: "Auditor Interno",
  comite: "Miembro Comité",
  proveedor: "Proveedor",
  sustentabilidad_empresas: "Empresa Minera",
  analista: "Analista",
  viewer: "Visualizador",
  monitoreo: "Monitoreo",
  coordinador: "Coordinador",
  tecnico: "Técnico",
  inspector: "Inspector",
  supervisor: "Supervisor",
}

const ROLE_DESCRIPTIONS: Record<string, string> = {
  super_admin: "Acceso total al sistema y gestión de roles",
  admin: "Administración general sin gestión de roles",
  gerente_general: "Visión estratégica y aprobaciones finales",
  manager_operaciones: "Gestión diaria de operaciones",
  cps: "Gestión del catálogo de productos y servicios",
  evaluador: "Revisión documental y evaluaciones técnicas",
  auditor: "Auditorías externas y dictámenes técnicos",
  auditor_interno: "Auditoría del sistema SICREP",
  comite: "Participación en comité de certificación",
  proveedor: "Proveedor local con acceso a sus certificaciones",
  sustentabilidad_empresas: "Empresa minera consultando proveedores",
  analista: "Análisis de datos y generación de reportes",
  viewer: "Solo lectura de información general",
  monitoreo: "Seguimiento y monitoreo continuo",
  coordinador: "Coordinación de evaluaciones y visitas",
  tecnico: "Soporte técnico y mantenimiento del sistema",
  inspector: "Inspecciones en terreno",
  supervisor: "Supervisión de evaluadores e inspectores",
}

const ROLE_HIERARCHY: Record<string, number> = {
  super_admin: 100,
  admin: 90,
  gerente_general: 85,
  manager_operaciones: 80,
  auditor_interno: 75,
  supervisor: 70,
  auditor: 65,
  comite: 60,
  evaluador: 55,
  coordinador: 50,
  cps: 45,
  inspector: 40,
  tecnico: 35,
  analista: 30,
  monitoreo: 25,
  sustentabilidad_empresas: 20,
  viewer: 15,
  proveedor: 10,
}

const ROLE_COLORS: Record<string, string> = {
  super_admin: "bg-red-500",
  admin: "bg-orange-500",
  gerente_general: "bg-purple-500",
  manager_operaciones: "bg-blue-500",
  auditor_interno: "bg-indigo-500",
  supervisor: "bg-violet-500",
  auditor: "bg-cyan-500",
  comite: "bg-teal-500",
  evaluador: "bg-emerald-500",
  coordinador: "bg-green-500",
  cps: "bg-lime-500",
  inspector: "bg-yellow-500",
  tecnico: "bg-amber-500",
  analista: "bg-pink-500",
  monitoreo: "bg-rose-500",
  sustentabilidad_empresas: "bg-fuchsia-500",
  viewer: "bg-gray-500",
  proveedor: "bg-slate-500",
}

interface User {
  id: string
  username: string
  email: string
  fullName: string
  role: string
  active: boolean
  createdAt: string
}

interface Permission {
  name: string
  description: string
  category: string
}

export function RoleManagementPanel() {
  const queryClient = useQueryClient()
  const [selectedRole, setSelectedRole] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [selectedNewRole, setSelectedNewRole] = useState<string>("")
  const [page, setPage] = useState(1)

  // Fetch users from API
  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ["/api/users", { search: searchTerm, page, limit: 50 }],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "50",
        ...(searchTerm && { search: searchTerm }),
      })
      const response = await fetch(`/api/users?${params}`)
      if (!response.ok) throw new Error("Failed to fetch users")
      return response.json()
    },
  })

  const users = usersData?.users || []
  const pagination = usersData?.pagination

  // Mutation for updating user role
  const updateRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      const response = await fetch(`/api/users/${userId}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      })
      if (!response.ok) throw new Error("Failed to update role")
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] })
      setIsEditDialogOpen(false)
    },
  })

  // Mutation for activating/deactivating user
  const toggleActiveMutation = useMutation({
    mutationFn: async ({ userId, active }: { userId: string; active: boolean }) => {
      const response = await fetch(`/api/users/${userId}/activate`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active }),
      })
      if (!response.ok) throw new Error("Failed to update user status")
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] })
    },
  })

  // Mutation for deleting user
  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await fetch(`/api/users/${userId}`, {
        method: "DELETE",
      })
      if (!response.ok) throw new Error("Failed to delete user")
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] })
    },
  })

  const rolePermissions: Record<string, string[]> = {
    super_admin: [
      "users:manage", "roles:manage", "certifications:manage", "providers:manage",
      "documents:manage", "esg:manage", "reports:manage", "system:admin"
    ],
    admin: [
      "users:manage", "certifications:manage", "providers:manage",
      "documents:manage", "esg:manage", "reports:generate"
    ],
    evaluador: [
      "certifications:read", "certifications:update", "documents:review",
      "evaluations:create", "providers:read"
    ],
    proveedor: [
      "certifications:read", "documents:upload", "shipments:create",
      "dashboard:view"
    ],
  }

  const getRoleBadgeColor = (role: string) => {
    return ROLE_COLORS[role] || "bg-gray-500"
  }

  const handleEditUser = (user: User) => {
    setSelectedUser(user)
    setSelectedNewRole(user.role)
    setIsEditDialogOpen(true)
  }

  const handleUpdateRole = () => {
    if (selectedUser && selectedNewRole) {
      updateRoleMutation.mutate({ userId: selectedUser.id, role: selectedNewRole })
    }
  }

  const handleToggleActive = (userId: string, active: boolean) => {
    toggleActiveMutation.mutate({ userId, active })
  }

  const handleDeleteUser = (userId: string) => {
    if (confirm("¿Estás seguro de que quieres eliminar este usuario?")) {
      deleteUserMutation.mutate(userId)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Shield className="w-8 h-8 text-primary" />
            Gestión de Roles y Permisos
          </h2>
          <p className="text-muted-foreground mt-2">
            Control de acceso basado en roles (RBAC) para el sistema SICREP
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="w-4 h-4" />
          Nuevo Usuario
        </Button>
      </div>

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="users" className="gap-2">
            <Users className="w-4 h-4" />
            Usuarios ({pagination?.total || 0})
          </TabsTrigger>
          <TabsTrigger value="roles" className="gap-2">
            <Shield className="w-4 h-4" />
            Roles ({Object.keys(ROLE_NAMES).length})
          </TabsTrigger>
          <TabsTrigger value="permissions" className="gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Permisos
          </TabsTrigger>
        </TabsList>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Usuarios del Sistema</CardTitle>
                  <CardDescription>
                    Gestión de usuarios y asignación de roles
                  </CardDescription>
                </div>
                <div className="relative w-64">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar usuarios..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Usuario</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Rol</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Fecha Creación</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usersLoading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                          Cargando usuarios...
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : users.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No se encontraron usuarios
                      </TableCell>
                    </TableRow>
                  ) : (
                    <AnimatePresence>
                      {users.map((user, idx) => (
                      <motion.tr
                        key={user.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ delay: idx * 0.05 }}
                        className="group"
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
                              <User className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <div className="font-semibold">{user.fullName}</div>
                              <div className="text-xs text-muted-foreground">@{user.username}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{user.email}</TableCell>
                        <TableCell>
                          <Badge className={`${getRoleBadgeColor(user.role)} text-white`}>
                            {ROLE_NAMES[user.role] || user.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {user.active ? (
                            <Badge variant="outline" className="gap-1 border-green-500 text-green-600">
                              <CheckCircle2 className="w-3 h-3" />
                              Activo
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="gap-1 border-red-500 text-red-600">
                              <XCircle className="w-3 h-3" />
                              Inactivo
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(user.createdAt).toLocaleDateString('es-CL')}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleEditUser(user)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-destructive"
                              onClick={() => handleDeleteUser(user.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </motion.tr>
                    ))}
                    </AnimatePresence>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Roles Tab */}
        <TabsContent value="roles" className="space-y-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(ROLE_NAMES).map(([roleKey, roleName], idx) => {
              const hierarchy = ROLE_HIERARCHY[roleKey]
              const userCount = users.filter(u => u.role === roleKey).length

              return (
                <motion.div
                  key={roleKey}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Card className="hover:shadow-lg transition-all cursor-pointer group" onClick={() => setSelectedRole(roleKey)}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 rounded-xl ${getRoleBadgeColor(roleKey)} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                            <Shield className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{roleName}</CardTitle>
                            <Badge variant="outline" className="mt-1">
                              Nivel {hierarchy}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-muted-foreground">
                        {ROLE_DESCRIPTIONS[roleKey]}
                      </p>
                      <div className="flex items-center justify-between pt-2 border-t">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Users className="w-4 h-4" />
                          {userCount} usuario{userCount !== 1 ? 's' : ''}
                        </div>
                        <ChevronDown className="w-4 h-4 text-muted-foreground group-hover:translate-y-1 transition-transform" />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </div>

          {/* Role Details Dialog */}
          <AnimatePresence>
            {selectedRole && (
              <Dialog open={!!selectedRole} onOpenChange={() => setSelectedRole(null)}>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-xl ${getRoleBadgeColor(selectedRole)} flex items-center justify-center`}>
                        <Shield className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <DialogTitle className="text-2xl">{ROLE_NAMES[selectedRole]}</DialogTitle>
                        <DialogDescription>{ROLE_DESCRIPTIONS[selectedRole]}</DialogDescription>
                      </div>
                    </div>
                  </DialogHeader>

                  <div className="space-y-6 pt-4">
                    <div>
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                        Permisos de este rol
                      </h4>
                      <div className="grid grid-cols-2 gap-2">
                        {rolePermissions[selectedRole]?.map((permission, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.03 }}
                            className="flex items-center gap-2 p-2 rounded-lg bg-accent/50 text-sm"
                          >
                            <CheckCircle2 className="w-4 h-4 text-green-600" />
                            <span>{permission}</span>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <Users className="w-5 h-5 text-blue-600" />
                        Usuarios con este rol
                      </h4>
                      <div className="space-y-2">
                        {users.filter(u => u.role === selectedRole).map((user) => (
                          <div key={user.id} className="flex items-center justify-between p-3 rounded-lg border">
                            <div className="flex items-center gap-3">
                              <User className="w-5 h-5 text-muted-foreground" />
                              <div>
                                <div className="font-medium">{user.fullName}</div>
                                <div className="text-xs text-muted-foreground">{user.email}</div>
                              </div>
                            </div>
                            <Badge variant={user.active ? "default" : "secondary"}>
                              {user.active ? "Activo" : "Inactivo"}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </AnimatePresence>
        </TabsContent>

        {/* Permissions Tab */}
        <TabsContent value="permissions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Matriz de Permisos</CardTitle>
              <CardDescription>
                Permisos disponibles en el sistema SICREP
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { category: "Certificaciones", icon: Shield, permissions: ["read", "create", "update", "approve", "reject"] },
                  { category: "Proveedores", icon: Users, permissions: ["read", "create", "update", "delete", "manage"] },
                  { category: "Documentos", icon: AlertTriangle, permissions: ["read", "upload", "review", "approve", "reject"] },
                  { category: "ESG", icon: CheckCircle2, permissions: ["read", "update", "calculate", "reports"] },
                ].map((category, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <Card>
                      <CardHeader>
                        <div className="flex items-center gap-2">
                          <category.icon className="w-5 h-5 text-primary" />
                          <CardTitle className="text-lg">{category.category}</CardTitle>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          {category.permissions.map((perm, pidx) => (
                            <div key={pidx} className="flex items-center gap-2 text-sm">
                              <CheckCircle2 className="w-4 h-4 text-green-600" />
                              <code className="text-xs bg-accent px-2 py-1 rounded">
                                {category.category.toLowerCase()}:{perm}
                              </code>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit User Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Usuario</DialogTitle>
            <DialogDescription>
              Actualizar información y rol del usuario
            </DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Nombre Completo</Label>
                <Input id="fullName" defaultValue={selectedUser.fullName} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" defaultValue={selectedUser.email} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Rol</Label>
                <Select value={selectedNewRole} onValueChange={setSelectedNewRole}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(ROLE_NAMES).map(([key, name]) => (
                      <SelectItem key={key} value={key}>
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${getRoleBadgeColor(key)}`} />
                          {name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleUpdateRole} disabled={updateRoleMutation.isPending}>
              {updateRoleMutation.isPending ? "Guardando..." : "Guardar Cambios"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

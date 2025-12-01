/**
 * RBAC (Role-Based Access Control) Permission Matrix
 * Centralized permission management for SICREP
 */

export type Role =
  | 'super_admin'
  | 'admin'
  | 'gerente_general'
  | 'manager_operaciones'
  | 'cps'
  | 'evaluador'
  | 'auditor'
  | 'auditor_interno'
  | 'comite'
  | 'proveedor'
  | 'sustentabilidad_empresas'
  | 'viewer'
  | 'monitoreo'
  | 'coordinador'
  | 'tecnico'
  | 'inspector'
  | 'supervisor';

export type Permission =
  // User Management
  | 'users:read'
  | 'users:create'
  | 'users:update'
  | 'users:delete'

  // Role Management
  | 'roles:create'
  | 'roles:delete'
  | 'roles:manage'

  // Company Management
  | 'companies:read'
  | 'companies:create'
  | 'companies:update'
  | 'companies:delete'

  // Provider Management
  | 'providers:read'
  | 'providers:create'
  | 'providers:update'
  | 'providers:delete'

  // CPS Catalog
  | 'cps:read'
  | 'cps:create'
  | 'cps:update'
  | 'cps:delete'

  // Certifications
  | 'certifications:read'
  | 'certifications:create'
  | 'certifications:update'
  | 'certifications:delete'
  | 'certifications:advance'
  | 'certifications:approve'
  | 'certifications:reject'

  // SICREP Seals
  | 'seals:generate'
  | 'seals:view'

  // Invoice/Guide Management
  | 'invoices:create'
  | 'invoices:update'
  | 'invoices:read'

  // NFC Management
  | 'nfc:read'
  | 'nfc:create'
  | 'nfc:scan'
  | 'nfc:validate'

  // Shipments
  | 'shipments:read'
  | 'shipments:create'
  | 'shipments:update'
  | 'shipments:certify'

  // Products
  | 'products:read'
  | 'products:create'
  | 'products:update'
  | 'products:delete'

  // Batches
  | 'batches:read'
  | 'batches:create'
  | 'batches:update'
  | 'batches:delete'

  // ESG Metrics
  | 'esg:read'
  | 'esg:create'
  | 'esg:update'
  | 'esg:reports'
  | 'esg:monitor'

  // Documents
  | 'documents:read'
  | 'documents:upload'
  | 'documents:delete'

  // Dashboard & Analytics
  | 'dashboard:view'
  | 'analytics:view'
  | 'monitor:fullscreen'

  // Reports
  | 'reports:generate'
  | 'reports:send'

  // System Configuration
  | 'config:update'
  | 'system:admin';

/**
 * Permission matrix by role
 */
const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  // Super Admin - Full system access + role management
  super_admin: [
    'users:read', 'users:create', 'users:update', 'users:delete',
    'roles:create', 'roles:delete', 'roles:manage',
    'companies:read', 'companies:create', 'companies:update', 'companies:delete',
    'providers:read', 'providers:create', 'providers:update', 'providers:delete',
    'cps:read', 'cps:create', 'cps:update', 'cps:delete',
    'certifications:read', 'certifications:create', 'certifications:update', 'certifications:delete',
    'certifications:advance', 'certifications:approve', 'certifications:reject',
    'seals:generate', 'seals:view',
    'invoices:create', 'invoices:update', 'invoices:read',
    'nfc:read', 'nfc:create', 'nfc:scan', 'nfc:validate',
    'shipments:read', 'shipments:create', 'shipments:update', 'shipments:certify',
    'products:read', 'products:create', 'products:update', 'products:delete',
    'batches:read', 'batches:create', 'batches:update', 'batches:delete',
    'esg:read', 'esg:create', 'esg:update', 'esg:reports', 'esg:monitor',
    'documents:read', 'documents:upload', 'documents:delete',
    'dashboard:view', 'analytics:view', 'monitor:fullscreen',
    'reports:generate', 'reports:send',
    'config:update', 'system:admin'
  ],

  // Admin - Full access (no role management)
  admin: [
    'users:read', 'users:create', 'users:update', 'users:delete',
    'companies:read', 'companies:create', 'companies:update', 'companies:delete',
    'providers:read', 'providers:create', 'providers:update', 'providers:delete',
    'cps:read', 'cps:create', 'cps:update', 'cps:delete',
    'certifications:read', 'certifications:create', 'certifications:update', 'certifications:delete',
    'certifications:advance', 'certifications:approve', 'certifications:reject',
    'seals:generate', 'seals:view',
    'invoices:create', 'invoices:update', 'invoices:read',
    'nfc:read', 'nfc:create', 'nfc:scan', 'nfc:validate',
    'shipments:read', 'shipments:create', 'shipments:update', 'shipments:certify',
    'products:read', 'products:create', 'products:update', 'products:delete',
    'batches:read', 'batches:create', 'batches:update', 'batches:delete',
    'esg:read', 'esg:create', 'esg:update', 'esg:reports', 'esg:monitor',
    'documents:read', 'documents:upload', 'documents:delete',
    'dashboard:view', 'analytics:view', 'monitor:fullscreen',
    'reports:generate', 'reports:send',
    'config:update', 'system:admin'
  ],

  // Gerente General - High-level oversight
  gerente_general: [
    'companies:read',
    'providers:read',
    'cps:read',
    'certifications:read', 'certifications:approve', 'certifications:reject',
    'shipments:read',
    'products:read',
    'batches:read',
    'esg:read', 'esg:reports',
    'documents:read',
    'dashboard:view', 'analytics:view'
  ],

  // Manager Operaciones - Operational management
  manager_operaciones: [
    'companies:read',
    'providers:read', 'providers:create', 'providers:update',
    'cps:read', 'cps:create', 'cps:update',
    'certifications:read', 'certifications:create', 'certifications:update',
    'nfc:read', 'nfc:create',
    'shipments:read', 'shipments:create', 'shipments:update', 'shipments:certify',
    'products:read', 'products:create', 'products:update',
    'batches:read', 'batches:create', 'batches:update',
    'esg:read',
    'documents:read', 'documents:upload',
    'dashboard:view', 'analytics:view'
  ],

  // CPS Specialist - CPS catalog management
  cps: [
    'cps:read', 'cps:create', 'cps:update',
    'certifications:read',
    'providers:read',
    'documents:read',
    'dashboard:view'
  ],

  // Evaluador - Certification evaluation
  evaluador: [
    'providers:read',
    'cps:read',
    'certifications:read', 'certifications:update', 'certifications:advance',
    'nfc:read',
    'esg:read',
    'documents:read', 'documents:upload',
    'dashboard:view'
  ],

  // Auditor - Certification auditing
  auditor: [
    'providers:read',
    'cps:read',
    'certifications:read', 'certifications:update', 'certifications:advance', 'certifications:approve',
    'nfc:read', 'nfc:validate',
    'esg:read', 'esg:reports',
    'documents:read',
    'dashboard:view', 'analytics:view'
  ],

  // Auditor Interno - Internal audit for providers
  auditor_interno: [
    'providers:read',
    'certifications:read', 'certifications:create',
    'seals:view',
    'invoices:create', 'invoices:update', 'invoices:read',
    'documents:read', 'documents:upload',
    'shipments:read',
    'products:read',
    'esg:read',
    'dashboard:view'
  ],

  // Comité - Committee review
  comite: [
    'providers:read',
    'cps:read',
    'certifications:read', 'certifications:approve', 'certifications:reject',
    'esg:read', 'esg:reports',
    'documents:read',
    'dashboard:view', 'analytics:view'
  ],

  // Proveedor - Provider self-service
  proveedor: [
    'providers:read',
    'certifications:read', 'certifications:create',
    'shipments:read', 'shipments:create', 'shipments:update', 'shipments:certify',
    'products:read', 'products:create', 'products:update',
    'batches:read', 'batches:create', 'batches:update',
    'esg:read',
    'documents:read', 'documents:upload',
    'dashboard:view'
  ],

  // Sustentabilidad Empresas - Corporate sustainability access
  sustentabilidad_empresas: [
    'providers:read',
    'certifications:read',
    'shipments:read',
    'nfc:scan', 'nfc:validate',
    'esg:read', 'esg:reports',
    'documents:read',
    'dashboard:view'
  ],

  // Viewer - Read-only access
  viewer: [
    'companies:read',
    'providers:read',
    'cps:read',
    'certifications:read',
    'shipments:read',
    'products:read',
    'batches:read',
    'esg:read',
    'documents:read',
    'dashboard:view'
  ],

  // Monitoreo - Monitoring and reporting
  monitoreo: [
    'providers:read',
    'certifications:read',
    'shipments:read',
    'esg:read', 'esg:create', 'esg:update', 'esg:reports', 'esg:monitor',
    'documents:read',
    'dashboard:view', 'analytics:view', 'monitor:fullscreen',
    'reports:generate', 'reports:send'
  ],

  // Coordinador - Coordination role
  coordinador: [
    'providers:read',
    'cps:read',
    'certifications:read', 'certifications:update',
    'nfc:read',
    'shipments:read',
    'documents:read', 'documents:upload',
    'dashboard:view'
  ],

  // Técnico - Technical support
  tecnico: [
    'providers:read',
    'cps:read',
    'certifications:read',
    'nfc:read', 'nfc:create', 'nfc:scan',
    'shipments:read',
    'products:read',
    'documents:read',
    'dashboard:view'
  ],

  // Inspector - Field inspection
  inspector: [
    'providers:read',
    'certifications:read', 'certifications:update',
    'nfc:read', 'nfc:scan', 'nfc:validate',
    'shipments:read',
    'documents:read', 'documents:upload',
    'dashboard:view'
  ],

  // Supervisor - Supervision role
  supervisor: [
    'providers:read',
    'cps:read',
    'certifications:read', 'certifications:update',
    'nfc:read', 'nfc:scan',
    'shipments:read', 'shipments:update',
    'products:read',
    'batches:read',
    'documents:read',
    'dashboard:view'
  ]
};

/**
 * Check if a role has a specific permission
 */
export function hasPermission(role: Role, permission: Permission): boolean {
  const rolePermissions = ROLE_PERMISSIONS[role];
  return rolePermissions.includes(permission);
}

/**
 * Check if a role has any of the specified permissions
 */
export function hasAnyPermission(role: Role, permissions: Permission[]): boolean {
  return permissions.some(permission => hasPermission(role, permission));
}

/**
 * Check if a role has all of the specified permissions
 */
export function hasAllPermissions(role: Role, permissions: Permission[]): boolean {
  return permissions.every(permission => hasPermission(role, permission));
}

/**
 * Get all permissions for a role
 */
export function getRolePermissions(role: Role): Permission[] {
  return ROLE_PERMISSIONS[role] || [];
}

/**
 * Check if a user can perform an action (alias for hasPermission)
 */
export function can(role: Role, permission: Permission): boolean {
  return hasPermission(role, permission);
}

/**
 * Middleware factory to require specific permissions
 */
export function requirePermission(...permissions: Permission[]) {
  return (req: any, res: any, next: any) => {
    if (!req.session?.user) {
      return res.status(401).json({ message: "No autenticado" });
    }

    const userRole = req.session.user.role as Role;
    const hasRequiredPermission = hasAnyPermission(userRole, permissions);

    if (!hasRequiredPermission) {
      return res.status(403).json({
        message: "No tiene permisos para realizar esta acción",
        required: permissions,
        userRole
      });
    }

    next();
  };
}

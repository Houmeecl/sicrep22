/**
 * Users Management API Endpoints
 * Provides endpoints for managing users and roles
 */

import type { Express, Request, Response } from "express";
import { db } from "../db";
import { users } from "@shared/schema";
import { eq, like, or, sql, count, desc } from "drizzle-orm";
import { requirePermission } from "../permissions";
import { hash as hashPassword } from "@node-rs/argon2";

export function registerUsersEndpoints(app: Express, storage: any, requireAuth: any, requireRole: any) {

  /**
   * GET /api/users
   * Returns list of all users with optional filtering
   */
  app.get("/api/users",
    requireAuth,
    requirePermission('users:read'),
    async (req: Request, res: Response) => {
      try {
        const { search, role, page = 1, limit = 50 } = req.query;
        const offset = (Number(page) - 1) * Number(limit);

        let query = db.select().from(users);

        // Apply filters
        if (search && role) {
          query = query.where(
            sql`(
              ${users.username} LIKE ${'%' + search + '%'} OR
              ${users.email} LIKE ${'%' + search + '%'} OR
              ${users.fullName} LIKE ${'%' + search + '%'}
            ) AND ${users.role} = ${role}`
          );
        } else if (search) {
          query = query.where(
            or(
              like(users.username, `%${search}%`),
              like(users.email, `%${search}%`),
              like(users.fullName, `%${search}%`)
            )
          );
        } else if (role) {
          query = query.where(eq(users.role, role as any));
        }

        // Get total count (apply same filters)
        let countQuery = db.select({ count: count() }).from(users);
        if (search && role) {
          countQuery = countQuery.where(
            sql`(
              ${users.username} LIKE ${'%' + search + '%'} OR
              ${users.email} LIKE ${'%' + search + '%'} OR
              ${users.fullName} LIKE ${'%' + search + '%'}
            ) AND ${users.role} = ${role}`
          );
        } else if (search) {
          countQuery = countQuery.where(
            or(
              like(users.username, `%${search}%`),
              like(users.email, `%${search}%`),
              like(users.fullName, `%${search}%`)
            )
          );
        } else if (role) {
          countQuery = countQuery.where(eq(users.role, role as any));
        }
        const [totalCount] = await countQuery;

        // Get paginated results
        const usersList = await query
          .orderBy(desc(users.createdAt))
          .limit(Number(limit))
          .offset(offset);

        // Remove passwords from response
        const sanitizedUsers = usersList.map(({ password, ...user }) => user);

        res.json({
          users: sanitizedUsers,
          pagination: {
            page: Number(page),
            limit: Number(limit),
            total: totalCount.count,
            totalPages: Math.ceil(totalCount.count / Number(limit)),
          },
        });
      } catch (error: any) {
        console.error("Error fetching users:", error);
        res.status(500).json({ message: error.message });
      }
    }
  );

  /**
   * GET /api/users/:id
   * Returns a specific user by ID
   */
  app.get("/api/users/:id",
    requireAuth,
    requirePermission('users:read'),
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const user = await storage.getUserById(id);

        if (!user) {
          return res.status(404).json({ message: "Usuario no encontrado" });
        }

        // Remove password
        const { password, ...sanitizedUser } = user;

        res.json(sanitizedUser);
      } catch (error: any) {
        console.error("Error fetching user:", error);
        res.status(500).json({ message: error.message });
      }
    }
  );

  /**
   * PATCH /api/users/:id/role
   * Updates a user's role
   */
  app.patch("/api/users/:id/role",
    requireAuth,
    requirePermission('users:update'),
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { role } = req.body;

        if (!role) {
          return res.status(400).json({ message: "Rol requerido" });
        }

        // Valid roles from permissions.ts
        const validRoles = [
          'super_admin', 'admin', 'evaluador', 'auditor', 'auditor_interno',
          'inspector', 'supervisor', 'analista', 'monitoreo', 'comite',
          'cps', 'coordinador', 'tecnico', 'proveedor', 'sustentabilidad_empresas',
          'gerente_general', 'manager_operaciones', 'viewer'
        ];

        if (!validRoles.includes(role)) {
          return res.status(400).json({ message: "Rol inválido" });
        }

        const user = await storage.getUserById(id);
        if (!user) {
          return res.status(404).json({ message: "Usuario no encontrado" });
        }

        // Super admins can only be modified by other super admins
        if (user.role === 'super_admin' && req.session.user?.role !== 'super_admin') {
          return res.status(403).json({ message: "Solo super admins pueden modificar otros super admins" });
        }

        // Update role
        await db
          .update(users)
          .set({ role })
          .where(eq(users.id, id));

        // Create activity log
        await storage.createActivity({
          type: "Usuario",
          title: `Rol actualizado: ${user.username}`,
          description: `Rol cambiado a: ${role}`,
          userId: req.session.user?.id,
          relatedId: id,
          status: "success",
        });

        res.json({
          success: true,
          message: "Rol actualizado exitosamente",
        });
      } catch (error: any) {
        console.error("Error updating user role:", error);
        res.status(500).json({ message: error.message });
      }
    }
  );

  /**
   * PATCH /api/users/:id/activate
   * Activates or deactivates a user
   */
  app.patch("/api/users/:id/activate",
    requireAuth,
    requirePermission('users:update'),
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { active } = req.body;

        if (typeof active !== 'boolean') {
          return res.status(400).json({ message: "Estado activo requerido (true/false)" });
        }

        const user = await storage.getUserById(id);
        if (!user) {
          return res.status(404).json({ message: "Usuario no encontrado" });
        }

        // Cannot deactivate super admins
        if (user.role === 'super_admin' && !active) {
          return res.status(403).json({ message: "No se puede desactivar un super admin" });
        }

        // Update active status
        await db
          .update(users)
          .set({ active })
          .where(eq(users.id, id));

        // Create activity log
        await storage.createActivity({
          type: "Usuario",
          title: `Usuario ${active ? 'activado' : 'desactivado'}: ${user.username}`,
          description: `Estado cambiado a: ${active ? 'Activo' : 'Inactivo'}`,
          userId: req.session.user?.id,
          relatedId: id,
          status: "success",
        });

        res.json({
          success: true,
          message: `Usuario ${active ? 'activado' : 'desactivado'} exitosamente`,
        });
      } catch (error: any) {
        console.error("Error updating user status:", error);
        res.status(500).json({ message: error.message });
      }
    }
  );

  /**
   * PATCH /api/users/:id/password
   * Updates a user's password (admin or self)
   */
  app.patch("/api/users/:id/password",
    requireAuth,
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { password, currentPassword } = req.body;

        if (!password || password.length < 8) {
          return res.status(400).json({ message: "La contraseña debe tener al menos 8 caracteres" });
        }

        const user = await storage.getUserById(id);
        if (!user) {
          return res.status(404).json({ message: "Usuario no encontrado" });
        }

        // Check permissions
        const isOwnAccount = req.session.user?.id === id;
        const isAdmin = ['super_admin', 'admin'].includes(req.session.user?.role || '');

        if (!isOwnAccount && !isAdmin) {
          return res.status(403).json({ message: "No autorizado para cambiar esta contraseña" });
        }

        // If changing own password, verify current password
        if (isOwnAccount && !isAdmin) {
          if (!currentPassword) {
            return res.status(400).json({ message: "Contraseña actual requerida" });
          }

          const bcrypt = await import('bcrypt');
          const validPassword = await bcrypt.compare(currentPassword, user.password);
          if (!validPassword) {
            return res.status(401).json({ message: "Contraseña actual incorrecta" });
          }
        }

        // Hash new password
        const hashedPassword = await hashPassword(password);

        // Update password
        await db
          .update(users)
          .set({
            password: hashedPassword,
            requiresPasswordChange: false,
          })
          .where(eq(users.id, id));

        // Create activity log
        await storage.createActivity({
          type: "Usuario",
          title: `Contraseña actualizada: ${user.username}`,
          description: isOwnAccount ? "Usuario cambió su propia contraseña" : "Contraseña cambiada por administrador",
          userId: req.session.user?.id,
          relatedId: id,
          status: "success",
        });

        res.json({
          success: true,
          message: "Contraseña actualizada exitosamente",
        });
      } catch (error: any) {
        console.error("Error updating password:", error);
        res.status(500).json({ message: error.message });
      }
    }
  );

  /**
   * DELETE /api/users/:id
   * Deletes a user (soft delete - sets active to false)
   */
  app.delete("/api/users/:id",
    requireAuth,
    requirePermission('users:delete'),
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;

        const user = await storage.getUserById(id);
        if (!user) {
          return res.status(404).json({ message: "Usuario no encontrado" });
        }

        // Cannot delete super admins
        if (user.role === 'super_admin') {
          return res.status(403).json({ message: "No se puede eliminar un super admin" });
        }

        // Cannot delete own account
        if (req.session.user?.id === id) {
          return res.status(403).json({ message: "No puedes eliminar tu propia cuenta" });
        }

        // Soft delete - set active to false
        await db
          .update(users)
          .set({ active: false })
          .where(eq(users.id, id));

        // Create activity log
        await storage.createActivity({
          type: "Usuario",
          title: `Usuario eliminado: ${user.username}`,
          description: "Usuario desactivado (eliminación suave)",
          userId: req.session.user?.id,
          relatedId: id,
          status: "success",
        });

        res.json({
          success: true,
          message: "Usuario eliminado exitosamente",
        });
      } catch (error: any) {
        console.error("Error deleting user:", error);
        res.status(500).json({ message: error.message });
      }
    }
  );

  /**
   * GET /api/users/stats/by-role
   * Returns user count by role
   */
  app.get("/api/users/stats/by-role",
    requireAuth,
    requirePermission('users:read'),
    async (req: Request, res: Response) => {
      try {
        const roleStats = await db
          .select({
            role: users.role,
            count: count(),
            active: sql<number>`SUM(CASE WHEN ${users.active} THEN 1 ELSE 0 END)`,
          })
          .from(users)
          .groupBy(users.role);

        res.json(roleStats);
      } catch (error: any) {
        console.error("Error fetching role stats:", error);
        res.status(500).json({ message: error.message });
      }
    }
  );

  /**
   * POST /api/users/:id/force-password-change
   * Forces a user to change password on next login
   */
  app.post("/api/users/:id/force-password-change",
    requireAuth,
    requirePermission('users:update'),
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;

        const user = await storage.getUserById(id);
        if (!user) {
          return res.status(404).json({ message: "Usuario no encontrado" });
        }

        await db
          .update(users)
          .set({ requiresPasswordChange: true })
          .where(eq(users.id, id));

        res.json({
          success: true,
          message: "Usuario deberá cambiar contraseña en próximo login",
        });
      } catch (error: any) {
        console.error("Error forcing password change:", error);
        res.status(500).json({ message: error.message });
      }
    }
  );
}

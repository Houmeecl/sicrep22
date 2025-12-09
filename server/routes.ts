import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertUserSchema,
  insertCompanySchema,
  insertNFCTagSchema,
  insertProviderSchema,
  insertCPSSchema,
  insertCertificationSchema,
  insertWorkflowHistorySchema,
  insertNFCEventSchema,
  insertESGMetricSchema,
  insertActivityLogSchema,
  insertShipmentSchema,
  insertPackagingComponentSchema,
  insertLoginConfigSchema,
  insertCertificationRequestSchema,
} from "@shared/schema";
import bcrypt from "bcrypt";
import multer from "multer";
import {
  calculatePackagingMetrics,
  generateShipmentCode,
  generateNFCTag as generateNFCTagUtil,
  generateBlockchainHash as generateBlockchainHashUtil,
  generateQRCode as generateQRCodeUtil,
} from "./calculators/packaging-calculator";
import QRCode from "qrcode";
import { generateOfficialREPCertificate, generateEvaluationReport } from "./pdf/pdf-generator";
import { calculateESGMetrics, calculateAggregatedESG } from "./calculators/esg-calculator";
import { generateESGReport } from "./pdf/esg-pdf-generator";
import { CertificationRequestService } from "./services/certificationRequests";
import * as elasticsearch from "./elasticsearch";
import { requirePermission } from "./permissions";
import { registerCertificationEndpoints } from "./routes/certification-endpoints";
import { registerDashboardEndpoints } from "./routes/dashboard-endpoints";
import { registerUsersEndpoints } from "./routes/users-endpoints";
import { createAndNotifyUser } from "./services/userGenerationService";
import { generateSicrepSeal, type SealSize } from "./pdf/sicrep-seal-generator";
import { generatePackagingCertificate } from "./pdf/packaging-certificate-generator";
import { generateGreenBondCertificate } from "./pdf/green-bond-certificate-generator";
import { blockchainService } from "./services/blockchainService";
import { notificationService } from "./services/notificationService";
import { firmaGobService } from "./services/firmaGobService";
import { hubspotService } from "./services/hubspotService";
import { notionService } from "./services/notionService";
import { savePDF } from "./utils/pdfStorage";
import { setupAgentRoutes } from "./agent";

import {
  generateGreenBondFromTraceability,
  generateAggregatedGreenBond,
  calculateGreenBondMetrics,
  qualifiesForGreenBond,
  getGreenBondRecommendations,
  type TraceabilityData
} from "./services/greenBondService";
import * as monitoringService from "./services/monitoringService";
import { calendarService } from "./services/calendarService";
import { zohoCrmService } from "./services/zohoCrmService";
// import { registerBlockchainRoutes } from "./blockchain-routes";

// Helper to generate unique codes
function generateCode(prefix: string, year: number, sequence: number): string {
  return `${prefix}-CL-${year}-${String(sequence).padStart(6, '0')}`;
}

async function createDigitalSignature(payload: any, signerRut?: string | null) {
  try {
    const normalizedPayload = typeof payload === "string" ? payload : JSON.stringify(payload);
    const rut = signerRut || process.env.DEFAULT_SIGNER_RUT || "76123456-0";
    const signature = await firmaGobService.signDocument(normalizedPayload, rut);
    return signature;
  } catch (error) {
    console.error("Error generating digital signature:", error);
    return null;
  }
}

// Authentication middleware
function requireAuth(req: Request, res: Response, next: any) {
  if (!req.session.user) {
    return res.status(401).json({ message: "No autenticado" });
  }
  next();
}

// Role-based authorization middleware
function isAdminRole(role?: string) {
  return role === "admin" || role === "super_admin";
}

function requireRole(...allowedRoles: string[]) {
  return (req: Request, res: Response, next: any) => {
    if (!req.session.user) {
      return res.status(401).json({ message: "No autenticado" });
    }
    const userRole = req.session.user.role;
    if (userRole !== "super_admin" && !allowedRoles.includes(userRole)) {
      return res.status(403).json({ message: "No autorizado para esta acción" });
    }
    next();
  };
}

export function registerRoutes(app: Express): Server {
  // Multer configuration for file uploads
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB
      files: 5
    },
    fileFilter: (_req, file, cb) => {
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
      if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Tipo de archivo no permitido. Solo PDF, JPG y PNG'));
      }
    }
  });

  // Initialize certification request service
  const certificationRequestService = new CertificationRequestService(storage);

  // Auth routes
  // Public registration disabled for security
  // Users must be created by administrators via /api/users
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    res.status(403).json({
      message: "El registro público está deshabilitado. Contacte al administrador para crear una cuenta.",
      code: "REGISTRATION_DISABLED"
    });
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { username, password } = req.body;
      const user = await storage.getUserByUsername(username);
      
      if (!user) {
        return res.status(401).json({ message: "Credenciales inválidas" });
      }
      
      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ message: "Credenciales inválidas" });
      }
      
      const { password: _, ...userWithoutPassword } = user;
      
      // Create session
      req.session.userId = user.id;
      req.session.user = userWithoutPassword;
      
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Error al cerrar sesión" });
      }
      res.clearCookie('connect.sid');
      res.json({ message: "Sesión cerrada exitosamente" });
    });
  });

  app.get("/api/auth/me", (req: Request, res: Response) => {
    if (!req.session.user) {
      return res.status(401).json({ message: "No autenticado" });
    }
    res.json(req.session.user);
  });

  // Integration status endpoint
  app.get("/api/integrations/status", requireAuth, async (_req: Request, res: Response) => {
    try {
      const [hubspotConnected, notionConnected] = await Promise.all([
        hubspotService.isConnected(),
        notionService.isConnected()
      ]);

      res.json({
        hubspot: {
          connected: hubspotConnected,
          description: "CRM y emails de ventas"
        },
        notion: {
          connected: notionConnected,
          description: "Organización y tareas"
        },
        resend: {
          connected: true,
          description: "Emails transaccionales automáticos"
        }
      });
    } catch (error) {
      res.status(500).json({ message: "Error verificando integraciones" });
    }
  });

  // Alias para componentes que consumen /api/user
  app.get("/api/user", requireAuth, (req: Request, res: Response) => {
    res.json(req.session.user);
  });

  // Users routes
  app.get("/api/users", requireRole('admin'), async (_req: Request, res: Response) => {
    try {
      const users = await storage.getAllUsers();
      const usersWithoutPassword = users.map(({ password: _, ...user }) => user);
      res.json(usersWithoutPassword);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/users", requireRole('admin'), async (req: Request, res: Response) => {
    try {
      const payload = { ...req.body };

      // Sanitizar paneles personalizados para evitar errores de validación
      if (!Array.isArray(payload.customPanels) || payload.customPanels.length === 0) {
        delete payload.customPanels;
      }

      const validatedData = insertUserSchema.parse(payload);

      // Prevent non-admins from creating admin users (additional server-side check)
      if (validatedData.role === 'admin' && !isAdminRole(req.session.user?.role)) {
        return res.status(403).json({
          message: "Solo administradores pueden crear otros administradores"
        });
      }

      const hashedPassword = await bcrypt.hash(validatedData.password, 12); // Higher salt rounds for security

      const user = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
      });

      // Log user creation
      await storage.createActivity({
        type: "user_management",
        title: `Usuario ${user.username} creado`,
        description: `Rol: ${user.role}`,
        userId: req.session.user?.id,
        relatedId: user.id,
        status: "info",
      });

      const { password: _, ...userWithoutPassword } = user;
      res.status(201).json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/users/:id", requireRole('admin'), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updateData = { ...req.body };

      // Get the current user being updated
      const currentUser = await storage.getUser(id);
      if (!currentUser) {
        return res.status(404).json({ message: "Usuario no encontrado" });
      }

      // Prevent changing role to/from admin by non-admins (additional check)
      if (updateData.role && updateData.role !== currentUser.role) {
        if ((updateData.role === 'admin' || currentUser.role === 'admin') && !isAdminRole(req.session.user?.role)) {
          return res.status(403).json({
            message: "Solo administradores pueden cambiar roles de administrador"
          });
        }

        // Prevent removing the last active admin
        if (currentUser.role === 'admin' && updateData.role !== 'admin') {
          const allUsers = await storage.getAllUsers();
          const activeAdmins = allUsers.filter((u: any) => u.role === 'admin' && u.active && u.id !== id);

          if (activeAdmins.length === 0) {
            return res.status(400).json({
              message: "No se puede cambiar el rol del último administrador activo",
              code: "LAST_ADMIN_PROTECTION"
            });
          }
        }
      }

      // Prevent deactivating the last active admin
      if (updateData.active === false && currentUser.role === 'admin' && currentUser.active) {
        const allUsers = await storage.getAllUsers();
        const activeAdmins = allUsers.filter((u: any) => u.role === 'admin' && u.active && u.id !== id);

        if (activeAdmins.length === 0) {
          return res.status(400).json({
            message: "No se puede desactivar el último administrador activo",
            code: "LAST_ADMIN_PROTECTION"
          });
        }
      }

      // Hash password if it's being updated
      if (updateData.password) {
        updateData.password = await bcrypt.hash(updateData.password, 12);
      }

      const user = await storage.updateUser(id, updateData);
      if (!user) {
        return res.status(404).json({ message: "Usuario no encontrado" });
      }

      // Log role changes
      if (updateData.role && updateData.role !== currentUser.role) {
        await storage.createActivity({
          type: "user_management",
          title: `Rol de usuario actualizado: ${user.username}`,
          description: `Cambio de rol: ${currentUser.role} → ${user.role}`,
          userId: req.session.user?.id,
          relatedId: user.id,
          status: "warning",
        });
      }

      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/users/:id", requireRole('admin'), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      // Get the user being deleted
      const userToDelete = await storage.getUser(id);
      if (!userToDelete) {
        return res.status(404).json({ message: "Usuario no encontrado" });
      }

      // Prevent deleting yourself
      if (req.session.user?.id === id) {
        return res.status(400).json({
          message: "No puedes eliminar tu propio usuario",
          code: "SELF_DELETE_PREVENTED"
        });
      }

      // Prevent deleting the last active admin
      if (userToDelete.role === 'admin' && userToDelete.active) {
        const allUsers = await storage.getAllUsers();
        const activeAdmins = allUsers.filter((u: any) =>
          u.role === 'admin' && u.active && u.id !== id
        );

        if (activeAdmins.length === 0) {
          return res.status(400).json({
            message: "No se puede eliminar el último administrador activo",
            code: "LAST_ADMIN_PROTECTION"
          });
        }
      }

      // Delete the user
      const deleted = await storage.deleteUser(id);
      if (!deleted) {
        return res.status(500).json({ message: "Error al eliminar el usuario" });
      }

      // Log user deletion
      await storage.createActivity({
        type: "user_management",
        title: `Usuario ${userToDelete.username} eliminado`,
        description: `Rol: ${userToDelete.role}`,
        userId: req.session.user?.id,
        relatedId: id,
        status: "warning",
      });

      res.json({
        message: "Usuario eliminado exitosamente",
        deletedUser: {
          id: userToDelete.id,
          username: userToDelete.username,
          role: userToDelete.role
        }
      });
    } catch (error: any) {
      console.error('Error deleting user:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Login Configuration routes
  app.get("/api/login-config", async (_req: Request, res: Response) => {
    try {
      const config = await storage.getLoginConfig();
      res.json(config || {
        imageUrl: null,
        title: "Sistema de Certificación REP",
        subtitle: "Plataforma profesional de trazabilidad NFC y gestión de cumplimiento ambiental según Ley 20.920"
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/login-config", requireRole('admin'), async (req: Request, res: Response) => {
    try {
      const validatedData = insertLoginConfigSchema.parse(req.body);
      const config = await storage.upsertLoginConfig(validatedData);
      res.json(config);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Dashboard Statistics
  app.get("/api/dashboard/stats", requireAuth, async (_req: Request, res: Response) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Companies routes
  app.get("/api/companies", requireAuth, async (_req: Request, res: Response) => {
    try {
      const companies = await storage.getAllCompanies();
      res.json(companies);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/companies/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const company = await storage.getCompany(id);
      if (!company) {
        return res.status(404).json({ message: "Empresa no encontrada" });
      }
      res.json(company);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/companies", requireRole('admin'), async (req: Request, res: Response) => {
    try {
      const validatedData = insertCompanySchema.parse(req.body);
      const company = await storage.createCompany(validatedData);
      res.status(201).json(company);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/companies/:id", requireRole('admin'), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const company = await storage.updateCompany(id, req.body);
      if (!company) {
        return res.status(404).json({ message: "Empresa no encontrada" });
      }
      res.json(company);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // NFC Tags routes
  app.get("/api/nfc-tags", requireAuth, async (_req: Request, res: Response) => {
    try {
      const tags = await storage.getAllNFCTags();
      res.json(tags);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/nfc-tags/:tagId", requirePermission('nfc:read', 'nfc:scan'), async (req: Request, res: Response) => {
    try {
      const { tagId } = req.params;
      const tag = await storage.getNFCTagByTagId(tagId);
      if (!tag) {
        return res.status(404).json({ message: "Tag NFC no encontrado" });
      }
      res.json(tag);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/nfc-tags", requireAuth, async (req: Request, res: Response) => {
    try {
      const validatedData = insertNFCTagSchema.parse(req.body);
      const tag = await storage.createNFCTag(validatedData);
      res.status(201).json(tag);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/nfc-tags/:tagId/scan", requirePermission('nfc:scan'), async (req: Request, res: Response) => {
    try {
      const { tagId } = req.params;
      const tag = await storage.getNFCTagByTagId(tagId);

      if (!tag) {
        return res.status(404).json({ message: "Tag NFC no encontrado" });
      }

      // Update tag activity
      const updatedTag = await storage.updateNFCTag(tag.id, {
        active: true,
      });

      res.json(updatedTag);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Providers routes
  app.get("/api/providers", requireAuth, async (_req: Request, res: Response) => {
    try {
      const providers = await storage.getAllProviders();
      res.json(providers);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/providers/me", requireAuth, async (req: Request, res: Response) => {
    try {
      const user = req.session.user;
      if (!user || !user.rut) {
        return res.status(404).json({ message: "Usuario sin RUT asociado" });
      }
      const provider = await storage.getProviderByRut(user.rut);
      if (!provider) {
        return res.status(404).json({ message: "Proveedor no encontrado" });
      }
      res.json(provider);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/providers", requireRole('admin', 'manager_operaciones'), async (req: Request, res: Response) => {
    try {
      const validatedData = insertProviderSchema.parse(req.body);
      const provider = await storage.createProvider(validatedData);

      // Index in Elasticsearch
      await elasticsearch.indexDocument(elasticsearch.INDICES.providers, provider.id, {
        id: provider.id,
        name: provider.name,
        rut: provider.rut,
        status: provider.status,
        address: provider.address,
        phone: provider.phone,
        email: provider.email,
        createdAt: provider.createdAt
      });

      res.status(201).json(provider);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/providers/:id", requireRole('admin', 'manager_operaciones'), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const provider = await storage.updateProvider(id, req.body);
      if (!provider) {
        return res.status(404).json({ message: "Proveedor no encontrado" });
      }
      res.json(provider);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // CPS Catalog routes
  app.get("/api/cps", requireAuth, async (_req: Request, res: Response) => {
    try {
      const catalog = await storage.getAllCPS();
      res.json(catalog);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/cps", requireRole('admin', 'manager_operaciones', 'cps'), async (req: Request, res: Response) => {
    try {
      const validatedData = insertCPSSchema.parse(req.body);
      const cps = await storage.createCPS(validatedData);

      await storage.createActivity({
        type: "CPS",
        title: `Nuevo CPS creado: ${cps.code}`,
        description: `${cps.material} - ${cps.type}`,
        status: "info",
      });

      // Index in Elasticsearch
      await elasticsearch.indexDocument(elasticsearch.INDICES.cps, cps.id, {
        id: cps.id,
        code: cps.code,
        material: cps.material,
        type: cps.type,
        weight: cps.weight,
        recyclability: cps.recyclability,
        description: cps.description,
        createdAt: cps.createdAt
      });

      res.status(201).json(cps);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Certifications routes
  app.get("/api/certifications", requireAuth, async (_req: Request, res: Response) => {
    try {
      const certs = await storage.getAllCertifications();
      res.json(certs);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/certifications", requireAuth, async (req: Request, res: Response) => {
    try {
      const allCerts = await storage.getAllCertifications();
      const sequence = allCerts.length + 1;
      const year = new Date().getFullYear();
      
      const certificationData = {
        ...req.body,
        code: generateCode('CERT', year, sequence),
        status: "solicitud_inicial" as const,
        currentPhase: "solicitud_inicial" as const,
      };
      
      const validatedData = insertCertificationSchema.parse(certificationData);
      const certification = await storage.createCertification(validatedData);
      
      await storage.createWorkflowHistory({
        certificationId: certification.id,
        phase: "solicitud_inicial",
        status: "completed",
        userId: certification.createdBy,
        sla: "24h",
        completedAt: new Date(),
      });
      
      await storage.createActivity({
        type: "Certificación",
        title: `Nueva solicitud de certificación: ${certification.code}`,
        relatedId: certification.id,
        status: "info",
      });

      // Index in Elasticsearch
      const provider = await storage.getProvider(certification.providerId);
      const cps = await storage.getCPS(certification.cpsId);
      await elasticsearch.indexDocument(elasticsearch.INDICES.certifications, certification.id, {
        id: certification.id,
        code: certification.code,
        providerId: certification.providerId,
        providerName: provider?.name || '',
        cpsId: certification.cpsId,
        cpsCode: cps?.code || '',
        materialType: cps?.material || '',
        status: certification.status,
        currentPhase: certification.currentPhase,
        scoreTotal: certification.scoreTotal || 0,
        scoreDocumentales: certification.scoreDocumentales || 0,
        scoreOperativos: certification.scoreOperativos || 0,
        scoreValorAgregado: certification.scoreValorAgregado || 0,
        nfcTag: certification.nfcTag,
        blockchainHash: certification.blockchainHash,
        qrCode: certification.qrCode,
        issuedAt: certification.issuedAt,
        expiresAt: certification.expiresAt,
        createdAt: certification.createdAt,
        updatedAt: certification.updatedAt
      });

      // Auto-generate user for provider if they don't have one
      try {
        const userCreationResult = await createAndNotifyUser(
          certification.providerId,
          provider?.email || undefined,
          provider?.name || undefined
        );

        if (userCreationResult.success && userCreationResult.userId) {
          await storage.createActivity({
            type: "Usuario",
            title: `Usuario creado automáticamente para ${provider?.name}`,
            description: `Credenciales enviadas a ${provider?.email}`,
            userId: certification.createdBy,
            relatedId: userCreationResult.userId,
            status: "success",
          });
        }
      } catch (userError: any) {
        // Log error but don't fail certification creation
        console.error("Error creating user for provider:", userError);
      }

      res.status(201).json(certification);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/certifications/:id", requireRole('admin', 'evaluador', 'auditor'), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const cert = await storage.updateCertification(id, req.body);
      if (!cert) {
        return res.status(404).json({ message: "Certificación no encontrada" });
      }
      res.json(cert);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Advance certification to next phase
  app.post("/api/certifications/:id/advance", requireRole('admin', 'evaluador', 'auditor'), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { userId } = req.body;
      
      const cert = await storage.getCertification(id);
      if (!cert) {
        return res.status(404).json({ message: "Certificación no encontrada" });
      }
      
      // Official 10-phase workflow according to SICREP_Workflow_Completo
      const phaseOrder = [
        "solicitud_inicial",
        "revision_documental",
        "evaluacion_preliminar",
        "visita_terreno",
        "analisis_cumplimiento",
        "dictamen_tecnico",
        "aprobacion_comite",
        "emision_certificado",
        "publicacion",
        "seguimiento"
      ];
      
      // Terminal states that cannot advance - check BEFORE normalization
      const terminalStates = ["rechazado", "expirado", "seguimiento"];
      if (terminalStates.includes(cert.status) || terminalStates.includes(cert.currentPhase || "")) {
        return res.status(400).json({ message: "La certificación está en un estado terminal y no puede avanzar" });
      }
      
      // Handle draft and other initial states AFTER terminal check
      let currentPhase = cert.currentPhase;
      if (!currentPhase || currentPhase === "draft") {
        currentPhase = "solicitud_inicial";
      }
      
      const currentIndex = phaseOrder.indexOf(currentPhase);
      
      // If phase not found in order, reset to initial phase
      if (currentIndex === -1) {
        return res.status(400).json({ 
          message: `Fase actual '${currentPhase}' no es válida. Por favor contacte al administrador.` 
        });
      }
      
      const nextPhase = phaseOrder[currentIndex + 1];
      
      if (!nextPhase) {
        return res.status(400).json({ message: "La certificación ya está en la fase final" });
      }
      
      let updates: any = {
        currentPhase: nextPhase,
        status: nextPhase,
      };
      
      // Set issued date and generate NFC when emitting certificate
      if (nextPhase === "emision_certificado") {
        updates.issuedAt = new Date();
        updates.expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000); // 1 year
        
        const allCerts = await storage.getAllCertifications();
        const sequence = allCerts.length;
        updates.nfcTag = generateNFCTagUtil(sequence);
        updates.qrCode = `QR-${updates.nfcTag}`;
      }
      
      const updatedCert = await storage.updateCertification(id, updates);
      
      await storage.createWorkflowHistory({
        certificationId: id,
        phase: nextPhase as any,
        status: "completed",
        userId: userId,
        completedAt: new Date(),
      });
      
      await storage.createActivity({
        type: "Certificación",
        title: `Certificación ${cert.code} avanzó a: ${nextPhase}`,
        relatedId: id,
        status: "success",
      });

      // Send notification to certification creator about phase change
      try {
        if (cert.createdBy) {
          await notificationService.notifyCertificationStatusChange(
            cert.createdBy,
            cert.code,
            nextPhase,
            id
          );
        }
      } catch (notifError) {
        console.error("Failed to send phase change notification:", notifError);
      }
      
      res.json(updatedCert);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Generate PDF certificate
  app.get("/api/certifications/:id/pdf", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const cert = await storage.getCertification(id);
      
      if (!cert) {
        return res.status(404).json({ message: "Certificación no encontrada" });
      }
      
      if (!cert.issuedAt) {
        return res.status(400).json({ message: "El certificado aún no ha sido emitido" });
      }
      
      // Get provider and CPS data
      const provider = await storage.getProvider(cert.providerId);
      const cps = await storage.getCPS(cert.cpsId);
      
      if (!provider || !cps) {
        return res.status(404).json({ message: "Datos de proveedor o CPS no encontrados" });
      }
      
      // Get evaluator and auditor info if available
      let evaluatorName = "EVALUADOR AUTORIZADO";
      let auditorName = undefined;
      
      if (cert.assignedTo) {
        const evaluator = await storage.getUser(cert.assignedTo);
        if (evaluator) {
          evaluatorName = evaluator.fullName;
        }
      }
      
      const signaturePayload = {
        certificateId: id,
        code: cert.code,
        providerId: cert.providerId,
        providerRut: provider.rut,
        cpsCode: cps.code,
        blockchainHash: cert.blockchainHash,
        scores: {
          documentales: cert.scoreDocumentales || 0,
          operativos: cert.scoreOperativos || 0,
          valorAgregado: cert.scoreValorAgregado || 0,
          total: cert.scoreTotal || 0,
        },
      };

      const digitalSignature = await createDigitalSignature(signaturePayload, req.session.user?.rut);

      const sdgAlignment = [
        {
          goal: "ODS 12 - Producción y Consumo Responsables",
          description: "Certificación REP con trazabilidad completa de materiales",
          indicator: `${cps.recyclability}% de reciclabilidad certificada`,
        },
        {
          goal: "ODS 13 - Acción por el Clima",
          description: "Registro de impactos climáticos y hash en blockchain",
          indicator: cert.blockchainHash ? `Hash ${cert.blockchainHash.slice(0, 18)}...` : "Pendiente",
        },
        {
          goal: "ODS 9 - Industria, Innovación e Infraestructura",
          description: "Uso de NFC/QR y firmas digitales en procesos REP",
          indicator: cert.nfcTag || "NFC pendiente",
        },
      ];

      const pdfData = {
        code: cert.code,
        providerName: provider.name,
        providerRut: provider.rut,
        cpsCode: cps.code,
        materialType: cps.material,
        weight: cps.weight,
        recyclability: cps.recyclability,
        scoreDocumentales: cert.scoreDocumentales || 0,
        scoreOperativos: cert.scoreOperativos || 0,
        scoreValorAgregado: cert.scoreValorAgregado || 0,
        scoreTotal: cert.scoreTotal || 0,
        nfcTag: cert.nfcTag || "Pendiente",
        blockchainHash: cert.blockchainHash || "Pendiente",
        qrCode: cert.qrCode || "Pendiente",
        issuedAt: cert.issuedAt,
        expiresAt: cert.expiresAt || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        evaluatorName,
        auditorName,
        digitalSignature: digitalSignature ?? undefined,
        sdgAlignment,
      };

      const pdfBuffer = await generateOfficialREPCertificate(pdfData);

      const savedPdf = await savePDF(pdfBuffer, `Certificado-REP-${cert.code}.pdf`, {
        subdirectory: "certifications",
      });

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="Certificado-REP-${cert.code}.pdf"`);
      res.setHeader("X-Generated-Pdf-Path", savedPdf.relativePath);
      if (digitalSignature) {
        res.setHeader("X-Digital-Signature", digitalSignature.signature);
      }
      res.setHeader("X-Document-Hash", digitalSignature?.documentHash || cert.blockchainHash || "");
      res.send(pdfBuffer);
    } catch (error: any) {
      console.error("Error generating PDF:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Generate Green Bond from Shipment Traceability
  app.post("/api/shipments/:id/green-bond", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { projectName } = req.body;

      const shipment = await storage.getShipment(id);
      if (!shipment) {
        return res.status(404).json({ message: "Despacho no encontrado" });
      }

      if (!shipment.certifiedAt) {
        return res.status(400).json({ message: "El despacho debe estar certificado para generar un bono verde" });
      }

      const provider = await storage.getProvider(shipment.providerId);
      if (!provider) {
        return res.status(404).json({ message: "Proveedor no encontrado" });
      }

      // Get components to calculate material composition
      const components = await storage.getComponentsByShipment(id);

      // Prepare traceability data
      const traceabilityData: TraceabilityData = {
        shipmentId: shipment.id,
        providerId: shipment.providerId,
        providerName: provider.name,
        providerRut: provider.rut,
        totalWeight: shipment.totalWeightGr / 1000, // Convert to kg
        recyclableWeight: shipment.recyclableWeightGr / 1000,
        recyclabilityPercent: parseFloat(shipment.recyclabilityPercent),
        carbonFootprint: (shipment.totalWeightGr / 1000) * 2.5, // Estimate: 2.5 kg CO2 per kg
        carbonAvoided: (shipment.recyclableWeightGr / 1000) * 1.8, // Estimate: 1.8 kg CO2 avoided per kg recycled
        solarPowered: false, // TODO: Add solarPowered field to provider schema
        shipments: [{
          id: shipment.id,
          origin: provider.address || "Origen",
          destination: shipment.clientName,
          distance: 0, // Would need actual GPS data
          transportMode: "truck",
          emissionsFactor: 0.12, // kg CO2 per km
        }],
        materials: components.map(comp => ({
          type: comp.material,
          weight: comp.totalWeightGr / 1000,
          recyclability: comp.isRecyclable ? 100 : 0,
          carbonFootprint: (comp.totalWeightGr / 1000) * 2.5,
        })),
        createdAt: shipment.createdAt,
        blockchainHash: shipment.blockchainHash || undefined,
      };

      // Check if qualifies
      const metrics = calculateGreenBondMetrics(traceabilityData);
      const qualification = qualifiesForGreenBond(metrics);

      if (!qualification.qualifies) {
        return res.status(400).json({
          message: "El despacho no califica para bono verde",
          reasons: qualification.reasons,
          score: qualification.score,
          recommendations: getGreenBondRecommendations(metrics),
        });
      }

      // Generate green bond certificate
      const pdfBuffer = await generateGreenBondFromTraceability(traceabilityData, projectName);

      const savedPdf = await savePDF(pdfBuffer, `Bono-Verde-${shipment.code}.pdf`, {
        subdirectory: "green-bonds",
      });

      // Log activity
      await storage.createActivity({
        type: "Bono Verde",
        title: `Bono verde generado: ${shipment.code}`,
        description: `${metrics.totalCarbonCredits.toFixed(2)} tCO2e - Score: ${metrics.circularEconomyScore}/100`,
        userId: req.session.user?.id,
        relatedId: id,
        status: "success",
      });

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="Bono-Verde-${shipment.code}.pdf"`);
      res.setHeader("X-Generated-Pdf-Path", savedPdf.relativePath);
      res.setHeader("X-Carbon-Credits", metrics.totalCarbonCredits.toString());
      res.setHeader("X-Circular-Score", metrics.circularEconomyScore.toString());
      res.send(pdfBuffer);
    } catch (error: any) {
      console.error("Error generating Green Bond from shipment:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Generate Aggregated Green Bond for Provider
  app.post("/api/providers/:id/green-bond/aggregate", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { startDate, endDate } = req.body;

      const provider = await storage.getProvider(id);
      if (!provider) {
        return res.status(404).json({ message: "Proveedor no encontrado" });
      }

      // Get all certified shipments for this provider in the date range
      const allShipments = await storage.getAllShipments();
      let providerShipments = allShipments.filter(s =>
        s.providerId === id &&
        s.certifiedAt != null
      );

      if (startDate) {
        providerShipments = providerShipments.filter(s =>
          s.certifiedAt && new Date(s.certifiedAt) >= new Date(startDate)
        );
      }

      if (endDate) {
        providerShipments = providerShipments.filter(s =>
          s.certifiedAt && new Date(s.certifiedAt) <= new Date(endDate)
        );
      }

      if (providerShipments.length === 0) {
        return res.status(400).json({ message: "No hay despachos certificados en el período seleccionado" });
      }

      // Convert shipments to traceability data
      const traceabilityDataArray: TraceabilityData[] = [];

      for (const shipment of providerShipments) {
        const components = await storage.getComponentsByShipment(shipment.id);

        traceabilityDataArray.push({
          shipmentId: shipment.id,
          providerId: shipment.providerId,
          providerName: provider.name,
          providerRut: provider.rut,
          totalWeight: shipment.totalWeightGr / 1000,
          recyclableWeight: shipment.recyclableWeightGr / 1000,
          recyclabilityPercent: parseFloat(shipment.recyclabilityPercent),
          carbonFootprint: (shipment.totalWeightGr / 1000) * 2.5,
          carbonAvoided: (shipment.recyclableWeightGr / 1000) * 1.8,
          solarPowered: false, // TODO: Add solarPowered field to provider schema
          shipments: [{
            id: shipment.id,
            origin: provider.address || "Origen",
            destination: shipment.clientName,
            distance: 0,
            transportMode: "truck",
            emissionsFactor: 0.12,
          }],
          materials: components.map(comp => ({
            type: comp.material,
            weight: comp.totalWeightGr / 1000,
            recyclability: comp.isRecyclable ? 100 : 0,
            carbonFootprint: (comp.totalWeightGr / 1000) * 2.5,
          })),
          createdAt: shipment.createdAt,
          blockchainHash: shipment.blockchainHash || undefined,
        });
      }

      // Generate aggregated green bond
      const pdfBuffer = await generateAggregatedGreenBond(
        provider.name,
        provider.rut,
        traceabilityDataArray
      );

      const savedPdf = await savePDF(pdfBuffer, `Bono-Verde-Agregado-${provider.rut}.pdf`, {
        subdirectory: "green-bonds",
      });

      // Calculate total metrics for logging
      const totalMetrics = traceabilityDataArray.reduce((acc, t) => {
        const m = calculateGreenBondMetrics(t);
        return {
          carbonCredits: acc.carbonCredits + m.totalCarbonCredits,
          wasteReduction: acc.wasteReduction + m.wasteReduction,
        };
      }, { carbonCredits: 0, wasteReduction: 0 });

      // Log activity
      await storage.createActivity({
        type: "Bono Verde",
        title: `Bono verde agregado: ${provider.name}`,
        description: `${providerShipments.length} despachos - ${totalMetrics.carbonCredits.toFixed(2)} tCO2e`,
        userId: req.session.user?.id,
        relatedId: id,
        status: "success",
      });

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="Bono-Verde-Agregado-${provider.rut}.pdf"`);
      res.setHeader("X-Generated-Pdf-Path", savedPdf.relativePath);
      res.setHeader("X-Total-Shipments", providerShipments.length.toString());
      res.setHeader("X-Total-Carbon-Credits", totalMetrics.carbonCredits.toString());
      res.send(pdfBuffer);
    } catch (error: any) {
      console.error("Error generating aggregated Green Bond:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Check if provider qualifies for green bond
  app.get("/api/providers/:id/green-bond/qualify", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const provider = await storage.getProvider(id);
      if (!provider) {
        return res.status(404).json({ message: "Proveedor no encontrado" });
      }

      // Get recent certified shipments (last 30 days)
      const allShipments = await storage.getAllShipments();
      const recentShipments = allShipments.filter(s =>
        s.providerId === id &&
        s.certifiedAt &&
        (Date.now() - new Date(s.certifiedAt).getTime()) < 30 * 24 * 60 * 60 * 1000
      );

      if (recentShipments.length === 0) {
        return res.json({
          qualifies: false,
          reasons: ["No hay despachos certificados en los últimos 30 días"],
          score: 0,
          recommendations: ["Certificar despachos para generar bonos verdes"],
          shipmentCount: 0,
        });
      }

      // Calculate average metrics from recent shipments
      let totalWeight = 0;
      let totalRecyclableWeight = 0;
      let totalCarbonAvoided = 0;

      for (const shipment of recentShipments) {
        totalWeight += shipment.totalWeightGr / 1000;
        totalRecyclableWeight += shipment.recyclableWeightGr / 1000;
        totalCarbonAvoided += (shipment.recyclableWeightGr / 1000) * 1.8;
      }

      const avgRecyclabilityPercent = (totalRecyclableWeight / totalWeight) * 100;

      const sampleTraceability: TraceabilityData = {
        shipmentId: "SAMPLE",
        providerId: provider.id,
        providerName: provider.name,
        providerRut: provider.rut,
        totalWeight,
        recyclableWeight: totalRecyclableWeight,
        recyclabilityPercent: avgRecyclabilityPercent,
        carbonFootprint: totalWeight * 2.5,
        carbonAvoided: totalCarbonAvoided,
        solarPowered: false, // TODO: Add solarPowered field to provider schema
        shipments: [],
        materials: [],
        createdAt: new Date(),
      };

      const metrics = calculateGreenBondMetrics(sampleTraceability);
      const qualification = qualifiesForGreenBond(metrics);
      const recommendations = getGreenBondRecommendations(metrics);

      res.json({
        ...qualification,
        recommendations,
        metrics,
        shipmentCount: recentShipments.length,
      });
    } catch (error: any) {
      console.error("Error checking green bond qualification:", error);
      res.status(500).json({ message: error.message });
    }
  });


  // Complete certification flow - generates evaluation and certificate
  app.post("/api/certifications/:id/complete", requireRole('admin', 'evaluador', 'auditor'), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { scoreDocumentales, scoreOperativos, scoreValorAgregado } = req.body;

      const cert = await storage.getCertification(id);
      if (!cert) {
        return res.status(404).json({ message: "Certificación no encontrada" });
      }

      const scoreTotal = (scoreDocumentales || 0) + (scoreOperativos || 0) + (scoreValorAgregado || 0);

      // Generate NFC/QR codes
      const allCerts = await storage.getAllCertifications();
      const sequence = allCerts.length;
      const nfcTag = generateNFCTagUtil(sequence);
      
      // Generate a hash of the certificate data
      const certificateDataForHash = {
        id,
        scoreDocumentales,
        scoreOperativos,
        scoreValorAgregado,
        scoreTotal,
        timestamp: Date.now(),
      };
      const blockchainHash = generateBlockchainHashUtil(certificateDataForHash);
      const qrCode = `QR-${nfcTag}`;

      // Register the hash on the blockchain
      try {
        await blockchainService.registerHash(id, blockchainHash, JSON.stringify({ type: "certification" }));
      } catch (e) {
        // If the blockchain registration fails, we'll log it but not block the main flow.
        // In a real application, you might want a more robust retry or queuing mechanism.
        console.error("Blockchain registration failed:", e);
      }

      // Update certification with scores and codes
      const updatedCert = await storage.updateCertification(id, {
        scoreDocumentales: scoreDocumentales || 0,
        scoreOperativos: scoreOperativos || 0,
        scoreValorAgregado: scoreValorAgregado || 0,
        scoreTotal,
        nfcTag,
        blockchainHash,
        qrCode,
        status: scoreTotal >= 60 ? "publicado" : "rechazado",
        currentPhase: scoreTotal >= 60 ? "monitoreo_continuo" : undefined,
        issuedAt: new Date(),
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      });

      // Create NFC tag in system
      await storage.createNFCTag({
        tagId: nfcTag,
        uid: `UID-${nfcTag}`,
        type: "NTAG215",
        entityType: "certification",
        entityId: id,
        data: JSON.stringify({
          certificationCode: cert.code,
          providerId: cert.providerId,
          issuedAt: new Date().toISOString(),
        }),
        signature: blockchainHash,
        active: true,
      });

      // Log activity
      await storage.createActivity({
        type: "Certificación",
        title: `Certificación ${cert.code} completada`,
        description: `Puntaje total: ${scoreTotal}/100 - ${scoreTotal >= 60 ? 'APROBADO' : 'RECHAZADO'}`,
        userId: req.session.user?.id,
        relatedId: id,
        status: scoreTotal >= 60 ? "success" : "warning",
      });

      res.json(updatedCert);
    } catch (error: any) {
      console.error("Error completing certification:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // ========== ISO-STYLE CERTIFICATION WORKFLOW ENDPOINTS ==========
  // Register complete certification endpoints with international standards
  registerCertificationEndpoints(app, storage, requireAuth, requireRole);

  // ========== DASHBOARD ENDPOINTS ==========
  // Register dashboard statistics and metrics endpoints
  registerDashboardEndpoints(app, storage, requireAuth, requireRole);

  // ========== USERS MANAGEMENT ENDPOINTS ==========
  // Register user management and role assignment endpoints
  registerUsersEndpoints(app, storage, requireAuth, requireRole);

  // Registrar rutas de blockchain para trazabilidad
  // registerBlockchainRoutes(app);

  // Workflow History routes
  app.get("/api/certifications/:id/history", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const history = await storage.getWorkflowHistory(id);
      res.json(history);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // NFC Events routes
  app.get("/api/certifications/:id/nfc-events", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const events = await storage.getNFCEvents(id);
      res.json(events);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/nfc-events", requireAuth, async (req: Request, res: Response) => {
    try {
      const eventData = {
        ...req.body,
      };
      
      const validatedData = insertNFCEventSchema.parse(eventData);
      const event = await storage.createNFCEvent(validatedData);
      
      await storage.createActivity({
        type: "NFC",
        title: `Nuevo escaneo NFC: ${event.action}`,
        description: event.location,
        relatedId: event.certificationId,
        status: "info",
      });
      
      res.status(201).json(event);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // ESG Metrics routes
  app.get("/api/esg-metrics", requireAuth, async (_req: Request, res: Response) => {
    try {
      const metrics = await storage.getAllESGMetrics();
      res.json(metrics);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/esg-metrics", requireRole('admin', 'analista'), async (req: Request, res: Response) => {
    try {
      const validatedData = insertESGMetricSchema.parse(req.body);
      const metric = await storage.createESGMetric(validatedData);
      res.status(201).json(metric);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Generate ESG Report for provider with real carbon footprint calculations
  app.get("/api/providers/:id/esg-report", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const provider = await storage.getProvider(id);
      
      if (!provider) {
        return res.status(404).json({ message: "Proveedor no encontrado" });
      }

      const generatedDate = new Date();

      // Get all certifications for this provider
      const allCerts = await storage.getAllCertifications();
      const providerCerts = allCerts.filter(c => c.providerId === id && c.status === "publicado");

      if (providerCerts.length === 0) {
        return res.status(400).json({ message: "El proveedor no tiene certificaciones activas" });
      }

      // Collect material data from all certifications
      const certificationsData = [];
      for (const cert of providerCerts) {
        const cps = await storage.getCPS(cert.cpsId);
        if (cps) {
          // Parse weight (remove "kg" if present)
          const weight = parseFloat(cps.weight.replace(/[^\d.]/g, ''));
          
          certificationsData.push({
            code: cert.code,
            material: cps.material,
            weight: cps.weight,
            recyclability: cps.recyclability,
          });

          // Add to materials array for calculation
        }
      }

      // Calculate real ESG metrics
      const materials = certificationsData.map(cd => ({
        material: cd.material,
        weight: parseFloat(cd.weight.replace(/[^\d.]/g, '')),
        recyclability: cd.recyclability,
      }));

      const esgMetrics = calculateESGMetrics(materials);

      // Determine Copper Mark status
      const copperMarkStatus = 
        esgMetrics.copperMarkScore >= 80 ? "Approved" :
        esgMetrics.copperMarkScore >= 60 ? "Conditional" :
        "Not Approved";

      const reportHashPayload = {
        providerId: id,
        generatedAt: generatedDate.toISOString(),
        metrics: {
          carbonReductionPercent: esgMetrics.carbonReductionPercent,
          waterSaved: esgMetrics.waterSaved,
          energySaved: esgMetrics.energySaved,
        },
      };

      const esgReportHash = generateBlockchainHashUtil(reportHashPayload);

      try {
        await blockchainService.registerHash(id, esgReportHash, JSON.stringify({ type: "esg-report", providerId: id }));
      } catch (registerError) {
        console.error("Failed to register ESG report hash:", registerError);
      }

      const sdgAlignment = [
        {
          goal: "ODS 13 - Acción por el Clima",
          description: "Reducción verificable de emisiones por economía circular.",
          indicator: `${esgMetrics.carbonReductionPercent.toFixed(1)}% menos CO₂`,
        },
        {
          goal: "ODS 12 - Producción y Consumo Responsables",
          description: "Manejo eficiente de residuos y trazabilidad REP.",
          indicator: `${esgMetrics.recyclabilityScore.toFixed(1)} pts de reciclabilidad`,
        },
      ];

      if (esgMetrics.waterSaved > 0) {
        sdgAlignment.push({
          goal: "ODS 6 - Agua Limpia y Saneamiento",
          description: "Optimización del uso de agua en embalajes certificados.",
          indicator: `${esgMetrics.waterSaved.toLocaleString()} L conservados`,
        });
      }

      if (esgMetrics.energySaved > 0) {
        sdgAlignment.push({
          goal: "ODS 7 - Energía Asequible y No Contaminante",
          description: "Eficiencia energética en procesos de embalaje.",
          indicator: `${esgMetrics.energySaved.toFixed(2)} kWh ahorrados`,
        });
      }

      const signaturePayload = {
        providerId: id,
        reportPeriod: `Enero - Diciembre ${generatedDate.getFullYear()}`,
        blockchainHash: esgReportHash,
        summary: reportHashPayload.metrics,
      };

      const digitalSignature = await createDigitalSignature(signaturePayload, req.session.user?.rut);

      const reportData = {
        providerName: provider.name,
        providerRut: provider.rut,
        reportPeriod: `Enero - Diciembre ${generatedDate.getFullYear()}`,
        generatedDate,
        certifications: certificationsData,
        esgMetrics,
        copperMarkCompliance: {
          score: esgMetrics.copperMarkScore,
          status: copperMarkStatus as "Approved" | "Conditional" | "Not Approved",
          validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        },
        blockchainHash: esgReportHash,
        sdgAlignment,
        digitalSignature: digitalSignature ?? undefined,
      };

      const pdfBuffer = await generateESGReport(reportData);

      const savedPdf = await savePDF(pdfBuffer, `Informe-ESG-${provider.name.replace(/\s/g, '-')}.pdf`, {
        subdirectory: "esg-reports",
      });

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="Informe-ESG-${provider.name.replace(/\s/g, '-')}.pdf"`);
      res.setHeader("X-Generated-Pdf-Path", savedPdf.relativePath);
      if (digitalSignature) {
        res.setHeader("X-Digital-Signature", digitalSignature.signature);
      }
      res.setHeader("X-Document-Hash", digitalSignature?.documentHash || esgReportHash);
      res.send(pdfBuffer);
    } catch (error: any) {
      console.error("Error generating ESG report:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Calculate aggregated ESG metrics for dashboard
  app.get("/api/esg-metrics/aggregated", requireAuth, async (_req: Request, res: Response) => {
    try {
      const allCerts = await storage.getAllCertifications();
      const activeCerts = allCerts.filter(c => c.status === "publicado");

      const certificationsData = [];
      for (const cert of activeCerts) {
        const cps = await storage.getCPS(cert.cpsId);
        if (cps) {
          const weight = parseFloat(cps.weight.replace(/[^\d.]/g, ''));
          certificationsData.push({
            materials: [{
              material: cps.material,
              weight,
              recyclability: cps.recyclability,
            }]
          });
        }
      }

      const aggregated = calculateAggregatedESG(certificationsData);

      res.json({
        totalCertifications: activeCerts.length,
        ...aggregated,
      });
    } catch (error: any) {
      console.error("Error calculating aggregated ESG:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Activity Log routes
  app.get("/api/activity", requireRole('admin', 'super_admin', 'gerente_general', 'manager_operaciones'), async (req: Request, res: Response) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const activities = await storage.getRecentActivity(limit);
      res.json(activities);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Notifications routes
  app.get("/api/notifications", requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.session.user?.id;
      if (!userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      const notifications = await storage.getNotificationsByUser(userId);
      res.json(notifications);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/notifications/unread", requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.session.user?.id;
      if (!userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      const notifications = await storage.getUnreadNotificationsByUser(userId);
      res.json(notifications);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/notifications/count", requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.session.user?.id;
      if (!userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      const count = await storage.getUnreadNotificationCount(userId);
      res.json({ count });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/notifications/:id/read", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const notification = await storage.markNotificationAsRead(id);
      if (!notification) {
        return res.status(404).json({ message: "Notificación no encontrada" });
      }
      res.json(notification);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/notifications/read-all", requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.session.user?.id;
      if (!userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      await storage.markAllNotificationsAsRead(userId);
      res.json({ message: "Todas las notificaciones marcadas como leídas" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/notifications/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      await storage.deleteNotification(id);
      res.json({ message: "Notificación eliminada" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Shipments routes - Certificación de Embalajes
  app.get("/api/shipments", requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.session.user?.id;
      const role = req.session.user?.role;
      
      const allShipments = await storage.getAllShipments();
      
      // Filter by role: proveedores only see their shipments
      if (role === 'proveedor') {
        // Get provider by user's RUT
        const user = await storage.getUser(userId!);
        if (!user || !user.rut) {
          return res.json([]);
        }
        
        const provider = await storage.getProviderByRut(user.rut);
        if (!provider) {
          return res.json([]);
        }
        
        // Solo mostrar despachos de este proveedor
        const filteredShipments = allShipments.filter(s => s.providerId === provider.id);
        res.json(filteredShipments);
      } else {
        // Admin y otros roles ven todos los despachos
        res.json(allShipments);
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/shipments/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const shipment = await storage.getShipment(id);
      
      if (!shipment) {
        return res.status(404).json({ message: "Despacho no encontrado" });
      }
      
      const components = await storage.getComponentsByShipment(id);
      
      res.json({
        ...shipment,
        components,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/shipments", requireAuth, async (req: Request, res: Response) => {
    try {
      const { providerId, clientName, clientRut, components, notes } = req.body;
      
      if (!components || components.length === 0) {
        return res.status(400).json({ message: "Se requiere al menos un componente de embalaje" });
      }
      
      // Calculate metrics using the algorithm
      const calculation = calculatePackagingMetrics(components);
      
      // Generate unique codes
      const allShipments = await storage.getAllShipments();
      const sequence = allShipments.length + 1;
      const code = generateShipmentCode(sequence);
      const qrCode = generateQRCodeUtil();
      const blockchainHash = generateBlockchainHashUtil({ code, providerId, clientName, clientRut, components });
      
      // Create shipment
      const shipment = await storage.createShipment({
        code,
        providerId,
        clientName,
        clientRut,
        totalWeightGr: calculation.totalWeightGr,
        recyclableWeightGr: calculation.recyclableWeightGr,
        recyclabilityPercent: calculation.recyclabilityPercent.toString(),
        recyclabilityLevel: calculation.recyclabilityLevel,
        qrCode,
        blockchainHash,
        status: 'draft' as any,
        notes,
      });
      
      // Create packaging components
      const componentsData = calculation.components.map(comp => ({
        shipmentId: shipment.id,
        material: comp.material as any,
        description: comp.description,
        unitWeightGr: comp.unitWeightGr,
        quantity: comp.quantity,
        totalWeightGr: comp.totalWeightGr,
        isRecyclable: comp.isRecyclable,
      }));
      
      await storage.createMultipleComponents(componentsData);
      
      // Create activity log
      await storage.createActivity({
        type: "Despacho",
        title: `Nuevo despacho creado: ${code}`,
        description: `Cliente: ${clientName}, Peso total: ${calculation.totalWeightGr}g, Reciclabilidad: ${calculation.recyclabilityPercent}%`,
        userId: req.session.user?.id,
        relatedId: shipment.id,
        status: "info",
      });

      // Index in Elasticsearch
      const provider = await storage.getProvider(providerId);
      await elasticsearch.indexDocument(elasticsearch.INDICES.shipments, shipment.id, {
        id: shipment.id,
        code: shipment.code,
        providerId: shipment.providerId,
        providerName: provider?.name || '',
        clientName: shipment.clientName,
        clientRut: shipment.clientRut,
        totalWeightGr: shipment.totalWeightGr,
        recyclableWeightGr: shipment.recyclableWeightGr,
        recyclabilityPercent: parseFloat(shipment.recyclabilityPercent),
        recyclabilityLevel: shipment.recyclabilityLevel,
        status: shipment.status,
        qrCode: shipment.qrCode,
        nfcTag: shipment.nfcTag,
        blockchainHash: shipment.blockchainHash,
        certifiedAt: shipment.certifiedAt,
        createdAt: shipment.createdAt
      });

      res.status(201).json({
        ...shipment,
        components: calculation.components,
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/shipments/:id/certify", requireRole('admin', 'manager_operaciones', 'proveedor'), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const shipment = await storage.getShipment(id);
      
      if (!shipment) {
        return res.status(404).json({ message: "Despacho no encontrado" });
      }
      
      if (shipment.status !== 'draft') {
        return res.status(400).json({ message: "El despacho ya está certificado" });
      }
      
      // Generate NFC tag
      const allShipments = await storage.getAllShipments();
      const nfcTag = generateNFCTagUtil(allShipments.length);
      
      // Generate new blockchain hash for certification
      const shipmentDataForHash = {
        id,
        status: 'certified',
        certifiedBy: req.session.user?.id,
        certifiedAt: new Date(),
      };
      const blockchainHash = generateBlockchainHashUtil(shipmentDataForHash);

      // Register the hash on the blockchain
      try {
        await blockchainService.registerHash(id, blockchainHash, JSON.stringify({ type: "shipment" }));
      } catch (e) {
        console.error("Blockchain registration failed:", e);
      }
      
      // Update shipment to certified
      const updatedShipment = await storage.updateShipment(id, {
        status: 'certified' as any,
        nfcTag,
        blockchainHash,
        certifiedBy: req.session.user?.id,
        certifiedAt: new Date(),
      });
      
      // Create NFC event
      await storage.createNFCEvent({
        certificationId: id,
        nfcTag,
        action: "Certificación de despacho",
        location: "Bodega",
        userName: req.session.user?.fullName || "Sistema",
        blockchainHash,
        metadata: JSON.stringify({
          totalWeightGr: shipment.totalWeightGr,
          recyclabilityPercent: shipment.recyclabilityPercent,
        }),
      });
      
      // Create activity log
      await storage.createActivity({
        type: "Certificación",
        title: `Despacho certificado: ${shipment.code}`,
        description: `NFC Tag: ${nfcTag}, Blockchain: ${blockchainHash.substring(0, 16)}...`,
        userId: req.session.user?.id,
        relatedId: id,
        status: "success",
      });
      
      res.json(updatedShipment);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Public validation endpoint (no auth required)
  app.get("/api/validate/:qrCode", async (req: Request, res: Response) => {
    try {
      const { qrCode } = req.params;
      const shipment = await storage.getShipmentByQRCode(qrCode);
      
      if (!shipment) {
        return res.status(404).json({ message: "Código QR no válido" });
      }
      
      const components = await storage.getComponentsByShipment(shipment.id);
      const provider = await storage.getProvider(shipment.providerId);
      
      res.json({
        shipment: {
          code: shipment.code,
          clientName: shipment.clientName,
          totalWeightGr: shipment.totalWeightGr,
          recyclableWeightGr: shipment.recyclableWeightGr,
          recyclabilityPercent: shipment.recyclabilityPercent,
          recyclabilityLevel: shipment.recyclabilityLevel,
          status: shipment.status,
          certifiedAt: shipment.certifiedAt,
          blockchainHash: shipment.blockchainHash,
          nfcTag: shipment.nfcTag,
        },
        provider: {
          name: provider?.name,
          rut: provider?.rut,
        },
        components: components.map(c => ({
          material: c.material,
          description: c.description,
          totalWeightGr: c.totalWeightGr,
          isRecyclable: c.isRecyclable,
        })),
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Generate QR Code image
  app.get("/api/shipments/:id/qr-image", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const shipment = await storage.getShipment(id);

      if (!shipment) {
        return res.status(404).json({ message: "Despacho no encontrado" });
      }

      // Generate QR code as data URL
      const qrDataUrl = await QRCode.toDataURL(
        `${process.env.REPLIT_DEV_DOMAIN || 'https://sicrep.cl'}/validate/${shipment.qrCode}`,
        {
          errorCorrectionLevel: 'H',
          type: 'image/png',
          width: 300,
          margin: 2,
        }
      );

      res.json({ qrCodeDataUrl: qrDataUrl });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Mark shipment as delivered and generate certificate
  app.post("/api/shipments/:id/deliver", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { receivedBy, notes } = req.body;

      const shipment = await storage.getShipment(id);
      if (!shipment) {
        return res.status(404).json({ message: "Despacho no encontrado" });
      }

      if (shipment.status !== "certified" && shipment.status !== "in_transit") {
        return res.status(400).json({
          message: "Solo se pueden marcar como entregados los despachos certificados o en tránsito"
        });
      }

      // Update shipment status
      await storage.updateShipment(id, {
        status: "delivered",
        deliveredAt: new Date(),
        notes: notes || shipment.notes,
      });

      // Log activity
      await storage.createActivity({
        type: "Despacho",
        title: `Despacho entregado: ${shipment.code}`,
        description: `Recibido por: ${receivedBy || 'Cliente'}`,
        userId: req.session.user?.id,
        relatedId: id,
        status: "success",
      });

      const updatedShipment = await storage.getShipment(id);
      res.json({
        success: true,
        shipment: updatedShipment,
        message: "Despacho marcado como entregado. Certificado disponible para descarga.",
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Download packaging certificate PDF
  app.get("/api/shipments/:id/certificate", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const shipment = await storage.getShipment(id);
      if (!shipment) {
        return res.status(404).json({ message: "Despacho no encontrado" });
      }

      if (shipment.status !== "delivered" && shipment.status !== "certified") {
        return res.status(400).json({
          message: "Solo se pueden generar certificados para despachos certificados o entregados"
        });
      }

      // Get provider info
      const provider = await storage.getProvider(shipment.providerId);
      if (!provider) {
        return res.status(404).json({ message: "Proveedor no encontrado" });
      }

      // Get components
      const components = await storage.getComponentsByShipment(id);

      // Get certifier user if available
      let certifiedBy = "Sistema SICREP";
      if (shipment.certifiedBy) {
        const certifier = await storage.getUser(shipment.certifiedBy);
        if (certifier) {
          certifiedBy = certifier.username;
        }
      }

      // Calculate carbon footprint estimate (simplified)
      // In production, this would use actual data
      const carbonFootprint = (shipment.totalWeightGr / 1000) * 0.5; // 0.5 kg CO2e per kg as estimate

      const rawRecyclability = typeof shipment.recyclabilityPercent === "string"
        ? parseFloat(shipment.recyclabilityPercent)
        : Number(shipment.recyclabilityPercent || 0);
      const recyclabilityPercentValue = Number.isFinite(rawRecyclability) ? rawRecyclability : 0;

      const shipmentSdgAlignment = [
        `ODS 12 - Reciclabilidad certificada ${recyclabilityPercentValue.toFixed(1)}%`,
        `ODS 13 - Huella estimada ${carbonFootprint.toFixed(2)} kg CO₂e`,
        `ODS 9 - Trazabilidad digital NFC + Blockchain`,
      ];

      const shipmentSignaturePayload = {
        shipmentId: id,
        shipmentCode: shipment.code,
        providerId: shipment.providerId,
        blockchainHash: shipment.blockchainHash,
        carbonFootprint,
      };

      const digitalSignature = await createDigitalSignature(shipmentSignaturePayload, req.session.user?.rut);

      const certificateData = {
        shipmentCode: shipment.code,
        providerName: provider.name,
        providerRut: provider.rut,
        clientName: shipment.clientName,
        clientRut: shipment.clientRut || undefined,
        totalWeightGr: shipment.totalWeightGr,
        recyclableWeightGr: shipment.recyclableWeightGr,
        recyclabilityPercent: recyclabilityPercentValue,
        recyclabilityLevel: shipment.recyclabilityLevel,
        components: components.map((c: any) => ({
          material: c.material,
          description: c.description,
          unitWeightGr: c.unitWeightGr,
          quantity: c.quantity,
          totalWeightGr: c.totalWeightGr,
          isRecyclable: c.isRecyclable,
        })),
        carbonFootprint,
        qrCode: shipment.qrCode,
        nfcTag: shipment.nfcTag || undefined,
        blockchainHash: shipment.blockchainHash,
        certifiedAt: new Date(shipment.certifiedAt!),
        deliveredAt: shipment.deliveredAt ? new Date(shipment.deliveredAt) : undefined,
        certifiedBy,
        sdgAlignment: shipmentSdgAlignment,
        digitalSignature: digitalSignature ?? undefined,
      };

      const pdfBuffer = await generatePackagingCertificate(certificateData);

      const savedPdf = await savePDF(pdfBuffer, `Certificado-Embalaje-${shipment.code}.pdf`, {
        subdirectory: "shipments",
      });

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="Certificado-Embalaje-${shipment.code}.pdf"`
      );
      res.setHeader("X-Generated-Pdf-Path", savedPdf.relativePath);
      if (digitalSignature) {
        res.setHeader("X-Digital-Signature", digitalSignature.signature);
      }
      res.setHeader("X-Document-Hash", digitalSignature?.documentHash || shipment.blockchainHash || "");
      res.send(pdfBuffer);

      // Log activity
      await storage.createActivity({
        type: "Certificado",
        title: `Certificado descargado: ${shipment.code}`,
        description: `Certificado de embalaje descargado`,
        userId: req.session.user?.id,
        relatedId: id,
        status: "info",
      });
    } catch (error: any) {
      console.error("Error generating certificate:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Add traceability event for shipment (allows receiving company to continue tracing)
  app.post("/api/shipments/:id/trace", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { eventType, location, metadata, companyName } = req.body;

      const shipment = await storage.getShipment(id);
      if (!shipment) {
        return res.status(404).json({ message: "Despacho no encontrado" });
      }

      // Validate event type
      const validEventTypes = ["received", "stored", "processed", "reused", "recycled", "disposed"];
      if (!validEventTypes.includes(eventType)) {
        return res.status(400).json({
          message: "Tipo de evento inválido. Debe ser: received, stored, processed, reused, recycled, disposed"
        });
      }

      // Create activity log for traceability event
      const event = await storage.createActivity({
        type: "Trazabilidad",
        title: `Evento: ${eventType}`,
        description: `Despacho: ${shipment.code}, Ubicación: ${location || companyName || "No especificada"}`,
        userId: null,
        relatedId: shipment.id,
        status: "info",
      });

      res.json({
        success: true,
        event,
        message: "Evento de trazabilidad registrado exitosamente",
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get traceability history for shipment
  app.get("/api/shipments/:id/trace", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const shipment = await storage.getShipment(id);
      if (!shipment) {
        return res.status(404).json({ message: "Despacho no encontrado" });
      }

      // Get all NFC events for this shipment
      const events = await storage.getNFCEvents(shipment.nfcTag || shipment.qrCode);

      // Get provider info
      const provider = await storage.getProvider(shipment.providerId);

      res.json({
        shipment: {
          code: shipment.code,
          status: shipment.status,
          qrCode: shipment.qrCode,
          nfcTag: shipment.nfcTag,
          blockchainHash: shipment.blockchainHash,
          totalWeightGr: shipment.totalWeightGr,
          recyclabilityPercent: shipment.recyclabilityPercent,
          providerName: provider?.name,
          clientName: shipment.clientName,
          certifiedAt: shipment.certifiedAt,
          deliveredAt: shipment.deliveredAt,
        },
        events,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Certification Documents endpoints
  app.get("/api/certification-documents", requireAuth, async (req: Request, res: Response) => {
    try {
      const { certificationId, providerId } = req.query;
      
      const documents = await storage.getCertificationDocuments(
        certificationId as string,
        providerId as string
      );
      
      res.json(documents);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/certification-documents", requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.session.user?.id;
      if (!userId) {
        return res.status(401).json({ message: "No autenticado" });
      }

      const { fileName, fileSize, fileType, fileData, certificationId, providerId, description, category } = req.body;

      if (!fileData) {
        return res.status(400).json({ message: "Falta el contenido del archivo" });
      }

      const document = await storage.createCertificationDocument({
        fileName,
        fileSize,
        fileType,
        fileData, // Base64 encoded file content
        certificationId: certificationId || null,
        providerId: providerId || null,
        uploadedBy: userId,
        description: description || null,
        category: category || 'general',
      });

      // No devolver fileData en la respuesta (puede ser muy grande)
      const { fileData: _, ...documentWithoutData } = document;
      res.json(documentWithoutData);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Download document endpoint
  app.get("/api/certification-documents/:id/download", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const documents = await storage.getCertificationDocuments();
      const document = documents.find(d => d.id === id);
      
      if (!document) {
        return res.status(404).json({ message: "Documento no encontrado" });
      }

      res.json({
        fileName: document.fileName,
        fileType: document.fileType,
        fileData: document.fileData,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/certification-documents/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      await storage.deleteCertificationDocument(id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ========== PRODUCT CATALOG ROUTES ==========
  app.get("/api/products", requireAuth, async (req: Request, res: Response) => {
    try {
      const user = req.session.user;
      if (user?.role === 'proveedor' && user.rut) {
        const provider = await storage.getProviderByRut(user.rut);
        if (provider) {
          const products = await storage.getProductsByProvider(provider.id);
          return res.json(products);
        }
      }
      const products = await storage.getAllProducts();
      res.json(products);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/products/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const product = await storage.getProduct(id);
      if (!product) {
        return res.status(404).json({ message: "Producto no encontrado" });
      }
      res.json(product);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/products", requireRole('proveedor', 'admin', 'manager_operaciones'), async (req: Request, res: Response) => {
    try {
      const user = req.session.user;
      let providerId = req.body.providerId;

      if (user?.role === 'proveedor' && user.rut) {
        const provider = await storage.getProviderByRut(user.rut);
        if (!provider) {
          return res.status(404).json({ message: "Proveedor no encontrado" });
        }
        providerId = provider.id;
      }

      const productData = {
        ...req.body,
        providerId,
      };

      const product = await storage.createProduct(productData);

      // Index in Elasticsearch
      const provider = await storage.getProvider(providerId);
      await elasticsearch.indexDocument(elasticsearch.INDICES.products, product.id, {
        id: product.id,
        name: product.name,
        description: product.description,
        code: product.code,
        providerId: product.providerId,
        providerName: provider?.name || '',
        material: product.material,
        status: product.status,
        createdAt: product.createdAt
      });

      res.status(201).json(product);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/products/:id", requireRole('proveedor', 'admin', 'manager_operaciones'), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const product = await storage.updateProduct(id, req.body);
      if (!product) {
        return res.status(404).json({ message: "Producto no encontrado" });
      }
      res.json(product);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ========== PRODUCTION BATCHES ROUTES ==========
  app.get("/api/batches", requireAuth, async (req: Request, res: Response) => {
    try {
      const user = req.session.user;
      const { productId } = req.query;

      if (productId) {
        const batches = await storage.getBatchesByProduct(productId as string);
        return res.json(batches);
      }

      if (user?.role === 'proveedor' && user.rut) {
        const provider = await storage.getProviderByRut(user.rut);
        if (provider) {
          const batches = await storage.getBatchesByProvider(provider.id);
          return res.json(batches);
        }
      }

      const batches = await storage.getAllBatches();
      res.json(batches);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/batches/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const batch = await storage.getBatch(id);
      if (!batch) {
        return res.status(404).json({ message: "Lote no encontrado" });
      }
      res.json(batch);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/batches", requireRole('proveedor', 'admin', 'manager_operaciones'), async (req: Request, res: Response) => {
    try {
      const user = req.session.user;
      let providerId = req.body.providerId;

      if (user?.role === 'proveedor' && user.rut) {
        const provider = await storage.getProviderByRut(user.rut);
        if (!provider) {
          return res.status(404).json({ message: "Proveedor no encontrado" });
        }
        providerId = provider.id;
      }

      const batchCode = `LOTE-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      const qrCode = `QR-${batchCode}`;
      
      const batchDataForHash = { ...req.body, providerId, batchCode, createdBy: user!.id };
      const blockchainHash = generateBlockchainHashUtil(batchDataForHash);

      try {
        await blockchainService.registerHash(batchCode, blockchainHash, JSON.stringify({ type: "batch" }));
      } catch (e) {
        console.error("Blockchain registration failed:", e);
      }

      const batchData = {
        ...req.body,
        providerId,
        batchCode,
        qrCode,
        blockchainHash,
        createdBy: user!.id,
      };

      const batch = await storage.createBatch(batchData);

      await storage.createActivity({
        type: "batch_created",
        title: `Lote ${batchCode} creado`,
        description: `Nuevo lote de producción creado`,
        userId: user!.id,
        relatedId: batch.id,
        status: "success",
      });

      res.status(201).json(batch);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/batches/:id", requireRole('proveedor', 'admin', 'manager_operaciones'), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const batch = await storage.updateBatch(id, req.body);
      if (!batch) {
        return res.status(404).json({ message: "Lote no encontrado" });
      }
      res.json(batch);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ========== NFC VALIDATIONS ROUTES ==========
  app.get("/api/nfc-validations", requireAuth, async (req: Request, res: Response) => {
    try {
      const { tagId, batchId, shipmentId } = req.query;

      if (tagId) {
        const validations = await storage.getValidationsByTag(tagId as string);
        return res.json(validations);
      }

      if (batchId) {
        const validations = await storage.getValidationsByBatch(batchId as string);
        return res.json(validations);
      }

      if (shipmentId) {
        const validations = await storage.getValidationsByShipment(shipmentId as string);
        return res.json(validations);
      }

      const validations = await storage.getAllValidations();
      res.json(validations);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/nfc-validations/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const validation = await storage.getValidation(id);
      if (!validation) {
        return res.status(404).json({ message: "Validación no encontrada" });
      }
      res.json(validation);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/nfc-validations", requirePermission('nfc:validate', 'nfc:scan'), async (req: Request, res: Response) => {
    try {
      const user = req.session.user;
      const validationData = {
        ...req.body,
        scannedBy: user?.id,
        scannerName: user?.fullName || req.body.scannerName,
        scannerCompany: req.body.scannerCompany,
      };

      const validation = await storage.createValidation(validationData);

      await storage.createActivity({
        type: "nfc_validation",
        title: `Tag ${req.body.tagId} validado`,
        description: `Validación ${req.body.validationType} registrada`,
        userId: user?.id,
        relatedId: validation.id,
        status: validation.isValid ? "success" : "error",
      });

      res.status(201).json(validation);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ========== CERTIFICATION REQUESTS ROUTES ==========
  // Public route - no authentication required
  app.post("/api/public/certification-requests", upload.array('documents', 5), async (req: Request, res: Response) => {
    try {
      const validatedData = insertCertificationRequestSchema.parse(req.body);
      
      const files = req.files as Express.Multer.File[];
      const documents = files ? files.map(file => ({
        fileName: file.originalname,
        fileSize: file.size,
        fileType: file.mimetype,
        fileData: file.buffer.toString('base64'),
        category: file.fieldname || 'otros'
      })) : [];

      const request = await certificationRequestService.createRequest(validatedData, documents);

      res.status(201).json({ 
        success: true,
        requestId: request.id,
        message: 'Solicitud de certificación creada exitosamente'
      });
    } catch (error: any) {
      console.error('Error creating certification request:', error);
      res.status(400).json({ message: error.message });
    }
  });

  // Get all certification requests (admin/evaluador/auditor only)
  app.get("/api/certification-requests", requireRole('admin', 'evaluador', 'auditor'), async (req: Request, res: Response) => {
    try {
      const { status } = req.query;
      const requests = await storage.getAllCertificationRequests();
      
      const filtered = status 
        ? requests.filter(r => r.status === status)
        : requests;
      
      res.json(filtered);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get single certification request with documents (admin/evaluador/auditor only)
  app.get("/api/certification-requests/:id", requireRole('admin', 'evaluador', 'auditor'), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const request = await storage.getCertificationRequest(id);
      
      if (!request) {
        return res.status(404).json({ message: "Solicitud no encontrada" });
      }

      const documents = await storage.getRequestDocuments(id);
      
      res.json({
        ...request,
        documents
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Approve certification request (admin only)
  app.post("/api/certification-requests/:id/approve", requireRole('admin'), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { reviewNotes } = req.body;
      const userId = req.session.user!.id;

      const result = await certificationRequestService.approveRequest(id, userId, reviewNotes);

      if (!result.success) {
        return res.status(400).json({ message: result.error });
      }

      res.json({
        success: true,
        message: 'Solicitud aprobada exitosamente',
        username: result.username,
        tempPassword: result.tempPassword,
        userId: result.userId,
        providerId: result.providerId,
        certificationId: result.certificationId
      });
    } catch (error: any) {
      console.error('Error approving certification request:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Reject certification request (admin only)
  app.post("/api/certification-requests/:id/reject", requireRole('admin'), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { reviewNotes } = req.body;

      if (!reviewNotes || reviewNotes.trim() === '') {
        return res.status(400).json({ message: 'Las notas de revisión son requeridas para rechazar una solicitud' });
      }

      const userId = req.session.user!.id;
      const result = await certificationRequestService.rejectRequest(id, userId, reviewNotes);

      if (!result.success) {
        return res.status(400).json({ message: result.error });
      }

      res.json({
        success: true,
        message: 'Solicitud rechazada'
      });
    } catch (error: any) {
      console.error('Error rejecting certification request:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // ========== ELASTICSEARCH SEARCH ROUTES ==========

  // Global search across all entities
  app.get("/api/search", requireAuth, async (req: Request, res: Response) => {
    try {
      const query = req.query.q as string;
      const from = parseInt(req.query.from as string || '0');
      const size = parseInt(req.query.size as string || '20');

      if (!query || query.trim() === '') {
        return res.status(400).json({ message: "Query parameter 'q' is required" });
      }

      const results = await elasticsearch.globalSearch(query, from, size);
      res.json(results);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Search certifications
  app.get("/api/search/certifications", requireAuth, async (req: Request, res: Response) => {
    try {
      const query = req.query.q as string || '';
      const from = parseInt(req.query.from as string || '0');
      const size = parseInt(req.query.size as string || '20');
      const filters: any = {};

      if (req.query.status) filters.status = req.query.status;
      if (req.query.providerId) filters.providerId = req.query.providerId;

      const results = await elasticsearch.search(
        elasticsearch.INDICES.certifications,
        query,
        filters,
        from,
        size
      );

      res.json(results);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Search providers
  app.get("/api/search/providers", requireAuth, async (req: Request, res: Response) => {
    try {
      const query = req.query.q as string || '';
      const from = parseInt(req.query.from as string || '0');
      const size = parseInt(req.query.size as string || '20');
      const filters: any = {};

      if (req.query.status) filters.status = req.query.status;
      if (req.query.type) filters.type = req.query.type;

      const results = await elasticsearch.search(
        elasticsearch.INDICES.providers,
        query,
        filters,
        from,
        size
      );

      res.json(results);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Search products
  app.get("/api/search/products", requireAuth, async (req: Request, res: Response) => {
    try {
      const query = req.query.q as string || '';
      const from = parseInt(req.query.from as string || '0');
      const size = parseInt(req.query.size as string || '20');
      const filters: any = {};

      if (req.query.category) filters.category = req.query.category;
      if (req.query.providerId) filters.providerId = req.query.providerId;

      const results = await elasticsearch.search(
        elasticsearch.INDICES.products,
        query,
        filters,
        from,
        size
      );

      res.json(results);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Search shipments
  app.get("/api/search/shipments", requireAuth, async (req: Request, res: Response) => {
    try {
      const query = req.query.q as string || '';
      const from = parseInt(req.query.from as string || '0');
      const size = parseInt(req.query.size as string || '20');
      const filters: any = {};

      if (req.query.status) filters.status = req.query.status;
      if (req.query.providerId) filters.providerId = req.query.providerId;

      const results = await elasticsearch.search(
        elasticsearch.INDICES.shipments,
        query,
        filters,
        from,
        size
      );

      res.json(results);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Autocomplete suggestions
  app.get("/api/search/suggestions", requireAuth, async (req: Request, res: Response) => {
    try {
      const query = req.query.q as string;
      const field = req.query.field as string || 'name';
      const index = req.query.index as string || elasticsearch.INDICES.providers;

      if (!query || query.trim() === '') {
        return res.json([]);
      }

      const suggestions = await elasticsearch.getSuggestions(index, field, query, 5);
      res.json(suggestions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ========== SICREP SEAL GENERATION ==========
  // Generate SICREP seal/adhesive PDF
  app.get("/api/certifications/:id/seal", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const size = (req.query.size as SealSize) || "medium";

      const cert = await storage.getCertification(id);
      if (!cert) {
        return res.status(404).json({ message: "Certificación no encontrada" });
      }

      if (!cert.issuedAt) {
        return res.status(400).json({
          message: "El certificado aún no ha sido emitido. Solo se pueden generar sellos para certificados publicados."
        });
      }

      // Get provider
      const provider = await storage.getProvider(cert.providerId);
      if (!provider) {
        return res.status(404).json({ message: "Proveedor no encontrado" });
      }

      // Get CPS (optional, for material type)
      const cps = cert.cpsId ? await storage.getCPS(cert.cpsId) : null;

      // Determine status text based on score
      let status = "Certificado";
      const score = cert.scoreTotal ?? 0;
      if (score >= 85) {
        status = "Excelente";
      } else if (score >= 70) {
        status = "Certificado";
      } else if (score >= 60) {
        status = "Aprobado";
      }

      const sealData = {
        certificationCode: cert.code,
        providerName: provider.name,
        providerRut: provider.rut,
        nfcTag: cert.nfcTag || undefined,
        qrCode: cert.qrCode || undefined,
        blockchainHash: cert.blockchainHash || undefined,
        issuedAt: new Date(cert.issuedAt),
        expiresAt: cert.expiresAt ? new Date(cert.expiresAt) : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        scoreTotal: cert.scoreTotal || 0,
        status,
        materialType: cps?.material,
        recyclability: cps?.recyclability,
      };

      const pdfBuffer = await generateSicrepSeal(sealData, size);

      const savedPdf = await savePDF(pdfBuffer, `Sello-SICREP-${cert.code}-${size}.pdf`, {
        subdirectory: "sicrep-seals",
      });

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="Sello-SICREP-${cert.code}-${size}.pdf"`);
      res.setHeader("X-Generated-Pdf-Path", savedPdf.relativePath);
      res.send(pdfBuffer);

      // Log activity
      await storage.createActivity({
        type: "Certificación",
        title: `Sello SICREP generado: ${cert.code}`,
        description: `Tamaño: ${size}`,
        userId: req.session.user?.id,
        relatedId: id,
        status: "info",
      });
    } catch (error: any) {
      console.error("Error generating seal:", error);
      res.status(500).json({ message: error.message });
    }
  });



  // ========== MONITOREO ESG EN TIEMPO REAL ==========

  // Registrar datos de panel solar
  app.post("/api/monitoring/solar-panel", async (req: Request, res: Response) => {
    try {
      const { panelId, currentPower, voltage, current, efficiency, temperature } = req.body;

      if (!panelId || currentPower === undefined) {
        return res.status(400).json({ message: "panelId y currentPower son requeridos" });
      }

      const data = monitoringService.registerSolarPanelData({
        panelId,
        currentPower,
        voltage: voltage || 0,
        current: current || 0,
        efficiency: efficiency || 0,
        temperature: temperature || 25,
      });

      res.json({
        success: true,
        data,
        message: "Datos de panel solar registrados",
      });
    } catch (error: any) {
      console.error("Error registering solar panel data:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Calcular y registrar métricas energéticas
  app.post("/api/monitoring/energy-metrics", async (req: Request, res: Response) => {
    try {
      const { solarProduction, totalConsumption, systemLoss } = req.body;

      if (solarProduction === undefined || totalConsumption === undefined) {
        return res.status(400).json({
          message: "solarProduction y totalConsumption son requeridos"
        });
      }

      const metrics = monitoringService.calculateEnergyMetrics(
        solarProduction,
        totalConsumption,
        systemLoss
      );

      res.json({
        success: true,
        metrics,
        message: "Métricas energéticas calculadas",
      });
    } catch (error: any) {
      console.error("Error calculating energy metrics:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Registrar tracking de despacho
  app.post("/api/monitoring/shipment-tracking", async (req: Request, res: Response) => {
    try {
      const {
        shipmentId,
        currentLocation,
        speed,
        temperature,
        humidity,
        status,
        estimatedArrival
      } = req.body;

      if (!shipmentId || !currentLocation) {
        return res.status(400).json({
          message: "shipmentId y currentLocation son requeridos"
        });
      }

      const data = monitoringService.registerShipmentTracking({
        shipmentId,
        currentLocation,
        speed: speed || 0,
        temperature: temperature || 20,
        humidity: humidity || 50,
        status: status || 'in_transit',
        estimatedArrival: estimatedArrival ? new Date(estimatedArrival) : undefined,
      });

      res.json({
        success: true,
        data,
        message: "Tracking de despacho registrado",
      });
    } catch (error: any) {
      console.error("Error registering shipment tracking:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Registrar datos de sensor ambiental
  app.post("/api/monitoring/environmental-sensor", async (req: Request, res: Response) => {
    try {
      const { sensorId, type, value, unit, status, location } = req.body;

      if (!sensorId || !type || value === undefined) {
        return res.status(400).json({
          message: "sensorId, type y value son requeridos"
        });
      }

      const data = monitoringService.registerEnvironmentalSensor({
        sensorId,
        type,
        value,
        unit: unit || '',
        status: status || 'normal',
        location: location || 'Unknown',
      });

      res.json({
        success: true,
        data,
        message: "Datos de sensor ambiental registrados",
      });
    } catch (error: any) {
      console.error("Error registering environmental sensor:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Obtener todas las métricas actuales de monitoreo
  app.get("/api/monitoring/current", requireAuth, async (_req: Request, res: Response) => {
    try {
      const metrics = monitoringService.getCurrentMetrics();
      res.json(metrics);
    } catch (error: any) {
      console.error("Error getting current metrics:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Obtener histórico de energía
  app.get("/api/monitoring/energy-history", requireAuth, async (req: Request, res: Response) => {
    try {
      const hours = parseInt(req.query.hours as string || '24');
      const history = monitoringService.getEnergyHistory(hours);
      res.json(history);
    } catch (error: any) {
      console.error("Error getting energy history:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Analizar rendimiento de paneles solares
  app.get("/api/monitoring/solar-analysis", requireAuth, async (_req: Request, res: Response) => {
    try {
      const analysis = monitoringService.analyzeSolarPerformance();
      res.json(analysis);
    } catch (error: any) {
      console.error("Error analyzing solar performance:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Limpiar datos antiguos (mantenimiento)
  app.post("/api/monitoring/cleanup", requireRole('admin', 'super_admin'), async (req: Request, res: Response) => {
    try {
      const hours = parseInt(req.body.hoursToKeep || '72');
      const result = monitoringService.cleanOldData(hours);
      res.json({
        success: true,
        ...result,
        message: "Limpieza de datos completada",
      });
    } catch (error: any) {
      console.error("Error cleaning old data:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Download presentation document
  app.get("/api/download/presentacion", async (req: Request, res: Response) => {
    try {
      const fs = await import('fs/promises');
      const path = await import('path');
      const filePath = path.join(process.cwd(), 'docs', 'PRESENTACION_SICREP.md');

      const fileContent = await fs.readFile(filePath, 'utf-8');

      res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="PRESENTACION_SICREP.md"');
      res.send(fileContent);
    } catch (error: any) {
      console.error("Error downloading presentation:", error);
      res.status(500).json({ message: "Error al descargar la presentación", error: error.message });
    }
  });

  // Sample PDFs endpoints for demo
  app.get("/api/sample-pdfs/generate", async (_req: Request, res: Response) => {
    try {
      const fs = await import('fs/promises');
      const path = await import('path');
      const PDFDocument = (await import('pdfkit')).default;
      
      const pruebaDir = path.join(process.cwd(), 'public', 'prueba');
      await fs.mkdir(pruebaDir, { recursive: true });
      
      const samplePDFs = [
        { name: "01-certificado-rep-oficial.pdf", title: "Certificado REP Oficial - EJEMPLO", subtitle: "Certificación según Ley 20.920" },
        { name: "02-certificado-bono-verde.pdf", title: "Certificado Bono Verde - EJEMPLO", subtitle: "Green Bond Certificate ICMA" },
        { name: "03-informe-esg-huella-carbono.pdf", title: "Informe ESG - EJEMPLO", subtitle: "Métricas Ambientales y Copper Mark" },
        { name: "04-certificado-iso-auditoria.pdf", title: "Certificado ISO - EJEMPLO", subtitle: "Conformidad ISO 9001/14001" },
        { name: "05-certificado-embalaje.pdf", title: "Certificado de Embalaje - EJEMPLO", subtitle: "Validación Packaging Sostenible" },
        { name: "06a-sello-sicrep-pequeno.pdf", title: "Sello SICREP Pequeño - EJEMPLO", subtitle: "Etiqueta Adhesiva QR" },
        { name: "06b-sello-sicrep-mediano.pdf", title: "Hoja de Sellos - EJEMPLO", subtitle: "30 Sellos por Hoja A4" },
        { name: "07-reporte-evaluacion.pdf", title: "Reporte de Evaluación - EJEMPLO", subtitle: "Informe Técnico Detallado" },
      ];
      
      for (const sample of samplePDFs) {
        const doc = new PDFDocument({ margin: 50 });
        const filePath = path.join(pruebaDir, sample.name);
        const writeStream = (await import('fs')).createWriteStream(filePath);
        
        doc.pipe(writeStream);
        
        doc.fontSize(12).fillColor('#22c55e').text('SICREP', 50, 50);
        doc.fontSize(8).fillColor('#666').text('Sistema Integral de Certificación REP', 50, 65);
        
        doc.moveTo(50, 90).lineTo(545, 90).strokeColor('#e5e5e5').stroke();
        
        doc.fontSize(24).fillColor('#1a1a1a').text(sample.title, 50, 120, { align: 'center' });
        doc.fontSize(14).fillColor('#666').text(sample.subtitle, 50, 160, { align: 'center' });
        
        doc.roundedRect(50, 200, 495, 80, 8).fillColor('#f0fdf4').fill();
        doc.fontSize(10).fillColor('#166534').text('DOCUMENTO DE DEMOSTRACIÓN', 70, 220);
        doc.fontSize(9).fillColor('#166534').text('Este es un documento de ejemplo generado automáticamente por SICREP.', 70, 240);
        doc.text('Los datos mostrados son ilustrativos y no representan una certificación real.', 70, 255);
        
        doc.roundedRect(50, 300, 495, 200, 8).strokeColor('#e5e5e5').stroke();
        
        doc.fontSize(11).fillColor('#1a1a1a').text('Información de Ejemplo', 70, 320);
        doc.fontSize(9).fillColor('#666');
        doc.text('Empresa: Envases del Norte S.A.', 70, 345);
        doc.text('RUT: 76.543.210-K', 70, 360);
        doc.text('Código: SICREP-CL-2025-000001', 70, 375);
        doc.text('Fecha: ' + new Date().toLocaleDateString('es-CL'), 70, 390);
        doc.text('Estado: EJEMPLO - NO VÁLIDO', 70, 405);
        doc.text('Hash: 0x' + Array(40).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join(''), 70, 420);
        doc.text('Vigencia: 12 meses desde emisión', 70, 435);
        doc.text('Categoría: Verde (≥85 pts)', 70, 450);
        
        doc.fontSize(8).fillColor('#999').text('Una empresa de ReGira Innovación', 50, 750, { align: 'center' });
        doc.text('www.sicrep.cl | contacto@sicrep.cl', 50, 762, { align: 'center' });
        
        doc.end();
        
        await new Promise<void>((resolve, reject) => {
          writeStream.on('finish', () => resolve());
          writeStream.on('error', reject);
        });
      }
      
      res.json({ 
        success: true, 
        message: `${samplePDFs.length} PDFs de ejemplo generados correctamente`,
        files: samplePDFs.map(p => `/prueba/${p.name}`)
      });
    } catch (error: any) {
      console.error("Error generating sample PDFs:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // ==================== CALENDAR ROUTES ====================
  // Calendar service for evaluation appointments

  // Check calendar connection status
  app.get("/api/calendar/status", requireAuth, async (req: Request, res: Response) => {
    try {
      const connected = await calendarService.isConnected();
      res.json({ connected });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // List upcoming SICREP events
  app.get("/api/calendar/events", requireAuth, async (req: Request, res: Response) => {
    try {
      const maxResults = parseInt(req.query.limit as string) || 10;
      const events = await calendarService.listUpcomingEvents(maxResults);
      res.json(events);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Schedule an evaluation appointment
  app.post("/api/calendar/schedule-evaluation", requireAuth, requireRole('admin', 'super_admin', 'evaluador_principal', 'evaluador_campo'), async (req: Request, res: Response) => {
    try {
      const { certificationId, providerName, evaluatorEmail, providerEmail, scheduledDate, evaluationType, notes } = req.body;
      
      if (!certificationId || !providerName || !evaluatorEmail || !providerEmail || !scheduledDate || !evaluationType) {
        return res.status(400).json({ message: "Faltan campos requeridos" });
      }

      const eventId = await calendarService.scheduleEvaluation({
        certificationId,
        providerName,
        evaluatorEmail,
        providerEmail,
        scheduledDate: new Date(scheduledDate),
        evaluationType,
        notes
      });

      if (eventId) {
        res.json({ success: true, eventId, message: "Evaluación programada correctamente" });
      } else {
        res.status(500).json({ success: false, message: "No se pudo crear el evento en el calendario" });
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Create certification expiration reminder
  app.post("/api/calendar/expiration-reminder", requireAuth, requireRole('admin', 'super_admin'), async (req: Request, res: Response) => {
    try {
      const { certificationId, providerName, expirationDate, recipientEmail } = req.body;
      
      if (!certificationId || !providerName || !expirationDate || !recipientEmail) {
        return res.status(400).json({ message: "Faltan campos requeridos" });
      }

      const eventId = await calendarService.createCertificationReminder(
        certificationId,
        providerName,
        new Date(expirationDate),
        recipientEmail
      );

      if (eventId) {
        res.json({ success: true, eventId, message: "Recordatorio creado correctamente" });
      } else {
        res.status(500).json({ success: false, message: "No se pudo crear el recordatorio" });
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Delete a calendar event
  app.delete("/api/calendar/events/:eventId", requireAuth, requireRole('admin', 'super_admin'), async (req: Request, res: Response) => {
    try {
      const { eventId } = req.params;
      const success = await calendarService.deleteEvent(eventId);
      
      if (success) {
        res.json({ success: true, message: "Evento eliminado" });
      } else {
        res.status(500).json({ success: false, message: "No se pudo eliminar el evento" });
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ============================================
  // COURSES - Sistema de Clases Online
  // ============================================

  // Get all courses (published only for non-admin)
  app.get("/api/courses", requireAuth, async (req: Request, res: Response) => {
    try {
      const user = req.session.user;
      let allCourses;
      
      if (isAdminRole(user?.role)) {
        allCourses = await storage.getAllCourses();
      } else {
        allCourses = await storage.getPublishedCourses();
      }
      
      // Get user enrollments to include progress
      const enrollments = user ? await storage.getUserEnrollments(user.id) : [];
      const enrollmentMap = new Map(enrollments.map(e => [e.courseId, e]));
      
      const coursesWithProgress = allCourses.map(course => ({
        ...course,
        enrollment: enrollmentMap.get(course.id) || null
      }));
      
      res.json(coursesWithProgress);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get single course with lessons
  app.get("/api/courses/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const course = await storage.getCourse(id);
      
      if (!course) {
        return res.status(404).json({ message: "Curso no encontrado" });
      }
      
      const lessons = await storage.getLessonsByCourse(id);
      const user = req.session.user;
      
      let enrollment = null;
      let lessonProgressList: any[] = [];
      
      if (user) {
        enrollment = await storage.getEnrollment(user.id, id);
        lessonProgressList = await storage.getUserLessonProgress(user.id, id);
      }
      
      const progressMap = new Map(lessonProgressList.map(p => [p.lessonId, p]));
      
      const lessonsWithProgress = lessons.map(lesson => ({
        ...lesson,
        progress: progressMap.get(lesson.id) || null
      }));
      
      res.json({
        ...course,
        lessons: lessonsWithProgress,
        enrollment
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Create course (admin only)
  app.post("/api/courses", requireAuth, requireRole('admin', 'super_admin'), async (req: Request, res: Response) => {
    try {
      const courseData = {
        ...req.body,
        createdBy: req.session.user?.id
      };
      
      const course = await storage.createCourse(courseData);
      res.status(201).json(course);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Update course (admin only)
  app.patch("/api/courses/:id", requireAuth, requireRole('admin', 'super_admin'), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const course = await storage.updateCourse(id, req.body);
      
      if (!course) {
        return res.status(404).json({ message: "Curso no encontrado" });
      }
      
      res.json(course);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Delete course (admin only)
  app.delete("/api/courses/:id", requireAuth, requireRole('admin', 'super_admin'), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteCourse(id);
      
      if (success) {
        res.json({ success: true, message: "Curso eliminado" });
      } else {
        res.status(404).json({ message: "Curso no encontrado" });
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Create lesson (admin only)
  app.post("/api/courses/:courseId/lessons", requireAuth, requireRole('admin', 'super_admin'), async (req: Request, res: Response) => {
    try {
      const { courseId } = req.params;
      const course = await storage.getCourse(courseId);
      
      if (!course) {
        return res.status(404).json({ message: "Curso no encontrado" });
      }
      
      const lessonData = {
        ...req.body,
        courseId
      };
      
      const lesson = await storage.createLesson(lessonData);
      
      // Update course total lessons
      const lessons = await storage.getLessonsByCourse(courseId);
      const totalDuration = lessons.reduce((sum, l) => sum + (l.durationMinutes || 0), 0);
      await storage.updateCourse(courseId, {
        totalLessons: lessons.length,
        durationMinutes: totalDuration
      });
      
      res.status(201).json(lesson);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Update lesson (admin only)
  app.patch("/api/lessons/:id", requireAuth, requireRole('admin', 'super_admin'), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const lesson = await storage.updateLesson(id, req.body);
      
      if (!lesson) {
        return res.status(404).json({ message: "Lección no encontrada" });
      }
      
      res.json(lesson);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Delete lesson (admin only)
  app.delete("/api/lessons/:id", requireAuth, requireRole('admin', 'super_admin'), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const lesson = await storage.getLesson(id);
      
      if (!lesson) {
        return res.status(404).json({ message: "Lección no encontrada" });
      }
      
      const success = await storage.deleteLesson(id);
      
      if (success) {
        // Update course total lessons
        const lessons = await storage.getLessonsByCourse(lesson.courseId);
        const totalDuration = lessons.reduce((sum, l) => sum + (l.durationMinutes || 0), 0);
        await storage.updateCourse(lesson.courseId, {
          totalLessons: lessons.length,
          durationMinutes: totalDuration
        });
        
        res.json({ success: true, message: "Lección eliminada" });
      } else {
        res.status(500).json({ message: "Error al eliminar lección" });
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Enroll in course
  app.post("/api/courses/:courseId/enroll", requireAuth, async (req: Request, res: Response) => {
    try {
      const { courseId } = req.params;
      const userId = req.session.user?.id;
      
      if (!userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      
      const course = await storage.getCourse(courseId);
      if (!course) {
        return res.status(404).json({ message: "Curso no encontrado" });
      }
      
      // Check if already enrolled
      const existing = await storage.getEnrollment(userId, courseId);
      if (existing) {
        return res.status(400).json({ message: "Ya estás inscrito en este curso" });
      }
      
      const enrollment = await storage.createEnrollment({
        userId,
        courseId,
        progressPercent: 0,
        lessonsCompleted: 0,
        certificateIssued: false
      });
      
      res.status(201).json(enrollment);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Update lesson progress
  app.post("/api/lessons/:lessonId/progress", requireAuth, async (req: Request, res: Response) => {
    try {
      const { lessonId } = req.params;
      const userId = req.session.user?.id;
      const { isCompleted, watchedSeconds } = req.body;
      
      if (!userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      
      const lesson = await storage.getLesson(lessonId);
      if (!lesson) {
        return res.status(404).json({ message: "Lección no encontrada" });
      }
      
      // Check enrollment
      const enrollment = await storage.getEnrollment(userId, lesson.courseId);
      if (!enrollment) {
        return res.status(400).json({ message: "No estás inscrito en este curso" });
      }
      
      // Get or create progress
      let progress = await storage.getLessonProgress(userId, lessonId);
      
      if (progress) {
        progress = await storage.updateLessonProgress(progress.id, {
          isCompleted: isCompleted ?? progress.isCompleted,
          watchedSeconds: watchedSeconds ?? progress.watchedSeconds,
          completedAt: isCompleted ? new Date() : progress.completedAt
        });
      } else {
        progress = await storage.createLessonProgress({
          userId,
          lessonId,
          courseId: lesson.courseId,
          isCompleted: isCompleted || false,
          watchedSeconds: watchedSeconds || 0,
          completedAt: isCompleted ? new Date() : undefined
        });
      }
      
      // Update enrollment progress
      const allLessons = await storage.getLessonsByCourse(lesson.courseId);
      const allProgress = await storage.getUserLessonProgress(userId, lesson.courseId);
      const completedCount = allProgress.filter(p => p.isCompleted).length;
      const progressPercent = allLessons.length > 0 
        ? Math.round((completedCount / allLessons.length) * 100) 
        : 0;
      
      await storage.updateEnrollment(enrollment.id, {
        progressPercent,
        lessonsCompleted: completedCount,
        lastAccessedAt: new Date(),
        completedAt: progressPercent === 100 ? new Date() : undefined
      });
      
      res.json(progress);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // AI: Generate course outline
  app.post("/api/courses/ai/generate-outline", requireAuth, requireRole('admin', 'super_admin'), async (req: Request, res: Response) => {
    try {
      const { topic, category, level, targetAudience } = req.body;
      
      if (!topic || !category || !level) {
        return res.status(400).json({ message: "Faltan campos requeridos: topic, category, level" });
      }
      
      const { courseAIService } = await import("./services/courseAIService");
      const outline = await courseAIService.generateCourseOutline(topic, category, level, targetAudience);
      
      res.json(outline);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // AI: Generate lesson content
  app.post("/api/courses/ai/generate-content", requireAuth, requireRole('admin', 'super_admin'), async (req: Request, res: Response) => {
    try {
      const { courseTitle, lessonTitle, lessonType } = req.body;
      
      if (!courseTitle || !lessonTitle || !lessonType) {
        return res.status(400).json({ message: "Faltan campos requeridos" });
      }
      
      const { courseAIService } = await import("./services/courseAIService");
      const content = await courseAIService.generateLessonContent(courseTitle, lessonTitle, lessonType);
      
      res.json({ content });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // AI: Generate quiz
  app.post("/api/courses/ai/generate-quiz", requireAuth, requireRole('admin', 'super_admin'), async (req: Request, res: Response) => {
    try {
      const { courseTitle, lessonTitle, numberOfQuestions } = req.body;
      
      if (!courseTitle || !lessonTitle) {
        return res.status(400).json({ message: "Faltan campos requeridos" });
      }
      
      const { courseAIService } = await import("./services/courseAIService");
      const questions = await courseAIService.generateQuiz(courseTitle, lessonTitle, numberOfQuestions || 5);
      
      res.json({ questions });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // AI: Explain concept (for students)
  app.post("/api/courses/ai/explain", requireAuth, async (req: Request, res: Response) => {
    try {
      const { concept, context } = req.body;
      
      if (!concept) {
        return res.status(400).json({ message: "Falta el concepto a explicar" });
      }
      
      const { courseAIService } = await import("./services/courseAIService");
      const explanation = await courseAIService.explainConcept(concept, context || "normativa REP y sostenibilidad");
      
      res.json({ explanation });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get user's enrolled courses
  app.get("/api/my-courses", requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.session.user?.id;
      
      if (!userId) {
        return res.status(401).json({ message: "No autenticado" });
      }
      
      const enrollments = await storage.getUserEnrollments(userId);
      const coursesWithProgress = await Promise.all(
        enrollments.map(async (enrollment) => {
          const course = await storage.getCourse(enrollment.courseId);
          return {
            ...course,
            enrollment
          };
        })
      );
      
      res.json(coursesWithProgress.filter(c => c.id));
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ============================================
  // ZOHO CRM ROUTES
  // ============================================

  // Get Zoho CRM status
  app.get("/api/zoho/status", requireRole('admin'), async (_req: Request, res: Response) => {
    try {
      const status = zohoCrmService.getStatus();
      res.json(status);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get leads from Zoho
  app.get("/api/zoho/leads", requireRole('admin'), async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const leads = await zohoCrmService.getLeads(page);
      res.json(leads);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Create lead in Zoho
  app.post("/api/zoho/leads", requireRole('admin'), async (req: Request, res: Response) => {
    try {
      const result = await zohoCrmService.createLead(req.body);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get accounts from Zoho
  app.get("/api/zoho/accounts", requireRole('admin'), async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const accounts = await zohoCrmService.getAccounts(page);
      res.json(accounts);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get contacts from Zoho
  app.get("/api/zoho/contacts", requireRole('admin'), async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const contacts = await zohoCrmService.getContacts(page);
      res.json(contacts);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Sync provider to Zoho CRM
  app.post("/api/zoho/sync-provider/:providerId", requireRole('admin'), async (req: Request, res: Response) => {
    try {
      const { providerId } = req.params;
      const provider = await storage.getProvider(providerId);
      
      if (!provider) {
        return res.status(404).json({ message: "Proveedor no encontrado" });
      }

      const result = await zohoCrmService.syncProviderToZoho({
        id: provider.id,
        name: provider.name,
        rut: provider.rut,
        email: provider.email,
        phone: provider.phone || undefined,
        address: provider.address || undefined,
        status: provider.status || 'normal'
      });

      res.json({ 
        success: true, 
        message: `Proveedor sincronizado como ${result.module}`,
        zohoId: result.zohoId
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Convert lead to account (when provider gets certified)
  app.post("/api/zoho/convert-lead/:leadId", requireRole('admin'), async (req: Request, res: Response) => {
    try {
      const { leadId } = req.params;
      const { name, rut, email, phone, address } = req.body;

      const result = await zohoCrmService.convertLeadToAccount(leadId, {
        name,
        rut,
        email,
        phone,
        address
      });

      res.json({ 
        success: true, 
        message: "Lead convertido a cuenta y contacto",
        accountId: result.accountId,
        contactId: result.contactId
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Register agent routes
  setupAgentRoutes(app);

  const httpServer = createServer(app);
  return httpServer;
}

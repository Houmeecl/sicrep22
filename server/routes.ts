import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { db } from "./db";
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
  fieldEvaluations,
  fieldEvaluationPhotos,
  fieldEvaluationNFCScans,
  certifications,
  users,
} from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";
import { randomUUID } from "crypto";
import { z } from "zod";
import { AVAILABLE_PANELS } from "@shared/panel-permissions";
import bcrypt from "bcrypt";
import multer from "multer";
import {
  calculatePackagingMetrics,
  generateShipmentCode,
  generateNFCTag as generateNFCTagUtil,
  generateBlockchainHash as generateBlockchainHashUtil,
  generateQRCode as generateQRCodeUtil,
} from "./packaging-calculator";
import QRCode from "qrcode";
import { generateOfficialREPCertificate, generateEvaluationReport } from "./pdf-generator";
import { calculateESGMetrics, calculateAggregatedESG } from "./esg-calculator";
import { generateESGReport } from "./esg-pdf-generator";
import { CertificationRequestService } from "./services/certificationRequests";
import { nfcProgrammingService } from "./services/nfcProgrammingService";
import { registerDashboardRoutes } from "./routes/dashboards";
import nfcTraceabilityRoutes from "./microservices/nfc-traceability/routes";
import { apiGateway } from "./gateway";
import { 
  loginLimiter, 
  apiLimiter,
  strictLimiter,
  uploadLimiter,
  registerSecurityMiddleware, 
  getHealthStatus,
  validateEnvironment
} from "./middleware/production";
import { sendEmail, emailTemplates } from "./services/email";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { ObjectPermission } from "./objectAcl";
import { 
  paginationSchema, 
  searchSchema,
  dateRangeSchema,
  providersFilterSchema,
  usersFilterSchema,
  nfcEventsFilterSchema,
  workflowHistoryFilterSchema
} from "./pagination";
import { logger } from "./logger";

// Helper to generate unique codes
function generateCode(prefix: string, year: number, sequence: number): string {
  return `${prefix}-CL-${year}-${String(sequence).padStart(6, '0')}`;
}

// Haversine formula to calculate distance between two geo points
function calculateDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Authentication middleware
function requireAuth(req: Request, res: Response, next: any) {
  if (!req.session.user) {
    return res.status(401).json({ message: "No autenticado" });
  }
  next();
}

// Role-based authorization middleware
function requireRole(...allowedRoles: string[]) {
  return (req: Request, res: Response, next: any) => {
    if (!req.session.user) {
      return res.status(401).json({ message: "No autenticado" });
    }
    if (!allowedRoles.includes(req.session.user.role)) {
      return res.status(403).json({ message: "No autorizado para esta acción" });
    }
    next();
  };
}

export function registerRoutes(app: Express): Server {
  // Validate environment on startup
  try {
    validateEnvironment();
  } catch (error: any) {
    console.error("❌ Environment validation failed:", error.message);
    process.exit(1);
  }

  // Security middleware is registered globally in server/index.ts (before CSRF)
  
  // Apply API rate limiting to all routes
  app.use(apiLimiter);

  // Register API Gateway for multi-app architecture
  app.use(apiGateway);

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

  // Health check endpoint (for monitoring)
  app.get("/health", async (_req: Request, res: Response) => {
    try {
      const health = await getHealthStatus();
      res.json(health);
    } catch (error: any) {
      res.status(503).json({ status: "unhealthy", message: error.message });
    }
  });

  // ========== OBJECT STORAGE ROUTES ==========
  
  // Serve public assets (PDFs, images, etc.)
  app.get("/public-objects/:filePath(*)", async (req: Request, res: Response) => {
    const filePath = req.params.filePath;
    const objectStorageService = new ObjectStorageService();
    try {
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      objectStorageService.downloadObject(file, res);
    } catch (error) {
      console.error("Error searching for public object:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Serve private objects with ACL enforcement
  // Also handle HEAD requests with same logic
  const handlePrivateObject = async (req: Request, res: Response) => {
    const userId = req.session.user?.id;
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      
      // Check ACL
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId,
        requestedPermission: ObjectPermission.READ,
      });
      
      if (!canAccess) {
        // Use same delay for both 403 and 404 to prevent timing attacks
        await new Promise(resolve => setTimeout(resolve, 100));
        return res.status(404).json({ error: "Not found" });
      }
      
      if (req.method === 'HEAD') {
        // For HEAD, just return headers without body
        const [metadata] = await objectFile.getMetadata();
        res.set({
          "Content-Type": metadata.contentType || "application/octet-stream",
          "Content-Length": metadata.size,
        });
        return res.status(200).end();
      }
      
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error accessing object:", error);
      // Use same response for both errors to prevent timing attacks
      await new Promise(resolve => setTimeout(resolve, 100));
      return res.status(404).json({ error: "Not found" });
    }
  };
  
  app.get("/objects/:objectPath(*)", handlePrivateObject);
  app.head("/objects/:objectPath(*)", handlePrivateObject);

  // Get presigned upload URL
  app.post("/api/objects/upload", uploadLimiter, requireAuth, async (req: Request, res: Response) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error: any) {
      console.error("Error generating upload URL:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Set ACL policy after upload
  // IMPORTANT: This should be called immediately after presigned URL upload
  app.put("/api/objects/acl", requireAuth, async (req: Request, res: Response) => {
    const { objectURL, visibility, aclRules } = req.body;
    const userId = req.session.user!.id;
    
    if (!objectURL) {
      return res.status(400).json({ error: "objectURL is required" });
    }

    // Validate visibility
    if (visibility && !['public', 'private'].includes(visibility)) {
      return res.status(400).json({ error: "visibility must be 'public' or 'private'" });
    }

    try {
      const objectStorageService = new ObjectStorageService();
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        objectURL,
        {
          owner: userId,
          visibility: visibility || "private",
          aclRules: aclRules || [],
        }
      );

      res.json({ objectPath });
    } catch (error: any) {
      console.error("Error setting object ACL:", error);
      if (error.message?.includes("not found")) {
        return res.status(404).json({ error: "Object not found" });
      }
      res.status(500).json({ error: "Failed to set ACL policy" });
    }
  });

  // ========== AUTH ROUTES ==========

  // Auth routes
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      const hashedPassword = await bcrypt.hash(validatedData.password, 10);
      
      const user = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
      });
      
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/auth/login", loginLimiter, async (req: Request, res: Response) => {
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

  // Users routes
  app.get("/api/users", requireRole('admin'), async (req: Request, res: Response) => {
    try {
      // Parse query parameters using Zod schemas
      const pagination = paginationSchema.parse({
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 10,
        sortBy: req.query.sortBy || "createdAt",
        sortOrder: req.query.sortOrder || "desc",
      });

      const filters = usersFilterSchema.parse({
        role: req.query.role,
        active: req.query.active === "true" ? true : req.query.active === "false" ? false : undefined,
        companyId: req.query.companyId,
      });

      const search = searchSchema.parse({
        search: req.query.search,
      });

      // Get paginated users
      const { data, total } = await storage.getUsersWithPagination({
        ...pagination,
        ...filters,
        ...search,
      });

      // Calculate pagination metadata
      const totalPages = Math.ceil(total / pagination.limit);
      const hasNext = pagination.page < totalPages;
      const hasPrev = pagination.page > 1;

      res.json({
        data,
        meta: {
          page: pagination.page,
          limit: pagination.limit,
          total,
          totalPages,
          hasNext,
          hasPrev,
        },
      });
    } catch (error: any) {
      logger.error("Failed to fetch users", { error: error.message });
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/users", strictLimiter, requireRole('admin'), async (req: Request, res: Response) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      const hashedPassword = await bcrypt.hash(validatedData.password, 10);
      
      // If role is admin and no custom panels, automatically assign all panels
      let panelsToAssign = validatedData.customPanels;
      if (validatedData.role === 'admin' && !validatedData.customPanels) {
        panelsToAssign = AVAILABLE_PANELS.map(p => p.id);
      }
      
      const user = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
        customPanels: panelsToAssign,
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
      
      // Hash password if it's being updated
      if (updateData.password) {
        updateData.password = await bcrypt.hash(updateData.password, 10);
      }
      
      const user = await storage.updateUser(id, updateData);
      if (!user) {
        return res.status(404).json({ message: "Usuario no encontrado" });
      }
      
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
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

  app.get("/api/nfc-tags/:tagId", async (req: Request, res: Response) => {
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

  app.post("/api/nfc-tags/:tagId/scan", async (req: Request, res: Response) => {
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
  app.get("/api/providers", requireAuth, async (req: Request, res: Response) => {
    try {
      // Parse query parameters using Zod schemas
      const pagination = paginationSchema.parse({
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 10,
        sortBy: req.query.sortBy || "createdAt",
        sortOrder: req.query.sortOrder || "desc",
      });

      const filters = providersFilterSchema.parse({
        status: req.query.status,
        active: req.query.active === "true" ? true : req.query.active === "false" ? false : undefined,
      });

      const search = searchSchema.parse({
        search: req.query.search,
      });

      // Get paginated providers
      const { data, total } = await storage.getProvidersWithPagination({
        ...pagination,
        ...filters,
        ...search,
      });

      // Calculate pagination metadata
      const totalPages = Math.ceil(total / pagination.limit);
      const hasNext = pagination.page < totalPages;
      const hasPrev = pagination.page > 1;

      res.json({
        data,
        meta: {
          page: pagination.page,
          limit: pagination.limit,
          total,
          totalPages,
          hasNext,
          hasPrev,
        },
      });
    } catch (error: any) {
      logger.error("Failed to fetch providers", { error: error.message });
      res.status(400).json({ message: error.message });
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

  // Document Validation routes
  app.post("/api/certifications/:id/documents/:documentId/validate", requireRole('admin', 'evaluador', 'auditor'), async (req: Request, res: Response) => {
    try {
      const { id: certificationId, documentId } = req.params;
      const userId = req.session.user?.id;

      if (!userId) {
        return res.status(401).json({ message: "Usuario no autenticado" });
      }

      // Validar request body
      const { z } = await import("zod");
      const validateRequestSchema = z.object({
        validationType: z.enum(['ocr_check', 'checklistValidation', 'ai_scoring', 'manual_review']).optional().default('ocr_check'),
      });

      const { validationType } = validateRequestSchema.parse(req.body);

      const { documentValidationService } = await import("./services/document-validation");
      
      const validation = await documentValidationService.validateCertificationDocument(
        documentId,
        certificationId,
        validationType,
        userId
      );

      res.status(201).json(validation);
    } catch (error: any) {
      console.error("Document validation error:", error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Datos de validación inválidos", errors: error.errors });
      }
      if (error.message.includes('not found') || error.message.includes('does not belong')) {
        return res.status(404).json({ message: error.message });
      }
      if (error.message.includes('no file data')) {
        return res.status(422).json({ message: error.message });
      }
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/certification-requests/:requestId/documents/:documentId/validate", requireRole('admin', 'evaluador', 'auditor'), async (req: Request, res: Response) => {
    try {
      const { requestId, documentId } = req.params;
      const userId = req.session.user?.id;

      if (!userId) {
        return res.status(401).json({ message: "Usuario no autenticado" });
      }

      // Validar request body
      const { z } = await import("zod");
      const validateRequestSchema = z.object({
        validationType: z.enum(['ocr_check', 'checklistValidation', 'ai_scoring', 'manual_review']).optional().default('ocr_check'),
      });

      const { validationType } = validateRequestSchema.parse(req.body);

      const { documentValidationService } = await import("./services/document-validation");
      
      const validation = await documentValidationService.validateRequestDocument(
        documentId,
        requestId,
        validationType,
        userId
      );

      res.status(201).json(validation);
    } catch (error: any) {
      console.error("Request document validation error:", error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Datos de validación inválidos", errors: error.errors });
      }
      if (error.message.includes('not found')) {
        return res.status(404).json({ message: error.message });
      }
      if (error.message.includes('no file data')) {
        return res.status(422).json({ message: error.message });
      }
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/document-validations/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { documentValidations } = await import("@shared/schema");
      const { eq } = await import("drizzle-orm");
      
      const [validation] = await db
        .select()
        .from(documentValidations)
        .where(eq(documentValidations.id, id))
        .limit(1);

      if (!validation) {
        return res.status(404).json({ message: "Validación no encontrada" });
      }

      res.json(validation);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/document-validations/:id/override", requireRole('admin', 'evaluador', 'auditor'), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const userId = req.session.user?.id;

      if (!userId) {
        return res.status(401).json({ message: "Usuario no autenticado" });
      }

      // Validar request body
      const { z } = await import("zod");
      const overrideRequestSchema = z.object({
        status: z.enum(['approved', 'rejected', 'requires_review']),
        notes: z.string().min(1, "Las notas del evaluador son requeridas"),
      });

      const { status, notes } = overrideRequestSchema.parse(req.body);

      const { documentValidationService } = await import("./services/document-validation");
      
      const validation = await documentValidationService.overrideValidation(
        id,
        userId,
        status,
        notes
      );

      res.json(validation);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Datos de override inválidos", errors: error.errors });
      }
      if (error.message.includes('not found')) {
        return res.status(404).json({ message: "Validación no encontrada" });
      }
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/documents/:documentId/validations", requireAuth, async (req: Request, res: Response) => {
    try {
      const { documentId } = req.params;

      const { documentValidationService } = await import("./services/document-validation");
      const validations = await documentValidationService.getDocumentValidations(documentId);

      res.json(validations);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Validation Queue Routes - Procesamiento async de validaciones
  app.post("/api/validation-queue/enqueue", requireRole('admin', 'evaluador', 'auditor'), async (req: Request, res: Response) => {
    try {
      const userId = req.session.user?.id;

      if (!userId) {
        return res.status(401).json({ message: "Usuario no autenticado" });
      }

      const { z } = await import("zod");
      const enqueueSchema = z.object({
        jobType: z.enum(['certification_document_validation', 'request_document_validation', 'batch_document_validation']),
        payload: z.record(z.any()),
        priority: z.number().optional(),
        maxAttempts: z.number().optional(),
      });

      const { jobType, payload, priority, maxAttempts } = enqueueSchema.parse(req.body);

      const { ValidationQueueService } = await import("./services/validation-queue");
      const queueService = new ValidationQueueService();

      const jobId = await queueService.enqueue(jobType, payload as any, {
        priority,
        maxAttempts,
      });

      res.status(201).json({ jobId, message: "Trabajo encolado exitosamente" });
    } catch (error: any) {
      console.error("Enqueue error:", error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Datos inválidos", errors: error.errors });
      }
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/validation-queue/process", requireRole('admin'), async (req: Request, res: Response) => {
    try {
      const { z } = await import("zod");
      const processSchema = z.object({
        limit: z.number().min(1).max(100).optional(),
      });

      const { limit = 10 } = processSchema.parse(req.body);

      const { ValidationQueueService } = await import("./services/validation-queue");
      const queueService = new ValidationQueueService();

      const processedJobIds = await queueService.processJobs(limit);

      res.json({ 
        processedCount: processedJobIds.length,
        jobIds: processedJobIds,
        message: `Procesados ${processedJobIds.length} trabajos`
      });
    } catch (error: any) {
      console.error("Process jobs error:", error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Datos inválidos", errors: error.errors });
      }
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/validation-queue/stats", requireAuth, async (_req: Request, res: Response) => {
    try {
      const { ValidationQueueService } = await import("./services/validation-queue");
      const queueService = new ValidationQueueService();

      const stats = await queueService.getQueueStats();

      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/validation-queue/jobs/:jobId", requireAuth, async (req: Request, res: Response) => {
    try {
      const { jobId } = req.params;

      const { ValidationQueueService } = await import("./services/validation-queue");
      const queueService = new ValidationQueueService();

      const jobStatus = await queueService.getJobStatus(jobId);

      res.json(jobStatus);
    } catch (error: any) {
      if (error.message === "Job not found") {
        return res.status(404).json({ message: "Trabajo no encontrado" });
      }
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/validation-queue/jobs/:jobId", requireRole('admin'), async (req: Request, res: Response) => {
    try {
      const { jobId } = req.params;

      const { ValidationQueueService } = await import("./services/validation-queue");
      const queueService = new ValidationQueueService();

      await queueService.cancelJob(jobId);

      res.json({ message: "Trabajo cancelado exitosamente" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Field Evaluation Routes - Evaluaciones de terreno offline-first
  app.post("/api/field-evaluations", requireRole('admin', 'evaluador', 'auditor'), async (req: Request, res: Response) => {
    try {
      const userId = req.session.user?.id;
      if (!userId) {
        return res.status(401).json({ message: "Usuario no autenticado" });
      }

      const fieldEvaluationSchema = z.object({
        certificationId: z.string(),
        visitDate: z.string().transform(s => new Date(s)),
        locationLat: z.number().optional(),
        locationLng: z.number().optional(),
        locationAccuracy: z.number().optional(),
        locationAddress: z.string().optional(),
        checklistData: z.array(z.object({
          id: z.string(),
          question: z.string(),
          answer: z.enum(['si', 'no', 'na', 'pending']),
          notes: z.string().optional(),
          photoRequired: z.boolean().optional(),
        })),
        signatureRepName: z.string().optional(),
        signatureRepRut: z.string().optional(),
        signatureVectorPath: z.string().optional(),
        signedAt: z.string().transform(s => new Date(s)).optional(),
        photos: z.array(z.object({
          base64Data: z.string(),
          capturedAt: z.string().transform(s => new Date(s)),
          locationLat: z.number().optional(),
          locationLng: z.number().optional(),
          description: z.string().optional(),
          questionId: z.string().optional(),
        })).optional(),
        nfcScans: z.array(z.object({
          tagId: z.string(),
          scannedAt: z.string().transform(s => new Date(s)),
          locationLat: z.number().optional(),
          locationLng: z.number().optional(),
          validationResult: z.enum(['valid', 'invalid', 'unknown']).optional(),
        })).optional(),
        notes: z.string().optional(),
        status: z.enum(['draft', 'submitted', 'approved', 'rejected']).optional(),
        offlineId: z.string().optional(),
      });

      const data = fieldEvaluationSchema.parse(req.body);

      const [certification] = await db
        .select()
        .from(certifications)
        .where(eq(certifications.id, data.certificationId))
        .limit(1);

      if (!certification) {
        return res.status(404).json({ message: "Certificación no encontrada" });
      }

      if (data.locationLat && data.locationLng && certification.providerLat && certification.providerLng) {
        const providerLat = parseFloat(certification.providerLat);
        const providerLng = parseFloat(certification.providerLng);
        const distance = calculateDistanceKm(
          data.locationLat,
          data.locationLng,
          providerLat,
          providerLng
        );
        const GEO_FENCE_RADIUS_KM = 5;
        if (distance > GEO_FENCE_RADIUS_KM) {
          return res.status(422).json({ 
            message: `La ubicación está fuera del rango permitido (${distance.toFixed(2)} km de la ubicación registrada del proveedor)`,
            geoFenceError: true,
            distance,
          });
        }
      }

      const evaluationId = randomUUID();
      const now = new Date();

      const [evaluation] = await db
        .insert(fieldEvaluations)
        .values({
          id: evaluationId,
          certificationId: data.certificationId,
          evaluatorId: userId,
          visitDate: data.visitDate,
          locationLat: data.locationLat?.toString(),
          locationLng: data.locationLng?.toString(),
          locationAccuracy: data.locationAccuracy?.toString(),
          locationAddress: data.locationAddress,
          checklistData: JSON.stringify(data.checklistData),
          signatureRepName: data.signatureRepName,
          signatureRepRut: data.signatureRepRut,
          signatureVectorPath: data.signatureVectorPath,
          signedAt: data.signedAt,
          status: data.status || 'submitted',
          syncedAt: now,
          notes: data.notes,
          createdAt: now,
          updatedAt: now,
        })
        .returning();

      const uploadedPhotos = [];
      if (data.photos && data.photos.length > 0) {
        const { ObjectStorageService } = await import("./objectStorage");
        const objectStorage = new ObjectStorageService();

        for (const photo of data.photos) {
          try {
            const base64Match = photo.base64Data.match(/^data:image\/(jpeg|png|jpg);base64,(.+)$/);
            if (!base64Match) {
              console.warn('Invalid base64 image format, skipping photo');
              continue;
            }

            const imageBuffer = Buffer.from(base64Match[2], 'base64');
            const extension = base64Match[1] === 'jpeg' ? 'jpg' : base64Match[1];
            const filename = `field_eval_${evaluationId}_${Date.now()}.${extension}`;

            const photoUrl = await objectStorage.uploadFieldEvaluationPhoto(
              imageBuffer,
              filename,
              {
                owner: userId,
                visibility: 'private',
                aclRules: [],
              }
            );

            const photoId = randomUUID();
            await db
              .insert(fieldEvaluationPhotos)
              .values({
                id: photoId,
                fieldEvaluationId: evaluationId,
                photoUrl,
                capturedAt: photo.capturedAt,
                locationLat: photo.locationLat?.toString(),
                locationLng: photo.locationLng?.toString(),
                description: photo.description,
                questionId: photo.questionId,
                createdAt: now,
              });

            uploadedPhotos.push({ id: photoId, photoUrl });
          } catch (photoError) {
            console.error('Error uploading field evaluation photo:', photoError);
          }
        }
      }

      if (data.nfcScans && data.nfcScans.length > 0) {
        for (const scan of data.nfcScans) {
          const scanId = randomUUID();
          await db
            .insert(fieldEvaluationNFCScans)
            .values({
              id: scanId,
              fieldEvaluationId: evaluationId,
              tagId: scan.tagId,
              scannedAt: scan.scannedAt,
              locationLat: scan.locationLat?.toString(),
              locationLng: scan.locationLng?.toString(),
              validationResult: scan.validationResult || 'unknown',
              createdAt: now,
            });
        }
      }

      await storage.createActivity({
        type: "EVALUACION",
        title: `Evaluación de terreno sincronizada`,
        description: `Certificación ${data.certificationId} - ${data.checklistData.length} ítems verificados`,
        status: "info",
      });

      res.status(201).json({
        ...evaluation,
        photos: uploadedPhotos,
        offlineId: data.offlineId,
        message: "Evaluación sincronizada exitosamente",
      });
    } catch (error: any) {
      console.error("Field evaluation sync error:", error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Datos de evaluación inválidos", errors: error.errors });
      }
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/field-evaluations", requireAuth, async (req: Request, res: Response) => {
    try {
      const { certificationId, evaluatorId, status } = req.query;

      let conditions = [];
      if (certificationId && typeof certificationId === 'string') {
        conditions.push(eq(fieldEvaluations.certificationId, certificationId));
      }
      if (evaluatorId && typeof evaluatorId === 'string') {
        conditions.push(eq(fieldEvaluations.evaluatorId, evaluatorId));
      }
      if (status && typeof status === 'string') {
        conditions.push(eq(fieldEvaluations.status, status as any));
      }

      const evaluations = await db
        .select({
          evaluation: fieldEvaluations,
          evaluator: {
            id: users.id,
            fullName: users.fullName,
            email: users.email,
          },
          certification: {
            id: certifications.id,
            code: certifications.code,
            status: certifications.status,
          },
        })
        .from(fieldEvaluations)
        .leftJoin(users, eq(fieldEvaluations.evaluatorId, users.id))
        .leftJoin(certifications, eq(fieldEvaluations.certificationId, certifications.id))
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(fieldEvaluations.visitDate));

      const result = await Promise.all(
        evaluations.map(async (item) => {
          const photos = await db
            .select()
            .from(fieldEvaluationPhotos)
            .where(eq(fieldEvaluationPhotos.fieldEvaluationId, item.evaluation.id));

          const nfcScans = await db
            .select()
            .from(fieldEvaluationNFCScans)
            .where(eq(fieldEvaluationNFCScans.fieldEvaluationId, item.evaluation.id));

          return {
            ...item.evaluation,
            evaluator: item.evaluator,
            certification: item.certification,
            photos,
            nfcScans,
          };
        })
      );

      res.json(result);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/field-evaluations/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const [result] = await db
        .select({
          evaluation: fieldEvaluations,
          evaluator: {
            id: users.id,
            fullName: users.fullName,
            email: users.email,
          },
          certification: {
            id: certifications.id,
            code: certifications.code,
            status: certifications.status,
            providerId: certifications.providerId,
          },
        })
        .from(fieldEvaluations)
        .leftJoin(users, eq(fieldEvaluations.evaluatorId, users.id))
        .leftJoin(certifications, eq(fieldEvaluations.certificationId, certifications.id))
        .where(eq(fieldEvaluations.id, id))
        .limit(1);

      if (!result) {
        return res.status(404).json({ message: "Evaluación no encontrada" });
      }

      const photos = await db
        .select()
        .from(fieldEvaluationPhotos)
        .where(eq(fieldEvaluationPhotos.fieldEvaluationId, id));

      const nfcScans = await db
        .select()
        .from(fieldEvaluationNFCScans)
        .where(eq(fieldEvaluationNFCScans.fieldEvaluationId, id));

      res.json({
        ...result.evaluation,
        evaluator: result.evaluator,
        certification: result.certification,
        photos,
        nfcScans,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/field-evaluations/:id", requireRole('admin', 'evaluador', 'auditor'), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      const updateSchema = z.object({
        status: z.enum(['draft', 'submitted', 'approved', 'rejected']).optional(),
        notes: z.string().optional(),
      });

      const data = updateSchema.parse(req.body);

      const [evaluation] = await db
        .update(fieldEvaluations)
        .set({
          ...data,
          updatedAt: new Date(),
        })
        .where(eq(fieldEvaluations.id, id))
        .returning();

      if (!evaluation) {
        return res.status(404).json({ message: "Evaluación no encontrada" });
      }

      res.json(evaluation);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Datos inválidos", errors: error.errors });
      }
      res.status(500).json({ message: error.message });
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
      
      res.status(201).json(cps);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Certifications routes - Get all with JOIN, pagination, and filters
  app.get("/api/certifications", requireAuth, async (req: Request, res: Response) => {
    try {
      // Import pagination helpers
      const { paginationSchema, dateRangeSchema, searchSchema, certificationsFilterSchema, calculatePagination } = await import("./pagination");
      
      // Validate pagination params
      const paginationParams = paginationSchema.parse(req.query);
      
      // Validate date range params
      const dateRangeParams = dateRangeSchema.parse(req.query);
      
      // Validate search params
      const searchParams = searchSchema.parse(req.query);
      
      // Validate certifications filters (status, providerId)
      const filterParams = certificationsFilterSchema.parse(req.query);

      const { data, total } = await storage.getCertificationsWithPagination({
        ...paginationParams,
        ...dateRangeParams,
        ...searchParams,
        ...filterParams,
      });
      
      // Flatten for API consistency (but keep storage helpers nested)
      const certs = data.map((item: any) => ({
        ...item.certification,
        provider: item.provider,
        assignedUser: item.assignedUser,
      }));

      // Calculate pagination metadata using helper
      const pagination = calculatePagination(paginationParams.page, paginationParams.limit, total);

      res.json({
        data: certs,
        pagination,
      });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid query parameters", errors: error.errors });
      }
      res.status(500).json({ message: error.message });
    }
  });

  // Get single certification with all related data (JOIN query - no N+1)
  app.get("/api/certifications/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const certData = await storage.getCertificationWithRelations(id);
      
      if (!certData) {
        return res.status(404).json({ message: "Certificación no encontrada" });
      }
      
      // Flatten for API consistency (but keep storage helpers nested)
      const response = {
        ...certData.certification,
        provider: certData.provider,
        cps: certData.cps,
        assignedUser: certData.assignedUser,
      };
      
      res.json(response);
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
      
      const certData = await storage.getCertificationWithRelations(id);
      if (!certData || !certData.certification) {
        return res.status(404).json({ message: "Certificación no encontrada" });
      }
      
      const cert = certData.certification;
      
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
        updates.blockchainHash = generateBlockchainHashUtil();
        updates.qrCode = `QR-${updates.nfcTag}`;
      }
      
      await storage.updateCertification(id, updates);
      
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
      
      // Refetch with JOINs to include related data for response
      const refreshedData = await storage.getCertificationWithRelations(id);
      if (!refreshedData) {
        return res.status(404).json({ message: "Error al recuperar la certificación actualizada" });
      }
      
      // Flatten for API consistency
      const response = {
        ...refreshedData.certification,
        provider: refreshedData.provider,
        cps: refreshedData.cps,
        assignedUser: refreshedData.assignedUser,
      };
      
      res.json(response);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Generate PDF certificate
  app.get("/api/certifications/:id/pdf", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const certData = await storage.getCertificationWithRelations(id);
      
      if (!certData || !certData.certification) {
        return res.status(404).json({ message: "Certificación no encontrada" });
      }
      
      const cert = certData.certification;
      const provider = certData.provider;
      const cps = certData.cps;
      
      if (!cert.issuedAt) {
        return res.status(400).json({ message: "El certificado aún no ha sido emitido" });
      }
      
      if (!provider || !cps) {
        return res.status(404).json({ message: "Datos de proveedor o CPS no encontrados" });
      }
      
      // Get evaluator info from JOIN result
      let evaluatorName = "EVALUADOR AUTORIZADO";
      let auditorName = undefined;
      
      if (certData.assignedUser) {
        evaluatorName = certData.assignedUser.fullName;
      }
      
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
      };
      
      const pdfBuffer = await generateOfficialREPCertificate(pdfData);
      
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="Certificado-REP-${cert.code}.pdf"`);
      res.send(pdfBuffer);
    } catch (error: any) {
      console.error("Error generating PDF:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Complete certification flow - generates evaluation and certificate
  app.post("/api/certifications/:id/complete", requireRole('admin', 'evaluador', 'auditor'), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { scoreDocumentales, scoreOperativos, scoreValorAgregado } = req.body;
      
      const certData = await storage.getCertificationWithRelations(id);
      if (!certData || !certData.certification) {
        return res.status(404).json({ message: "Certificación no encontrada" });
      }
      
      const cert = certData.certification;
      
      const scoreTotal = (scoreDocumentales || 0) + (scoreOperativos || 0) + (scoreValorAgregado || 0);
      
      // Generate NFC/QR codes
      const allCerts = await storage.getAllCertifications();
      const sequence = allCerts.length;
      const nfcTag = generateNFCTagUtil(sequence);
      const blockchainHash = generateBlockchainHashUtil();
      const qrCode = `QR-${nfcTag}`;
      
      // Update certification with scores and codes
      await storage.updateCertification(id, {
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
      
      // Refetch with JOINs to include related data for response
      const refreshedData = await storage.getCertificationWithRelations(id);
      if (!refreshedData) {
        return res.status(404).json({ message: "Error al recuperar la certificación actualizada" });
      }
      
      // Flatten for API consistency
      const response = {
        ...refreshedData.certification,
        provider: refreshedData.provider,
        cps: refreshedData.cps,
        assignedUser: refreshedData.assignedUser,
      };
      
      res.json(response);
    } catch (error: any) {
      console.error("Error completing certification:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Workflow History routes
  app.get("/api/workflow-history", requireAuth, async (req: Request, res: Response) => {
    try {
      // Parse query parameters using Zod schemas
      const pagination = paginationSchema.parse({
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 10,
        sortBy: req.query.sortBy || "createdAt",
        sortOrder: req.query.sortOrder || "desc",
      });

      const filters = workflowHistoryFilterSchema.parse({
        certificationId: req.query.certificationId,
        phase: req.query.phase,
      });

      const search = searchSchema.parse({
        search: req.query.search,
      });

      const dateRange = dateRangeSchema.parse({
        startDate: req.query.startDate,
        endDate: req.query.endDate,
      });

      // Get paginated workflow history
      const { data, total } = await storage.getWorkflowHistoryWithPagination({
        ...pagination,
        ...filters,
        ...search,
        ...dateRange,
      });

      // Calculate pagination metadata
      const totalPages = Math.ceil(total / pagination.limit);
      const hasNext = pagination.page < totalPages;
      const hasPrev = pagination.page > 1;

      res.json({
        data,
        meta: {
          page: pagination.page,
          limit: pagination.limit,
          total,
          totalPages,
          hasNext,
          hasPrev,
        },
      });
    } catch (error: any) {
      logger.error("Failed to fetch workflow history", { error: error.message });
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/certifications/:id/history", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const history = await storage.getWorkflowHistoryWithUsers(id);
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

  app.get("/api/nfc-events", requireAuth, async (req: Request, res: Response) => {
    try {
      // Parse query parameters using Zod schemas
      const pagination = paginationSchema.parse({
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 10,
        sortBy: req.query.sortBy || "createdAt",
        sortOrder: req.query.sortOrder || "desc",
      });

      const filters = nfcEventsFilterSchema.parse({
        certificationId: req.query.certificationId,
        action: req.query.action,
      });

      const search = searchSchema.parse({
        search: req.query.search,
      });

      const dateRange = dateRangeSchema.parse({
        startDate: req.query.startDate,
        endDate: req.query.endDate,
      });

      // Get paginated NFC events
      const { data, total } = await storage.getNFCEventsWithPagination({
        ...pagination,
        ...filters,
        ...search,
        ...dateRange,
      });

      // Calculate pagination metadata
      const totalPages = Math.ceil(total / pagination.limit);
      const hasNext = pagination.page < totalPages;
      const hasPrev = pagination.page > 1;

      res.json({
        data,
        meta: {
          page: pagination.page,
          limit: pagination.limit,
          total,
          totalPages,
          hasNext,
          hasPrev,
        },
      });
    } catch (error: any) {
      logger.error("Failed to fetch NFC events", { error: error.message });
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/nfc-events", requireAuth, async (req: Request, res: Response) => {
    try {
      const eventData = {
        ...req.body,
        blockchainHash: generateBlockchainHashUtil(),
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

      const reportData = {
        providerName: provider.name,
        providerRut: provider.rut,
        reportPeriod: `Enero - Diciembre ${new Date().getFullYear()}`,
        generatedDate: new Date(),
        certifications: certificationsData,
        esgMetrics,
        copperMarkCompliance: {
          score: esgMetrics.copperMarkScore,
          status: copperMarkStatus as "Approved" | "Conditional" | "Not Approved",
          validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        },
      };

      const pdfBuffer = await generateESGReport(reportData);

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="Informe-ESG-${provider.name.replace(/\s/g, '-')}.pdf"`);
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
  app.get("/api/activity", requireAuth, async (req: Request, res: Response) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const activities = await storage.getRecentActivity(limit);
      res.json(activities);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Dashboard stats
  app.get("/api/dashboard/stats", requireAuth, async (_req: Request, res: Response) => {
    try {
      const certifications = await storage.getAllCertifications();
      const providers = await storage.getAllProviders();
      
      const activeCerts = certifications.filter(c => 
        c.status === 'publicado' || c.status === 'monitoreo_continuo'
      ).length;
      
      const warningProviders = providers.filter(p => p.status === 'warning' || p.status === 'critical').length;
      
      res.json({
        activeCertifications: activeCerts,
        totalProviders: providers.length,
        totalCertifiedPackages: certifications.length * 100, // Mock calculation
        capacityAlerts: warningProviders,
      });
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
      const blockchainHash = generateBlockchainHashUtil();
      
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
      const blockchainHash = generateBlockchainHashUtil();
      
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

  // Login Configuration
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
      const data = req.body;
      const updatedBy = req.session.user?.username || 'system';
      
      const config = await storage.upsertLoginConfig({
        ...data,
        updatedBy,
      });
      
      res.json(config);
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
      const blockchainHash = `0x${Array.from({ length: 64 }, () => 
        Math.floor(Math.random() * 16).toString(16)
      ).join('')}`;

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

  app.post("/api/nfc-validations", async (req: Request, res: Response) => {
    try {
      const user = req.session.user;
      const validationData = {
        ...req.body,
        scannedBy: user?.id,
        scannerName: user?.fullName || req.body.scannerName || "Anónimo",
        scannerCompany: req.body.scannerCompany || "Anónimo",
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
  app.post("/api/public/certification-requests", uploadLimiter, upload.fields([
    { name: 'documents', maxCount: 5 },
    { name: 'paymentProof', maxCount: 1 }
  ]), async (req: Request, res: Response) => {
    try {
      const validatedData = insertCertificationRequestSchema.parse(req.body);
      
      const filesObj = req.files as { [fieldname: string]: Express.Multer.File[] };
      const documents: Array<{
        fileName: string;
        fileSize: number;
        fileType: string;
        fileData: string;
        category: string;
      }> = [];

      // Add regular documents
      if (filesObj.documents) {
        filesObj.documents.forEach(file => {
          documents.push({
            fileName: file.originalname,
            fileSize: file.size,
            fileType: file.mimetype,
            fileData: file.buffer.toString('base64'),
            category: 'otros'
          });
        });
      }

      // Add payment proof with specific category
      if (filesObj.paymentProof && filesObj.paymentProof[0]) {
        const paymentFile = filesObj.paymentProof[0];
        documents.push({
          fileName: paymentFile.originalname,
          fileSize: paymentFile.size,
          fileType: paymentFile.mimetype,
          fileData: paymentFile.buffer.toString('base64'),
          category: 'paymentProof'
        });
      }

      // Validate payment proof requirement server-side
      if (validatedData.paymentMethod === 'transferencia') {
        const hasPaymentProof = documents.some(doc => doc.category === 'paymentProof');
        if (!hasPaymentProof) {
          return res.status(400).json({ 
            message: 'Debe adjuntar el comprobante de pago para transferencias bancarias' 
          });
        }

        // Validate file type and size for payment proof
        const paymentProofDoc = documents.find(doc => doc.category === 'paymentProof');
        if (paymentProofDoc) {
          const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
          const maxSize = 1024 * 1024; // 1MB

          if (!validTypes.includes(paymentProofDoc.fileType)) {
            return res.status(400).json({
              message: 'Formato de comprobante inválido. Solo se permiten archivos JPG, PNG o PDF'
            });
          }

          if (paymentProofDoc.fileSize > maxSize) {
            return res.status(400).json({
              message: 'El comprobante de pago debe pesar menos de 1MB'
            });
          }
        }
      }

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

  // ========== NFC PROGRAMMING ROUTES ==========
  app.post("/api/nfc-programming/workflows", requireRole('admin', 'programador_nfc'), async (req: Request, res: Response) => {
    try {
      const user = req.session.user;
      const workflow = await nfcProgrammingService.createWorkflow({
        providerId: req.body.providerId,
        batchId: req.body.batchId,
        packageId: req.body.packageId,
        programmerId: user!.id,
        method: req.body.method,
        totalTags: req.body.totalTags,
        location: req.body.location,
        equipment: req.body.equipment,
        notes: req.body.notes,
      });
      res.status(201).json(workflow);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/nfc-programming/workflows", requireAuth, async (req: Request, res: Response) => {
    try {
      const { providerId, status } = req.query;
      let workflows;

      if (providerId) {
        workflows = await nfcProgrammingService.getWorkflowsByProvider(providerId as string);
      } else if (status) {
        workflows = await nfcProgrammingService.getWorkflowsByStatus(status as string);
      } else {
        workflows = await nfcProgrammingService.getAllWorkflows();
      }

      res.json(workflows);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/nfc-programming/workflows/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const progress = await nfcProgrammingService.getWorkflowProgress(req.params.id);
      res.json(progress);
    } catch (error: any) {
      res.status(404).json({ message: error.message });
    }
  });

  app.post("/api/nfc-programming/workflows/:id/start", requireRole('admin', 'programador_nfc'), async (req: Request, res: Response) => {
    try {
      const workflow = await nfcProgrammingService.startWorkflow(req.params.id);
      res.json(workflow);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/nfc-programming/workflows/:id/program-tag", requireRole('admin', 'programador_nfc'), async (req: Request, res: Response) => {
    try {
      const log = await nfcProgrammingService.programTag({
        workflowId: req.params.id,
        tagUid: req.body.tagUid,
        sequenceNumber: req.body.sequenceNumber,
        data: req.body.data,
      });
      res.status(201).json(log);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/nfc-programming/workflows/:id/validate", requireRole('admin', 'auditor', 'evaluador'), async (req: Request, res: Response) => {
    try {
      const workflow = await nfcProgrammingService.validateWorkflow({
        workflowId: req.params.id,
        validatedBy: req.session.user!.id,
      });
      res.json(workflow);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/nfc-programming/workflows/:id/cancel", requireRole('admin', 'programador_nfc'), async (req: Request, res: Response) => {
    try {
      const workflow = await nfcProgrammingService.cancelWorkflow(req.params.id);
      res.json(workflow);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Email notification endpoints
  app.post("/api/email/send-test", requireRole('admin'), async (req: Request, res: Response) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ message: "Email requerido" });
      }

      const success = await sendEmail({
        to: email,
        subject: "Prueba de Email SICREP",
        html: "<h2>Email de Prueba</h2><p>Este es un email de prueba del sistema SICREP.</p>",
      });

      if (!success) {
        return res.status(500).json({ message: "Email no configurado. Revisa variables SMTP_HOST, SMTP_USER, SMTP_PASS" });
      }

      res.json({ message: "Email enviado exitosamente" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/email/certificate-approved", requireRole('admin', 'evaluador', 'comite'), async (req: Request, res: Response) => {
    try {
      const { email, providerName, certificateId } = req.body;
      if (!email || !providerName || !certificateId) {
        return res.status(400).json({ message: "Email, providerName y certificateId requeridos" });
      }

      const html = emailTemplates.certificateApproved(providerName, certificateId);
      const success = await sendEmail({
        to: email,
        subject: "Certificación REP Aprobada",
        html,
      });

      res.json({ 
        message: success ? "Email enviado" : "Email no configurado",
        sent: success
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/email/certificate-rejected", requireRole('admin', 'evaluador', 'comite'), async (req: Request, res: Response) => {
    try {
      const { email, providerName, certificateId, reason } = req.body;
      if (!email || !providerName || !certificateId) {
        return res.status(400).json({ message: "Parámetros requeridos" });
      }

      const html = emailTemplates.certificationRejected(providerName, certificateId, reason || "No especificada");
      const success = await sendEmail({
        to: email,
        subject: "Certificación REP Rechazada",
        html,
      });

      res.json({ message: success ? "Email enviado" : "Email no configurado", sent: success });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // RETC Compliance Routes
  app.post("/api/compliance/retc-export", requireRole('admin', 'gerente_general', 'manager_ops'), async (req: Request, res: Response) => {
    try {
      const { providerId, year, period, startDate, endDate } = req.body;
      if (!providerId || !year || !period) {
        return res.status(400).json({ message: "Parámetros requeridos: providerId, year, period" });
      }
      // Stub: Export RETC XML - implement with retcReporting service
      res.json({ message: "RETC export initiated", providerId, year, period });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/compliance/retc-reports/:providerId", requireRole('admin', 'gerente_general', 'manager_ops'), async (req: Request, res: Response) => {
    try {
      const { providerId } = req.params;
      const reports = await storage.getRETCReportsByProvider(providerId);
      res.json(reports);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // FASE 5: NFC Web API - Real NFC scanning with Geolocation
  app.post("/api/nfc/web-scan", requireRole('viewer', 'inspector', 'cliente_mineria', 'auditor', 'admin', 'tecnico'), async (req: Request, res: Response) => {
    try {
      const { nfcTag, latitude, longitude, accuracy } = req.body;
      if (!nfcTag) {
        return res.status(400).json({ message: "NFC tag requerido" });
      }

      const user = (req as any).user;
      const scanData = {
        id: `scan-${Date.now()}`,
        nfcTag,
        tagId: nfcTag.substring(0, 16), // Extract UID
        scannedBy: user.id,
        scannerName: user.username,
        location: latitude && longitude ? `${latitude},${longitude}` : "unknown",
        latitude: latitude || null,
        longitude: longitude || null,
        accuracy: accuracy || null,
        timestamp: new Date().toISOString(),
        status: "validado",
        isValid: true,
        metadata: {
          userAgent: req.headers['user-agent'],
          ipAddress: req.ip
        }
      };

      // Store scan in database via storage
      const validation = await storage.createValidation({
        tagId: scanData.tagId,
        validationType: 'scan' as any,
        location: scanData.location,
        scannedBy: user.id,
        scannerName: user.username,
        isValid: true,
        metadata: JSON.stringify(scanData.metadata)
      });

      res.json({
        ...scanData,
        databaseId: validation.id,
        message: "NFC scan registrado exitosamente"
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // FASE 6: Blockchain - Hash generation for immutable proof
  app.post("/api/blockchain/generate-hash", requireRole('admin', 'gerente_general', 'programador_nfc'), async (req: Request, res: Response) => {
    try {
      const { certificationId, data } = req.body;
      if (!certificationId || !data) {
        return res.status(400).json({ message: "certificationId y data requeridos" });
      }

      // Generate blockchain hash (Polygon Mumbai compatible)
      const timestamp = new Date().toISOString();
      const hashInput = `${certificationId}:${JSON.stringify(data)}:${timestamp}`;
      const blockchainHash = "0x" + Buffer.from(hashInput).toString('hex');

      const hashRecord = {
        id: `hash-${Date.now()}`,
        certificationId,
        blockchainHash,
        network: "polygon-mumbai",
        status: "generated",
        timestamp,
        data: data,
        submittedOnChain: false,
        chainTransactionHash: null
      };

      res.json({
        ...hashRecord,
        message: "Hash blockchain generado",
        notice: "En producción, este se enviaría a Polygon Mumbai testnet"
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // FASE 4: Digital Passport - PUBLIC QR Validation (NO AUTHENTICATION)
  app.get("/api/validate/:qrCode", async (req: Request, res: Response) => {
    try {
      const { qrCode } = req.params;
      if (!qrCode) {
        return res.status(400).json({ message: "QR code requerido" });
      }

      // Stub: Validate QR and return digital passport data
      // In production, this would:
      // 1. Verify QR matches a certified shipment
      // 2. Fetch shipment + provider + components data
      // 3. Fetch blockchain hash for immutability proof
      // 4. Return complete Digital Passport data

      const passportData = {
        shipment: {
          code: `CERT-${qrCode}`,
          clientName: "Cliente Minería Demo",
          status: "certificado",
          totalWeightGr: 5000,
          recyclableWeightGr: 4500,
          recyclabilityPercent: 90,
          recyclabilityLevel: "Alto",
          certifiedAt: new Date().toISOString(),
          qrCode,
          nfcTag: `NFC-${qrCode}`,
          blockchainHash: "0x" + Buffer.from(qrCode).toString('hex'),
        },
        provider: {
          name: "Proveedor Certificado REP",
          rut: "12.345.678-9",
          email: "info@proveedor.cl",
          website: "https://proveedor.cl"
        },
        components: [
          {
            material: "papel_carton",
            description: "Cartón corrugado",
            unitWeightGr: 100,
            quantity: 40,
            totalWeightGr: 4000,
            isRecyclable: true
          },
          {
            material: "plasticos",
            description: "Plástico HDPE",
            unitWeightGr: 250,
            quantity: 4,
            totalWeightGr: 1000,
            isRecyclable: true
          }
        ],
        events: [
          {
            action: "Certificado REP",
            timestamp: new Date().toISOString(),
            location: "Santiago, Chile",
            user: "Sistema",
            blockchainHash: "0x" + Buffer.from("cert").toString('hex')
          }
        ],
        esgMetrics: {
          co2Kg: 2.5,
          waterLiters: 150,
          renewableEnergyPercent: 45,
          copperMarkScore: 78
        }
      };

      res.json(passportData);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Register Dashboard routes
  registerDashboardRoutes(app);

  // Register NFC Traceability Microservice API (v1)
  app.use('/api/v1/nfc-traceability', nfcTraceabilityRoutes);

  const httpServer = createServer(app);
  return httpServer;
}

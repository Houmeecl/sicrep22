import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, decimal, pgEnum, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { validateRUT, VALID_USER_ROLES } from "./validators";

// Enums
export const userRoleEnum = pgEnum("user_role", [
  "super_admin",
  "admin",
  "gerente_general",
  "manager_operaciones",
  "cps",
  "evaluador",
  "auditor",
  "auditor_interno",
  "comite",
  "proveedor",
  "sustentabilidad_empresas",
  "analista",
  "viewer",
  "monitoreo",
  "coordinador",
  "tecnico",
  "inspector",
  "supervisor"
]);

// Changed from enum to text for flexibility in workflow phases
// Valid values: draft, solicitud_inicial, revision_documental, evaluacion_preliminar,
// visita_terreno, analisis_cumplimiento, dictamen_tecnico, aprobacion_comite,
// emision_certificado, publicacion, seguimiento, rechazado, expirado

export const providerStatusEnum = pgEnum("provider_status", [
  "normal",
  "warning",
  "critical",
  "suspended"
]);

export const materialREPEnum = pgEnum("material_rep", [
  "papel_carton",
  "plasticos",
  "vidrio",
  "metales",
  "madera",
  "compuestos",
  "otros"
]);

export const shipmentStatusEnum = pgEnum("shipment_status", [
  "draft",
  "certified",
  "in_transit",
  "delivered",
  "cancelled"
]);

export const productStatusEnum = pgEnum("product_status", [
  "active",
  "inactive",
  "discontinued"
]);

export const batchStatusEnum = pgEnum("batch_status", [
  "planning",
  "production",
  "quality_control",
  "certified",
  "shipped",
  "completed"
]);

export const validationTypeEnum = pgEnum("validation_type", [
  "scan",
  "verification",
  "delivery",
  "quality_check"
]);

export const certificationRequestStatusEnum = pgEnum("certification_request_status", [
  "pending",
  "reviewing",
  "approved",
  "rejected"
]);

export const certificationTypeEnum = pgEnum("certification_type", [
  "initial",           // Certificación inicial completa
  "monthly_renewal"    // Renovación mensual simplificada
]);

export const documentRequestStatusEnum = pgEnum("document_request_status", [
  "pending",          // Documento solicitado, esperando subida
  "uploaded",         // Documento subido por proveedor
  "under_review",     // En revisión por evaluador
  "approved",         // Documento aprobado
  "rejected",         // Documento rechazado, requiere re-subida
  "not_required"      // Documento ya no es requerido
]);

// Companies table
export const companies = pgTable("companies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  rut: text("rut").notNull().unique(),
  email: text("email").notNull(),
  phone: text("phone"),
  address: text("address"),
  industry: text("industry"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  fullName: text("full_name").notNull(),
  rut: text("rut"),
  role: userRoleEnum("role").notNull().default("viewer"),
  companyId: varchar("company_id").references(() => companies.id),
  providerId: varchar("provider_id").references(() => providers.id), // Link to provider for auto-generated users
  customPanels: text("custom_panels").array(), // Paneles personalizados: ['dashboard', 'certifications', 'shipments', 'providers', 'esg', 'traceability']
  active: boolean("active").notNull().default(true),
  requiresPasswordChange: boolean("requires_password_change").notNull().default(false), // Force password change on first login
  lastLoginAt: timestamp("last_login_at"), // Track last login time
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// NFC Tags table
export const nfcTags = pgTable("nfc_tags", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tagId: text("tag_id").notNull().unique(),
  uid: text("uid").notNull().unique(),
  type: text("type").notNull().default("NTAG215"),
  entityType: text("entity_type").notNull(),
  entityId: varchar("entity_id").notNull(),
  data: text("data").notNull(),
  signature: text("signature").notNull(),
  active: boolean("active").notNull().default(true),
  lastScanned: timestamp("last_scanned"),
  scanCount: integer("scan_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Providers table
export const providers = pgTable("providers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  rut: text("rut").notNull().unique(),
  email: text("email").notNull(),
  phone: text("phone"),
  address: text("address"),
  currentCapacity: decimal("current_capacity", { precision: 10, scale: 2 }).notNull().default("0"),
  maxCapacity: decimal("max_capacity", { precision: 10, scale: 2 }).notNull().default("300"),
  status: providerStatusEnum("status").notNull().default("normal"),
  active: boolean("active").notNull().default(true),
  solarPowered: boolean("solar_powered").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// CPS Catalog table
export const cpsCatalog = pgTable("cps_catalog", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(),
  material: text("material").notNull(),
  type: text("type").notNull(),
  weight: text("weight").notNull(),
  recyclability: integer("recyclability").notNull(),
  status: text("status").notNull().default("active"),
  description: text("description"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Certifications table
export const certifications = pgTable("certifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(),
  providerId: varchar("provider_id").notNull().references(() => providers.id),
  cpsId: varchar("cps_id").notNull().references(() => cpsCatalog.id),
  module: text("module").notNull().default("rep"), // 'rep', 'packaging', 'cps', 'shipments', 'esg', etc.
  certificationType: certificationTypeEnum("certification_type").notNull().default("initial"), // initial o monthly_renewal
  parentCertificationId: varchar("parent_certification_id").references(() => certifications.id), // Para certificaciones mensuales
  status: text("status").notNull().default("draft"),
  currentPhase: text("current_phase"),
  scoreDocumentales: integer("score_documentales").default(0),
  scoreOperativos: integer("score_operativos").default(0),
  scoreValorAgregado: integer("score_valor_agregado").default(0),
  scoreTotal: integer("score_total").default(0),
  nfcTag: text("nfc_tag"),
  blockchainHash: text("blockchain_hash"),
  qrCode: text("qr_code"),
  selloSicrepUrl: text("sello_sicrep_url"), // URL del adhesivo/sello SICREP generado
  facturaNumero: text("factura_numero"), // Número de factura
  facturaFecha: timestamp("factura_fecha"), // Fecha de factura
  guiaDespacho: text("guia_despacho"), // Número de guía de despacho
  empresaOrigen: text("empresa_origen"), // Empresa de origen del despacho
  // Payment and ISO Compliance
  isPaid: boolean("is_paid").notNull().default(false), // Si el pago fue realizado
  paymentAmount: integer("payment_amount").default(0), // Monto pagado en CLP
  paymentDate: timestamp("payment_date"), // Fecha de pago
  paymentReference: text("payment_reference"), // Referencia de pago
  uploadedDocuments: text("uploaded_documents").array().default([]), // Documentos subidos
  completedChecklist: text("completed_checklist").array().default([]), // Items del checklist completados
  assignedTo: varchar("assigned_to").references(() => users.id),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  issuedAt: timestamp("issued_at"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Workflow History table
export const workflowHistory = pgTable("workflow_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  certificationId: varchar("certification_id").notNull().references(() => certifications.id),
  phase: text("phase").notNull(),
  status: text("status").notNull(),
  userId: varchar("user_id").notNull().references(() => users.id),
  notes: text("notes"),
  sla: text("sla"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// NFC Events table
export const nfcEvents = pgTable("nfc_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  certificationId: varchar("certification_id").notNull().references(() => certifications.id),
  nfcTag: text("nfc_tag").notNull(),
  action: text("action").notNull(),
  location: text("location").notNull(),
  userId: varchar("user_id").references(() => users.id),
  userName: text("user_name").notNull(),
  blockchainHash: text("blockchain_hash").notNull(),
  metadata: text("metadata"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ESG Metrics table
export const esgMetrics = pgTable("esg_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  month: text("month").notNull(),
  co2Avoided: decimal("co2_avoided", { precision: 10, scale: 2 }).notNull().default("0"),
  recyclabilityRate: decimal("recyclability_rate", { precision: 5, scale: 2 }).notNull().default("0"),
  waterConserved: decimal("water_conserved", { precision: 10, scale: 2 }).notNull().default("0"),
  renewableEnergyPercent: decimal("renewable_energy_percent", { precision: 5, scale: 2 }).notNull().default("0"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Activity Log table
export const activityLog = pgTable("activity_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  userId: varchar("user_id").references(() => users.id),
  relatedId: text("related_id"),
  status: text("status").notNull().default("info"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Document Requests table - Solicitud y tracking de documentos por certificación
export const documentRequests = pgTable("document_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  certificationId: varchar("certification_id").notNull().references(() => certifications.id),
  documentType: text("document_type").notNull(), // 'rut', 'factura', 'guia_despacho', 'plano_empaque', etc.
  documentName: text("document_name").notNull(), // Nombre descriptivo del documento
  description: text("description"), // Descripción detallada de qué se requiere
  phase: text("phase").notNull(), // Fase en la que se solicita: 'solicitud_inicial', 'revision_documental', etc.
  isRequired: boolean("is_required").notNull().default(true), // Si es obligatorio u opcional
  status: documentRequestStatusEnum("status").notNull().default("pending"),
  fileUrl: text("file_url"), // URL del archivo subido
  fileName: text("file_name"), // Nombre del archivo subido
  fileSize: integer("file_size"), // Tamaño en bytes
  uploadedBy: varchar("uploaded_by").references(() => users.id), // Usuario que subió el documento
  uploadedAt: timestamp("uploaded_at"), // Fecha de subida
  reviewedBy: varchar("reviewed_by").references(() => users.id), // Usuario que revisó el documento
  reviewedAt: timestamp("reviewed_at"), // Fecha de revisión
  reviewNotes: text("review_notes"), // Notas del revisor (por qué se aprobó/rechazó)
  dueDate: timestamp("due_date"), // Fecha límite para subir el documento
  requestedBy: varchar("requested_by").notNull().references(() => users.id), // Usuario que solicitó el documento
  requestedAt: timestamp("requested_at").notNull().defaultNow(), // Fecha de solicitud
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Shipments table - Despachos certificados
export const shipments = pgTable("shipments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(),
  providerId: varchar("provider_id").notNull().references(() => providers.id),
  clientName: text("client_name").notNull(),
  clientRut: text("client_rut"),
  totalWeightGr: integer("total_weight_gr").notNull(),
  recyclableWeightGr: integer("recyclable_weight_gr").notNull(),
  recyclabilityPercent: decimal("recyclability_percent", { precision: 5, scale: 2 }).notNull(),
  recyclabilityLevel: text("recyclability_level").notNull(), // "Alto", "Medio", "Bajo"
  qrCode: text("qr_code").notNull().unique(),
  nfcTag: text("nfc_tag"),
  blockchainHash: text("blockchain_hash").notNull(),
  status: shipmentStatusEnum("status").notNull().default("draft"),
  certifiedBy: varchar("certified_by").references(() => users.id),
  certifiedAt: timestamp("certified_at"),
  deliveredAt: timestamp("delivered_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Packaging Components table - Componentes de embalaje por despacho
export const packagingComponents = pgTable("packaging_components", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  shipmentId: varchar("shipment_id").notNull().references(() => shipments.id),
  material: materialREPEnum("material").notNull(),
  description: text("description").notNull(),
  unitWeightGr: integer("unit_weight_gr").notNull(),
  quantity: integer("quantity").notNull(),
  totalWeightGr: integer("total_weight_gr").notNull(),
  isRecyclable: boolean("is_recyclable").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Product Catalog table - Catálogo de productos del proveedor
export const productCatalog = pgTable("product_catalog", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  providerId: varchar("provider_id").notNull().references(() => providers.id),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  material: materialREPEnum("material").notNull(),
  unitWeightGr: integer("unit_weight_gr").notNull(),
  recyclable: boolean("recyclable").notNull().default(true),
  recyclabilityPercent: decimal("recyclability_percent", { precision: 5, scale: 2 }),
  cpsId: varchar("cps_id").references(() => cpsCatalog.id),
  status: productStatusEnum("status").notNull().default("active"),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Production Batches table - Lotes de producción con tracking NFC
export const productionBatches = pgTable("production_batches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  batchCode: text("batch_code").notNull().unique(),
  productId: varchar("product_id").notNull().references(() => productCatalog.id),
  providerId: varchar("provider_id").notNull().references(() => providers.id),
  quantity: integer("quantity").notNull(),
  totalWeightGr: integer("total_weight_gr").notNull(),
  status: batchStatusEnum("status").notNull().default("planning"),
  productionDate: timestamp("production_date").notNull(),
  certificationId: varchar("certification_id").references(() => certifications.id),
  qrCode: text("qr_code"),
  blockchainHash: text("blockchain_hash"),
  notes: text("notes"),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// NFC Validations table - Registro de validaciones de tags NFC
export const nfcValidations = pgTable("nfc_validations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tagId: text("tag_id").notNull(),
  batchId: varchar("batch_id").references(() => productionBatches.id),
  shipmentId: varchar("shipment_id").references(() => shipments.id),
  validationType: validationTypeEnum("validation_type").notNull(),
  location: text("location"),
  latitude: decimal("latitude", { precision: 10, scale: 7 }),
  longitude: decimal("longitude", { precision: 10, scale: 7 }),
  scannedBy: varchar("scanned_by").references(() => users.id),
  scannerName: text("scanner_name").notNull(),
  scannerCompany: text("scanner_company"),
  isValid: boolean("is_valid").notNull().default(true),
  validationResult: text("validation_result"),
  metadata: text("metadata"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Insert schemas
export const insertCompanySchema = createInsertSchema(companies).omit({
  id: true,
  createdAt: true,
}).extend({
  email: z.string().email("Email inválido"),
  rut: z.string().min(1, "RUT requerido"),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
}).extend({
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres")
    .regex(/[A-Z]/, "La contraseña debe contener al menos una mayúscula")
    .regex(/[0-9]/, "La contraseña debe contener al menos un número"),
  email: z.string().email("Email inválido"),
  rut: z.string()
    .optional()
    .refine(
      (val) => !val || validateRUT(val),
      "RUT chileno inválido. Formato esperado: 12.345.678-9"
    ),
  companyId: z.string().optional(),
  role: z.enum(VALID_USER_ROLES, {
    errorMap: () => ({ message: "Rol de usuario inválido" })
  }).default('viewer'),
});

export const insertNFCTagSchema = createInsertSchema(nfcTags).omit({
  id: true,
  createdAt: true,
  lastScanned: true,
  scanCount: true,
});

export const insertProviderSchema = createInsertSchema(providers).omit({
  id: true,
  createdAt: true,
});

export const insertCPSSchema = createInsertSchema(cpsCatalog).omit({
  id: true,
  createdAt: true,
});

export const insertCertificationSchema = createInsertSchema(certifications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWorkflowHistorySchema = createInsertSchema(workflowHistory).omit({
  id: true,
  createdAt: true,
});

export const insertNFCEventSchema = createInsertSchema(nfcEvents).omit({
  id: true,
  createdAt: true,
});

export const insertESGMetricSchema = createInsertSchema(esgMetrics).omit({
  id: true,
  createdAt: true,
});

export const insertActivityLogSchema = createInsertSchema(activityLog).omit({
  id: true,
  createdAt: true,
});

export const insertShipmentSchema = createInsertSchema(shipments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPackagingComponentSchema = createInsertSchema(packagingComponents).omit({
  id: true,
  createdAt: true,
});

export const insertProductCatalogSchema = createInsertSchema(productCatalog).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProductionBatchSchema = createInsertSchema(productionBatches).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNFCValidationSchema = createInsertSchema(nfcValidations).omit({
  id: true,
  createdAt: true,
});

// Certification Documents table
export const certificationDocuments = pgTable("certification_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  certificationId: varchar("certification_id").references(() => certifications.id),
  providerId: varchar("provider_id").references(() => providers.id),
  fileName: text("file_name").notNull(),
  fileSize: integer("file_size").notNull(),
  fileType: text("file_type").notNull(),
  fileData: text("file_data").notNull(), // Base64 encoded file content
  uploadedBy: varchar("uploaded_by").notNull().references(() => users.id),
  description: text("description"),
  category: text("category").default("general"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Login Configuration Table
export const loginConfig = pgTable("login_config", {
  id: serial("id").primaryKey(),
  imageUrl: text("image_url"),
  title: text("title").default("Sistema de Certificación REP"),
  subtitle: text("subtitle").default("Plataforma profesional de trazabilidad NFC y gestión de cumplimiento ambiental según Ley 20.920"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  updatedBy: varchar("updated_by"),
});

// Certification Requests table - Public requests for new certifications
export const certificationRequests = pgTable("certification_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Company data
  companyName: text("company_name").notNull(),
  companyRut: text("company_rut").notNull(),
  companyEmail: text("company_email").notNull(),
  companyPhone: text("company_phone"),
  companyAddress: text("company_address"),
  industry: text("industry"),
  
  // Contact person
  contactName: text("contact_name").notNull(),
  contactEmail: text("contact_email").notNull(),
  contactPhone: text("contact_phone"),
  
  // Manual confirmation
  manualDownloaded: boolean("manual_downloaded").notNull().default(false),
  
  // Documents status
  documentsProvided: boolean("documents_provided").notNull().default(false),
  
  // Request status
  status: certificationRequestStatusEnum("status").notNull().default("pending"),
  reviewNotes: text("review_notes"),
  reviewedBy: varchar("reviewed_by").references(() => users.id),
  reviewedAt: timestamp("reviewed_at"),
  
  // Created entities (populated on approval)
  createdUserId: varchar("created_user_id").references(() => users.id),
  createdProviderId: varchar("created_provider_id").references(() => providers.id),
  createdCertificationId: varchar("created_certification_id").references(() => certifications.id),
  
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Request Documents table - Documents attached to certification requests
export const requestDocuments = pgTable("request_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requestId: varchar("request_id").notNull().references(() => certificationRequests.id),
  fileName: text("file_name").notNull(),
  fileSize: integer("file_size").notNull(),
  fileType: text("file_type").notNull(),
  fileData: text("file_data").notNull(), // Base64 encoded
  category: text("category").default("general"), // "rut", "payment", "letter", "other"
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertCertificationDocumentSchema = createInsertSchema(certificationDocuments).omit({
  id: true,
  createdAt: true,
});

export const insertLoginConfigSchema = createInsertSchema(loginConfig).omit({
  id: true,
  updatedAt: true,
});

export const insertCertificationRequestSchema = createInsertSchema(certificationRequests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  reviewedAt: true,
  reviewedBy: true,
  reviewNotes: true,
  createdUserId: true,
  createdProviderId: true,
  createdCertificationId: true,
}).extend({
  companyEmail: z.string().email("Email inválido"),
  contactEmail: z.string().email("Email de contacto inválido"),
  companyRut: z.string().min(1, "RUT requerido"),
  manualDownloaded: z.boolean().refine(val => val === true, "Debe descargar y revisar el manual de evaluación"),
});

export const insertRequestDocumentSchema = createInsertSchema(requestDocuments).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertCompany = z.infer<typeof insertCompanySchema>;
export type Company = typeof companies.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertNFCTag = z.infer<typeof insertNFCTagSchema>;
export type NFCTag = typeof nfcTags.$inferSelect;

export type InsertProvider = z.infer<typeof insertProviderSchema>;
export type Provider = typeof providers.$inferSelect;

export type InsertCPS = z.infer<typeof insertCPSSchema>;
export type CPS = typeof cpsCatalog.$inferSelect;

export type InsertCertification = z.infer<typeof insertCertificationSchema>;
export type Certification = typeof certifications.$inferSelect;

export type InsertWorkflowHistory = z.infer<typeof insertWorkflowHistorySchema>;
export type WorkflowHistory = typeof workflowHistory.$inferSelect;

export type InsertNFCEvent = z.infer<typeof insertNFCEventSchema>;
export type NFCEvent = typeof nfcEvents.$inferSelect;

export type InsertESGMetric = z.infer<typeof insertESGMetricSchema>;
export type ESGMetric = typeof esgMetrics.$inferSelect;

export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;
export type ActivityLog = typeof activityLog.$inferSelect;

export type InsertShipment = z.infer<typeof insertShipmentSchema>;
export type Shipment = typeof shipments.$inferSelect;

export type InsertPackagingComponent = z.infer<typeof insertPackagingComponentSchema>;
export type PackagingComponent = typeof packagingComponents.$inferSelect;

export type InsertProductCatalog = z.infer<typeof insertProductCatalogSchema>;
export type ProductCatalog = typeof productCatalog.$inferSelect;

export type InsertProductionBatch = z.infer<typeof insertProductionBatchSchema>;
export type ProductionBatch = typeof productionBatches.$inferSelect;

export type InsertNFCValidation = z.infer<typeof insertNFCValidationSchema>;
export type NFCValidation = typeof nfcValidations.$inferSelect;

export type InsertCertificationDocument = z.infer<typeof insertCertificationDocumentSchema>;
export type CertificationDocument = typeof certificationDocuments.$inferSelect;

export type InsertLoginConfig = z.infer<typeof insertLoginConfigSchema>;
export type LoginConfig = typeof loginConfig.$inferSelect;

export type InsertCertificationRequest = z.infer<typeof insertCertificationRequestSchema>;
export type CertificationRequest = typeof certificationRequests.$inferSelect;

export type InsertRequestDocument = z.infer<typeof insertRequestDocumentSchema>;
export type RequestDocument = typeof requestDocuments.$inferSelect;

// Notification Types
export const notificationTypeEnum = pgEnum("notification_type", [
  "certification_request",
  "certification_status",
  "document_pending",
  "certification_expiring",
  "system",
  "approval_required"
]);

// Notifications table
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: notificationTypeEnum("type").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  link: text("link"),
  relatedId: varchar("related_id"),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;

// ============================================
// SISTEMA DE CLASES ONLINE - AUDITORES INTERNOS
// ============================================

export const courseCategoryEnum = pgEnum("course_category", [
  "auditoria_interna",
  "normativa_rep",
  "sostenibilidad",
  "gestion_residuos",
  "certificaciones",
  "seguridad_laboral"
]);

export const courseLevelEnum = pgEnum("course_level", [
  "basico",
  "intermedio",
  "avanzado"
]);

export const lessonTypeEnum = pgEnum("lesson_type", [
  "video",
  "documento",
  "quiz",
  "tarea"
]);

// Courses table - Cursos de capacitación
export const courses = pgTable("courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: courseCategoryEnum("category").notNull(),
  level: courseLevelEnum("level").notNull().default("basico"),
  thumbnailUrl: text("thumbnail_url"),
  durationMinutes: integer("duration_minutes").notNull().default(0),
  totalLessons: integer("total_lessons").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(false),
  isMandatory: boolean("is_mandatory").notNull().default(false),
  requiredForRoles: text("required_for_roles").array(),
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Lessons table - Lecciones de cada curso
export const lessons = pgTable("lessons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  courseId: varchar("course_id").notNull().references(() => courses.id),
  title: text("title").notNull(),
  description: text("description"),
  type: lessonTypeEnum("type").notNull().default("video"),
  orderIndex: integer("order_index").notNull().default(0),
  videoUrl: text("video_url"),
  documentUrl: text("document_url"),
  content: text("content"),
  durationMinutes: integer("duration_minutes").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// User Course Enrollment - Inscripción y progreso general
export const userCourseEnrollments = pgTable("user_course_enrollments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  courseId: varchar("course_id").notNull().references(() => courses.id),
  enrolledAt: timestamp("enrolled_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
  progressPercent: integer("progress_percent").notNull().default(0),
  lessonsCompleted: integer("lessons_completed").notNull().default(0),
  lastAccessedAt: timestamp("last_accessed_at"),
  certificateIssued: boolean("certificate_issued").notNull().default(false),
});

// Lesson Progress - Progreso por lección
export const lessonProgress = pgTable("lesson_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  lessonId: varchar("lesson_id").notNull().references(() => lessons.id),
  courseId: varchar("course_id").notNull().references(() => courses.id),
  isCompleted: boolean("is_completed").notNull().default(false),
  watchedSeconds: integer("watched_seconds").notNull().default(0),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Insert schemas
export const insertCourseSchema = createInsertSchema(courses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertLessonSchema = createInsertSchema(lessons).omit({
  id: true,
  createdAt: true,
});

export const insertUserCourseEnrollmentSchema = createInsertSchema(userCourseEnrollments).omit({
  id: true,
  enrolledAt: true,
});

export const insertLessonProgressSchema = createInsertSchema(lessonProgress).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type Course = typeof courses.$inferSelect;

export type InsertLesson = z.infer<typeof insertLessonSchema>;
export type Lesson = typeof lessons.$inferSelect;

export type InsertUserCourseEnrollment = z.infer<typeof insertUserCourseEnrollmentSchema>;
export type UserCourseEnrollment = typeof userCourseEnrollments.$inferSelect;

export type InsertLessonProgress = z.infer<typeof insertLessonProgressSchema>;
export type LessonProgress = typeof lessonProgress.$inferSelect;

// Document Requests schemas
export const insertDocumentRequestSchema = createInsertSchema(documentRequests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  requestedAt: true,
});

export type InsertDocumentRequest = z.infer<typeof insertDocumentRequestSchema>;
export type DocumentRequest = typeof documentRequests.$inferSelect;

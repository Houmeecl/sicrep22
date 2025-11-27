import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, decimal, pgEnum, serial, index, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const userRoleEnum = pgEnum("user_role", [
  "admin",
  "gerente_general",
  "manager_operaciones",
  "cps",
  "evaluador",
  "auditor",
  "comite",
  "proveedor",
  "cliente_mineria",
  "viewer",
  "analista",
  "coordinador",
  "tecnico",
  "inspector",
  "supervisor",
  "programador_nfc"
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
  "basica",
  "con_embalajes",
  "solo_embalajes"
]);

export const paymentMethodEnum = pgEnum("payment_method", [
  "transferencia",
  "webpay",
  "orden_compra"
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "pendiente",
  "pagado",
  "rechazado",
  "reembolsado"
]);

export const authorizationDecisionEnum = pgEnum("authorization_decision", [
  "aprobado",
  "rechazado",
  "pendiente",
  "condicional"
]);

export const nfcTagStatusEnum = pgEnum("nfc_tag_status", [
  "disponible",
  "en_uso",
  "completado",
  "inactivo"
]);

export const packagingCertStatusEnum = pgEnum("packaging_cert_status", [
  "borrador",
  "pendiente_pago",
  "pagado",
  "certificado",
  "activo",
  "completado"
]);

export const documentValidationStatusEnum = pgEnum("document_validation_status", [
  "pending",
  "validating",
  "valid",
  "invalid",
  "requires_review",
  "approved",
  "rejected"
]);

export const documentValidationTypeEnum = pgEnum("document_validation_type", [
  "ocr_check",
  "checklistValidation",
  "ai_scoring",
  "manual_review"
]);

export const fieldEvaluationStatusEnum = pgEnum("field_evaluation_status", [
  "draft",
  "pending_sync",
  "synced",
  "failed",
  "approved",
  "rejected"
]);

export const fieldEvaluationAnswerEnum = pgEnum("field_evaluation_answer", [
  "yes",
  "no",
  "na",
  "partial"
]);

export const visitSlotStatusEnum = pgEnum("visit_slot_status", [
  "disponible",
  "reservado",
  "confirmado",
  "completado",
  "cancelado"
]);

export const nfcProgrammingStatusEnum = pgEnum("nfc_programming_status", [
  "pendiente",
  "en_proceso",
  "programado",
  "validado",
  "error",
  "cancelado"
]);

export const nfcProgrammingMethodEnum = pgEnum("nfc_programming_method", [
  "manual",
  "masivo_csv",
  "masivo_lector",
  "api_integracion"
]);

export const queueJobStatusEnum = pgEnum("queue_job_status", [
  "pending",
  "processing",
  "completed",
  "failed",
  "retrying",
  "cancelled"
]);

// Source app enum for multi-app data tracking
export const sourceAppEnum = pgEnum("source_app", [
  "sicrep",
  "regira", 
  "solar",
  "mining"
]);

export const queueJobTypeEnum = pgEnum("queue_job_type", [
  "document_validation",
  "field_evaluation_sync",
  "nfc_programming",
  "batch_export",
  "email_notification"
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
  customPanels: text("custom_panels").array(), // Paneles personalizados: ['dashboard', 'certifications', 'shipments', 'providers', 'esg', 'traceability']
  active: boolean("active").notNull().default(true),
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
  sourceApp: sourceAppEnum("source_app").notNull().default("sicrep"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  entityIdIdx: index("nfc_tags_entity_id_idx").on(table.entityId),
  entityTypeIdx: index("nfc_tags_entity_type_idx").on(table.entityType),
  sourceAppIdx: index("nfc_tags_source_app_idx").on(table.sourceApp),
}));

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
  status: text("status").notNull().default("draft"),
  currentPhase: text("current_phase"),
  scoreDocumentales: integer("score_documentales").default(0),
  scoreOperativos: integer("score_operativos").default(0),
  scoreValorAgregado: integer("score_valor_agregado").default(0),
  scoreTotal: integer("score_total").default(0),
  nfcTag: text("nfc_tag"),
  blockchainHash: text("blockchain_hash"),
  qrCode: text("qr_code"),
  assignedTo: varchar("assigned_to").references(() => users.id),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  issuedAt: timestamp("issued_at"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => ({
  statusIdx: index("certifications_status_idx").on(table.status),
  currentPhaseIdx: index("certifications_current_phase_idx").on(table.currentPhase),
  providerIdIdx: index("certifications_provider_id_idx").on(table.providerId),
  createdAtIdx: index("certifications_created_at_idx").on(table.createdAt),
  assignedToIdx: index("certifications_assigned_to_idx").on(table.assignedTo),
}));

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
}, (table) => ({
  certificationIdIdx: index("workflow_history_certification_id_idx").on(table.certificationId),
  createdAtIdx: index("workflow_history_created_at_idx").on(table.createdAt),
}));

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
  sourceApp: sourceAppEnum("source_app").notNull().default("sicrep"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  nfcTagIdx: index("nfc_events_nfc_tag_idx").on(table.nfcTag),
  createdAtIdx: index("nfc_events_created_at_idx").on(table.createdAt),
  certificationIdIdx: index("nfc_events_certification_id_idx").on(table.certificationId),
  sourceAppIdx: index("nfc_events_source_app_idx").on(table.sourceApp),
}));

// ESG Metrics table - Granular fact table por certificación/material/mes
export const esgMetrics = pgTable("esg_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  certificationId: varchar("certification_id").notNull().references(() => certifications.id),
  companyId: varchar("company_id").notNull().references(() => companies.id),
  providerId: varchar("provider_id").references(() => providers.id),
  material: text("material").notNull(), // "Plástico PET", "Aluminio", "Cartón", etc.
  month: text("month").notNull(), // "2025-01" formato YYYY-MM
  
  // Métricas ambientales
  co2Avoided: decimal("co2_avoided", { precision: 10, scale: 2 }).notNull().default("0"),
  absoluteEmissions: decimal("absolute_emissions", { precision: 10, scale: 2 }).notNull().default("0"),
  avoidedEmissions: decimal("avoided_emissions", { precision: 10, scale: 2 }).notNull().default("0"),
  carbonReductionPercent: decimal("carbon_reduction_percent", { precision: 5, scale: 2 }).notNull().default("0"),
  
  // Métricas de recursos
  recyclabilityRate: decimal("recyclability_rate", { precision: 5, scale: 2 }).notNull().default("0"),
  waterConserved: decimal("water_conserved", { precision: 10, scale: 2 }).notNull().default("0"),
  waterSaved: decimal("water_saved", { precision: 10, scale: 2 }).notNull().default("0"),
  energySaved: decimal("energy_saved", { precision: 10, scale: 2 }).notNull().default("0"),
  renewableEnergyPercent: decimal("renewable_energy_percent", { precision: 5, scale: 2 }).notNull().default("0"),
  
  // Scores y metadata
  copperMarkScore: decimal("copper_mark_score", { precision: 5, scale: 2 }).notNull().default("0"),
  metadata: text("metadata"), // JSON con detalles adicionales
  sourceApp: sourceAppEnum("source_app").notNull().default("sicrep"),
  
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  // Unique constraint: una fila por certificación/material/mes/sourceApp
  uniqueCertMaterialMonthApp: uniqueIndex("esg_metrics_cert_material_month_app_unique").on(
    table.certificationId, 
    table.material, 
    table.month,
    table.sourceApp
  ),
  // Covering index para queries por compañía/material/mes
  companyMaterialMonthIdx: index("esg_metrics_company_material_month_idx").on(
    table.companyId,
    table.material,
    table.month
  ),
  // Index para agregados por compañía/mes
  companyMonthIdx: index("esg_metrics_company_month_idx").on(
    table.companyId,
    table.month
  ),
  // Index para lookup por certificación
  certificationIdIdx: index("esg_metrics_certification_id_idx").on(table.certificationId),
  // Index para filtrar por source_app
  sourceAppIdx: index("esg_metrics_source_app_idx").on(table.sourceApp),
}));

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
}, (table) => ({
  userIdIdx: index("activity_log_user_id_idx").on(table.userId),
  createdAtIdx: index("activity_log_created_at_idx").on(table.createdAt),
  typeIdx: index("activity_log_type_idx").on(table.type),
}));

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
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  email: z.string().email("Email inválido"),
  rut: z.string().optional(),
  companyId: z.string().optional(),
  customPanels: z.array(z.string()).optional().nullable(),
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
  code: text("code").notNull().unique(), // CERT-CL-YYYY-NNNNNN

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

  // Certification type
  certificationType: certificationTypeEnum("certification_type").notNull().default("basica"),

  // Payment info
  paymentMethod: paymentMethodEnum("payment_method").notNull().default("transferencia"),
  paymentAmount: decimal("payment_amount", { precision: 10, scale: 2 }).notNull(),
  paymentStatus: paymentStatusEnum("payment_status").notNull().default("pendiente"),
  paymentProof: text("payment_proof"), // Base64 encoded image of payment proof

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
  generatedPassword: text("generated_password"), // Temporary storage until email is sent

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

// Workflow Authorizations table - Role-based approvals per phase
export const workflowAuthorizations = pgTable("workflow_authorizations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  certificationId: varchar("certification_id").notNull().references(() => certifications.id),
  phase: text("phase").notNull(),
  requiredRole: userRoleEnum("required_role").notNull(),
  authorizedBy: varchar("authorized_by").references(() => users.id),
  decision: authorizationDecisionEnum("decision").notNull().default("pendiente"),
  comments: text("comments"),
  votingResults: text("voting_results"), // JSON for committee voting
  authorizedAt: timestamp("authorized_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Workflow Conditions table - Conditional approval action items
export const workflowConditions = pgTable("workflow_conditions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  authorizationId: varchar("authorization_id").notNull().references(() => workflowAuthorizations.id),
  conditionText: text("condition_text").notNull(),
  completed: boolean("completed").notNull().default(false),
  completedBy: varchar("completed_by").references(() => users.id),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// NFC Packages table - 30 NFC tag packages for providers
export const nfcPackages = pgTable("nfc_packages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  providerId: varchar("provider_id").notNull().references(() => providers.id),
  certificationId: varchar("certification_id").references(() => certifications.id),
  totalAssigned: integer("total_assigned").notNull().default(30),
  inUse: integer("in_use").notNull().default(0),
  available: integer("available").notNull().default(30),
  historicalUsage: integer("historical_usage").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// NFC Tag Assignments table - Track individual tag assignments from packages
export const nfcTagAssignments = pgTable("nfc_tag_assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  nfcTagId: varchar("nfc_tag_id").notNull().references(() => nfcTags.id),
  packageId: varchar("package_id").notNull().references(() => nfcPackages.id),
  providerId: varchar("provider_id").notNull().references(() => providers.id),
  shipmentId: varchar("shipment_id").references(() => shipments.id),
  status: nfcTagStatusEnum("status").notNull().default("disponible"),
  assignedAt: timestamp("assigned_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Packaging Certifications table - Certification and payment control for packaging
export const packagingCertifications = pgTable("packaging_certifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(),
  providerId: varchar("provider_id").notNull().references(() => providers.id),
  shipmentId: varchar("shipment_id").references(() => shipments.id),
  nfcTagUsed: text("nfc_tag_used"),
  status: packagingCertStatusEnum("status").notNull().default("borrador"),
  paymentStatus: paymentStatusEnum("payment_status").notNull().default("pendiente"),
  amount: decimal("amount", { precision: 10, scale: 2 }),
  includedInPackage: boolean("included_in_package").notNull().default(false), // True if part of base certification
  paidAt: timestamp("paid_at"),
  certifiedBy: varchar("certified_by").references(() => users.id),
  certifiedAt: timestamp("certified_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Field Visit Slots table - Calendar system for field audits
export const fieldVisitSlots = pgTable("field_visit_slots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  auditorId: varchar("auditor_id").notNull().references(() => users.id),
  date: timestamp("date").notNull(),
  startTime: text("start_time").notNull(), // "09:00"
  endTime: text("end_time").notNull(), // "13:00"
  region: text("region"),
  city: text("city"),
  address: text("address"),
  status: visitSlotStatusEnum("status").notNull().default("disponible"),
  certificationId: varchar("certification_id").references(() => certifications.id),
  reservedBy: varchar("reserved_by").references(() => users.id),
  reservedAt: timestamp("reserved_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// NFC Programming Workflow table - Workflow de programación de tags NFC
export const nfcProgrammingWorkflow = pgTable("nfc_programming_workflow", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workflowCode: text("workflow_code").notNull().unique(), // NFC-PROG-2025-NNNN
  providerId: varchar("provider_id").notNull().references(() => providers.id),
  batchId: varchar("batch_id").references(() => productionBatches.id),
  packageId: varchar("package_id").references(() => nfcPackages.id),
  programmerId: varchar("programmer_id").notNull().references(() => users.id),
  method: nfcProgrammingMethodEnum("method").notNull().default("manual"),
  status: nfcProgrammingStatusEnum("status").notNull().default("pendiente"),
  totalTags: integer("total_tags").notNull().default(0),
  tagsProgrammed: integer("tags_programmed").notNull().default(0),
  tagsValidated: integer("tags_validated").notNull().default(0),
  tagsFailed: integer("tags_failed").notNull().default(0),
  estimatedDuration: integer("estimated_duration"), // minutos
  actualDuration: integer("actual_duration"), // minutos
  location: text("location"),
  equipment: text("equipment"), // Lector NFC utilizado
  notes: text("notes"),
  errorLog: text("error_log"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  validatedBy: varchar("validated_by").references(() => users.id),
  validatedAt: timestamp("validated_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// NFC Programming Logs table - Registro detallado de cada tag programado
export const nfcProgrammingLogs = pgTable("nfc_programming_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workflowId: varchar("workflow_id").notNull().references(() => nfcProgrammingWorkflow.id),
  nfcTagId: varchar("nfc_tag_id").references(() => nfcTags.id),
  tagUid: text("tag_uid").notNull(),
  sequenceNumber: integer("sequence_number").notNull(), // Orden de programación
  action: text("action").notNull(), // "write", "verify", "lock", "error"
  status: text("status").notNull(), // "success", "failed", "pending"
  dataWritten: text("data_written"), // JSON con datos escritos
  verificationHash: text("verification_hash"),
  errorMessage: text("error_message"),
  retryCount: integer("retry_count").notNull().default(0),
  programmingTime: integer("programming_time"), // milisegundos
  signalStrength: integer("signal_strength"), // RSSI
  metadata: text("metadata"), // JSON con info adicional
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ESG Material Factors table - Factores de emisión movible a base de datos
export const esgMaterialFactors = pgTable("esg_material_factors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  material: materialREPEnum("material").notNull(),
  virginCO2: decimal("virgin_co2", { precision: 10, scale: 4 }).notNull(), // kg CO2e per kg
  recycledCO2: decimal("recycled_co2", { precision: 10, scale: 4 }).notNull(),
  virginWater: decimal("virgin_water", { precision: 10, scale: 2 }).notNull(), // liters per kg
  recycledWater: decimal("recycled_water", { precision: 10, scale: 2 }).notNull(),
  virginEnergy: decimal("virgin_energy", { precision: 10, scale: 4 }).notNull(), // kWh per kg
  recycledEnergy: decimal("recycled_energy", { precision: 10, scale: 4 }).notNull(),
  source: text("source").default("IPCC/EPA"), // Fuente de datos
  year: integer("year").notNull().default(2025),
  active: boolean("active").notNull().default(true),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// RETC Reports table - Reportes para exportación a RETC (Ley 20.920)
export const retcReports = pgTable("retc_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(), // RETC-2025-NNNNNN
  providerId: varchar("provider_id").notNull().references(() => providers.id),
  year: integer("year").notNull(),
  period: text("period").notNull(), // "annual", "quarterly", "monthly"
  status: text("status").notNull().default("draft"), // draft, generated, submitted, validated, archived
  totalWeightKg: decimal("total_weight_kg", { precision: 15, scale: 2 }),
  weightByMaterial: text("weight_by_material"), // JSON: {papel_carton: 100, plasticos: 50, ...}
  co2Offset: decimal("co2_offset", { precision: 15, scale: 2 }).default("0"),
  xmlContent: text("xml_content"), // XML generado para RETC
  xmlSignature: text("xml_signature"), // Firma digital
  submittedToMMA: boolean("submitted_to_mma").notNull().default(false),
  submittedAt: timestamp("submitted_at"),
  submissionResponse: text("submission_response"), // Response de MMA
  generatedBy: varchar("generated_by").references(() => users.id),
  generatedAt: timestamp("generated_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Jobs Queue table - Sistema de cola persistente para background jobs
export const jobsQueue = pgTable("jobs_queue", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  queueName: text("queue_name").notNull(), // pdf, email, blockchain, retc
  jobData: text("job_data").notNull(), // JSON serializado del job
  status: text("status").notNull().default("pending"), // pending, processing, completed, failed, retrying
  priority: integer("priority").notNull().default(0), // Mayor número = mayor prioridad
  attempts: integer("attempts").notNull().default(0),
  maxAttempts: integer("max_attempts").notNull().default(3),
  nextRetryAt: timestamp("next_retry_at"),
  result: text("result"), // JSON del resultado exitoso
  error: text("error"), // Mensaje de error si falla
  processingStartedAt: timestamp("processing_started_at"),
  completedAt: timestamp("completed_at"),
  failedAt: timestamp("failed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  // Index para polling de jobs pendientes por prioridad
  statusPriorityIdx: index("jobs_queue_status_priority_idx").on(
    table.status,
    table.priority,
    table.nextRetryAt
  ),
  // Index para queries por queue name
  queueNameIdx: index("jobs_queue_queue_name_idx").on(table.queueName),
  // Index para cleanup de jobs viejos completados
  completedAtIdx: index("jobs_queue_completed_at_idx").on(table.completedAt),
}));

// Document Validations table - Validaciones automáticas de documentos
// Note: certificationId is nullable to support validations during public inscription (before certification exists)
// At least one of: certificationId, documentId, or requestDocumentId must be present
export const documentValidations = pgTable("document_validations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  certificationId: varchar("certification_id").references(() => certifications.id), // Nullable para soportar validaciones de request documents
  documentId: varchar("document_id").references(() => certificationDocuments.id), // FK to certification_documents
  requestDocumentId: varchar("request_document_id").references(() => requestDocuments.id), // FK to request_documents
  documentType: text("document_type").notNull(), // "rut_certificate", "incorporation_cert", etc.
  documentUrl: text("document_url"), // URL en object storage
  validationType: documentValidationTypeEnum("validation_type").notNull(),
  status: documentValidationStatusEnum("status").notNull().default("pending"),
  confidenceScore: decimal("confidence_score", { precision: 5, scale: 2 }), // 0-100
  findings: text("findings"), // JSON con hallazgos de la validación
  ocrText: text("ocr_text"), // Texto extraído por OCR
  aiAnalysis: text("ai_analysis"), // JSON con análisis semántico de AI
  evaluatorOverride: boolean("evaluator_override").default(false),
  evaluatorNotes: text("evaluator_notes"),
  validatedBy: varchar("validated_by").references(() => users.id),
  validatedAt: timestamp("validated_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => ({
  certificationIdx: index("document_validations_certification_idx").on(table.certificationId),
  documentIdx: index("document_validations_document_idx").on(table.documentId),
  requestDocumentIdx: index("document_validations_request_document_idx").on(table.requestDocumentId),
  statusIdx: index("document_validations_status_idx").on(table.status),
  // Constraint: at least one of certificationId, documentId, or requestDocumentId must be present
  atLeastOneRefCheck: sql`CHECK (
    certification_id IS NOT NULL OR 
    document_id IS NOT NULL OR 
    request_document_id IS NOT NULL
  )`,
}));

// Field Evaluations table - Evaluaciones de terreno offline-first
export const fieldEvaluations = pgTable("field_evaluations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  certificationId: varchar("certification_id").notNull().references(() => certifications.id),
  evaluatorId: varchar("evaluator_id").notNull().references(() => users.id),
  visitDate: timestamp("visit_date").notNull(),
  locationLat: decimal("location_lat", { precision: 10, scale: 8 }),
  locationLng: decimal("location_lng", { precision: 11, scale: 8 }),
  locationAccuracy: decimal("location_accuracy", { precision: 8, scale: 2 }), // meters
  locationAddress: text("location_address"),
  checklistData: text("checklist_data").notNull(), // JSON array de respuestas
  signatureRepName: text("signature_rep_name"),
  signatureRepRut: text("signature_rep_rut"),
  signatureVectorPath: text("signature_vector_path"), // SVG path data
  signedAt: timestamp("signed_at"),
  status: fieldEvaluationStatusEnum("status").notNull().default("draft"),
  syncedAt: timestamp("synced_at"),
  error: text("error"),
  retryCount: integer("retry_count").notNull().default(0),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => ({
  certificationIdx: index("field_evaluations_certification_idx").on(table.certificationId),
  evaluatorIdx: index("field_evaluations_evaluator_idx").on(table.evaluatorId),
  statusIdx: index("field_evaluations_status_idx").on(table.status),
  visitDateIdx: index("field_evaluations_visit_date_idx").on(table.visitDate),
}));

// Field Evaluation Photos table - Fotos capturadas en evaluaciones de terreno
export const fieldEvaluationPhotos = pgTable("field_evaluation_photos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fieldEvaluationId: varchar("field_evaluation_id").notNull().references(() => fieldEvaluations.id, { onDelete: "cascade" }),
  photoUrl: text("photo_url").notNull(), // URL en object storage
  thumbnailUrl: text("thumbnail_url"),
  capturedAt: timestamp("captured_at").notNull(),
  locationLat: decimal("location_lat", { precision: 10, scale: 8 }),
  locationLng: decimal("location_lng", { precision: 11, scale: 8 }),
  description: text("description"),
  questionId: text("question_id"), // Relacionada a una pregunta específica del checklist
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  evaluationIdx: index("field_evaluation_photos_evaluation_idx").on(table.fieldEvaluationId),
}));

// Field Evaluation NFC Scans table - Escaneos NFC durante evaluaciones
export const fieldEvaluationNFCScans = pgTable("field_evaluation_nfc_scans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fieldEvaluationId: varchar("field_evaluation_id").notNull().references(() => fieldEvaluations.id, { onDelete: "cascade" }),
  tagId: text("tag_id").notNull(),
  scannedAt: timestamp("scanned_at").notNull(),
  locationLat: decimal("location_lat", { precision: 10, scale: 8 }),
  locationLng: decimal("location_lng", { precision: 11, scale: 8 }),
  validationResult: text("validation_result"), // valid, invalid, unknown
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  evaluationIdx: index("field_evaluation_nfc_scans_evaluation_idx").on(table.fieldEvaluationId),
  tagIdIdx: index("field_evaluation_nfc_scans_tag_id_idx").on(table.tagId),
}));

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

export const insertWorkflowAuthorizationSchema = createInsertSchema(workflowAuthorizations).omit({
  id: true,
  createdAt: true,
  authorizedAt: true,
});

export const insertWorkflowConditionSchema = createInsertSchema(workflowConditions).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertNFCPackageSchema = createInsertSchema(nfcPackages).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNFCTagAssignmentSchema = createInsertSchema(nfcTagAssignments).omit({
  id: true,
  createdAt: true,
  assignedAt: true,
  completedAt: true,
});

export const insertPackagingCertificationSchema = createInsertSchema(packagingCertifications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  paidAt: true,
  certifiedAt: true,
});

export const insertFieldVisitSlotSchema = createInsertSchema(fieldVisitSlots).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  reservedAt: true,
});

export const insertNFCProgrammingWorkflowSchema = createInsertSchema(nfcProgrammingWorkflow).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  startedAt: true,
  completedAt: true,
  validatedAt: true,
});

export const insertNFCProgrammingLogSchema = createInsertSchema(nfcProgrammingLogs).omit({
  id: true,
  createdAt: true,
});

export const insertESGMaterialFactorsSchema = createInsertSchema(esgMaterialFactors).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRETCReportSchema = createInsertSchema(retcReports).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  generatedAt: true,
  submittedAt: true,
});

export const insertJobsQueueSchema = createInsertSchema(jobsQueue).omit({
  id: true,
  createdAt: true,
  processingStartedAt: true,
  completedAt: true,
  failedAt: true,
});

export const insertDocumentValidationSchema = createInsertSchema(documentValidations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  validatedAt: true,
  validatedBy: true,
}).extend({
  // Make all FK fields optional (database CHECK constraint ensures at least one is present)
  certificationId: z.string().uuid().optional(),
  documentId: z.string().uuid().optional(),
  requestDocumentId: z.string().uuid().optional(),
});

export const insertFieldEvaluationSchema = createInsertSchema(fieldEvaluations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  syncedAt: true,
});

export const insertFieldEvaluationPhotoSchema = createInsertSchema(fieldEvaluationPhotos).omit({
  id: true,
  createdAt: true,
});

export const insertFieldEvaluationNFCScanSchema = createInsertSchema(fieldEvaluationNFCScans).omit({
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

export type InsertWorkflowAuthorization = z.infer<typeof insertWorkflowAuthorizationSchema>;
export type WorkflowAuthorization = typeof workflowAuthorizations.$inferSelect;

export type InsertWorkflowCondition = z.infer<typeof insertWorkflowConditionSchema>;
export type WorkflowCondition = typeof workflowConditions.$inferSelect;

export type InsertNFCPackage = z.infer<typeof insertNFCPackageSchema>;
export type NFCPackage = typeof nfcPackages.$inferSelect;

export type InsertNFCTagAssignment = z.infer<typeof insertNFCTagAssignmentSchema>;
export type NFCTagAssignment = typeof nfcTagAssignments.$inferSelect;

export type InsertPackagingCertification = z.infer<typeof insertPackagingCertificationSchema>;
export type PackagingCertification = typeof packagingCertifications.$inferSelect;

export type InsertFieldVisitSlot = z.infer<typeof insertFieldVisitSlotSchema>;
export type FieldVisitSlot = typeof fieldVisitSlots.$inferSelect;

export type InsertNFCProgrammingWorkflow = z.infer<typeof insertNFCProgrammingWorkflowSchema>;
export type NFCProgrammingWorkflow = typeof nfcProgrammingWorkflow.$inferSelect;

export type InsertNFCProgrammingLog = z.infer<typeof insertNFCProgrammingLogSchema>;
export type NFCProgrammingLog = typeof nfcProgrammingLogs.$inferSelect;

export type InsertESGMaterialFactors = z.infer<typeof insertESGMaterialFactorsSchema>;
export type ESGMaterialFactors = typeof esgMaterialFactors.$inferSelect;

export type InsertRETCReport = z.infer<typeof insertRETCReportSchema>;
export type RETCReport = typeof retcReports.$inferSelect;

export type InsertJobsQueue = z.infer<typeof insertJobsQueueSchema>;
export type JobsQueue = typeof jobsQueue.$inferSelect;

export type InsertDocumentValidation = z.infer<typeof insertDocumentValidationSchema>;
export type DocumentValidation = typeof documentValidations.$inferSelect;

export type InsertFieldEvaluation = z.infer<typeof insertFieldEvaluationSchema>;
export type FieldEvaluation = typeof fieldEvaluations.$inferSelect;

export type InsertFieldEvaluationPhoto = z.infer<typeof insertFieldEvaluationPhotoSchema>;
export type FieldEvaluationPhoto = typeof fieldEvaluationPhotos.$inferSelect;

export type InsertFieldEvaluationNFCScan = z.infer<typeof insertFieldEvaluationNFCScanSchema>;
export type FieldEvaluationNFCScan = typeof fieldEvaluationNFCScans.$inferSelect;

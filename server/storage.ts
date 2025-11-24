import { db } from "./db";
import { eq, and, sql, SQL } from "drizzle-orm";
import { buildSearchClause, combineWhereClauses, buildDateRangeClause } from "./pagination";
import {
  type User, type InsertUser,
  type Company, type InsertCompany,
  type NFCTag, type InsertNFCTag,
  type Provider, type InsertProvider,
  type CPS, type InsertCPS,
  type Certification, type InsertCertification,
  type WorkflowHistory, type InsertWorkflowHistory,
  type NFCEvent, type InsertNFCEvent,
  type ESGMetric, type InsertESGMetric,
  type ActivityLog, type InsertActivityLog,
  type Shipment, type InsertShipment,
  type PackagingComponent, type InsertPackagingComponent,
  type ProductCatalog, type InsertProductCatalog,
  type ProductionBatch, type InsertProductionBatch,
  type NFCValidation, type InsertNFCValidation,
  type CertificationDocument, type InsertCertificationDocument,
  type LoginConfig, type InsertLoginConfig,
  type CertificationRequest, type InsertCertificationRequest,
  type RequestDocument, type InsertRequestDocument,
  type NFCProgrammingWorkflow, type InsertNFCProgrammingWorkflow,
  type NFCProgrammingLog, type InsertNFCProgrammingLog,
  type ESGMaterialFactors, type InsertESGMaterialFactors,
  type RETCReport, type InsertRETCReport,
  users, companies, nfcTags, providers, cpsCatalog, certifications,
  workflowHistory, nfcEvents, esgMetrics, activityLog,
  shipments, packagingComponents, productCatalog, productionBatches, nfcValidations,
  certificationDocuments, loginConfig, certificationRequests, requestDocuments,
  nfcProgrammingWorkflow, nfcProgrammingLogs,
  esgMaterialFactors, retcReports
} from "@shared/schema";

export interface IStorage {
  // Companies
  getCompany(id: string): Promise<Company | undefined>;
  getCompanyByRut(rut: string): Promise<Company | undefined>;
  getAllCompanies(): Promise<Company[]>;
  createCompany(company: InsertCompany): Promise<Company>;
  updateCompany(id: string, company: Partial<InsertCompany>): Promise<Company | undefined>;

  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  getUsersWithPagination(params: {
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    role?: string;
    active?: boolean;
    companyId?: string;
    search?: string;
  }): Promise<{ data: Omit<User, 'password'>[]; total: number }>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined>;

  // NFC Tags
  getNFCTag(id: string): Promise<NFCTag | undefined>;
  getNFCTagByTagId(tagId: string): Promise<NFCTag | undefined>;
  getAllNFCTags(): Promise<NFCTag[]>;
  getNFCTagsByEntity(entityType: string, entityId: string): Promise<NFCTag[]>;
  createNFCTag(tag: InsertNFCTag): Promise<NFCTag>;
  updateNFCTag(id: string, tag: Partial<InsertNFCTag>): Promise<NFCTag | undefined>;

  // Providers
  getProvider(id: string): Promise<Provider | undefined>;
  getProviderByRut(rut: string): Promise<Provider | undefined>;
  getAllProviders(): Promise<Provider[]>;
  getProvidersWithPagination(params: {
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    status?: string;
    active?: boolean;
    search?: string;
  }): Promise<{ data: Provider[]; total: number }>;
  createProvider(provider: InsertProvider): Promise<Provider>;
  updateProvider(id: string, provider: Partial<InsertProvider>): Promise<Provider | undefined>;

  // CPS Catalog
  getCPS(id: string): Promise<CPS | undefined>;
  getCPSByCode(code: string): Promise<CPS | undefined>;
  getAllCPS(): Promise<CPS[]>;
  createCPS(cps: InsertCPS): Promise<CPS>;
  updateCPS(id: string, cps: Partial<InsertCPS>): Promise<CPS | undefined>;

  // Certifications
  getCertification(id: string): Promise<Certification | undefined>;
  getCertificationWithRelations(id: string): Promise<any>;
  getAllCertifications(): Promise<Certification[]>;
  getAllCertificationsWithProviders(): Promise<any[]>;
  getCertificationsWithPagination(params: {
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    status?: string;
    providerId?: string;
    startDate?: Date;
    endDate?: Date;
    search?: string;
  }): Promise<{ data: any[]; total: number }>;
  createCertification(certification: InsertCertification): Promise<Certification>;
  updateCertification(id: string, certification: Partial<InsertCertification>): Promise<Certification | undefined>;

  // Workflow History
  getWorkflowHistory(certificationId: string): Promise<WorkflowHistory[]>;
  getWorkflowHistoryWithUsers(certificationId: string): Promise<any[]>;
  getWorkflowHistoryWithPagination(params: {
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    certificationId?: string;
    phase?: string;
    startDate?: Date;
    endDate?: Date;
    search?: string;
  }): Promise<{ data: any[]; total: number }>;
  createWorkflowHistory(history: InsertWorkflowHistory): Promise<WorkflowHistory>;

  // NFC Events
  getNFCEvents(certificationId: string): Promise<NFCEvent[]>;
  getNFCEventsWithPagination(params: {
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    certificationId?: string;
    action?: string;
    startDate?: Date;
    endDate?: Date;
    search?: string;
  }): Promise<{ data: NFCEvent[]; total: number }>;
  createNFCEvent(event: InsertNFCEvent): Promise<NFCEvent>;

  // ESG Metrics
  getAllESGMetrics(): Promise<ESGMetric[]>;
  createESGMetric(metric: InsertESGMetric): Promise<ESGMetric>;

  // Activity Log
  getRecentActivity(limit?: number): Promise<ActivityLog[]>;
  createActivity(activity: InsertActivityLog): Promise<ActivityLog>;

  // Shipments
  getShipment(id: string): Promise<Shipment | undefined>;
  getShipmentByQRCode(qrCode: string): Promise<Shipment | undefined>;
  getAllShipments(): Promise<Shipment[]>;
  getShipmentsByProvider(providerId: string): Promise<Shipment[]>;
  createShipment(shipment: InsertShipment): Promise<Shipment>;
  updateShipment(id: string, shipment: Partial<InsertShipment>): Promise<Shipment | undefined>;

  // Packaging Components
  getComponentsByShipment(shipmentId: string): Promise<PackagingComponent[]>;
  createPackagingComponent(component: InsertPackagingComponent): Promise<PackagingComponent>;
  createMultipleComponents(components: InsertPackagingComponent[]): Promise<PackagingComponent[]>;

  // Certification Documents
  getCertificationDocuments(certificationId?: string, providerId?: string): Promise<CertificationDocument[]>;
  createCertificationDocument(doc: InsertCertificationDocument): Promise<CertificationDocument>;
  deleteCertificationDocument(id: string): Promise<void>;

  // Product Catalog
  getProduct(id: string): Promise<ProductCatalog | undefined>;
  getProductByCode(code: string): Promise<ProductCatalog | undefined>;
  getProductsByProvider(providerId: string): Promise<ProductCatalog[]>;
  getAllProducts(): Promise<ProductCatalog[]>;
  createProduct(product: InsertProductCatalog): Promise<ProductCatalog>;
  updateProduct(id: string, product: Partial<InsertProductCatalog>): Promise<ProductCatalog | undefined>;

  // Production Batches
  getBatch(id: string): Promise<ProductionBatch | undefined>;
  getBatchByCode(code: string): Promise<ProductionBatch | undefined>;
  getBatchesByProvider(providerId: string): Promise<ProductionBatch[]>;
  getBatchesByProduct(productId: string): Promise<ProductionBatch[]>;
  getAllBatches(): Promise<ProductionBatch[]>;
  createBatch(batch: InsertProductionBatch): Promise<ProductionBatch>;
  updateBatch(id: string, batch: Partial<InsertProductionBatch>): Promise<ProductionBatch | undefined>;

  // NFC Validations
  getValidation(id: string): Promise<NFCValidation | undefined>;
  getValidationsByTag(tagId: string): Promise<NFCValidation[]>;
  getValidationsByBatch(batchId: string): Promise<NFCValidation[]>;
  getValidationsByShipment(shipmentId: string): Promise<NFCValidation[]>;
  getAllValidations(): Promise<NFCValidation[]>;
  createValidation(validation: InsertNFCValidation): Promise<NFCValidation>;

  // Login Configuration
  getLoginConfig(): Promise<LoginConfig | undefined>;
  upsertLoginConfig(config: InsertLoginConfig): Promise<LoginConfig>;

  // Certification Requests
  getCertificationRequest(id: string): Promise<CertificationRequest | undefined>;
  getAllCertificationRequests(): Promise<CertificationRequest[]>;
  getCertificationRequestsByStatus(status: string): Promise<CertificationRequest[]>;
  createCertificationRequest(request: InsertCertificationRequest): Promise<CertificationRequest>;
  updateCertificationRequest(id: string, request: Partial<CertificationRequest>): Promise<CertificationRequest | undefined>;

  // Request Documents
  getRequestDocuments(requestId: string): Promise<RequestDocument[]>;
  createRequestDocument(doc: InsertRequestDocument): Promise<RequestDocument>;
  createMultipleRequestDocuments(docs: InsertRequestDocument[]): Promise<RequestDocument[]>;

  // NFC Programming Workflow
  getNFCProgrammingWorkflow(id: string): Promise<NFCProgrammingWorkflow | undefined>;
  getNFCProgrammingWorkflowByCode(workflowCode: string): Promise<NFCProgrammingWorkflow | undefined>;
  getAllNFCProgrammingWorkflows(): Promise<NFCProgrammingWorkflow[]>;
  getNFCProgrammingWorkflowsByProvider(providerId: string): Promise<NFCProgrammingWorkflow[]>;
  getNFCProgrammingWorkflowsByStatus(status: string): Promise<NFCProgrammingWorkflow[]>;
  getNFCProgrammingWorkflowsByProgrammer(programmerId: string): Promise<NFCProgrammingWorkflow[]>;
  createNFCProgrammingWorkflow(workflow: InsertNFCProgrammingWorkflow): Promise<NFCProgrammingWorkflow>;
  updateNFCProgrammingWorkflow(id: string, workflow: Partial<InsertNFCProgrammingWorkflow>): Promise<NFCProgrammingWorkflow | undefined>;

  // NFC Programming Logs
  getNFCProgrammingLog(id: string): Promise<NFCProgrammingLog | undefined>;
  getNFCProgrammingLogsByWorkflow(workflowId: string): Promise<NFCProgrammingLog[]>;
  getNFCProgrammingLogsByTag(tagUid: string): Promise<NFCProgrammingLog[]>;
  createNFCProgrammingLog(log: InsertNFCProgrammingLog): Promise<NFCProgrammingLog>;
  createMultipleNFCProgrammingLogs(logs: InsertNFCProgrammingLog[]): Promise<NFCProgrammingLog[]>;

  // ESG Material Factors
  getAllESGMaterialFactors(): Promise<ESGMaterialFactors[]>;
  getESGMaterialFactorsByMaterial(material: string): Promise<ESGMaterialFactors | undefined>;
  createESGMaterialFactor(factor: InsertESGMaterialFactors): Promise<ESGMaterialFactors>;
  updateESGMaterialFactor(id: string, factor: Partial<InsertESGMaterialFactors>): Promise<ESGMaterialFactors | undefined>;

  // RETC Reports
  getRETCReport(id: string): Promise<RETCReport | undefined>;
  getRETCReportByCode(code: string): Promise<RETCReport | undefined>;
  getAllRETCReports(): Promise<RETCReport[]>;
  getRETCReportsByProvider(providerId: string): Promise<RETCReport[]>;
  getRETCReportsByStatus(status: string): Promise<RETCReport[]>;
  createRETCReport(report: InsertRETCReport): Promise<RETCReport>;
  updateRETCReport(id: string, report: Partial<InsertRETCReport>): Promise<RETCReport | undefined>;

  // Dashboard Statistics
  getDashboardStats(): Promise<{
    activeCertifications: number;
    totalProviders: number;
    totalCertifiedPackages: number;
    capacityAlerts: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // Companies
  async getCompany(id: string): Promise<Company | undefined> {
    const [company] = await db.select().from(companies).where(eq(companies.id, id));
    return company;
  }

  async getCompanyByRut(rut: string): Promise<Company | undefined> {
    const [company] = await db.select().from(companies).where(eq(companies.rut, rut));
    return company;
  }

  async getAllCompanies(): Promise<Company[]> {
    return await db.select().from(companies);
  }

  async createCompany(insertCompany: InsertCompany): Promise<Company> {
    const [company] = await db.insert(companies).values(insertCompany).returning();
    return company;
  }

  async updateCompany(id: string, companyData: Partial<InsertCompany>): Promise<Company | undefined> {
    const [company] = await db.update(companies).set(companyData).where(eq(companies.id, id)).returning();
    return company;
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async getUsersWithPagination(params: {
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    role?: string;
    active?: boolean;
    companyId?: string;
    search?: string;
  }): Promise<{ data: Omit<User, 'password'>[]; total: number }> {
    const { page, limit, sortBy = "createdAt", sortOrder = "desc", role, active, companyId, search } = params;
    const offset = (page - 1) * limit;

    // Build WHERE clauses
    const whereClauses: (SQL | undefined)[] = [];

    // Role filter
    if (role) {
      whereClauses.push(eq(users.role, role as any));
    }

    // Active filter
    if (active !== undefined) {
      whereClauses.push(eq(users.active, active));
    }

    // CompanyId filter
    if (companyId) {
      whereClauses.push(eq(users.companyId, companyId));
    }

    // Search across username, email, fullName, rut
    if (search) {
      whereClauses.push(
        buildSearchClause(search, [users.username, users.email, users.fullName, users.rut])
      );
    }

    const whereClause = combineWhereClauses(whereClauses);

    // Get total count
    const countQuery = whereClause
      ? db.select({ count: sql<number>`count(*)::int` }).from(users).where(whereClause)
      : db.select({ count: sql<number>`count(*)::int` }).from(users);

    const [{ count: total }] = await countQuery;

    // Build sort column
    const sortColumn = sortBy === "username" ? users.username :
                       sortBy === "fullName" ? users.fullName :
                       sortBy === "createdAt" ? users.createdAt :
                       users.createdAt;

    const orderByClause = sortOrder === "asc" ? sortColumn : sql`${sortColumn} DESC`;

    // Get paginated data (exclude password)
    const query = whereClause
      ? db.select({
          id: users.id,
          username: users.username,
          email: users.email,
          fullName: users.fullName,
          rut: users.rut,
          role: users.role,
          companyId: users.companyId,
          customPanels: users.customPanels,
          active: users.active,
          createdAt: users.createdAt,
        }).from(users).where(whereClause).orderBy(orderByClause).limit(limit).offset(offset)
      : db.select({
          id: users.id,
          username: users.username,
          email: users.email,
          fullName: users.fullName,
          rut: users.rut,
          role: users.role,
          companyId: users.companyId,
          customPanels: users.customPanels,
          active: users.active,
          createdAt: users.createdAt,
        }).from(users).orderBy(orderByClause).limit(limit).offset(offset);

    const data = await query;

    return { data, total };
  }

  async updateUser(id: string, userData: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db.update(users).set(userData).where(eq(users.id, id)).returning();
    return user;
  }

  // NFC Tags
  async getNFCTag(id: string): Promise<NFCTag | undefined> {
    const [tag] = await db.select().from(nfcTags).where(eq(nfcTags.id, id));
    return tag;
  }

  async getNFCTagByTagId(tagId: string): Promise<NFCTag | undefined> {
    const [tag] = await db.select().from(nfcTags).where(eq(nfcTags.tagId, tagId));
    return tag;
  }

  async getAllNFCTags(): Promise<NFCTag[]> {
    return await db.select().from(nfcTags);
  }

  async getNFCTagsByEntity(entityType: string, entityId: string): Promise<NFCTag[]> {
    return await db.select().from(nfcTags)
      .where(and(eq(nfcTags.entityType, entityType), eq(nfcTags.entityId, entityId)));
  }

  async createNFCTag(insertTag: InsertNFCTag): Promise<NFCTag> {
    const [tag] = await db.insert(nfcTags).values(insertTag).returning();
    return tag;
  }

  async updateNFCTag(id: string, tagData: Partial<InsertNFCTag>): Promise<NFCTag | undefined> {
    const [tag] = await db.update(nfcTags).set(tagData).where(eq(nfcTags.id, id)).returning();
    return tag;
  }

  // Providers
  async getProvider(id: string): Promise<Provider | undefined> {
    const [provider] = await db.select().from(providers).where(eq(providers.id, id));
    return provider;
  }

  async getProviderByRut(rut: string): Promise<Provider | undefined> {
    const [provider] = await db.select().from(providers).where(eq(providers.rut, rut));
    return provider;
  }

  async getAllProviders(): Promise<Provider[]> {
    return await db.select().from(providers);
  }

  async getProvidersWithPagination(params: {
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    status?: string;
    active?: boolean;
    search?: string;
  }): Promise<{ data: Provider[]; total: number }> {
    const { page, limit, sortBy = "createdAt", sortOrder = "desc", status, active, search } = params;
    const offset = (page - 1) * limit;

    // Build WHERE clauses
    const whereClauses: (SQL | undefined)[] = [];

    // Status filter
    if (status) {
      whereClauses.push(eq(providers.status, status as any));
    }

    // Active filter
    if (active !== undefined) {
      whereClauses.push(eq(providers.active, active));
    }

    // Search across name, rut, email
    if (search) {
      whereClauses.push(
        buildSearchClause(search, [providers.name, providers.rut, providers.email])
      );
    }

    const whereClause = combineWhereClauses(whereClauses);

    // Get total count
    const countQuery = whereClause
      ? db.select({ count: sql<number>`count(*)::int` }).from(providers).where(whereClause)
      : db.select({ count: sql<number>`count(*)::int` }).from(providers);

    const [{ count: total }] = await countQuery;

    // Build sort column
    const sortColumn = sortBy === "name" ? providers.name :
                       sortBy === "createdAt" ? providers.createdAt :
                       sortBy === "currentCapacity" ? providers.currentCapacity :
                       providers.createdAt;

    const orderByClause = sortOrder === "asc" ? sortColumn : sql`${sortColumn} DESC`;

    // Get paginated data
    const query = whereClause
      ? db.select().from(providers).where(whereClause).orderBy(orderByClause).limit(limit).offset(offset)
      : db.select().from(providers).orderBy(orderByClause).limit(limit).offset(offset);

    const data = await query;

    return { data, total };
  }

  async createProvider(insertProvider: InsertProvider): Promise<Provider> {
    const [provider] = await db.insert(providers).values(insertProvider).returning();
    return provider;
  }

  async updateProvider(id: string, providerData: Partial<InsertProvider>): Promise<Provider | undefined> {
    const [provider] = await db.update(providers).set(providerData).where(eq(providers.id, id)).returning();
    return provider;
  }

  // CPS Catalog
  async getCPS(id: string): Promise<CPS | undefined> {
    const [cps] = await db.select().from(cpsCatalog).where(eq(cpsCatalog.id, id));
    return cps;
  }

  async getCPSByCode(code: string): Promise<CPS | undefined> {
    const [cps] = await db.select().from(cpsCatalog).where(eq(cpsCatalog.code, code));
    return cps;
  }

  async getAllCPS(): Promise<CPS[]> {
    return await db.select().from(cpsCatalog);
  }

  async createCPS(insertCPS: InsertCPS): Promise<CPS> {
    const [cps] = await db.insert(cpsCatalog).values(insertCPS).returning();
    return cps;
  }

  async updateCPS(id: string, cpsData: Partial<InsertCPS>): Promise<CPS | undefined> {
    const [cps] = await db.update(cpsCatalog).set(cpsData).where(eq(cpsCatalog.id, id)).returning();
    return cps;
  }

  // Certifications
  async getCertification(id: string): Promise<Certification | undefined> {
    const [cert] = await db.select().from(certifications).where(eq(certifications.id, id));
    return cert;
  }

  async getCertificationWithRelations(id: string): Promise<any> {
    const [result] = await db
      .select({
        certification: certifications,
        provider: providers,
        cps: cpsCatalog,
        assignedUser: users,
      })
      .from(certifications)
      .leftJoin(providers, eq(certifications.providerId, providers.id))
      .leftJoin(cpsCatalog, eq(certifications.cpsId, cpsCatalog.id))
      .leftJoin(users, eq(certifications.assignedTo, users.id))
      .where(eq(certifications.id, id));
    
    return result;
  }

  async getAllCertifications(): Promise<Certification[]> {
    return await db.select().from(certifications);
  }

  async getAllCertificationsWithProviders(): Promise<any[]> {
    return await db
      .select({
        certification: certifications,
        provider: providers,
        assignedUser: users,
      })
      .from(certifications)
      .leftJoin(providers, eq(certifications.providerId, providers.id))
      .leftJoin(users, eq(certifications.assignedTo, users.id));
  }

  async getCertificationsWithPagination(params: {
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    status?: string;
    providerId?: string;
    startDate?: Date;
    endDate?: Date;
    search?: string;
  }): Promise<{ data: any[]; total: number }> {
    const { page, limit, sortBy, sortOrder = "desc", status, providerId, startDate, endDate, search } = params;
    
    // Calculate offset from page/limit
    const offset = (page - 1) * limit;

    // Build WHERE conditions array
    const conditions: (SQL | undefined)[] = [];

    // Status filter
    if (status) {
      conditions.push(eq(certifications.status, status));
    }

    // Provider filter
    if (providerId) {
      conditions.push(eq(certifications.providerId, providerId));
    }

    // Date range filter using helper
    if (startDate || endDate) {
      conditions.push(buildDateRangeClause(certifications.createdAt, { startDate, endDate }));
    }

    // Search filter using helper
    if (search) {
      conditions.push(buildSearchClause(search, [certifications.code, providers.name]));
    }

    // Combine all WHERE clauses using helper
    const whereClause = combineWhereClauses(conditions);

    // Define allowed sort columns and select based on sortBy
    const orderColumn = (() => {
      switch (sortBy) {
        case "code": return certifications.code;
        case "status": return certifications.status;
        case "currentPhase": return certifications.currentPhase;
        case "createdAt":
        default: return certifications.createdAt;
      }
    })();

    // Build order direction
    const orderDir = sortOrder === "asc" ? sql`ASC` : sql`DESC`;
    const orderByClause = sql`${orderColumn} ${orderDir}`;

    // Get total count
    const countQuery = db
      .select({ count: sql<number>`count(*)::int` })
      .from(certifications)
      .leftJoin(providers, eq(certifications.providerId, providers.id));

    if (whereClause) {
      countQuery.where(whereClause);
    }

    const [{ count: total }] = await countQuery;

    // Get paginated data
    const dataQuery = db
      .select({
        certification: certifications,
        provider: providers,
        assignedUser: users,
      })
      .from(certifications)
      .leftJoin(providers, eq(certifications.providerId, providers.id))
      .leftJoin(users, eq(certifications.assignedTo, users.id))
      .orderBy(orderByClause)
      .limit(limit)
      .offset(offset);

    if (whereClause) {
      dataQuery.where(whereClause);
    }

    const data = await dataQuery;

    return { data, total };
  }

  async createCertification(insertCert: InsertCertification): Promise<Certification> {
    const [cert] = await db.insert(certifications).values(insertCert).returning();
    return cert;
  }

  async updateCertification(id: string, certData: Partial<InsertCertification>): Promise<Certification | undefined> {
    const [cert] = await db.update(certifications).set(certData).where(eq(certifications.id, id)).returning();
    return cert;
  }

  // Workflow History
  async getWorkflowHistory(certificationId: string): Promise<WorkflowHistory[]> {
    return await db.select().from(workflowHistory).where(eq(workflowHistory.certificationId, certificationId));
  }

  async getWorkflowHistoryWithUsers(certificationId: string): Promise<any[]> {
    return await db
      .select({
        history: workflowHistory,
        user: users,
      })
      .from(workflowHistory)
      .leftJoin(users, eq(workflowHistory.userId, users.id))
      .where(eq(workflowHistory.certificationId, certificationId));
  }

  async getWorkflowHistoryWithPagination(params: {
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    certificationId?: string;
    phase?: string;
    startDate?: Date;
    endDate?: Date;
    search?: string;
  }): Promise<{ data: any[]; total: number }> {
    const { page, limit, sortBy = "createdAt", sortOrder = "desc", certificationId, phase, startDate, endDate, search } = params;
    const offset = (page - 1) * limit;

    // Build WHERE clauses
    const whereClauses: (SQL | undefined)[] = [];

    // CertificationId filter
    if (certificationId) {
      whereClauses.push(eq(workflowHistory.certificationId, certificationId));
    }

    // Phase filter
    if (phase) {
      whereClauses.push(eq(workflowHistory.phase, phase));
    }

    // Date range filter
    if (startDate || endDate) {
      whereClauses.push(
        buildDateRangeClause(workflowHistory.createdAt, startDate, endDate)
      );
    }

    // Search across phase, notes
    if (search) {
      whereClauses.push(
        buildSearchClause(search, [workflowHistory.phase, workflowHistory.notes])
      );
    }

    const whereClause = combineWhereClauses(whereClauses);

    // Get total count
    const countQuery = whereClause
      ? db.select({ count: sql<number>`count(*)::int` }).from(workflowHistory).where(whereClause)
      : db.select({ count: sql<number>`count(*)::int` }).from(workflowHistory);

    const [{ count: total }] = await countQuery;

    // Build sort column
    const sortColumn = sortBy === "phase" ? workflowHistory.phase :
                       sortBy === "createdAt" ? workflowHistory.createdAt :
                       workflowHistory.createdAt;

    const orderByClause = sortOrder === "asc" ? sortColumn : sql`${sortColumn} DESC`;

    // Get paginated data with user joins
    const query = whereClause
      ? db.select({
          history: workflowHistory,
          user: {
            id: users.id,
            username: users.username,
            fullName: users.fullName,
            role: users.role,
          },
        }).from(workflowHistory)
          .leftJoin(users, eq(workflowHistory.userId, users.id))
          .where(whereClause)
          .orderBy(orderByClause)
          .limit(limit)
          .offset(offset)
      : db.select({
          history: workflowHistory,
          user: {
            id: users.id,
            username: users.username,
            fullName: users.fullName,
            role: users.role,
          },
        }).from(workflowHistory)
          .leftJoin(users, eq(workflowHistory.userId, users.id))
          .orderBy(orderByClause)
          .limit(limit)
          .offset(offset);

    const data = await query;

    return { data, total };
  }

  async createWorkflowHistory(insertHistory: InsertWorkflowHistory): Promise<WorkflowHistory> {
    const [history] = await db.insert(workflowHistory).values(insertHistory).returning();
    return history;
  }

  // NFC Events
  async getNFCEvents(certificationId: string): Promise<NFCEvent[]> {
    return await db.select().from(nfcEvents).where(eq(nfcEvents.certificationId, certificationId));
  }

  async getNFCEventsWithPagination(params: {
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    certificationId?: string;
    action?: string;
    startDate?: Date;
    endDate?: Date;
    search?: string;
  }): Promise<{ data: NFCEvent[]; total: number }> {
    const { page, limit, sortBy = "createdAt", sortOrder = "desc", certificationId, action, startDate, endDate, search } = params;
    const offset = (page - 1) * limit;

    // Build WHERE clauses
    const whereClauses: (SQL | undefined)[] = [];

    // CertificationId filter
    if (certificationId) {
      whereClauses.push(eq(nfcEvents.certificationId, certificationId));
    }

    // Action filter
    if (action) {
      whereClauses.push(eq(nfcEvents.action, action));
    }

    // Date range filter
    if (startDate || endDate) {
      whereClauses.push(
        buildDateRangeClause(nfcEvents.createdAt, startDate, endDate)
      );
    }

    // Search across nfcTag, location, userName
    if (search) {
      whereClauses.push(
        buildSearchClause(search, [nfcEvents.nfcTag, nfcEvents.location, nfcEvents.userName])
      );
    }

    const whereClause = combineWhereClauses(whereClauses);

    // Get total count
    const countQuery = whereClause
      ? db.select({ count: sql<number>`count(*)::int` }).from(nfcEvents).where(whereClause)
      : db.select({ count: sql<number>`count(*)::int` }).from(nfcEvents);

    const [{ count: total }] = await countQuery;

    // Build sort column
    const sortColumn = sortBy === "action" ? nfcEvents.action :
                       sortBy === "createdAt" ? nfcEvents.createdAt :
                       nfcEvents.createdAt;

    const orderByClause = sortOrder === "asc" ? sortColumn : sql`${sortColumn} DESC`;

    // Get paginated data
    const query = whereClause
      ? db.select().from(nfcEvents).where(whereClause).orderBy(orderByClause).limit(limit).offset(offset)
      : db.select().from(nfcEvents).orderBy(orderByClause).limit(limit).offset(offset);

    const data = await query;

    return { data, total };
  }

  async createNFCEvent(insertEvent: InsertNFCEvent): Promise<NFCEvent> {
    const [event] = await db.insert(nfcEvents).values(insertEvent).returning();
    return event;
  }

  // ESG Metrics
  async getAllESGMetrics(): Promise<ESGMetric[]> {
    return await db.select().from(esgMetrics);
  }

  async createESGMetric(insertMetric: InsertESGMetric): Promise<ESGMetric> {
    const [metric] = await db.insert(esgMetrics).values(insertMetric).returning();
    return metric;
  }

  // Activity Log
  async getRecentActivity(limit: number = 10): Promise<ActivityLog[]> {
    return await db.select().from(activityLog).orderBy(activityLog.createdAt).limit(limit);
  }

  async createActivity(insertActivity: InsertActivityLog): Promise<ActivityLog> {
    const [activity] = await db.insert(activityLog).values(insertActivity).returning();
    return activity;
  }

  // Shipments
  async getShipment(id: string): Promise<Shipment | undefined> {
    const [shipment] = await db.select().from(shipments).where(eq(shipments.id, id));
    return shipment;
  }

  async getShipmentByQRCode(qrCode: string): Promise<Shipment | undefined> {
    const [shipment] = await db.select().from(shipments).where(eq(shipments.qrCode, qrCode));
    return shipment;
  }

  async getAllShipments(): Promise<Shipment[]> {
    return await db.select().from(shipments);
  }

  async getShipmentsByProvider(providerId: string): Promise<Shipment[]> {
    return await db.select().from(shipments).where(eq(shipments.providerId, providerId));
  }

  async createShipment(insertShipment: InsertShipment): Promise<Shipment> {
    const [shipment] = await db.insert(shipments).values(insertShipment).returning();
    return shipment;
  }

  async updateShipment(id: string, shipmentData: Partial<InsertShipment>): Promise<Shipment | undefined> {
    const [shipment] = await db.update(shipments).set(shipmentData).where(eq(shipments.id, id)).returning();
    return shipment;
  }

  // Packaging Components
  async getComponentsByShipment(shipmentId: string): Promise<PackagingComponent[]> {
    return await db.select().from(packagingComponents).where(eq(packagingComponents.shipmentId, shipmentId));
  }

  async createPackagingComponent(insertComponent: InsertPackagingComponent): Promise<PackagingComponent> {
    const [component] = await db.insert(packagingComponents).values(insertComponent).returning();
    return component;
  }

  async createMultipleComponents(insertComponents: InsertPackagingComponent[]): Promise<PackagingComponent[]> {
    return await db.insert(packagingComponents).values(insertComponents).returning();
  }

  // Certification Documents
  async getCertificationDocuments(certificationId?: string, providerId?: string): Promise<CertificationDocument[]> {
    if (certificationId) {
      return await db.select().from(certificationDocuments).where(eq(certificationDocuments.certificationId, certificationId));
    } else if (providerId) {
      return await db.select().from(certificationDocuments).where(eq(certificationDocuments.providerId, providerId));
    } else {
      return await db.select().from(certificationDocuments);
    }
  }

  async createCertificationDocument(doc: InsertCertificationDocument): Promise<CertificationDocument> {
    const [document] = await db.insert(certificationDocuments).values(doc).returning();
    return document;
  }

  async deleteCertificationDocument(id: string): Promise<void> {
    await db.delete(certificationDocuments).where(eq(certificationDocuments.id, id));
  }

  // Product Catalog
  async getProduct(id: string): Promise<ProductCatalog | undefined> {
    const [product] = await db.select().from(productCatalog).where(eq(productCatalog.id, id));
    return product;
  }

  async getProductByCode(code: string): Promise<ProductCatalog | undefined> {
    const [product] = await db.select().from(productCatalog).where(eq(productCatalog.code, code));
    return product;
  }

  async getProductsByProvider(providerId: string): Promise<ProductCatalog[]> {
    return await db.select().from(productCatalog).where(eq(productCatalog.providerId, providerId));
  }

  async getAllProducts(): Promise<ProductCatalog[]> {
    return await db.select().from(productCatalog);
  }

  async createProduct(insertProduct: InsertProductCatalog): Promise<ProductCatalog> {
    const [product] = await db.insert(productCatalog).values(insertProduct).returning();
    return product;
  }

  async updateProduct(id: string, productData: Partial<InsertProductCatalog>): Promise<ProductCatalog | undefined> {
    const [product] = await db.update(productCatalog).set(productData).where(eq(productCatalog.id, id)).returning();
    return product;
  }

  // Production Batches
  async getBatch(id: string): Promise<ProductionBatch | undefined> {
    const [batch] = await db.select().from(productionBatches).where(eq(productionBatches.id, id));
    return batch;
  }

  async getBatchByCode(code: string): Promise<ProductionBatch | undefined> {
    const [batch] = await db.select().from(productionBatches).where(eq(productionBatches.batchCode, code));
    return batch;
  }

  async getBatchesByProvider(providerId: string): Promise<ProductionBatch[]> {
    return await db.select().from(productionBatches).where(eq(productionBatches.providerId, providerId));
  }

  async getBatchesByProduct(productId: string): Promise<ProductionBatch[]> {
    return await db.select().from(productionBatches).where(eq(productionBatches.productId, productId));
  }

  async getAllBatches(): Promise<ProductionBatch[]> {
    return await db.select().from(productionBatches);
  }

  async createBatch(insertBatch: InsertProductionBatch): Promise<ProductionBatch> {
    const [batch] = await db.insert(productionBatches).values(insertBatch).returning();
    return batch;
  }

  async updateBatch(id: string, batchData: Partial<InsertProductionBatch>): Promise<ProductionBatch | undefined> {
    const [batch] = await db.update(productionBatches).set(batchData).where(eq(productionBatches.id, id)).returning();
    return batch;
  }

  // NFC Validations
  async getValidation(id: string): Promise<NFCValidation | undefined> {
    const [validation] = await db.select().from(nfcValidations).where(eq(nfcValidations.id, id));
    return validation;
  }

  async getValidationsByTag(tagId: string): Promise<NFCValidation[]> {
    return await db.select().from(nfcValidations).where(eq(nfcValidations.tagId, tagId));
  }

  async getValidationsByBatch(batchId: string): Promise<NFCValidation[]> {
    return await db.select().from(nfcValidations).where(eq(nfcValidations.batchId, batchId));
  }

  async getValidationsByShipment(shipmentId: string): Promise<NFCValidation[]> {
    return await db.select().from(nfcValidations).where(eq(nfcValidations.shipmentId, shipmentId));
  }

  async getAllValidations(): Promise<NFCValidation[]> {
    return await db.select().from(nfcValidations);
  }

  async createValidation(insertValidation: InsertNFCValidation): Promise<NFCValidation> {
    const [validation] = await db.insert(nfcValidations).values(insertValidation).returning();
    return validation;
  }

  // Login Configuration
  async getLoginConfig(): Promise<LoginConfig | undefined> {
    const results = await db.select().from(loginConfig).limit(1);
    return results[0];
  }

  async upsertLoginConfig(config: InsertLoginConfig): Promise<LoginConfig> {
    const existing = await this.getLoginConfig();
    
    if (existing) {
      const [updated] = await db
        .update(loginConfig)
        .set({ ...config, updatedAt: new Date() })
        .where(eq(loginConfig.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(loginConfig).values(config).returning();
      return created;
    }
  }

  // Certification Requests
  async getCertificationRequest(id: string): Promise<CertificationRequest | undefined> {
    const [request] = await db.select().from(certificationRequests).where(eq(certificationRequests.id, id));
    return request;
  }

  async getAllCertificationRequests(): Promise<CertificationRequest[]> {
    return await db.select().from(certificationRequests);
  }

  async getCertificationRequestsByStatus(status: "pending" | "reviewing" | "approved" | "rejected"): Promise<CertificationRequest[]> {
    return await db.select().from(certificationRequests).where(eq(certificationRequests.status, status));
  }

  async createCertificationRequest(insertRequest: InsertCertificationRequest): Promise<CertificationRequest> {
    const [request] = await db.insert(certificationRequests).values(insertRequest).returning();
    return request;
  }

  async updateCertificationRequest(id: string, requestData: Partial<CertificationRequest>): Promise<CertificationRequest | undefined> {
    const [request] = await db.update(certificationRequests).set(requestData).where(eq(certificationRequests.id, id)).returning();
    return request;
  }

  // Request Documents
  async getRequestDocuments(requestId: string): Promise<RequestDocument[]> {
    return await db.select().from(requestDocuments).where(eq(requestDocuments.requestId, requestId));
  }

  async createRequestDocument(insertDoc: InsertRequestDocument): Promise<RequestDocument> {
    const [doc] = await db.insert(requestDocuments).values(insertDoc).returning();
    return doc;
  }

  async createMultipleRequestDocuments(docs: InsertRequestDocument[]): Promise<RequestDocument[]> {
    if (docs.length === 0) return [];
    const created = await db.insert(requestDocuments).values(docs).returning();
    return created;
  }

  // NFC Programming Workflow
  async getNFCProgrammingWorkflow(id: string): Promise<NFCProgrammingWorkflow | undefined> {
    const [workflow] = await db.select().from(nfcProgrammingWorkflow).where(eq(nfcProgrammingWorkflow.id, id));
    return workflow;
  }

  async getNFCProgrammingWorkflowByCode(workflowCode: string): Promise<NFCProgrammingWorkflow | undefined> {
    const [workflow] = await db.select().from(nfcProgrammingWorkflow).where(eq(nfcProgrammingWorkflow.workflowCode, workflowCode));
    return workflow;
  }

  async getAllNFCProgrammingWorkflows(): Promise<NFCProgrammingWorkflow[]> {
    return await db.select().from(nfcProgrammingWorkflow);
  }

  async getNFCProgrammingWorkflowsByProvider(providerId: string): Promise<NFCProgrammingWorkflow[]> {
    return await db.select().from(nfcProgrammingWorkflow).where(eq(nfcProgrammingWorkflow.providerId, providerId));
  }

  async getNFCProgrammingWorkflowsByStatus(status: string): Promise<NFCProgrammingWorkflow[]> {
    return await db.select().from(nfcProgrammingWorkflow).where(eq(nfcProgrammingWorkflow.status, status as any));
  }

  async getNFCProgrammingWorkflowsByProgrammer(programmerId: string): Promise<NFCProgrammingWorkflow[]> {
    return await db.select().from(nfcProgrammingWorkflow).where(eq(nfcProgrammingWorkflow.programmerId, programmerId));
  }

  async createNFCProgrammingWorkflow(insertWorkflow: InsertNFCProgrammingWorkflow): Promise<NFCProgrammingWorkflow> {
    const [workflow] = await db.insert(nfcProgrammingWorkflow).values(insertWorkflow).returning();
    return workflow;
  }

  async updateNFCProgrammingWorkflow(id: string, workflowData: Partial<InsertNFCProgrammingWorkflow>): Promise<NFCProgrammingWorkflow | undefined> {
    const [workflow] = await db.update(nfcProgrammingWorkflow).set(workflowData).where(eq(nfcProgrammingWorkflow.id, id)).returning();
    return workflow;
  }

  // NFC Programming Logs
  async getNFCProgrammingLog(id: string): Promise<NFCProgrammingLog | undefined> {
    const [log] = await db.select().from(nfcProgrammingLogs).where(eq(nfcProgrammingLogs.id, id));
    return log;
  }

  async getNFCProgrammingLogsByWorkflow(workflowId: string): Promise<NFCProgrammingLog[]> {
    return await db.select().from(nfcProgrammingLogs).where(eq(nfcProgrammingLogs.workflowId, workflowId));
  }

  async getNFCProgrammingLogsByTag(tagUid: string): Promise<NFCProgrammingLog[]> {
    return await db.select().from(nfcProgrammingLogs).where(eq(nfcProgrammingLogs.tagUid, tagUid));
  }

  async createNFCProgrammingLog(insertLog: InsertNFCProgrammingLog): Promise<NFCProgrammingLog> {
    const [log] = await db.insert(nfcProgrammingLogs).values(insertLog).returning();
    return log;
  }

  async createMultipleNFCProgrammingLogs(logs: InsertNFCProgrammingLog[]): Promise<NFCProgrammingLog[]> {
    if (logs.length === 0) return [];
    const created = await db.insert(nfcProgrammingLogs).values(logs).returning();
    return created;
  }

  // ESG Material Factors
  async getAllESGMaterialFactors(): Promise<ESGMaterialFactors[]> {
    return await db.select().from(esgMaterialFactors).where(eq(esgMaterialFactors.active, true));
  }

  async getESGMaterialFactorsByMaterial(material: string): Promise<ESGMaterialFactors | undefined> {
    const [factor] = await db.select().from(esgMaterialFactors)
      .where(and(eq(esgMaterialFactors.material, material as any), eq(esgMaterialFactors.active, true)));
    return factor;
  }

  async createESGMaterialFactor(insertFactor: InsertESGMaterialFactors): Promise<ESGMaterialFactors> {
    const [factor] = await db.insert(esgMaterialFactors).values(insertFactor).returning();
    return factor;
  }

  async updateESGMaterialFactor(id: string, factorData: Partial<InsertESGMaterialFactors>): Promise<ESGMaterialFactors | undefined> {
    const [factor] = await db.update(esgMaterialFactors).set(factorData).where(eq(esgMaterialFactors.id, id)).returning();
    return factor;
  }

  // RETC Reports
  async getRETCReport(id: string): Promise<RETCReport | undefined> {
    const [report] = await db.select().from(retcReports).where(eq(retcReports.id, id));
    return report;
  }

  async getRETCReportByCode(code: string): Promise<RETCReport | undefined> {
    const [report] = await db.select().from(retcReports).where(eq(retcReports.code, code));
    return report;
  }

  async getAllRETCReports(): Promise<RETCReport[]> {
    return await db.select().from(retcReports);
  }

  async getRETCReportsByProvider(providerId: string): Promise<RETCReport[]> {
    return await db.select().from(retcReports).where(eq(retcReports.providerId, providerId));
  }

  async getRETCReportsByStatus(status: string): Promise<RETCReport[]> {
    return await db.select().from(retcReports).where(eq(retcReports.status, status));
  }

  async createRETCReport(insertReport: InsertRETCReport): Promise<RETCReport> {
    const [report] = await db.insert(retcReports).values(insertReport).returning();
    return report;
  }

  async updateRETCReport(id: string, reportData: Partial<InsertRETCReport>): Promise<RETCReport | undefined> {
    const [report] = await db.update(retcReports).set(reportData).where(eq(retcReports.id, id)).returning();
    return report;
  }

  // Dashboard Statistics
  async getDashboardStats() {
    const allCertifications = await db.select().from(certifications);
    const allProviders = await db.select().from(providers);
    const allShipments = await db.select().from(shipments);
    
    const activeCertifications = allCertifications.filter(c => 
      c.status === 'publicado' || c.status === 'activacion_nfc' || c.status === 'emision_certificado'
    ).length;

    const capacityAlerts = allProviders.filter(p => p.status === 'warning' || p.status === 'critical').length;

    return {
      activeCertifications,
      totalProviders: allProviders.length,
      totalCertifiedPackages: allShipments.length,
      capacityAlerts,
    };
  }
}

export const storage = new DatabaseStorage();

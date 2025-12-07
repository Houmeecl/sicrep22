import { 
  type User, 
  type InsertUser,
  type Company,
  type InsertCompany,
  type SolarPanel,
  type InsertSolarPanel,
  type SolarArea,
  type InsertSolarArea,
  type Camera,
  type InsertCamera,
  type Measurement,
  type InsertMeasurement,
  type Alert,
  type InsertAlert,
  type EsgMetric,
  type InsertEsgMetric,
  type CarbonEmission,
  type InsertCarbonEmission,
  type TraceabilityRecord,
  type InsertTraceabilityRecord,
  users,
  companies,
  solarPanels,
  solarAreas,
  cameras,
  measurements,
  alerts,
  esgMetrics,
  carbonEmissions,
  traceabilityRecords,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getCompanies(): Promise<Company[]>;
  getCompany(id: number): Promise<Company | undefined>;
  createCompany(company: InsertCompany): Promise<Company>;
  
  getSolarPanelsByCompany(companyId: number): Promise<SolarPanel[]>;
  getSolarPanel(id: number): Promise<SolarPanel | undefined>;
  createSolarPanel(panel: InsertSolarPanel): Promise<SolarPanel>;
  updateSolarPanel(id: number, data: Partial<InsertSolarPanel>): Promise<SolarPanel | undefined>;
  
  getSolarAreasByPanel(panelId: number): Promise<SolarArea[]>;
  getSolarArea(id: number): Promise<SolarArea | undefined>;
  createSolarArea(area: InsertSolarArea): Promise<SolarArea>;
  updateSolarArea(id: number, data: Partial<InsertSolarArea>): Promise<SolarArea | undefined>;
  
  getCamerasByCompany(companyId: number): Promise<Camera[]>;
  getCamera(id: number): Promise<Camera | undefined>;
  createCamera(camera: InsertCamera): Promise<Camera>;
  
  getMeasurementsByCompany(companyId: number, limit?: number): Promise<Measurement[]>;
  createMeasurement(measurement: InsertMeasurement): Promise<Measurement>;
  
  getAlertsByCompany(companyId: number, includeResolved?: boolean): Promise<Alert[]>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  resolveAlert(id: number): Promise<Alert | undefined>;
  
  getEsgMetricsByCompany(companyId: number): Promise<EsgMetric[]>;
  createEsgMetric(metric: InsertEsgMetric): Promise<EsgMetric>;
  
  getCarbonEmissionsByCompany(companyId: number): Promise<CarbonEmission[]>;
  createCarbonEmission(emission: InsertCarbonEmission): Promise<CarbonEmission>;
  
  getTraceabilityRecordsByCompany(companyId: number): Promise<TraceabilityRecord[]>;
  getTraceabilityRecord(id: number): Promise<TraceabilityRecord | undefined>;
  createTraceabilityRecord(record: InsertTraceabilityRecord): Promise<TraceabilityRecord>;
  updateTraceabilityRecord(id: number, data: Partial<InsertTraceabilityRecord>): Promise<TraceabilityRecord | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }
  
  async getCompanies(): Promise<Company[]> {
    return await db.select().from(companies);
  }
  
  async getCompany(id: number): Promise<Company | undefined> {
    const [company] = await db.select().from(companies).where(eq(companies.id, id));
    return company || undefined;
  }
  
  async createCompany(company: InsertCompany): Promise<Company> {
    const [newCompany] = await db.insert(companies).values(company).returning();
    return newCompany;
  }
  
  async getSolarPanelsByCompany(companyId: number): Promise<SolarPanel[]> {
    return await db.select().from(solarPanels).where(eq(solarPanels.companyId, companyId));
  }
  
  async getSolarPanel(id: number): Promise<SolarPanel | undefined> {
    const [panel] = await db.select().from(solarPanels).where(eq(solarPanels.id, id));
    return panel || undefined;
  }
  
  async createSolarPanel(panel: InsertSolarPanel): Promise<SolarPanel> {
    const [newPanel] = await db.insert(solarPanels).values(panel).returning();
    return newPanel;
  }
  
  async updateSolarPanel(id: number, data: Partial<InsertSolarPanel>): Promise<SolarPanel | undefined> {
    const [updated] = await db.update(solarPanels)
      .set({ ...data, lastUpdated: new Date() })
      .where(eq(solarPanels.id, id))
      .returning();
    return updated || undefined;
  }
  
  async getSolarAreasByPanel(panelId: number): Promise<SolarArea[]> {
    return await db.select().from(solarAreas).where(eq(solarAreas.panelId, panelId));
  }
  
  async getSolarArea(id: number): Promise<SolarArea | undefined> {
    const [area] = await db.select().from(solarAreas).where(eq(solarAreas.id, id));
    return area || undefined;
  }
  
  async createSolarArea(area: InsertSolarArea): Promise<SolarArea> {
    const [newArea] = await db.insert(solarAreas).values(area).returning();
    return newArea;
  }
  
  async updateSolarArea(id: number, data: Partial<InsertSolarArea>): Promise<SolarArea | undefined> {
    const [updated] = await db.update(solarAreas)
      .set({ ...data, lastUpdated: new Date() })
      .where(eq(solarAreas.id, id))
      .returning();
    return updated || undefined;
  }
  
  async getCamerasByCompany(companyId: number): Promise<Camera[]> {
    return await db.select().from(cameras).where(eq(cameras.companyId, companyId));
  }
  
  async getCamera(id: number): Promise<Camera | undefined> {
    const [camera] = await db.select().from(cameras).where(eq(cameras.id, id));
    return camera || undefined;
  }
  
  async createCamera(camera: InsertCamera): Promise<Camera> {
    const [newCamera] = await db.insert(cameras).values(camera).returning();
    return newCamera;
  }
  
  async getMeasurementsByCompany(companyId: number, limit: number = 100): Promise<Measurement[]> {
    return await db.select()
      .from(measurements)
      .where(eq(measurements.companyId, companyId))
      .orderBy(desc(measurements.timestamp))
      .limit(limit);
  }
  
  async createMeasurement(measurement: InsertMeasurement): Promise<Measurement> {
    const [newMeasurement] = await db.insert(measurements).values(measurement).returning();
    return newMeasurement;
  }
  
  async getAlertsByCompany(companyId: number, includeResolved: boolean = false): Promise<Alert[]> {
    if (includeResolved) {
      return await db.select().from(alerts).where(eq(alerts.companyId, companyId)).orderBy(desc(alerts.createdAt));
    }
    return await db.select()
      .from(alerts)
      .where(and(eq(alerts.companyId, companyId), eq(alerts.isResolved, false)))
      .orderBy(desc(alerts.createdAt));
  }
  
  async createAlert(alert: InsertAlert): Promise<Alert> {
    const [newAlert] = await db.insert(alerts).values(alert).returning();
    return newAlert;
  }
  
  async resolveAlert(id: number): Promise<Alert | undefined> {
    const [resolved] = await db.update(alerts)
      .set({ isResolved: true })
      .where(eq(alerts.id, id))
      .returning();
    return resolved || undefined;
  }
  
  async getEsgMetricsByCompany(companyId: number): Promise<EsgMetric[]> {
    return await db.select()
      .from(esgMetrics)
      .where(eq(esgMetrics.companyId, companyId))
      .orderBy(desc(esgMetrics.recordedAt));
  }
  
  async createEsgMetric(metric: InsertEsgMetric): Promise<EsgMetric> {
    const [newMetric] = await db.insert(esgMetrics).values(metric).returning();
    return newMetric;
  }
  
  async getCarbonEmissionsByCompany(companyId: number): Promise<CarbonEmission[]> {
    return await db.select()
      .from(carbonEmissions)
      .where(eq(carbonEmissions.companyId, companyId))
      .orderBy(desc(carbonEmissions.recordedAt));
  }
  
  async createCarbonEmission(emission: InsertCarbonEmission): Promise<CarbonEmission> {
    const [newEmission] = await db.insert(carbonEmissions).values(emission).returning();
    return newEmission;
  }
  
  async getTraceabilityRecordsByCompany(companyId: number): Promise<TraceabilityRecord[]> {
    return await db.select()
      .from(traceabilityRecords)
      .where(eq(traceabilityRecords.companyId, companyId))
      .orderBy(desc(traceabilityRecords.startedAt));
  }
  
  async getTraceabilityRecord(id: number): Promise<TraceabilityRecord | undefined> {
    const [record] = await db.select().from(traceabilityRecords).where(eq(traceabilityRecords.id, id));
    return record || undefined;
  }
  
  async createTraceabilityRecord(record: InsertTraceabilityRecord): Promise<TraceabilityRecord> {
    const [newRecord] = await db.insert(traceabilityRecords).values(record).returning();
    return newRecord;
  }
  
  async updateTraceabilityRecord(id: number, data: Partial<InsertTraceabilityRecord>): Promise<TraceabilityRecord | undefined> {
    const [updated] = await db.update(traceabilityRecords)
      .set(data)
      .where(eq(traceabilityRecords.id, id))
      .returning();
    return updated || undefined;
  }
}

export const storage = new DatabaseStorage();

import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, integer, timestamp, real, boolean, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const companies = pgTable("companies", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  location: text("location"),
  status: text("status").notNull().default("active"),
});

export const insertCompanySchema = createInsertSchema(companies).omit({ id: true });
export type InsertCompany = z.infer<typeof insertCompanySchema>;
export type Company = typeof companies.$inferSelect;

export const solarPanels = pgTable("solar_panels", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull().references(() => companies.id),
  name: text("name").notNull(),
  currentOutput: real("current_output").notNull().default(0),
  maxCapacity: real("max_capacity").notNull(),
  efficiency: real("efficiency").notNull().default(0),
  batteryLevel: real("battery_level").notNull().default(0),
  status: text("status").notNull().default("active"),
  lastUpdated: timestamp("last_updated").notNull().defaultNow(),
});

export const insertSolarPanelSchema = createInsertSchema(solarPanels).omit({ id: true, lastUpdated: true });
export type InsertSolarPanel = z.infer<typeof insertSolarPanelSchema>;
export type SolarPanel = typeof solarPanels.$inferSelect;

export const solarAreas = pgTable("solar_areas", {
  id: serial("id").primaryKey(),
  panelId: integer("panel_id").notNull().references(() => solarPanels.id),
  name: text("name").notNull(),
  coordinates: text("coordinates"),
  currentOutput: real("current_output").notNull().default(0),
  efficiency: real("efficiency").notNull().default(0),
  temperature: real("temperature").notNull().default(0),
  irradiance: real("irradiance").notNull().default(0),
  status: text("status").notNull().default("active"),
  lastUpdated: timestamp("last_updated").notNull().defaultNow(),
});

export const insertSolarAreaSchema = createInsertSchema(solarAreas).omit({ id: true, lastUpdated: true });
export type InsertSolarArea = z.infer<typeof insertSolarAreaSchema>;
export type SolarArea = typeof solarAreas.$inferSelect;

export const cameras = pgTable("cameras", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull().references(() => companies.id),
  name: text("name").notNull(),
  location: text("location").notNull(),
  streamUrl: text("stream_url"),
  isLive: boolean("is_live").notNull().default(true),
  lastActive: timestamp("last_active").notNull().defaultNow(),
});

export const insertCameraSchema = createInsertSchema(cameras).omit({ id: true, lastActive: true });
export type InsertCamera = z.infer<typeof insertCameraSchema>;
export type Camera = typeof cameras.$inferSelect;

export const measurements = pgTable("measurements", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull().references(() => companies.id),
  deviceType: text("device_type").notNull(),
  deviceId: integer("device_id").notNull(),
  value: real("value").notNull(),
  unit: text("unit").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  notes: text("notes"),
});

export const insertMeasurementSchema = createInsertSchema(measurements).omit({ id: true, timestamp: true });
export type InsertMeasurement = z.infer<typeof insertMeasurementSchema>;
export type Measurement = typeof measurements.$inferSelect;

export const alerts = pgTable("alerts", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull().references(() => companies.id),
  type: text("type").notNull(),
  severity: text("severity").notNull(),
  message: text("message").notNull(),
  isResolved: boolean("is_resolved").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertAlertSchema = createInsertSchema(alerts).omit({ id: true, createdAt: true });
export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type Alert = typeof alerts.$inferSelect;

export const esgMetrics = pgTable("esg_metrics", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull().references(() => companies.id),
  category: text("category").notNull(),
  metric: text("metric").notNull(),
  value: real("value").notNull(),
  target: real("target"),
  unit: text("unit").notNull(),
  period: text("period").notNull(),
  recordedAt: timestamp("recorded_at").notNull().defaultNow(),
});

export const insertEsgMetricSchema = createInsertSchema(esgMetrics).omit({ id: true, recordedAt: true });
export type InsertEsgMetric = z.infer<typeof insertEsgMetricSchema>;
export type EsgMetric = typeof esgMetrics.$inferSelect;

export const carbonEmissions = pgTable("carbon_emissions", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull().references(() => companies.id),
  scope: text("scope").notNull(),
  source: text("source").notNull(),
  emissionKg: real("emission_kg").notNull(),
  offsetKg: real("offset_kg").notNull().default(0),
  period: text("period").notNull(),
  recordedAt: timestamp("recorded_at").notNull().defaultNow(),
});

export const insertCarbonEmissionSchema = createInsertSchema(carbonEmissions).omit({ id: true, recordedAt: true });
export type InsertCarbonEmission = z.infer<typeof insertCarbonEmissionSchema>;
export type CarbonEmission = typeof carbonEmissions.$inferSelect;

export const traceabilityRecords = pgTable("traceability_records", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull().references(() => companies.id),
  processName: text("process_name").notNull(),
  stage: text("stage").notNull(),
  status: text("status").notNull(),
  inputMaterials: text("input_materials"),
  outputProducts: text("output_products"),
  energyUsedKwh: real("energy_used_kwh"),
  co2GeneratedKg: real("co2_generated_kg"),
  startedAt: timestamp("started_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
  notes: text("notes"),
});

export const insertTraceabilityRecordSchema = createInsertSchema(traceabilityRecords).omit({ id: true, startedAt: true });
export type InsertTraceabilityRecord = z.infer<typeof insertTraceabilityRecordSchema>;
export type TraceabilityRecord = typeof traceabilityRecords.$inferSelect;

import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertCompanySchema,
  insertSolarPanelSchema,
  insertSolarAreaSchema,
  insertCameraSchema,
  insertMeasurementSchema,
  insertAlertSchema,
  insertEsgMetricSchema,
  insertCarbonEmissionSchema,
  insertTraceabilityRecordSchema,
} from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Companies
  app.get("/api/companies", async (req, res) => {
    try {
      const companies = await storage.getCompanies();
      res.json(companies);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch companies" });
    }
  });
  
  app.get("/api/companies/:id", async (req, res) => {
    try {
      const company = await storage.getCompany(parseInt(req.params.id));
      if (!company) {
        return res.status(404).json({ error: "Company not found" });
      }
      res.json(company);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch company" });
    }
  });
  
  app.post("/api/companies", async (req, res) => {
    try {
      const data = insertCompanySchema.parse(req.body);
      const company = await storage.createCompany(data);
      res.status(201).json(company);
    } catch (error) {
      res.status(400).json({ error: "Invalid company data" });
    }
  });
  
  // Solar Panels
  app.get("/api/companies/:companyId/solar-panels", async (req, res) => {
    try {
      const panels = await storage.getSolarPanelsByCompany(parseInt(req.params.companyId));
      res.json(panels);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch solar panels" });
    }
  });
  
  app.post("/api/solar-panels", async (req, res) => {
    try {
      const data = insertSolarPanelSchema.parse(req.body);
      const panel = await storage.createSolarPanel(data);
      res.status(201).json(panel);
    } catch (error) {
      res.status(400).json({ error: "Invalid solar panel data" });
    }
  });
  
  app.patch("/api/solar-panels/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const data = insertSolarPanelSchema.partial().parse(req.body);
      const panel = await storage.updateSolarPanel(id, data);
      if (!panel) {
        return res.status(404).json({ error: "Solar panel not found" });
      }
      res.json(panel);
    } catch (error) {
      res.status(400).json({ error: "Invalid update data" });
    }
  });
  
  // Cameras
  app.get("/api/companies/:companyId/cameras", async (req, res) => {
    try {
      const cameras = await storage.getCamerasByCompany(parseInt(req.params.companyId));
      res.json(cameras);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch cameras" });
    }
  });
  
  app.post("/api/cameras", async (req, res) => {
    try {
      const data = insertCameraSchema.parse(req.body);
      const camera = await storage.createCamera(data);
      res.status(201).json(camera);
    } catch (error) {
      res.status(400).json({ error: "Invalid camera data" });
    }
  });
  
  // Measurements
  app.get("/api/companies/:companyId/measurements", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
      const measurements = await storage.getMeasurementsByCompany(parseInt(req.params.companyId), limit);
      res.json(measurements);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch measurements" });
    }
  });
  
  app.post("/api/measurements", async (req, res) => {
    try {
      const data = insertMeasurementSchema.parse(req.body);
      const measurement = await storage.createMeasurement(data);
      res.status(201).json(measurement);
    } catch (error) {
      res.status(400).json({ error: "Invalid measurement data" });
    }
  });
  
  // Alerts
  app.get("/api/companies/:companyId/alerts", async (req, res) => {
    try {
      const includeResolved = req.query.includeResolved === "true";
      const alerts = await storage.getAlertsByCompany(parseInt(req.params.companyId), includeResolved);
      res.json(alerts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch alerts" });
    }
  });
  
  app.post("/api/alerts", async (req, res) => {
    try {
      const data = insertAlertSchema.parse(req.body);
      const alert = await storage.createAlert(data);
      res.status(201).json(alert);
    } catch (error) {
      res.status(400).json({ error: "Invalid alert data" });
    }
  });
  
  app.patch("/api/alerts/:id/resolve", async (req, res) => {
    try {
      const alert = await storage.resolveAlert(parseInt(req.params.id));
      if (!alert) {
        return res.status(404).json({ error: "Alert not found" });
      }
      res.json(alert);
    } catch (error) {
      res.status(500).json({ error: "Failed to resolve alert" });
    }
  });
  
  // Solar Areas
  app.get("/api/solar-panels/:panelId/areas", async (req, res) => {
    try {
      const areas = await storage.getSolarAreasByPanel(parseInt(req.params.panelId));
      res.json(areas);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch solar areas" });
    }
  });
  
  app.get("/api/solar-areas/:id", async (req, res) => {
    try {
      const area = await storage.getSolarArea(parseInt(req.params.id));
      if (!area) {
        return res.status(404).json({ error: "Solar area not found" });
      }
      res.json(area);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch solar area" });
    }
  });
  
  app.post("/api/solar-areas", async (req, res) => {
    try {
      const data = insertSolarAreaSchema.parse(req.body);
      const area = await storage.createSolarArea(data);
      res.status(201).json(area);
    } catch (error) {
      res.status(400).json({ error: "Invalid solar area data" });
    }
  });
  
  app.patch("/api/solar-areas/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const data = insertSolarAreaSchema.partial().parse(req.body);
      const area = await storage.updateSolarArea(id, data);
      if (!area) {
        return res.status(404).json({ error: "Solar area not found" });
      }
      res.json(area);
    } catch (error) {
      res.status(400).json({ error: "Invalid update data" });
    }
  });
  
  // ESG Metrics
  app.get("/api/companies/:companyId/esg-metrics", async (req, res) => {
    try {
      const metrics = await storage.getEsgMetricsByCompany(parseInt(req.params.companyId));
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch ESG metrics" });
    }
  });
  
  app.post("/api/esg-metrics", async (req, res) => {
    try {
      const data = insertEsgMetricSchema.parse(req.body);
      const metric = await storage.createEsgMetric(data);
      res.status(201).json(metric);
    } catch (error) {
      res.status(400).json({ error: "Invalid ESG metric data" });
    }
  });
  
  // Carbon Emissions
  app.get("/api/companies/:companyId/carbon-emissions", async (req, res) => {
    try {
      const emissions = await storage.getCarbonEmissionsByCompany(parseInt(req.params.companyId));
      res.json(emissions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch carbon emissions" });
    }
  });
  
  app.post("/api/carbon-emissions", async (req, res) => {
    try {
      const data = insertCarbonEmissionSchema.parse(req.body);
      const emission = await storage.createCarbonEmission(data);
      res.status(201).json(emission);
    } catch (error) {
      res.status(400).json({ error: "Invalid carbon emission data" });
    }
  });
  
  // Traceability Records
  app.get("/api/companies/:companyId/traceability", async (req, res) => {
    try {
      const records = await storage.getTraceabilityRecordsByCompany(parseInt(req.params.companyId));
      res.json(records);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch traceability records" });
    }
  });
  
  app.get("/api/traceability/:id", async (req, res) => {
    try {
      const record = await storage.getTraceabilityRecord(parseInt(req.params.id));
      if (!record) {
        return res.status(404).json({ error: "Traceability record not found" });
      }
      res.json(record);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch traceability record" });
    }
  });
  
  app.post("/api/traceability", async (req, res) => {
    try {
      const data = insertTraceabilityRecordSchema.parse(req.body);
      const record = await storage.createTraceabilityRecord(data);
      res.status(201).json(record);
    } catch (error) {
      res.status(400).json({ error: "Invalid traceability record data" });
    }
  });
  
  app.patch("/api/traceability/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const data = insertTraceabilityRecordSchema.partial().parse(req.body);
      const record = await storage.updateTraceabilityRecord(id, data);
      if (!record) {
        return res.status(404).json({ error: "Traceability record not found" });
      }
      res.json(record);
    } catch (error) {
      res.status(400).json({ error: "Invalid update data" });
    }
  });

  return httpServer;
}

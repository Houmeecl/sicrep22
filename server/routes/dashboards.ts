import type { Express, Request, Response } from "express";
import { storage } from "../storage";

function requireAuth(req: Request, res: Response, next: any) {
  if (!req.session.user) {
    return res.status(401).json({ message: "No autenticado" });
  }
  next();
}

export function registerDashboardRoutes(app: Express) {
  // Analyst Dashboard
  app.get("/api/dashboards/analyst", requireAuth, async (_req: Request, res: Response) => {
    try {
      const certifications = await storage.getAllCertifications();
      const reports = certifications.length * 3;
      const records = certifications.reduce((sum, c) => sum + 10, 0);
      res.json({
        reportsGenerated: reports,
        dataProcessed: records * 1.5,
        activesDashboards: 12,
        trend: 24,
        recentAnalysis: [
          { id: 1, title: "Análisis de Reciclabilidad por Sector", period: "Q3 2025", status: "Completado" },
          { id: 2, title: "Tendencias ESG Proveedores", period: "Último semestre", status: "En progreso" },
          { id: 3, title: "Comparativa Regional", period: "Norte vs Sur", status: "Programado" },
        ],
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Auditor Dashboard
  app.get("/api/dashboards/auditor", requireAuth, async (_req: Request, res: Response) => {
    try {
      const providers = await storage.getAllProviders();
      res.json({
        auditiesScheduled: 8,
        completed: 23,
        nonConformities: 5,
        pendingAudits: [
          { id: 1, provider: "Empaques Industrial Ltda.", date: "15 Nov 2025", type: "Anual" },
          { id: 2, provider: "Plásticos Chile S.A.", date: "20 Nov 2025", type: "Seguimiento" },
          { id: 3, provider: "Cartones del Sur", date: "25 Nov 2025", type: "Renovación" },
          { id: 4, provider: providers[0]?.name || "Proveedor Demo", date: "30 Nov 2025", type: "Anual" },
        ],
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Cliente Minería Dashboard
  app.get("/api/dashboards/cliente-mineria", requireAuth, async (req: Request, res: Response) => {
    try {
      const certifications = await storage.getAllCertifications();
      const published = certifications.filter(c => c.status === "publicado");
      res.json({
        certificationsActive: published.length,
        esgScore: 78,
        nfcScans: published.length * 15,
        trackedShipments: published.length * 2,
        recentCertifications: certifications.slice(0, 5).map(c => ({
          id: c.id,
          code: c.code,
          material: c.cpsId,
          status: c.status,
          issueDate: c.issuedAt,
        })),
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Comité Dashboard
  app.get("/api/dashboards/comite", requireAuth, async (_req: Request, res: Response) => {
    try {
      const certifications = await storage.getAllCertifications();
      const pending = certifications.filter(c => c.status === "evaluacion_operativa");
      res.json({
        pendingApprovals: pending.length,
        thisMonth: 12,
        approved: Math.floor(certifications.length * 0.7),
        approvalQueue: pending.slice(0, 5).map((c, i) => ({
          id: c.id,
          certCode: c.code,
          provider: `Proveedor ${i + 1}`,
          phase: c.currentPhase,
          submittedDate: c.createdAt,
          daysWaiting: Math.floor(Math.random() * 15) + 2,
        })),
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Coordinador Dashboard
  app.get("/api/dashboards/coordinador", requireAuth, async (_req: Request, res: Response) => {
    try {
      const certifications = await storage.getAllCertifications();
      const providers = await storage.getAllProviders();
      res.json({
        activeWorkflows: certifications.filter(c => c.status !== "publicado").length,
        teamMembers: 12,
        onSchedule: Math.floor(certifications.length * 0.85),
        delays: certifications.length - Math.floor(certifications.length * 0.85),
        workflowStatus: [
          { phase: "Solicitud Inicial", count: certifications.filter(c => c.currentPhase === "solicitud_inicial").length },
          { phase: "Evaluación", count: certifications.filter(c => c.currentPhase === "evaluacion_operativa").length },
          { phase: "Aprobación", count: certifications.filter(c => c.currentPhase === "aprobacion_comite").length },
          { phase: "Emisión", count: certifications.filter(c => c.currentPhase === "emision_certificado").length },
        ],
        providerMetrics: providers.slice(0, 4).map(p => ({
          name: p.name,
          capacity: parseFloat(p.currentCapacity.toString()),
          status: p.status,
        })),
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // CPS Dashboard
  app.get("/api/dashboards/cps", requireAuth, async (_req: Request, res: Response) => {
    try {
      const catalog = await storage.getAllCPS();
      const active = catalog.filter((c: any) => c.status === "active");
      res.json({
        catalogTotal: catalog.length,
        activeItems: active.length,
        materialsSupported: new Set(catalog.map((c: any) => c.material)).size,
        avgRecyclability: Math.round(catalog.reduce((sum: number, c: any) => sum + c.recyclability, 0) / catalog.length),
        catalogItems: catalog.slice(0, 6).map((c: any) => ({
          id: c.id,
          code: c.code,
          material: c.material,
          type: c.type,
          recyclability: c.recyclability,
          status: c.status,
        })),
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Evaluador Dashboard
  app.get("/api/dashboards/evaluador", requireAuth, async (_req: Request, res: Response) => {
    try {
      const certifications = await storage.getAllCertifications();
      const forEvaluation = certifications.filter(c => 
        c.currentPhase === "evaluacion_documentos" || 
        c.currentPhase === "evaluacion_operativa" ||
        c.currentPhase === "evaluacion_valor_agregado"
      );
      res.json({
        assignedEvaluations: forEvaluation.length,
        thisMonth: Math.floor(forEvaluation.length * 1.3),
        completed: Math.floor(certifications.length * 0.6),
        avgScore: 78,
        evaluationQueue: forEvaluation.slice(0, 5).map(c => ({
          id: c.id,
          code: c.code,
          phase: c.currentPhase,
          documentScore: c.scoreDocumentales,
          operativeScore: c.scoreOperativos,
          priority: Math.random() > 0.7 ? "Alta" : "Normal",
        })),
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Inspector Dashboard
  app.get("/api/dashboards/inspector", requireAuth, async (_req: Request, res: Response) => {
    try {
      const certifications = await storage.getAllCertifications();
      const providers = await storage.getAllProviders();
      res.json({
        plannedInspections: 7,
        completed: 34,
        findings: 8,
        nonConformities: 2,
        inspectionSchedule: [
          { id: 1, provider: providers[0]?.name || "Proveedor 1", date: "25 Nov 2025", type: "Inicial", priority: "Alta" },
          { id: 2, provider: providers[1]?.name || "Proveedor 2", date: "26 Nov 2025", type: "Seguimiento", priority: "Normal" },
          { id: 3, provider: providers[2]?.name || "Proveedor 3", date: "27 Nov 2025", type: "Inicial", priority: "Alta" },
        ],
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Manager Operaciones Dashboard
  app.get("/api/dashboards/manager-operaciones", requireAuth, async (_req: Request, res: Response) => {
    try {
      const certifications = await storage.getAllCertifications();
      const providers = await storage.getAllProviders();
      const critical = providers.filter(p => p.status === "critical").length;
      const warning = providers.filter(p => p.status === "warning").length;
      res.json({
        totalProviders: providers.length,
        criticalAlerts: critical,
        warningAlerts: warning,
        uptime: 99.8,
        operationalMetrics: {
          avgProcessingTime: 8.5,
          onTimeRate: 94,
          qualityScore: 96,
        },
        providerStatus: [
          { status: "Operacional", count: providers.filter(p => p.status === "normal").length },
          { status: "Alerta", count: warning },
          { status: "Crítico", count: critical },
          { status: "Suspendido", count: providers.filter(p => p.status === "suspended").length },
        ],
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Supervisor Dashboard
  app.get("/api/dashboards/supervisor", requireAuth, async (_req: Request, res: Response) => {
    try {
      const certifications = await storage.getAllCertifications();
      const users = await storage.getAllUsers();
      res.json({
        teamMembers: users.length,
        tasksAssigned: Math.floor(certifications.length * 2),
        completed: Math.floor(certifications.length * 1.5),
        overdue: 3,
        teamPerformance: [
          { name: "María García", role: "Evaluadora", tasksCompleted: 12, avgTime: "2.5h" },
          { name: "Juan López", role: "Auditor", tasksCompleted: 10, avgTime: "3h" },
          { name: "Sandra Pérez", role: "Inspector", tasksCompleted: 15, avgTime: "2h" },
        ],
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Técnico Dashboard
  app.get("/api/dashboards/tecnico", requireAuth, async (_req: Request, res: Response) => {
    try {
      const certifications = await storage.getAllCertifications();
      const activeNFC = certifications.filter(c => c.nfcTag).length;
      res.json({
        activeSystems: activeNFC,
        maintenanceTasks: 4,
        systemHealth: 98,
        lastUpdate: new Date().toISOString(),
        systemMetrics: [
          { name: "Database", status: "Operacional", uptime: "99.9%" },
          { name: "API Backend", status: "Operacional", uptime: "99.8%" },
          { name: "NFC Service", status: "Operacional", uptime: "99.5%" },
          { name: "Report Engine", status: "Operacional", uptime: "99.7%" },
        ],
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Viewer Dashboard
  app.get("/api/dashboards/viewer", requireAuth, async (_req: Request, res: Response) => {
    try {
      const certifications = await storage.getAllCertifications();
      const published = certifications.filter(c => c.status === "publicado");
      res.json({
        certificationsPublished: published.length,
        materialsTracked: certifications.length * 5,
        activeTracking: published.length * 2,
        recentPublications: published.slice(0, 5).map(c => ({
          id: c.id,
          code: c.code,
          status: c.status,
          issuedDate: c.issuedAt,
          expiresDate: c.expiresAt,
        })),
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
}

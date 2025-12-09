/**
 * Dashboard API Endpoints
 * Provides real-time statistics and metrics for role-based dashboards
 */

import type { Express, Request, Response } from "express";
import { db } from "../db";
import { certifications, providers, users, nfcEvents, shipments } from "@shared/schema";
import { sql, count, eq, gte, and, desc } from "drizzle-orm";

export function registerDashboardEndpoints(app: Express, storage: any, requireAuth: any, requireRole: any) {

  /**
   * GET /api/dashboard/enhanced-stats
   * Returns comprehensive dashboard statistics
   */
  app.get("/api/dashboard/enhanced-stats", requireAuth, async (req: Request, res: Response) => {
    try {
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const firstDayOfLastMonth = new Date(lastMonth.getFullYear(), lastMonth.getMonth(), 1);

      // Total certifications
      const [totalCerts] = await db
        .select({ count: count() })
        .from(certifications);

      // Active certifications (not completed or expired)
      const [activeCerts] = await db
        .select({ count: count() })
        .from(certifications)
        .where(
          sql`${certifications.status} NOT IN ('completado', 'expirado', 'rechazado')`
        );

      // Pending certifications
      const [pendingCerts] = await db
        .select({ count: count() })
        .from(certifications)
        .where(
          sql`${certifications.status} IN ('solicitud_inicial', 'pago_pendiente', 'revision_documental')`
        );

      // Approved this month
      const [approvedThisMonth] = await db
        .select({ count: count() })
        .from(certifications)
        .where(
          and(
            eq(certifications.status, 'publicacion'),
            gte(certifications.issuedAt, firstDayOfMonth)
          )
        );

      // Approved last month for growth calculation
      const [approvedLastMonth] = await db
        .select({ count: count() })
        .from(certifications)
        .where(
          and(
            eq(certifications.status, 'publicacion'),
            gte(certifications.issuedAt, firstDayOfLastMonth),
            sql`${certifications.issuedAt} < ${firstDayOfMonth}`
          )
        );

      const certificationGrowth = approvedLastMonth.count > 0
        ? Math.round(((approvedThisMonth.count - approvedLastMonth.count) / approvedLastMonth.count) * 100)
        : 0;

      // Total providers
      const [totalProvs] = await db
        .select({ count: count() })
        .from(providers);

      // Active providers (with active certifications)
      const [activeProvs] = await db
        .select({ count: sql<number>`COUNT(DISTINCT ${certifications.providerId})` })
        .from(certifications)
        .where(
          sql`${certifications.status} NOT IN ('completado', 'expirado', 'rechazado')`
        );

      // New providers this month
      const [newProvidersThisMonth] = await db
        .select({ count: count() })
        .from(providers)
        .where(gte(providers.createdAt, firstDayOfMonth));

      // New providers last month for growth calculation
      const [newProvidersLastMonth] = await db
        .select({ count: count() })
        .from(providers)
        .where(
          and(
            gte(providers.createdAt, firstDayOfLastMonth),
            sql`${providers.createdAt} < ${firstDayOfMonth}`
          )
        );

      const providerGrowth = newProvidersLastMonth.count > 0
        ? Math.round(((newProvidersThisMonth.count - newProvidersLastMonth.count) / newProvidersLastMonth.count) * 100)
        : 0;

      // Package statistics (from certifications with packaging data)
      const packagingStats = await db
        .select({
          totalPackages: sql<number>`COUNT(*)`,
          totalWeight: sql<number>`SUM(COALESCE((${certifications.metadata}->>'totalWeightKg')::numeric, 0))`,
        })
        .from(certifications)
        .where(sql`${certifications.metadata}->>'totalWeightKg' IS NOT NULL`);

      // ESG metrics (average from certifications)
      const esgStats = await db
        .select({
          avgESG: sql<number>`AVG(COALESCE(${certifications.scoreTotal}, 0))`,
        })
        .from(certifications)
        .where(sql`${certifications.scoreTotal} IS NOT NULL`);

      // Carbon reduction and recyclability from metadata
      const sustainabilityStats = await db
        .select({
          avgRecyclability: sql<number>`AVG(COALESCE((${certifications.metadata}->>'recyclabilityRate')::numeric, 0))`,
          totalCarbonReduction: sql<number>`SUM(COALESCE((${certifications.metadata}->>'carbonReduction')::numeric, 0))`,
        })
        .from(certifications)
        .where(sql`${certifications.metadata} IS NOT NULL`);

      // Monthly revenue (based on certification payments)
      const revenueStats = await db
        .select({
          revenue: sql<number>`SUM(COALESCE(${certifications.paymentAmount}, 250000))`,
        })
        .from(certifications)
        .where(
          and(
            eq(certifications.isPaid, true),
            gte(certifications.paymentDate, firstDayOfMonth)
          )
        );

      // Capacity alerts (providers near 300kg limit)
      const capacityAlerts = await storage.getProvidersNearCapacity(250000); // 250kg threshold

      res.json({
        totalCertifications: totalCerts.count,
        activeCertifications: activeCerts.count,
        pendingCertifications: pendingCerts.count,
        approvedThisMonth: approvedThisMonth.count,
        certificationGrowth,
        totalProviders: totalProvs.count,
        activeProviders: activeProvs.count,
        newProvidersThisMonth: newProvidersThisMonth.count,
        providerGrowth,
        totalPackages: packagingStats[0]?.totalPackages || 0,
        totalWeightKg: packagingStats[0]?.totalWeight || 0,
        averageESGScore: Math.round(esgStats[0]?.avgESG || 0),
        carbonReduction: sustainabilityStats[0]?.totalCarbonReduction || 0,
        recyclabilityRate: Math.round(sustainabilityStats[0]?.avgRecyclability || 0),
        monthlyRevenue: revenueStats[0]?.revenue || 0,
        capacityAlerts: capacityAlerts?.length || 0,
      });
    } catch (error: any) {
      console.error("Error fetching enhanced stats:", error);
      res.status(500).json({ message: error.message });
    }
  });

  /**
   * GET /api/dashboard/certifications-by-phase
   * Returns certification distribution by phase
   */
  app.get("/api/dashboard/certifications-by-phase", requireAuth, async (req: Request, res: Response) => {
    try {
      const phaseDistribution = await db
        .select({
          phase: certifications.currentPhase,
          count: count(),
        })
        .from(certifications)
        .groupBy(certifications.currentPhase);

      const formattedData = phaseDistribution.map(item => ({
        name: item.phase || 'Sin fase',
        value: item.count,
      }));

      res.json(formattedData);
    } catch (error: any) {
      console.error("Error fetching certifications by phase:", error);
      res.status(500).json({ message: error.message });
    }
  });

  /**
   * GET /api/dashboard/esg-distribution
   * Returns ESG score distribution
   */
  app.get("/api/dashboard/esg-distribution", requireAuth, async (req: Request, res: Response) => {
    try {
      const esgData = await db
        .select({
          scoreRange: sql<string>`
            CASE
              WHEN ${certifications.scoreTotal} >= 90 THEN '90-100'
              WHEN ${certifications.scoreTotal} >= 80 THEN '80-89'
              WHEN ${certifications.scoreTotal} >= 70 THEN '70-79'
              WHEN ${certifications.scoreTotal} >= 60 THEN '60-69'
              ELSE '<60'
            END
          `,
          count: count(),
        })
        .from(certifications)
        .where(sql`${certifications.scoreTotal} IS NOT NULL`)
        .groupBy(sql`
          CASE
            WHEN ${certifications.scoreTotal} >= 90 THEN '90-100'
            WHEN ${certifications.scoreTotal} >= 80 THEN '80-89'
            WHEN ${certifications.scoreTotal} >= 70 THEN '70-79'
            WHEN ${certifications.scoreTotal} >= 60 THEN '60-69'
            ELSE '<60'
          END
        `);

      res.json(esgData);
    } catch (error: any) {
      console.error("Error fetching ESG distribution:", error);
      res.status(500).json({ message: error.message });
    }
  });

  /**
   * GET /api/dashboard/monthly-trends
   * Returns monthly trends for certifications and revenue
   */
  app.get("/api/dashboard/monthly-trends", requireAuth, async (req: Request, res: Response) => {
    try {
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

      const monthlyData = await db
        .select({
          month: sql<string>`TO_CHAR(${certifications.createdAt}, 'Mon')`,
          monthNum: sql<number>`EXTRACT(MONTH FROM ${certifications.createdAt})`,
          certifications: count(),
          revenue: sql<number>`SUM(COALESCE(${certifications.paymentAmount}, 250000))`,
        })
        .from(certifications)
        .where(gte(certifications.createdAt, sixMonthsAgo))
        .groupBy(
          sql`TO_CHAR(${certifications.createdAt}, 'Mon')`,
          sql`EXTRACT(MONTH FROM ${certifications.createdAt})`
        )
        .orderBy(sql`EXTRACT(MONTH FROM ${certifications.createdAt})`);

      res.json(monthlyData);
    } catch (error: any) {
      console.error("Error fetching monthly trends:", error);
      res.status(500).json({ message: error.message });
    }
  });

  /**
   * GET /api/dashboard/recent-activity
   * Returns recent system activity
   */
  app.get("/api/dashboard/recent-activity", requireAuth, async (req: Request, res: Response) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;

      // Recent certifications
      const recentCerts = await db
        .select({
          id: certifications.id,
          code: certifications.code,
          status: certifications.status,
          createdAt: certifications.createdAt,
          type: sql<string>`'certification'`,
        })
        .from(certifications)
        .orderBy(desc(certifications.createdAt))
        .limit(Math.floor(limit / 2));

      // Recent NFC events
      const recentEvents = await db
        .select({
          id: nfcEvents.id,
          action: nfcEvents.action,
          location: nfcEvents.location,
          createdAt: nfcEvents.createdAt,
          type: sql<string>`'nfc_event'`,
        })
        .from(nfcEvents)
        .orderBy(desc(nfcEvents.createdAt))
        .limit(Math.floor(limit / 2));

      // Combine and sort by date
      const allActivity = [...recentCerts, ...recentEvents]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, limit);

      res.json(allActivity);
    } catch (error: any) {
      console.error("Error fetching recent activity:", error);
      res.status(500).json({ message: error.message });
    }
  });

  /**
   * GET /api/dashboard/provider-stats
   * Returns provider-specific statistics (for provider dashboard)
   */
  app.get("/api/dashboard/provider-stats", requireAuth, async (req: Request, res: Response) => {
    try {
      const user = req.session.user;
      if (!user) {
        return res.status(401).json({ message: "No autenticado" });
      }

      // Get provider ID from user
      const userRecord = await storage.getUserById(user.id);
      if (!userRecord?.providerId) {
        return res.status(404).json({ message: "Usuario no vinculado a proveedor" });
      }

      const providerId = userRecord.providerId;

      // Get certifications for this provider
      const [certsCount] = await db
        .select({ count: count() })
        .from(certifications)
        .where(eq(certifications.providerId, providerId));

      const [activeCertsCount] = await db
        .select({ count: count() })
        .from(certifications)
        .where(
          and(
            eq(certifications.providerId, providerId),
            sql`${certifications.status} NOT IN ('completado', 'expirado', 'rechazado')`
          )
        );

      // Get provider ESG score average
      const [esgAvg] = await db
        .select({
          avgScore: sql<number>`AVG(COALESCE(${certifications.scoreTotal}, 0))`,
        })
        .from(certifications)
        .where(
          and(
            eq(certifications.providerId, providerId),
            sql`${certifications.scoreTotal} IS NOT NULL`
          )
        );

      // Get certifications with details
      const providerCerts = await db
        .select()
        .from(certifications)
        .where(eq(certifications.providerId, providerId))
        .orderBy(desc(certifications.createdAt))
        .limit(10);

      res.json({
        certifications: certsCount.count,
        activeCertifications: activeCertsCount.count,
        esgScore: Math.round(esgAvg.avgScore || 0),
        recentCertifications: providerCerts,
      });
    } catch (error: any) {
      console.error("Error fetching provider stats:", error);
      res.status(500).json({ message: error.message });
    }
  });

  /**
   * GET /api/dashboard/evaluator-stats
   * Returns evaluator-specific statistics (for evaluator dashboard)
   */
  app.get("/api/dashboard/evaluator-stats", requireAuth, async (req: Request, res: Response) => {
    try {
      const user = req.session.user;
      if (!user) {
        return res.status(401).json({ message: "No autenticado" });
      }

      // Get certifications assigned to this evaluator (from metadata or assigned field)
      const assignedCerts = await db
        .select()
        .from(certifications)
        .where(
          sql`${certifications.metadata}->>'evaluatorId' = ${user.id}`
        )
        .orderBy(desc(certifications.createdAt));

      const pendingReview = assignedCerts.filter(cert =>
        ['revision_documental', 'evaluacion_preliminar'].includes(cert.status)
      );

      const completedThisMonth = assignedCerts.filter(cert => {
        const firstDayOfMonth = new Date();
        firstDayOfMonth.setDate(1);
        firstDayOfMonth.setHours(0, 0, 0, 0);
        return cert.issuedAt && new Date(cert.issuedAt) >= firstDayOfMonth;
      });

      res.json({
        assignedCertifications: assignedCerts.length,
        pendingReviews: pendingReview.length,
        completedThisMonth: completedThisMonth.length,
        averageReviewTime: 3.5, // TODO: Calculate from workflow history
        assignedTasks: assignedCerts.slice(0, 5).map(cert => ({
          id: cert.id,
          code: cert.code,
          phase: cert.currentPhase,
          status: cert.status,
          createdAt: cert.createdAt,
        })),
      });
    } catch (error: any) {
      console.error("Error fetching evaluator stats:", error);
      res.status(500).json({ message: error.message });
    }
  });
}

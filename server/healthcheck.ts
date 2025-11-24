import type { Express, Request, Response } from "express";
import { pool } from "./db";
import { logger } from "./logger";

interface HealthStatus {
  status: "healthy" | "unhealthy" | "degraded";
  timestamp: string;
  uptime: number;
  checks: {
    [key: string]: {
      status: "pass" | "fail";
      message?: string;
      latency?: number;
    };
  };
}

// Simple internal auth middleware for metrics/detailed health
function requireInternalAuth(req: Request, res: Response, next: any) {
  // Check for internal monitoring token or admin auth
  const monitoringToken = req.get("X-Monitoring-Token");
  const isAuthenticated = req.session?.user;
  
  if (monitoringToken === process.env.MONITORING_TOKEN || isAuthenticated) {
    return next();
  }
  
  // Allow in development
  if (process.env.NODE_ENV !== "production") {
    return next();
  }
  
  res.status(401).json({ message: "Unauthorized" });
}

/**
 * Healthcheck endpoints for monitoring and load balancers
 * /health - Simple liveness check (public)
 * /api/internal/health/ready - Detailed readiness check (protected)
 * /api/internal/metrics - Prometheus metrics (protected)
 */
export function registerHealthcheckRoutes(app: Express) {
  // Simple liveness check - always returns 200 if server is running (PUBLIC)
  app.get("/health", (_req: Request, res: Response) => {
    res.status(200).json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  });

  // Detailed readiness check - verifies all dependencies (PROTECTED)
  app.get("/api/internal/health/ready", requireInternalAuth, async (_req: Request, res: Response) => {
    const startTime = Date.now();
    const health: HealthStatus = {
      status: "healthy",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      checks: {},
    };

    try {
      // Check database connectivity
      const dbStart = Date.now();
      try {
        // Use pool.query() directly for health check
        await pool.query("SELECT 1");
        health.checks.database = {
          status: "pass",
          latency: Date.now() - dbStart,
        };
      } catch (error: any) {
        health.checks.database = {
          status: "fail",
          message: error.message,
        };
        health.status = "unhealthy";
        logger.error("Database health check failed", error);
      }

      // Check memory usage
      const memUsage = process.memoryUsage();
      const memUsageMB = Math.round(memUsage.heapUsed / 1024 / 1024);
      const memLimitMB = Math.round(memUsage.heapTotal / 1024 / 1024);
      const memPercentage = (memUsageMB / memLimitMB) * 100;
      
      health.checks.memory = {
        status: memPercentage > 90 ? "fail" : "pass",
        message: `${memUsageMB}MB / ${memLimitMB}MB (${memPercentage.toFixed(1)}%)`,
      };

      if (memPercentage > 90) {
        health.status = "degraded";
        logger.warn("High memory usage detected", {
          memUsageMB,
          memLimitMB,
          memPercentage,
        });
      }

      // Check environment variables
      const requiredEnvVars = ["DATABASE_URL", "SESSION_SECRET"];
      const missingEnvVars = requiredEnvVars.filter(v => !process.env[v]);
      
      health.checks.environment = {
        status: missingEnvVars.length === 0 ? "pass" : "fail",
        message: missingEnvVars.length > 0 
          ? `Missing: ${missingEnvVars.join(", ")}`
          : "All required environment variables present",
      };

      if (missingEnvVars.length > 0) {
        health.status = "unhealthy";
      }

      // Overall health check latency
      const totalLatency = Date.now() - startTime;
      logger.debug("Health check completed", {
        status: health.status,
        latency: totalLatency,
      });

      // Return appropriate status code
      const statusCode = health.status === "healthy" ? 200 
        : health.status === "degraded" ? 200 
        : 503;

      res.status(statusCode).json(health);
    } catch (error: any) {
      logger.error("Health check error", error);
      res.status(503).json({
        status: "unhealthy",
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        error: error.message,
      });
    }
  });

  // Metrics endpoint for Prometheus-style scraping (PROTECTED)
  app.get("/api/internal/metrics", requireInternalAuth, (_req: Request, res: Response) => {
    const memUsage = process.memoryUsage();
    
    // Simple text-based metrics format
    const metrics = [
      `# HELP process_uptime_seconds Process uptime in seconds`,
      `# TYPE process_uptime_seconds gauge`,
      `process_uptime_seconds ${process.uptime()}`,
      ``,
      `# HELP process_memory_heap_used_bytes Heap memory used in bytes`,
      `# TYPE process_memory_heap_used_bytes gauge`,
      `process_memory_heap_used_bytes ${memUsage.heapUsed}`,
      ``,
      `# HELP process_memory_heap_total_bytes Total heap memory in bytes`,
      `# TYPE process_memory_heap_total_bytes gauge`,
      `process_memory_heap_total_bytes ${memUsage.heapTotal}`,
    ].join("\n");

    res.set("Content-Type", "text/plain");
    res.send(metrics);
  });
}

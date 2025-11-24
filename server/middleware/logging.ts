import type { Request, Response, NextFunction } from "express";
import { logger } from "../logger";
import { randomUUID } from "crypto";

/**
 * Request logging middleware
 * Automatically logs all HTTP requests with timing, status codes, and context
 */
export function requestLoggingMiddleware(req: Request, res: Response, next: NextFunction) {
  // Generate unique request ID for tracing
  const requestId = randomUUID();
  req.requestId = requestId;

  const startTime = Date.now();
  
  // Log incoming request
  logger.logRequest(req.method, req.path, {
    requestId,
    userId: req.session?.user?.id,
    ip: req.ip,
    userAgent: req.get("user-agent"),
  });

  // Track if we've already logged the response to avoid duplicates
  let hasLogged = false;

  // Capture response finish event to log after status code is set
  res.on("finish", () => {
    if (hasLogged) return;
    hasLogged = true;
    
    const duration = Date.now() - startTime;
    
    logger.logResponse(req.method, req.path, res.statusCode, duration, {
      requestId,
      userId: req.session?.user?.id,
    });

    // Log slow requests as warnings
    if (duration > 1000) {
      logger.warn(`Slow request detected: ${req.method} ${req.path}`, {
        requestId,
        duration,
        userId: req.session?.user?.id,
      });
    }
  });

  next();
}

// Extend Express Request type to include requestId
declare global {
  namespace Express {
    interface Request {
      requestId?: string;
    }
  }
}

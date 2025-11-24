/**
 * CSRF Protection Middleware
 * Generates and validates CSRF tokens for state-changing requests
 */

import type { Request, Response, NextFunction } from "express";
import crypto from "crypto";

// Session extension for CSRF token
declare module "express-session" {
  interface SessionData {
    csrfToken?: string;
  }
}

/**
 * Generate a CSRF token for the current session
 */
export function generateCSRFToken(req: Request): string {
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString("hex");
  }
  return req.session.csrfToken;
}

/**
 * Middleware to attach CSRF token to response locals
 * Makes token available to views/templates
 */
export function attachCSRFToken(req: Request, res: Response, next: NextFunction) {
  // Generate token for session
  const token = generateCSRFToken(req);
  
  // Attach to response locals for template access
  res.locals.csrfToken = token;
  
  next();
}

/**
 * Middleware to validate CSRF token on state-changing requests
 * Should be applied to POST, PUT, PATCH, DELETE routes
 */
export function validateCSRFToken(req: Request, res: Response, next: NextFunction) {
  // Skip validation for GET, HEAD, OPTIONS (safe methods)
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    return next();
  }

  // Skip validation in development
  if (process.env.NODE_ENV === "development") {
    return next();
  }

  // Get token from request headers or body
  const tokenFromRequest = 
    req.headers["x-csrf-token"] || 
    req.headers["csrf-token"] ||
    req.body?._csrf;

  // Get token from session
  const tokenFromSession = req.session.csrfToken;

  // Validate tokens exist and match
  if (!tokenFromSession) {
    return res.status(403).json({ 
      message: "CSRF token missing from session. Please refresh and try again." 
    });
  }

  if (!tokenFromRequest) {
    return res.status(403).json({ 
      message: "CSRF token missing from request. Include token in X-CSRF-Token header or _csrf field." 
    });
  }

  // Timing-safe comparison to prevent timing attacks
  if (!crypto.timingSafeEqual(
    Buffer.from(String(tokenFromRequest)),
    Buffer.from(String(tokenFromSession))
  )) {
    return res.status(403).json({ 
      message: "Invalid CSRF token. Request rejected." 
    });
  }

  next();
}

/**
 * Express route to get CSRF token for client-side apps
 */
export function getCSRFTokenHandler(req: Request, res: Response) {
  const token = generateCSRFToken(req);
  res.json({ csrfToken: token });
}

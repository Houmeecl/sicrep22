import express, { type Request, Response, NextFunction } from "express";
import session from "express-session";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { registerSecurityMiddleware } from "./middleware/production";
import { attachCSRFToken, validateCSRFToken, getCSRFTokenHandler } from "./middleware/csrf";
import { requestLoggingMiddleware } from "./middleware/logging";
import { registerHealthcheckRoutes } from "./healthcheck";
import { logger } from "./logger";

const app = express();

declare module 'express-session' {
  interface SessionData {
    userId: string;
    user: {
      id: string;
      username: string;
      email: string;
      fullName: string;
      rut: string | null;
      role: string;
      active: boolean;
    };
  }
}

declare module 'http' {
  interface IncomingMessage {
    rawBody: unknown
  }
}

// Session configuration
const sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret && process.env.NODE_ENV === "production") {
  throw new Error("SESSION_SECRET must be set in production environment");
}

app.use(
  session({
    secret: sessionSecret || "sicrep-secret-key-change-in-production",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      sameSite: "lax",
    },
  })
);

// Body parsers must come first
app.use(express.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: false }));

// Healthcheck routes early but after body parsers
registerHealthcheckRoutes(app);

// Structured request logging middleware
app.use(requestLoggingMiddleware);

// Register security middleware (headers, sanitization)
registerSecurityMiddleware(app);

// Attach CSRF token to all requests
app.use(attachCSRFToken);

// CSRF token endpoint for frontend
app.get("/api/csrf-token", getCSRFTokenHandler);

// Validate CSRF token on state-changing requests (POST/PUT/PATCH/DELETE)
app.use(validateCSRFToken);

// Legacy logging removed - using structured logger instead

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();

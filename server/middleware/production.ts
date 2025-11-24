import type { Express, Request, Response, NextFunction } from "express";
import rateLimit from "express-rate-limit";

type RateLimitOptions = Parameters<typeof rateLimit>[0];

// Rate limiting for login attempts (prevent brute force)
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: "Demasiados intentos de inicio de sesión. Intenta más tarde.",
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => process.env.NODE_ENV === "development",
});

// General API rate limiter
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per window
  message: "Demasiadas solicitudes. Intenta más tarde.",
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => process.env.NODE_ENV === "development",
});

// Security headers middleware
export function securityHeaders(req: Request, res: Response, next: NextFunction) {
  // Prevent clickjacking
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  
  // Prevent MIME type sniffing
  res.setHeader("X-Content-Type-Options", "nosniff");
  
  // XSS Protection
  res.setHeader("X-XSS-Protection", "1; mode=block");
  
  // Referrer Policy
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  
  // Permissions Policy
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  
  // HSTS (only in production)
  if (process.env.NODE_ENV === "production") {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  
  next();
}

// Request logging middleware
export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();
  
  // Log when response is sent
  res.on("finish", () => {
    const duration = Date.now() - start;
    const level = res.statusCode >= 400 ? "error" : res.statusCode >= 300 ? "warn" : "info";
    
    console.log(
      `[${new Date().toISOString()}] ${level.toUpperCase()} ${req.method} ${req.path} ${res.statusCode} ${duration}ms ${req.session?.user?.username || "anonymous"}`
    );
  });
  
  next();
}

// CORS configuration for production
export function corsConfig() {
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || "http://localhost:5000").split(",");
  
  return {
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    optionsSuccessStatus: 200,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  };
}

// Environment validation
export function validateEnvironment() {
  const required = ["DATABASE_URL", "NODE_ENV"];
  const missing = required.filter((env) => !process.env[env]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }
  
  console.log(`✓ Environment validated: ${process.env.NODE_ENV}`);
}

// Health check endpoint data
export async function getHealthStatus() {
  return {
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development",
    memory: process.memoryUsage(),
  };
}

export function registerSecurityMiddleware(app: Express) {
  // Apply security headers to all routes
  app.use(securityHeaders);
  
  // Apply request logging to all routes
  app.use(requestLogger);
  
  console.log("✓ Security middleware registered");
}

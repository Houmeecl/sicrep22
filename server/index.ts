import express, { type Request, Response, NextFunction } from "express";
import session from "express-session";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";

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
app.use(
  session({
    secret: process.env.SESSION_SECRET || "sicrep-secret-key-2024",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
      sameSite: 'lax'
    },
  })
);

app.use(express.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

// Global error handlers - must be before anything else
process.on('uncaughtException', (error) => {
  log(`FATAL Uncaught Exception: ${error.message}`);
  log(`Stack: ${error.stack}`);
});

process.on('unhandledRejection', (reason: any) => {
  log(`FATAL Unhandled Rejection: ${reason?.message || reason}`);
  if (reason?.stack) log(`Stack: ${reason.stack}`);
});

process.on('exit', (code) => {
  log(`Process exiting with code: ${code}`);
});

process.on('SIGTERM', () => {
  log('Received SIGTERM signal');
});

process.on('SIGINT', () => {
  log('Received SIGINT signal');
});

async function startServer() {
  try {
    log("Step 1: Initializing server...");
    
    const server = await registerRoutes(app);
    log("Step 2: Routes registered");

    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";
      log(`Request Error: ${message}`);
      if (!res.headersSent) {
        res.status(status).json({ message });
      }
    });

    if (app.get("env") === "development") {
      log("Step 3: Setting up Vite...");
      await setupVite(app, server);
      log("Step 4: Vite ready");
    } else {
      serveStatic(app);
    }

    const port = parseInt(process.env.PORT || '5000', 10);
    
    server.listen(port, "0.0.0.0", () => {
      log(`Step 5: Server listening on port ${port}`);
    });

    // Keep process alive with a heartbeat
    const heartbeat = setInterval(() => {
      // Silent heartbeat to keep event loop active
    }, 5000);

    // Cleanup on exit
    process.on('beforeExit', () => {
      clearInterval(heartbeat);
    });

    log("Step 6: Server initialization complete");

  } catch (error: any) {
    log(`FATAL: Failed to start server: ${error.message}`);
    log(`Stack: ${error.stack}`);
    process.exit(1);
  }
}

startServer();

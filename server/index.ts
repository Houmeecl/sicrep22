import express from "express";
import session from "express-session";
import { setupVite, serveStatic, log } from "./vite";
import { createServer } from "http";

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

// Session configuration
app.use(
  session({
    secret: process.env.SESSION_SECRET || "sicrep-secret-key-change-in-production",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Authentication routes
app.post("/api/login", (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password required" });
    }
    req.session.user = {
      id: "user-1",
      username,
      email: `${username}@sicrep.cl`,
      fullName: username,
      rut: null,
      role: "viewer",
      active: true,
    };
    res.json({ success: true, user: req.session.user });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

app.post("/api/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true });
  });
});

app.get("/api/auth/user", (req, res) => {
  if (req.session.user) {
    res.json(req.session.user);
  } else {
    res.status(401).json({ message: "Not authenticated" });
  }
});

const httpServer = createServer(app);

(async () => {
  try {
    if (app.get("env") === "development") {
      await setupVite(app, httpServer);
    } else {
      serveStatic(app);
    }

    const port = parseInt(process.env.PORT || '5000', 10);
    httpServer.listen(port, "0.0.0.0", () => {
      log(`serving on port ${port}`);
    });
  } catch (error: any) {
    log(`Failed to start: ${error.message}`);
    process.exit(1);
  }
})();

/**
 * Structured logging system for production observability
 * Provides JSON-formatted logs with context, levels, and timestamps
 */

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogContext {
  requestId?: string;
  userId?: string;
  service?: string;
  duration?: number;
  [key: string]: any;
}

class Logger {
  private minLevel: LogLevel;
  private isDevelopment: boolean;

  constructor() {
    this.isDevelopment = process.env.NODE_ENV !== "production";
    this.minLevel = (process.env.LOG_LEVEL as LogLevel) || (this.isDevelopment ? "debug" : "info");
  }

  private shouldLog(level: LogLevel): boolean {
    const levels: LogLevel[] = ["debug", "info", "warn", "error"];
    return levels.indexOf(level) >= levels.indexOf(this.minLevel);
  }

  private formatLog(level: LogLevel, message: string, context?: LogContext) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...context,
      environment: process.env.NODE_ENV || "development",
    };

    if (this.isDevelopment) {
      // Pretty print in development
      const emoji = {
        debug: "🔍",
        info: "ℹ️",
        warn: "⚠️",
        error: "❌",
      }[level];
      console.log(`${emoji} [${level.toUpperCase()}] ${message}`, context || "");
    } else {
      // JSON format for production (easy to parse by log aggregators)
      console.log(JSON.stringify(logEntry));
    }
  }

  debug(message: string, context?: LogContext) {
    if (this.shouldLog("debug")) {
      this.formatLog("debug", message, context);
    }
  }

  info(message: string, context?: LogContext) {
    if (this.shouldLog("info")) {
      this.formatLog("info", message, context);
    }
  }

  warn(message: string, context?: LogContext) {
    if (this.shouldLog("warn")) {
      this.formatLog("warn", message, context);
    }
  }

  error(message: string, error?: Error | any, context?: LogContext) {
    if (this.shouldLog("error")) {
      const errorContext = {
        ...context,
        error: error instanceof Error ? {
          name: error.name,
          message: error.message,
          stack: error.stack,
        } : error,
      };
      this.formatLog("error", message, errorContext);
    }
  }

  // Request/Response logging
  logRequest(method: string, path: string, context?: LogContext) {
    this.info(`${method} ${path}`, { ...context, type: "request" });
  }

  logResponse(method: string, path: string, statusCode: number, duration: number, context?: LogContext) {
    const level = statusCode >= 500 ? "error" : statusCode >= 400 ? "warn" : "info";
    this[level](`${method} ${path} ${statusCode}`, {
      ...context,
      type: "response",
      statusCode,
      duration,
    });
  }

  // Database logging
  logQuery(query: string, duration: number, context?: LogContext) {
    this.debug(`DB Query: ${query}`, { ...context, type: "database", duration });
  }

  // Business metrics logging
  logMetric(metricName: string, value: number, context?: LogContext) {
    this.info(`Metric: ${metricName}=${value}`, { ...context, type: "metric", metricName, value });
  }
}

export const logger = new Logger();

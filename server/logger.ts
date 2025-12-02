type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogOptions {
  source?: string;
  data?: Record<string, unknown>;
}

const LOG_COLORS = {
  debug: '\x1b[36m',
  info: '\x1b[32m',
  warn: '\x1b[33m',
  error: '\x1b[31m',
  reset: '\x1b[0m',
};

class Logger {
  private formatTime(): string {
    return new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  }

  private formatMessage(level: LogLevel, message: string, options?: LogOptions): string {
    const time = this.formatTime();
    const source = options?.source || 'app';
    const color = LOG_COLORS[level];
    const reset = LOG_COLORS.reset;
    
    let output = `${time} ${color}[${level.toUpperCase()}]${reset} [${source}] ${message}`;
    
    if (options?.data && Object.keys(options.data).length > 0) {
      output += ` ${JSON.stringify(options.data)}`;
    }
    
    return output;
  }

  debug(message: string, options?: LogOptions): void {
    if (process.env.NODE_ENV === 'development') {
      console.log(this.formatMessage('debug', message, options));
    }
  }

  info(message: string, options?: LogOptions): void {
    console.log(this.formatMessage('info', message, options));
  }

  warn(message: string, options?: LogOptions): void {
    console.warn(this.formatMessage('warn', message, options));
  }

  error(message: string, error?: Error | unknown, options?: LogOptions): void {
    let errorData: Record<string, unknown> | undefined;
    
    if (error !== undefined) {
      errorData = error instanceof Error 
        ? { error: error.message, stack: error.stack }
        : { error: String(error) };
    }
    
    console.error(this.formatMessage('error', message, {
      ...options,
      data: errorData ? { ...options?.data, ...errorData } : options?.data,
    }));
  }

  service(serviceName: string) {
    return {
      debug: (message: string, data?: Record<string, unknown>) => 
        this.debug(message, { source: serviceName, data }),
      info: (message: string, data?: Record<string, unknown>) => 
        this.info(message, { source: serviceName, data }),
      warn: (message: string, data?: Record<string, unknown>) => 
        this.warn(message, { source: serviceName, data }),
      error: (message: string, error?: Error | unknown, data?: Record<string, unknown>) => 
        this.error(message, error, { source: serviceName, data }),
    };
  }
}

export const logger = new Logger();

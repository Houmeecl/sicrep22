import { logger } from "./logger";

export interface RetryOptions {
  maxAttempts?: number;
  initialDelay?: number;
  maxDelay?: number;
  backoffFactor?: number;
  shouldRetry?: (error: any) => boolean;
  onRetry?: (error: any, attempt: number) => void;
}

export interface CircuitBreakerOptions {
  failureThreshold?: number;
  successThreshold?: number;
  timeout?: number;
  resetTimeout?: number;
  onStateChange?: (state: CircuitState) => void;
}

export type CircuitState = "CLOSED" | "OPEN" | "HALF_OPEN";

export async function retry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const {
    maxAttempts = 3,
    initialDelay = 1000,
    maxDelay = 30000,
    backoffFactor = 2,
    shouldRetry = () => true,
    onRetry,
  } = options;

  let lastError: any;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;

      if (attempt === maxAttempts || !shouldRetry(error)) {
        throw error;
      }

      const delay = Math.min(
        initialDelay * Math.pow(backoffFactor, attempt - 1),
        maxDelay
      );

      logger.warn(`Retry attempt ${attempt}/${maxAttempts} after ${delay}ms`, {
        error: error.message,
        attempt,
        delay,
      });

      if (onRetry) {
        onRetry(error, attempt);
      }

      await sleep(delay);
    }
  }

  throw lastError;
}

export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  timeoutMessage = "Operation timed out"
): Promise<T> {
  let timeoutId: NodeJS.Timeout;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(timeoutMessage));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    clearTimeout(timeoutId!);
  }
}

export class CircuitBreaker {
  private state: CircuitState = "CLOSED";
  private failureCount = 0;
  private successCount = 0;
  private nextAttempt = Date.now();
  private readonly failureThreshold: number;
  private readonly successThreshold: number;
  private readonly timeout: number;
  private readonly resetTimeout: number;
  private readonly onStateChange?: (state: CircuitState) => void;

  constructor(options: CircuitBreakerOptions = {}) {
    this.failureThreshold = options.failureThreshold ?? 5;
    this.successThreshold = options.successThreshold ?? 2;
    this.timeout = options.timeout ?? 60000;
    this.resetTimeout = options.resetTimeout ?? 30000;
    this.onStateChange = options.onStateChange;
  }

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === "OPEN") {
      if (Date.now() < this.nextAttempt) {
        throw new Error("Circuit breaker is OPEN");
      }
      this.setState("HALF_OPEN");
    }

    try {
      const result = await withTimeout(fn(), this.timeout);
      this.onSuccess();
      return result;
    } catch (error: any) {
      this.onFailure();
      throw error;
    }
  }

  private onSuccess(): void {
    this.failureCount = 0;

    if (this.state === "HALF_OPEN") {
      this.successCount++;
      if (this.successCount >= this.successThreshold) {
        this.setState("CLOSED");
        this.successCount = 0;
      }
    }
  }

  private onFailure(): void {
    this.failureCount++;
    this.successCount = 0;

    if (this.failureCount >= this.failureThreshold) {
      this.setState("OPEN");
      this.nextAttempt = Date.now() + this.resetTimeout;
    }
  }

  private setState(state: CircuitState): void {
    if (this.state !== state) {
      logger.info(`Circuit breaker state changed: ${this.state} -> ${state}`);
      this.state = state;
      if (this.onStateChange) {
        this.onStateChange(state);
      }
    }
  }

  getState(): CircuitState {
    return this.state;
  }

  reset(): void {
    this.state = "CLOSED";
    this.failureCount = 0;
    this.successCount = 0;
    this.nextAttempt = Date.now();
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function shouldRetryNetworkError(error: any): boolean {
  if (error.code === "ECONNREFUSED" || error.code === "ETIMEDOUT") {
    return true;
  }
  
  if (error.response?.status >= 500 && error.response?.status < 600) {
    return true;
  }

  if (error.response?.status === 429) {
    return true;
  }

  return false;
}

export function shouldRetryDatabaseError(error: any): boolean {
  const retryableCodes = [
    "ECONNREFUSED",
    "ECONNRESET",
    "ETIMEDOUT",
    "ENOTFOUND",
    "40001",
    "40P01",
  ];

  if (error.code && retryableCodes.includes(error.code)) {
    return true;
  }

  if (error.message?.includes("Connection terminated")) {
    return true;
  }

  return false;
}

export async function withDatabaseRetry<T>(
  operation: () => Promise<T>,
  operationName: string = "Database operation"
): Promise<T> {
  return await retry(
    async () => {
      return await withTimeout(operation(), 30000, `${operationName} timed out`);
    },
    {
      maxAttempts: 3,
      initialDelay: 500,
      maxDelay: 5000,
      backoffFactor: 2,
      shouldRetry: shouldRetryDatabaseError,
      onRetry: (error, attempt) => {
        logger.warn(`Retrying ${operationName}`, {
          attempt,
          error: error.message,
        });
      },
    }
  );
}

/**
 * In-memory Queue System for async processing
 * BullMQ-like implementation with workers, retry logic, and concurrency control
 */

import EventEmitter from "events";

export enum JobStatus {
  PENDING = "pending",
  PROCESSING = "processing",
  COMPLETED = "completed",
  FAILED = "failed",
  RETRYING = "retrying",
}

export interface Job<T = any> {
  id: string;
  type: string;
  data: T;
  status: JobStatus;
  attempts: number;
  maxAttempts: number;
  createdAt: Date;
  processedAt?: Date;
  completedAt?: Date;
  error?: string;
  result?: any;
}

export interface QueueConfig {
  maxAttempts?: number;
  retryDelay?: number; // milliseconds
  maxConcurrency?: number;
  retryBackoff?: "fixed" | "exponential";
}

export type JobProcessor<T = any> = (job: Job<T>) => Promise<any>;

/**
 * In-memory queue with worker processing
 */
export class Queue<T = any> extends EventEmitter {
  private jobs: Map<string, Job<T>> = new Map();
  private processing: Set<string> = new Set();
  private processor?: JobProcessor<T>;
  private config: Required<QueueConfig>;
  private isProcessing = false;
  private jobIdCounter = 0;

  constructor(
    public name: string,
    config: QueueConfig = {}
  ) {
    super();
    this.config = {
      maxAttempts: config.maxAttempts ?? 3,
      retryDelay: config.retryDelay ?? 1000,
      maxConcurrency: config.maxConcurrency ?? 5,
      retryBackoff: config.retryBackoff ?? "exponential",
    };
  }

  /**
   * Add a job to the queue
   */
  async add(type: string, data: T, options: Partial<QueueConfig> = {}): Promise<Job<T>> {
    const id = `${this.name}-${Date.now()}-${++this.jobIdCounter}`;
    const job: Job<T> = {
      id,
      type,
      data,
      status: JobStatus.PENDING,
      attempts: 0,
      maxAttempts: options.maxAttempts ?? this.config.maxAttempts,
      createdAt: new Date(),
    };

    this.jobs.set(id, job);
    this.emit("job:added", job);

    // Start processing if not already running
    if (this.processor && !this.isProcessing) {
      setImmediate(() => this.processQueue());
    }

    return job;
  }

  /**
   * Register a processor function for this queue
   */
  process(processor: JobProcessor<T>) {
    this.processor = processor;
    // Start processing existing jobs
    if (!this.isProcessing) {
      setImmediate(() => this.processQueue());
    }
  }

  /**
   * Process jobs from the queue
   */
  private async processQueue() {
    if (this.isProcessing || !this.processor) return;
    this.isProcessing = true;

    try {
      while (true) {
        // Check if we can process more jobs
        if (this.processing.size >= this.config.maxConcurrency) {
          // Wait for a slot to open
          await new Promise((resolve) => setTimeout(resolve, 100));
          continue;
        }

        // Get next pending or retrying job
        const job = this.getNextJob();
        if (!job) {
          // No more jobs to process
          break;
        }

        // Process job (don't await - allows concurrent processing)
        this.processJob(job).catch((err) => {
          console.error(`Queue ${this.name}: Unexpected error processing job ${job.id}:`, err);
        });
      }
    } finally {
      this.isProcessing = false;

      // Reschedule if there are still jobs
      if (this.hasPendingJobs()) {
        setTimeout(() => this.processQueue(), 100);
      }
    }
  }

  /**
   * Process a single job
   */
  private async processJob(job: Job<T>) {
    if (!this.processor) return;

    this.processing.add(job.id);
    job.status = JobStatus.PROCESSING;
    job.attempts++;
    job.processedAt = new Date();
    this.emit("job:processing", job);

    try {
      const result = await this.processor(job);
      
      // Job succeeded
      job.status = JobStatus.COMPLETED;
      job.completedAt = new Date();
      job.result = result;
      this.emit("job:completed", job);
    } catch (error: any) {
      // Job failed
      job.error = error.message || String(error);
      
      if (job.attempts < job.maxAttempts) {
        // Retry
        job.status = JobStatus.RETRYING;
        this.emit("job:retrying", job);

        // Calculate retry delay
        const delay = this.config.retryBackoff === "exponential"
          ? this.config.retryDelay * Math.pow(2, job.attempts - 1)
          : this.config.retryDelay;

        // Schedule retry
        setTimeout(() => {
          job.status = JobStatus.PENDING;
          this.processing.delete(job.id);
          // Trigger queue processing
          if (!this.isProcessing) {
            setImmediate(() => this.processQueue());
          }
        }, delay);
      } else {
        // Max attempts reached
        job.status = JobStatus.FAILED;
        job.completedAt = new Date();
        this.emit("job:failed", job);
        this.processing.delete(job.id);
      }
    } finally {
      if (job.status === JobStatus.COMPLETED || job.status === JobStatus.FAILED) {
        this.processing.delete(job.id);
      }
    }
  }

  /**
   * Get the next job to process
   */
  private getNextJob(): Job<T> | undefined {
    const jobsArray = Array.from(this.jobs.values());
    for (const job of jobsArray) {
      if (
        (job.status === JobStatus.PENDING || job.status === JobStatus.RETRYING) &&
        !this.processing.has(job.id)
      ) {
        return job;
      }
    }
    return undefined;
  }

  /**
   * Check if there are pending jobs
   */
  private hasPendingJobs(): boolean {
    const jobsArray = Array.from(this.jobs.values());
    for (const job of jobsArray) {
      if (job.status === JobStatus.PENDING || job.status === JobStatus.RETRYING) {
        return true;
      }
    }
    return false;
  }

  /**
   * Get job by ID
   */
  getJob(id: string): Job<T> | undefined {
    return this.jobs.get(id);
  }

  /**
   * Get all jobs with optional status filter
   */
  getJobs(status?: JobStatus): Job<T>[] {
    if (status) {
      return Array.from(this.jobs.values()).filter((job) => job.status === status);
    }
    return Array.from(this.jobs.values());
  }

  /**
   * Clean completed/failed jobs older than specified time
   */
  clean(maxAge: number = 3600000) {
    const cutoff = Date.now() - maxAge;
    const entries = Array.from(this.jobs.entries());
    for (const [id, job] of entries) {
      if (
        (job.status === JobStatus.COMPLETED || job.status === JobStatus.FAILED) &&
        job.createdAt.getTime() < cutoff
      ) {
        this.jobs.delete(id);
        this.emit("job:cleaned", job);
      }
    }
  }

  /**
   * Get queue stats
   */
  getStats() {
    const stats = {
      total: this.jobs.size,
      pending: 0,
      processing: this.processing.size,
      completed: 0,
      failed: 0,
      retrying: 0,
    };

    const jobsArray = Array.from(this.jobs.values());
    for (const job of jobsArray) {
      switch (job.status) {
        case JobStatus.PENDING:
          stats.pending++;
          break;
        case JobStatus.COMPLETED:
          stats.completed++;
          break;
        case JobStatus.FAILED:
          stats.failed++;
          break;
        case JobStatus.RETRYING:
          stats.retrying++;
          break;
      }
    }

    return stats;
  }

  /**
   * Pause queue processing
   */
  pause() {
    this.isProcessing = false;
  }

  /**
   * Resume queue processing
   */
  resume() {
    if (!this.isProcessing && this.processor) {
      setImmediate(() => this.processQueue());
    }
  }
}

/**
 * Queue Manager - Centralized queue management
 */
export class QueueManager {
  private queues: Map<string, Queue> = new Map();

  /**
   * Create or get a queue
   */
  getQueue<T = any>(name: string, config?: QueueConfig): Queue<T> {
    if (!this.queues.has(name)) {
      const queue = new Queue<T>(name, config);
      this.queues.set(name, queue);
    }
    return this.queues.get(name) as Queue<T>;
  }

  /**
   * Get all queues
   */
  getAllQueues(): Queue[] {
    return Array.from(this.queues.values());
  }

  /**
   * Get stats for all queues
   */
  getAllStats() {
    const stats: Record<string, any> = {};
    const entries = Array.from(this.queues.entries());
    for (const [name, queue] of entries) {
      stats[name] = queue.getStats();
    }
    return stats;
  }

  /**
   * Clean all queues
   */
  cleanAll(maxAge?: number) {
    const queuesArray = Array.from(this.queues.values());
    for (const queue of queuesArray) {
      queue.clean(maxAge);
    }
  }
}

// Singleton instance
export const queueManager = new QueueManager();

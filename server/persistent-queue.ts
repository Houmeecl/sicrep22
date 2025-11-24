/**
 * PostgreSQL-backed Queue System for production-ready async processing
 * Replaces in-memory queue with persistent storage and recovery
 */

import EventEmitter from "events";
import { db } from "./db";
import { jobsQueue, type JobsQueue, type InsertJobsQueue } from "@shared/schema";
import { eq, and, or, lt, isNull, sql } from "drizzle-orm";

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
  priority?: number;
  createdAt: Date;
  nextRetryAt?: Date;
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
  priority?: number;
}

export type JobProcessor<T = any> = (job: Job<T>) => Promise<any>;

/**
 * PostgreSQL-backed queue with worker processing and recovery
 */
export class PersistentQueue<T = any> extends EventEmitter {
  private processing: Set<string> = new Set();
  private processor?: JobProcessor<T>;
  private config: Required<QueueConfig>;
  private isProcessing = false;
  private pollInterval?: NodeJS.Timeout;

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
      priority: config.priority ?? 0,
    };
  }

  /**
   * Add a job to the queue (persisted to database)
   */
  async add(type: string, data: T, options: Partial<QueueConfig> = {}): Promise<Job<T>> {
    const jobData: InsertJobsQueue = {
      queueName: this.name,
      jobData: JSON.stringify({ type, data }),
      status: JobStatus.PENDING,
      priority: options.priority ?? this.config.priority,
      attempts: 0,
      maxAttempts: options.maxAttempts ?? this.config.maxAttempts,
    };

    const [row] = await db.insert(jobsQueue).values(jobData).returning();
    
    const job = this.dbRowToJob(row);
    this.emit("job:added", job);

    // Trigger processing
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
    
    // Start polling for jobs
    this.startPolling();
    
    // Process existing jobs immediately
    setImmediate(() => this.processQueue());
  }

  /**
   * Start polling for jobs (handles recovery and new jobs)
   */
  private startPolling() {
    if (this.pollInterval) return;
    
    this.pollInterval = setInterval(() => {
      if (!this.isProcessing) {
        this.processQueue().catch(err => {
          console.error(`Queue ${this.name}: Polling error:`, err);
        });
      }
      // Also recover stuck jobs
      this.recoverStuckJobs().catch(err => {
        console.error(`Queue ${this.name}: Stuck job recovery error:`, err);
      });
    }, 5000); // Poll every 5 seconds
  }

  /**
   * Recover stuck jobs that have been processing for too long (>10 minutes)
   * Resets them to PENDING status for retry
   */
  private async recoverStuckJobs() {
    const stuckThreshold = new Date(Date.now() - 10 * 60 * 1000); // 10 minutes ago
    
    await db.update(jobsQueue)
      .set({
        status: JobStatus.PENDING,
        nextRetryAt: new Date(), // Retry immediately
      })
      .where(
        and(
          eq(jobsQueue.queueName, this.name),
          eq(jobsQueue.status, JobStatus.PROCESSING),
          lt(jobsQueue.processingStartedAt, stuckThreshold)
        )
      );
  }

  /**
   * Stop polling
   */
  async stop() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = undefined;
    }
    
    // Wait for current jobs to finish
    let attempts = 0;
    while (this.processing.size > 0 && attempts < 30) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      attempts++;
    }
  }

  /**
   * Process jobs from the database
   */
  private async processQueue() {
    if (this.isProcessing || !this.processor) return;
    this.isProcessing = true;

    try {
      while (true) {
        // Check concurrency limit
        if (this.processing.size >= this.config.maxConcurrency) {
          await new Promise((resolve) => setTimeout(resolve, 100));
          continue;
        }

        // Get next job from database
        const job = await this.getNextJob();
        if (!job) {
          break; // No more jobs
        }

        // Process job concurrently
        this.processJob(job).catch((err) => {
          console.error(`Queue ${this.name}: Unexpected error processing job ${job.id}:`, err);
        });
      }
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Get next pending job from database (with row-level locking to prevent double-processing)
   * Uses SELECT FOR UPDATE SKIP LOCKED for atomic job claiming
   */
  private async getNextJob(): Promise<Job<T> | null> {
    const now = new Date();
    
    // Use raw SQL with FOR UPDATE SKIP LOCKED for atomic job claiming
    // This prevents concurrent workers from processing the same job
    const result = await db.execute<JobsQueue>(sql`
      SELECT * FROM ${jobsQueue}
      WHERE ${jobsQueue.queueName} = ${this.name}
        AND (
          ${jobsQueue.status} = ${JobStatus.PENDING}
          OR (
            ${jobsQueue.status} = ${JobStatus.RETRYING}
            AND (${jobsQueue.nextRetryAt} < ${now} OR ${jobsQueue.nextRetryAt} IS NULL)
          )
        )
      ORDER BY ${jobsQueue.priority} DESC, ${jobsQueue.createdAt} ASC
      LIMIT 1
      FOR UPDATE SKIP LOCKED
    `);

    const row = result.rows[0];
    if (!row) return null;

    return this.dbRowToJob(row as any);
  }

  /**
   * Process a single job
   */
  private async processJob(job: Job<T>) {
    if (!this.processor) return;

    this.processing.add(job.id);
    const processingStartedAt = new Date();

    try {
      // Update job status to processing in DB
      await db.update(jobsQueue)
        .set({
          status: JobStatus.PROCESSING,
          attempts: job.attempts + 1,
          processingStartedAt,
        })
        .where(eq(jobsQueue.id, job.id));

      job.status = JobStatus.PROCESSING;
      job.attempts++;
      job.processedAt = processingStartedAt;
      this.emit("job:processing", job);

      // Execute processor
      const result = await this.processor(job);

      // Job succeeded - update in DB
      const completedAt = new Date();
      await db.update(jobsQueue)
        .set({
          status: JobStatus.COMPLETED,
          result: JSON.stringify(result),
          completedAt,
        })
        .where(eq(jobsQueue.id, job.id));

      job.status = JobStatus.COMPLETED;
      job.completedAt = completedAt;
      job.result = result;
      this.emit("job:completed", job);

    } catch (error: any) {
      job.error = error.message || String(error);

      if (job.attempts < job.maxAttempts) {
        // Retry - calculate next retry time
        const delay = this.config.retryBackoff === "exponential"
          ? this.config.retryDelay * Math.pow(2, job.attempts - 1)
          : this.config.retryDelay;

        const nextRetryAt = new Date(Date.now() + delay);

        await db.update(jobsQueue)
          .set({
            status: JobStatus.RETRYING,
            error: job.error,
            nextRetryAt,
          })
          .where(eq(jobsQueue.id, job.id));

        job.status = JobStatus.RETRYING;
        job.nextRetryAt = nextRetryAt;
        this.emit("job:retrying", job);

      } else {
        // Failed permanently
        const failedAt = new Date();
        await db.update(jobsQueue)
          .set({
            status: JobStatus.FAILED,
            error: job.error,
            failedAt,
          })
          .where(eq(jobsQueue.id, job.id));

        job.status = JobStatus.FAILED;
        this.emit("job:failed", job);
      }
    } finally {
      this.processing.delete(job.id);

      // Trigger next batch
      if (this.processor != null && !this.isProcessing) {
        setImmediate(() => this.processQueue());
      }
    }
  }

  /**
   * Convert DB row to Job object
   */
  private dbRowToJob(row: JobsQueue): Job<T> {
    const parsed = JSON.parse(row.jobData);
    return {
      id: row.id,
      type: parsed.type,
      data: parsed.data,
      status: row.status as JobStatus,
      attempts: row.attempts,
      maxAttempts: row.maxAttempts,
      priority: row.priority,
      createdAt: row.createdAt,
      nextRetryAt: row.nextRetryAt || undefined,
      processedAt: row.processingStartedAt || undefined,
      completedAt: row.completedAt || undefined,
      error: row.error || undefined,
      result: row.result ? JSON.parse(row.result) : undefined,
    };
  }

  /**
   * Get queue stats
   */
  async getStats() {
    const stats = await db
      .select({
        status: jobsQueue.status,
      })
      .from(jobsQueue)
      .where(eq(jobsQueue.queueName, this.name));

    return {
      pending: stats.filter(s => s.status === JobStatus.PENDING).length,
      processing: stats.filter(s => s.status === JobStatus.PROCESSING).length,
      completed: stats.filter(s => s.status === JobStatus.COMPLETED).length,
      failed: stats.filter(s => s.status === JobStatus.FAILED).length,
      retrying: stats.filter(s => s.status === JobStatus.RETRYING).length,
    };
  }

  /**
   * Cleanup old completed jobs (older than 7 days)
   */
  static async cleanupOldJobs(olderThanDays = 7) {
    const cutoffDate = new Date(Date.now() - olderThanDays * 24 * 60 * 60 * 1000);
    
    await db.delete(jobsQueue)
      .where(
        and(
          eq(jobsQueue.status, JobStatus.COMPLETED),
          lt(jobsQueue.completedAt, cutoffDate)
        )
      );
  }
}

/**
 * Queue Manager - Singleton pattern
 */
class PersistentQueueManager {
  private queues: Map<string, PersistentQueue> = new Map();

  getQueue<T = any>(name: string, config?: QueueConfig): PersistentQueue<T> {
    if (!this.queues.has(name)) {
      this.queues.set(name, new PersistentQueue<T>(name, config));
    }
    return this.queues.get(name) as PersistentQueue<T>;
  }

  async stopAll() {
    await Promise.all(
      Array.from(this.queues.values()).map(queue => queue.stop())
    );
  }

  async cleanupOldJobs(olderThanDays = 7) {
    await PersistentQueue.cleanupOldJobs(olderThanDays);
  }

  async getAllStats() {
    const stats: Record<string, any> = {};
    for (const [name, queue] of Array.from(this.queues.entries())) {
      stats[name] = await queue.getStats();
    }
    return stats;
  }

  async cleanAll(maxAge?: number) {
    // Delete all completed jobs older than maxAge (milliseconds)
    if (maxAge) {
      const cutoffDate = new Date(Date.now() - maxAge);
      await db.delete(jobsQueue).where(
        and(
          eq(jobsQueue.status, JobStatus.COMPLETED),
          lt(jobsQueue.completedAt, cutoffDate)
        )
      );
    } else {
      await db.delete(jobsQueue).where(eq(jobsQueue.status, JobStatus.COMPLETED));
    }
  }
}

export const persistentQueueManager = new PersistentQueueManager();

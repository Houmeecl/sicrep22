import { db } from "../db";
import { jobsQueue } from "@shared/schema";
import { eq, and, or, lte, sql, desc } from "drizzle-orm";
import { DocumentValidationService } from "./document-validation";

/**
 * Tipos de trabajos de validación soportados
 */
export type ValidationJobType = 
  | "certification_document_validation"
  | "request_document_validation"
  | "batch_document_validation";

/**
 * Payload para validación de documento de certificación
 */
export interface CertificationDocumentValidationPayload {
  documentId: string;
  certificationId: string;
  validationType: "ocr_check" | "checklistValidation" | "ai_scoring" | "manual_review";
  userId: string;
}

/**
 * Payload para validación de documento de solicitud
 */
export interface RequestDocumentValidationPayload {
  requestDocumentId: string;
  requestId: string;
  validationType: "ocr_check" | "checklistValidation" | "ai_scoring" | "manual_review";
  userId: string;
}

/**
 * Payload para validación batch de múltiples documentos
 */
export interface BatchDocumentValidationPayload {
  documentIds: string[];
  certificationId?: string;
  requestId?: string;
  validationType: "ocr_check" | "checklistValidation" | "ai_scoring" | "manual_review";
  userId: string;
}

export type ValidationJobPayload = 
  | CertificationDocumentValidationPayload
  | RequestDocumentValidationPayload
  | BatchDocumentValidationPayload;

/**
 * Resultado de procesamiento de job
 */
export interface JobResult {
  validationId?: string;
  validationIds?: string[];
  success: boolean;
  message: string;
  processedAt: string;
}

/**
 * Servicio de cola de procesamiento para validaciones de documentos
 * 
 * Características:
 * - Procesamiento async de validaciones de documentos
 * - Retry automático con backoff exponencial
 * - Priorización de trabajos
 * - Monitoreo y estadísticas
 * - Integración con DocumentValidationService
 */
export class ValidationQueueService {
  private documentValidationService: DocumentValidationService;
  private readonly QUEUE_NAME = "document_validation";
  private readonly DEFAULT_PRIORITY = 0;
  private readonly HIGH_PRIORITY = 10;
  private readonly MAX_ATTEMPTS = 3;

  constructor() {
    this.documentValidationService = new DocumentValidationService();
  }

  /**
   * Agrega un trabajo de validación a la cola
   */
  async enqueue(
    jobType: ValidationJobType,
    payload: ValidationJobPayload,
    options: {
      priority?: number;
      maxAttempts?: number;
    } = {}
  ): Promise<string> {
    const priority = options.priority ?? this.DEFAULT_PRIORITY;
    const maxAttempts = options.maxAttempts ?? this.MAX_ATTEMPTS;

    const [job] = await db
      .insert(jobsQueue)
      .values({
        queueName: this.QUEUE_NAME,
        jobData: JSON.stringify({
          type: jobType,
          payload,
        }),
        status: "pending",
        priority,
        maxAttempts,
        attempts: 0,
      })
      .returning();

    return job.id;
  }

  /**
   * Procesa trabajos pendientes de la cola
   * @param limit Número máximo de trabajos a procesar
   * @returns Array de IDs de trabajos procesados
   */
  async processJobs(limit: number = 10): Promise<string[]> {
    // Obtener trabajos pendientes ordenados por prioridad y fecha
    const pendingJobs = await db
      .select()
      .from(jobsQueue)
      .where(
        and(
          eq(jobsQueue.queueName, this.QUEUE_NAME),
          or(
            eq(jobsQueue.status, "pending"),
            and(
              eq(jobsQueue.status, "retrying"),
              lte(jobsQueue.nextRetryAt, new Date())
            )
          )
        )
      )
      .orderBy(desc(jobsQueue.priority), jobsQueue.createdAt)
      .limit(limit);

    const processedJobIds: string[] = [];

    for (const job of pendingJobs) {
      try {
        // Marcar como procesando
        await db
          .update(jobsQueue)
          .set({
            status: "processing",
            processingStartedAt: new Date(),
            attempts: job.attempts + 1,
          })
          .where(eq(jobsQueue.id, job.id));

        // Parsear job data
        const jobData = JSON.parse(job.jobData) as {
          type: ValidationJobType;
          payload: ValidationJobPayload;
        };

        // Procesar según tipo de trabajo
        let result: JobResult;
        
        switch (jobData.type) {
          case "certification_document_validation":
            result = await this.processCertificationDocumentValidation(
              jobData.payload as CertificationDocumentValidationPayload
            );
            break;
          
          case "request_document_validation":
            result = await this.processRequestDocumentValidation(
              jobData.payload as RequestDocumentValidationPayload
            );
            break;
          
          case "batch_document_validation":
            result = await this.processBatchDocumentValidation(
              jobData.payload as BatchDocumentValidationPayload
            );
            break;
          
          default:
            throw new Error(`Unknown job type: ${(jobData as any).type}`);
        }

        // Marcar como completado
        await db
          .update(jobsQueue)
          .set({
            status: "completed",
            result: JSON.stringify(result),
            completedAt: new Date(),
          })
          .where(eq(jobsQueue.id, job.id));

        processedJobIds.push(job.id);
      } catch (error) {
        // Manejar fallo
        await this.handleJobFailure(job.id, job.attempts + 1, job.maxAttempts, error);
      }
    }

    return processedJobIds;
  }

  /**
   * Procesa validación de documento de certificación
   */
  private async processCertificationDocumentValidation(
    payload: CertificationDocumentValidationPayload
  ): Promise<JobResult> {
    const validation = await this.documentValidationService.validateCertificationDocument(
      payload.documentId,
      payload.certificationId,
      payload.validationType,
      payload.userId
    );

    return {
      validationId: validation.id,
      success: true,
      message: `Document validation completed with status: ${validation.status}`,
      processedAt: new Date().toISOString(),
    };
  }

  /**
   * Procesa validación de documento de solicitud
   */
  private async processRequestDocumentValidation(
    payload: RequestDocumentValidationPayload
  ): Promise<JobResult> {
    const validation = await this.documentValidationService.validateRequestDocument(
      payload.requestDocumentId,
      payload.requestId,
      payload.validationType,
      payload.userId
    );

    return {
      validationId: validation.id,
      success: true,
      message: `Request document validation completed with status: ${validation.status}`,
      processedAt: new Date().toISOString(),
    };
  }

  /**
   * Procesa validación batch de múltiples documentos
   */
  private async processBatchDocumentValidation(
    payload: BatchDocumentValidationPayload
  ): Promise<JobResult> {
    const validationIds: string[] = [];

    for (const documentId of payload.documentIds) {
      try {
        if (payload.certificationId) {
          const validation = await this.documentValidationService.validateCertificationDocument(
            documentId,
            payload.certificationId,
            payload.validationType,
            payload.userId
          );
          validationIds.push(validation.id);
        } else if (payload.requestId) {
          const validation = await this.documentValidationService.validateRequestDocument(
            documentId,
            payload.requestId,
            payload.validationType,
            payload.userId
          );
          validationIds.push(validation.id);
        }
      } catch (error) {
        console.error(`Failed to validate document ${documentId}:`, error);
        // Continuar con el resto de documentos
      }
    }

    return {
      validationIds,
      success: true,
      message: `Batch validation completed: ${validationIds.length}/${payload.documentIds.length} documents processed`,
      processedAt: new Date().toISOString(),
    };
  }

  /**
   * Maneja el fallo de un trabajo
   */
  private async handleJobFailure(
    jobId: string,
    currentAttempts: number,
    maxAttempts: number,
    error: any
  ): Promise<void> {
    const errorMessage = error instanceof Error ? error.message : String(error);

    // Si alcanzó max intentos, marcar como failed
    if (currentAttempts >= maxAttempts) {
      await db
        .update(jobsQueue)
        .set({
          status: "failed",
          error: errorMessage,
          failedAt: new Date(),
        })
        .where(eq(jobsQueue.id, jobId));
      return;
    }

    // Calcular siguiente reintento con backoff exponencial
    const delayMinutes = Math.pow(2, currentAttempts - 1) * 5; // 5, 10, 20 minutos
    const nextRetryAt = new Date(Date.now() + delayMinutes * 60 * 1000);

    await db
      .update(jobsQueue)
      .set({
        status: "retrying",
        error: errorMessage,
        nextRetryAt,
      })
      .where(eq(jobsQueue.id, jobId));
  }

  /**
   * Obtiene el estado de un trabajo
   */
  async getJobStatus(jobId: string) {
    const [job] = await db
      .select()
      .from(jobsQueue)
      .where(eq(jobsQueue.id, jobId));

    if (!job) {
      throw new Error("Job not found");
    }

    return {
      id: job.id,
      status: job.status,
      attempts: job.attempts,
      maxAttempts: job.maxAttempts,
      result: job.result ? JSON.parse(job.result) : null,
      error: job.error,
      createdAt: job.createdAt,
      processingStartedAt: job.processingStartedAt,
      completedAt: job.completedAt,
      failedAt: job.failedAt,
      nextRetryAt: job.nextRetryAt,
    };
  }

  /**
   * Obtiene estadísticas de la cola
   */
  async getQueueStats() {
    const stats = await db
      .select({
        status: jobsQueue.status,
        count: sql<number>`count(*)::int`,
      })
      .from(jobsQueue)
      .where(eq(jobsQueue.queueName, this.QUEUE_NAME))
      .groupBy(jobsQueue.status);

    const statsMap: Record<string, number> = {
      pending: 0,
      processing: 0,
      completed: 0,
      failed: 0,
      retrying: 0,
    };

    stats.forEach((stat: { status: string; count: number }) => {
      statsMap[stat.status] = stat.count;
    });

    return {
      queueName: this.QUEUE_NAME,
      ...statsMap,
      total: stats.reduce((sum: number, stat: { status: string; count: number }) => sum + stat.count, 0),
    };
  }

  /**
   * Cancela un trabajo pendiente
   */
  async cancelJob(jobId: string): Promise<void> {
    await db
      .update(jobsQueue)
      .set({
        status: "cancelled" as any,
      })
      .where(
        and(
          eq(jobsQueue.id, jobId),
          or(
            eq(jobsQueue.status, "pending"),
            eq(jobsQueue.status, "retrying")
          )
        )
      );
  }

  /**
   * Limpia trabajos completados antiguos (más de 7 días)
   */
  async cleanupOldJobs(): Promise<number> {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const result = await db
      .delete(jobsQueue)
      .where(
        and(
          eq(jobsQueue.queueName, this.QUEUE_NAME),
          eq(jobsQueue.status, "completed"),
          lte(jobsQueue.completedAt, sevenDaysAgo)
        )
      );

    return result.rowCount || 0;
  }
}

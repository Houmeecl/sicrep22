/**
 * Document Service
 * Servicio para manejo de solicitud, subida y revisión de documentos
 */

import { db } from "../db";
import { documentRequests, certifications } from "../../shared/schema";
import { eq, and } from "drizzle-orm";
import {
  getDocumentRequirementsForPhase,
  calculateDueDate,
  type DocumentRequirement,
} from "../document-requirements";

/**
 * Crear solicitudes de documentos automáticamente al avanzar a una fase
 */
export async function createDocumentRequestsForPhase(
  certificationId: string,
  phase: string,
  module: string,
  certificationType: "initial" | "monthly_renewal",
  requestedBy: string
): Promise<void> {
  const requirements = getDocumentRequirementsForPhase(module, phase, certificationType);

  if (requirements.length === 0) {
    return;
  }

  const documentRequestsToCreate = requirements.map((req: DocumentRequirement) => ({
    certificationId,
    documentType: req.documentType,
    documentName: req.documentName,
    description: req.description,
    phase: req.phase,
    isRequired: req.isRequired,
    status: "pending" as const,
    dueDate: calculateDueDate(req.daysToComplete),
    requestedBy,
  }));

  await db.insert(documentRequests).values(documentRequestsToCreate);
}

/**
 * Obtener documentos solicitados para una certificación
 */
export async function getDocumentRequestsByCertification(certificationId: string) {
  return await db
    .select()
    .from(documentRequests)
    .where(eq(documentRequests.certificationId, certificationId))
    .orderBy(documentRequests.requestedAt);
}

/**
 * Subir documento
 */
export async function uploadDocument(
  documentRequestId: string,
  fileUrl: string,
  fileName: string,
  fileSize: number,
  uploadedBy: string
) {
  const updated = await db
    .update(documentRequests)
    .set({
      status: "uploaded",
      fileUrl,
      fileName,
      fileSize,
      uploadedBy,
      uploadedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(documentRequests.id, documentRequestId))
    .returning();

  return updated[0];
}

/**
 * Revisar documento
 */
export async function reviewDocument(
  documentRequestId: string,
  status: "approved" | "rejected",
  reviewedBy: string,
  reviewNotes?: string
) {
  const updated = await db
    .update(documentRequests)
    .set({
      status,
      reviewedBy,
      reviewedAt: new Date(),
      reviewNotes,
      updatedAt: new Date(),
    })
    .where(eq(documentRequests.id, documentRequestId))
    .returning();

  return updated[0];
}

/**
 * Verificar si documentos requeridos están aprobados
 */
export async function arePhaseDocumentsComplete(
  certificationId: string,
  phase: string
): Promise<boolean> {
  const phaseDocuments = await db
    .select()
    .from(documentRequests)
    .where(
      and(
        eq(documentRequests.certificationId, certificationId),
        eq(documentRequests.phase, phase)
      )
    );

  const requiredDocuments = phaseDocuments.filter((doc) => doc.isRequired);

  if (requiredDocuments.length === 0) {
    return true;
  }

  return requiredDocuments.every((doc) => doc.status === "approved");
}

/**
 * Obtener estadísticas de documentos
 */
export async function getDocumentStatistics(certificationId: string) {
  const docs = await getDocumentRequestsByCertification(certificationId);

  const stats = {
    total: docs.length,
    required: docs.filter((d) => d.isRequired).length,
    pending: docs.filter((d) => d.status === "pending").length,
    uploaded: docs.filter((d) => d.status === "uploaded").length,
    approved: docs.filter((d) => d.status === "approved").length,
    rejected: docs.filter((d) => d.status === "rejected").length,
    completionPercentage: 0,
  };

  if (stats.required > 0) {
    const requiredApproved = docs.filter((d) => d.isRequired && d.status === "approved").length;
    stats.completionPercentage = Math.round((requiredApproved / stats.required) * 100);
  }

  return stats;
}

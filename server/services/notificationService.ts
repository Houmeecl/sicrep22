import { storage } from "../storage";
import type { InsertNotification } from "@shared/schema";

type NotificationType = "certification_request" | "certification_status" | "document_pending" | "certification_expiring" | "system" | "approval_required";

export class NotificationService {
  async createNotification(data: InsertNotification) {
    return await storage.createNotification(data);
  }

  async notifyUser(
    userId: string,
    type: NotificationType,
    title: string,
    message: string,
    link?: string
  ) {
    return await this.createNotification({
      userId,
      type,
      title,
      message,
      link,
    });
  }

  async notifyMultipleUsers(
    userIds: string[],
    type: NotificationType,
    title: string,
    message: string,
    link?: string
  ) {
    const notifications = userIds.map(userId => ({
      userId,
      type,
      title,
      message,
      link,
    }));
    return await storage.createMultipleNotifications(notifications);
  }

  async notifyNewCertificationRequest(adminUserIds: string[], companyName: string, requestId: string) {
    return await this.notifyMultipleUsers(
      adminUserIds,
      "certification_request",
      "Nueva Solicitud de Certificación",
      `${companyName} ha solicitado certificación REP`,
      `/admin/solicitudes`
    );
  }

  async notifyCertificationApproved(userId: string, companyName: string, certificationId: string) {
    return await this.notifyUser(
      userId,
      "certification_status",
      "Solicitud Aprobada",
      `Su solicitud de certificación para ${companyName} ha sido aprobada`,
      `/certifications/${certificationId}`
    );
  }

  async notifyCertificationRejected(userId: string, companyName: string, reason: string) {
    return await this.notifyUser(
      userId,
      "certification_status",
      "Solicitud Rechazada",
      `Su solicitud de certificación para ${companyName} ha sido rechazada: ${reason}`,
      undefined
    );
  }

  async notifyCertificationStatusChange(
    userId: string,
    certCode: string,
    newPhase: string,
    certificationId: string
  ) {
    const phaseLabels: Record<string, string> = {
      solicitud_inicial: "Solicitud Inicial",
      revision_documental: "Revisión Documental",
      evaluacion_preliminar: "Evaluación Preliminar",
      visita_terreno: "Visita en Terreno",
      analisis_cumplimiento: "Análisis de Cumplimiento",
      dictamen_tecnico: "Dictamen Técnico",
      aprobacion_comite: "Aprobación de Comité",
      emision_certificado: "Emisión de Certificado",
      publicacion: "Publicación",
      seguimiento: "Seguimiento",
    };
    const phaseLabel = phaseLabels[newPhase] || newPhase;

    return await this.notifyUser(
      userId,
      "certification_status",
      "Avance en Certificación",
      `Certificación ${certCode} ha avanzado a la fase: ${phaseLabel}`,
      `/certifications/${certificationId}`
    );
  }

  async notifyDocumentPending(userId: string, documentType: string, certificationId: string) {
    return await this.notifyUser(
      userId,
      "document_pending",
      "Documento Pendiente",
      `Se requiere el documento: ${documentType} para continuar con su certificación`,
      `/certifications/${certificationId}`
    );
  }

  async notifyCertificationExpiring(userId: string, certCode: string, daysRemaining: number, certificationId: string) {
    return await this.notifyUser(
      userId,
      "certification_expiring",
      "Certificación por Vencer",
      `La certificación ${certCode} vencerá en ${daysRemaining} días`,
      `/certifications/${certificationId}`
    );
  }

  async notifyApprovalRequired(
    approverIds: string[],
    certCode: string,
    phase: string,
    certificationId: string
  ) {
    const phaseLabels: Record<string, string> = {
      revision_documental: "Revisión Documental",
      evaluacion_tecnica: "Evaluación Técnica",
      auditoria_campo: "Auditoría en Campo",
      dictamen_comite: "Dictamen de Comité",
    };
    const phaseLabel = phaseLabels[phase] || phase;

    return await this.notifyMultipleUsers(
      approverIds,
      "approval_required",
      "Aprobación Requerida",
      `La certificación ${certCode} requiere aprobación en: ${phaseLabel}`,
      `/certifications/${certificationId}`
    );
  }

  async notifySystemMessage(userId: string, title: string, message: string, link?: string) {
    return await this.notifyUser(userId, "system", title, message, link);
  }
}

export const notificationService = new NotificationService();

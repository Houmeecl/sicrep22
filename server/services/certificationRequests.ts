import { db } from "../db";
import { type IStorage } from "../storage";
import { type InsertCertificationRequest, type CertificationRequest } from "@shared/schema";
import { validateChileanRUT, generateUsername } from "../utils/rut";
import { generateSecurePassword } from "../utils/password";
import { emailService } from "./emailService";
import bcrypt from "bcrypt";

export interface ApprovalResult {
  success: boolean;
  userId?: string;
  providerId?: string;
  certificationId?: string;
  username?: string;
  tempPassword?: string;
  error?: string;
}

export class CertificationRequestService {
  constructor(private storage: IStorage) {}

  async createRequest(
    requestData: InsertCertificationRequest,
    documents: Array<{ fileName: string; fileSize: number; fileType: string; fileData: string; category?: string }>
  ): Promise<CertificationRequest> {
    // Validate RUT
    if (!validateChileanRUT(requestData.companyRut)) {
      throw new Error("RUT inválido");
    }

    // Generate certification code: CERT-CL-YYYY-NNNNNN
    const year = new Date().getFullYear();
    const randomNum = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
    const code = `CERT-CL-${year}-${randomNum}`;

    // Calculate payment amount based on certification type (in CLP, assuming 1 UF = 40000 CLP)
    // Note: Sello SICREP base = 15 UF + IVA (19%)
    // Monthly platform usage = 5 UF/month (plataforma, certificado REP, trazabilidad, informes)
    const UF_VALUE = 40000; // Approximate value, should be updated periodically
    const IVA = 0.19; // 19% VAT
    let paymentAmount: string;
    switch (requestData.certificationType) {
      case 'basica':
        // 15 UF base + IVA
        paymentAmount = (15 * UF_VALUE * (1 + IVA)).toFixed(0); // 15 UF + 19% = ~714,000 CLP
        break;
      case 'con_embalajes':
        // 15 UF base + 5 UF embalajes + IVA
        paymentAmount = (20 * UF_VALUE * (1 + IVA)).toFixed(0); // 20 UF + 19% = ~952,000 CLP
        break;
      case 'solo_embalajes':
        // 5 UF solo embalajes + IVA
        paymentAmount = (5 * UF_VALUE * (1 + IVA)).toFixed(0); // 5 UF + 19% = ~238,000 CLP
        break;
      default:
        paymentAmount = (15 * UF_VALUE * (1 + IVA)).toFixed(0);
    }

    // Create request with generated code and calculated amount
    const request = await this.storage.createCertificationRequest({
      ...requestData,
      code,
      paymentAmount,
    });

    // Create documents
    if (documents.length > 0) {
      const docsToCreate = documents.map(doc => ({
        ...doc,
        requestId: request.id,
      }));
      await this.storage.createMultipleRequestDocuments(docsToCreate);
    }

    // Send confirmation email (non-blocking - don't fail request if email fails)
    try {
      await emailService.sendConfirmationEmail(
        requestData.contactEmail,
        requestData.companyName,
        requestData.contactName,
        code
      );
    } catch (error) {
      // Log detailed error for diagnostics
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const errorStack = error instanceof Error ? error.stack : '';
      
      logger.error('Failed to send confirmation email', {
        to: requestData.contactEmail,
        companyName: requestData.companyName,
        requestCode: code,
        error: errorMessage,
        stack: errorStack,
      });

      // Create activity log for admin visibility
      await this.storage.createActivity({
        type: "email_failed",
        title: "Error al enviar email de confirmación",
        description: `No se pudo enviar email a ${requestData.contactEmail}. Solicitud ${code} creada exitosamente. Error: ${errorMessage}`,
        userId: null,
        relatedId: request.id,
        status: "error",
      });
    }

    return request;
  }

  async approveRequest(requestId: string, reviewerId: string, reviewNotes?: string): Promise<ApprovalResult> {
    const request = await this.storage.getCertificationRequest(requestId);

    if (!request) {
      return { success: false, error: "Solicitud no encontrada" };
    }

    if (request.status !== "pending" && request.status !== "reviewing") {
      return { success: false, error: "La solicitud ya fue procesada" };
    }

    try {
      // Use transaction to ensure atomicity
      const result = await db.transaction(async (tx) => {
        // 1. Create provider
        const [provider] = await tx.insert(await import("@shared/schema").then(m => m.providers)).values({
          name: request.companyName,
          rut: request.companyRut,
          email: request.companyEmail,
          phone: request.companyPhone,
          address: request.companyAddress,
          active: true,
        }).returning();

        // 2. Generate user credentials
        const username = generateUsername(request.companyRut, request.contactEmail);
        const tempPassword = generateSecurePassword();
        const hashedPassword = await bcrypt.hash(tempPassword, 10);

        // 3. Create user
        const [user] = await tx.insert(await import("@shared/schema").then(m => m.users)).values({
          username,
          password: hashedPassword,
          email: request.contactEmail,
          fullName: request.contactName,
          rut: request.companyRut,
          role: "proveedor",
          active: true,
        }).returning();

        // 4. Get first available CPS (or null for manual assignment)
        const allCPS = await this.storage.getAllCPS();
        const defaultCPS = allCPS.find(cps => cps.status === "active");

        if (!defaultCPS) {
          throw new Error("No hay sistemas CPS disponibles");
        }

        // 5. Generate certification code
        const certCode = `CERT-${Date.now()}-${provider.id.slice(0, 8).toUpperCase()}`;

        // 6. Create certification
        const [certification] = await tx.insert(await import("@shared/schema").then(m => m.certifications)).values({
          code: certCode,
          providerId: provider.id,
          cpsId: defaultCPS.id,
          status: "solicitud_inicial",
          currentPhase: "solicitud_inicial",
          createdBy: user.id,
          assignedTo: reviewerId,
        }).returning();

        // 7. Create NFC package if certification includes packaging
        if (request.certificationType === "con_embalajes" || request.certificationType === "solo_embalajes") {
          await tx.insert(await import("@shared/schema").then(m => m.nfcPackages)).values({
            providerId: provider.id,
            certificationId: certification.id,
            totalAssigned: 30,
            inUse: 0,
            available: 30,
            historicalUsage: 0,
          });
        }

        // 8. Create workflow history entry
        await tx.insert(await import("@shared/schema").then(m => m.workflowHistory)).values({
          certificationId: certification.id,
          phase: "solicitud_inicial",
          status: "Solicitud aprobada y certificación creada",
          userId: reviewerId,
          notes: reviewNotes || "Solicitud aprobada desde panel de administración",
        });

        // 9. Create activity log
        await tx.insert(await import("@shared/schema").then(m => m.activityLog)).values({
          type: "certification_request_approved",
          title: "Solicitud de Certificación Aprobada",
          description: `Nueva empresa: ${request.companyName} (RUT: ${request.companyRut})`,
          userId: reviewerId,
          relatedId: certification.id,
          status: "success",
        });

        // 9. Update request status
        const { certificationRequests: certReqTable } = await import("@shared/schema");
        const { eq: eqFn } = await import("drizzle-orm");
        await tx.update(certReqTable)
          .set({
            status: "approved",
            reviewedBy: reviewerId,
            reviewedAt: new Date(),
            reviewNotes: reviewNotes || "Aprobado",
            createdUserId: user.id,
            createdProviderId: provider.id,
            createdCertificationId: certification.id,
          })
          .where(eqFn(certReqTable.id, requestId));

        return {
          userId: user.id,
          providerId: provider.id,
          certificationId: certification.id,
          username,
          tempPassword,
        };
      });

      // 10. Send email (outside transaction - non-blocking)
      try {
        await emailService.sendCredentials(
          request.contactEmail,
          result.username,
          result.tempPassword,
          request.companyName,
          request.contactName
        );
      } catch (error) {
        // Log detailed error for diagnostics
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        const errorStack = error instanceof Error ? error.stack : '';
        
        logger.error('Failed to send credentials email', {
          to: request.contactEmail,
          username: result.username,
          companyName: request.companyName,
          certificationId: result.certificationId,
          error: errorMessage,
          stack: errorStack,
        });

        // Create activity log for admin visibility - admin can manually send credentials
        await this.storage.createActivity({
          type: "email_failed",
          title: "Error al enviar credenciales por email",
          description: `Usuario creado: ${result.username}. Email no enviado a ${request.contactEmail}. Contactar manualmente. Error: ${errorMessage}`,
          userId: reviewerId,
          relatedId: result.certificationId,
          status: "error",
        });
      }

      return {
        success: true,
        ...result,
      };
    } catch (error) {
      console.error("Error approving request:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error al aprobar solicitud",
      };
    }
  }

  async rejectRequest(requestId: string, reviewerId: string, reviewNotes: string): Promise<{success: boolean, error?: string}> {
    const request = await this.storage.getCertificationRequest(requestId);

    if (!request) {
      return { success: false, error: "Solicitud no encontrada" };
    }

    if (request.status !== "pending" && request.status !== "reviewing") {
      return { success: false, error: "La solicitud ya fue procesada" };
    }

    try {
      await this.storage.updateCertificationRequest(requestId, {
        status: "rejected",
        reviewedBy: reviewerId,
        reviewedAt: new Date(),
        reviewNotes,
      });

      try {
        await emailService.sendRejectionNotice(
          request.contactEmail,
          request.companyName,
          reviewNotes,
          request.contactName
        );
      } catch (error) {
        // Log detailed error for diagnostics
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        const errorStack = error instanceof Error ? error.stack : '';
        
        logger.error('Failed to send rejection email', {
          to: request.contactEmail,
          companyName: request.companyName,
          requestId,
          error: errorMessage,
          stack: errorStack,
        });

        // Create activity log for admin visibility
        await this.storage.createActivity({
          type: "email_failed",
          title: "Error al enviar email de rechazo",
          description: `Solicitud rechazada pero email no enviado a ${request.contactEmail}. Contactar manualmente. Error: ${errorMessage}`,
          userId: reviewerId,
          relatedId: requestId,
          status: "error",
        });
      }

      await this.storage.createActivity({
        type: "certification_request_rejected",
        title: "Solicitud de Certificación Rechazada",
        description: `Empresa: ${request.companyName} (RUT: ${request.companyRut})`,
        userId: reviewerId,
        relatedId: requestId,
        status: "error",
      });

      return { success: true };
    } catch (error) {
      console.error("Error rejecting request:", error);
      return { success: false, error: error instanceof Error ? error.message : "Error al rechazar solicitud" };
    }
  }
}

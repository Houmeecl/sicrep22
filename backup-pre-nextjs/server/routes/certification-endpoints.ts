/**
 * Endpoints completos de Certificación con estándares internacionales
 * Incluye pago, documentos, checklist, trazabilidad NFC/QR
 */

import type { Express, Request, Response } from "express";
import { PHASE_REQUIREMENTS, canAdvanceToNextPhase, getCertificationProgress, type CertificationPhase } from "../workflows/certification-workflow";
import { calculateStandardScore, INTERNATIONAL_STANDARDS } from "../workflows/international-standards";

export function registerCertificationEndpoints(app: Express, storage: any, requireAuth: any, requireRole: any) {

  /**
   * GET /api/certifications/:id/progress
   * Obtiene el progreso detallado de la certificación
   */
  app.get("/api/certifications/:id/progress", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const cert = await storage.getCertification(id);

      if (!cert) {
        return res.status(404).json({ message: "Certificación no encontrada" });
      }

      const currentPhase = cert.currentPhase as CertificationPhase;
      const progress = getCertificationProgress(currentPhase);
      const currentPhaseReqs = PHASE_REQUIREMENTS[currentPhase];

      const validation = canAdvanceToNextPhase(
        currentPhase,
        cert.isPaid || false,
        cert.uploadedDocuments || [],
        cert.completedChecklist || []
      );

      res.json({
        ...progress,
        currentPhase: cert.currentPhase,
        currentPhaseDetails: currentPhaseReqs,
        canAdvance: validation.canAdvance,
        missingRequirements: validation.missingRequirements,
        isPaid: cert.isPaid,
        paymentAmount: cert.paymentAmount,
        uploadedDocuments: cert.uploadedDocuments || [],
        completedChecklist: cert.completedChecklist || [],
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  /**
   * POST /api/certifications/:id/payment
   * Registra un pago de certificación
   */
  app.post("/api/certifications/:id/payment", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { amount, paymentReference, paymentMethod } = req.body;

      const cert = await storage.getCertification(id);
      if (!cert) {
        return res.status(404).json({ message: "Certificación no encontrada" });
      }

      // Validar que está en fase de pago
      if (cert.currentPhase !== "pago_pendiente") {
        return res.status(400).json({
          message: "La certificación no está en fase de pago"
        });
      }

      // Validar monto
      const expectedAmount = 250000; // CLP
      if (amount < expectedAmount) {
        return res.status(400).json({
          message: `El monto debe ser al menos $${expectedAmount}`
        });
      }

      // Actualizar certificación con pago
      const updatedCert = await storage.updateCertification(id, {
        isPaid: true,
        paymentAmount: amount,
        paymentDate: new Date(),
        paymentReference,
        currentPhase: "revision_documental", // Avanza automáticamente
        status: "revision_documental",
      });

      // Crear actividad
      await storage.createActivity({
        type: "Certificación",
        title: `Pago recibido: ${cert.code}`,
        description: `Monto: $${amount.toLocaleString('es-CL')} - Ref: ${paymentReference}`,
        userId: req.session.user?.id,
        relatedId: id,
        status: "success",
      });

      // Crear workflow history
      await storage.createWorkflowHistory({
        certificationId: id,
        phase: "pago_pendiente",
        status: "completed",
        userId: req.session.user?.id,
        notes: `Pago recibido: $${amount} - ${paymentMethod}`,
        completedAt: new Date(),
      });

      res.json({
        success: true,
        message: "Pago registrado exitosamente",
        certification: updatedCert,
        nextPhase: "revision_documental",
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  /**
   * POST /api/certifications/:id/documents
   * Sube un documento para la certificación
   */
  app.post("/api/certifications/:id/documents", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { documentName, documentType, fileData, category } = req.body;

      const cert = await storage.getCertification(id);
      if (!cert) {
        return res.status(404).json({ message: "Certificación no encontrada" });
      }

      // Agregar documento al array
      const uploadedDocuments = cert.uploadedDocuments || [];
      uploadedDocuments.push(documentName);

      await storage.updateCertification(id, {
        uploadedDocuments,
      });

      // Crear registro de documento
      await storage.createCertificationDocument({
        fileName: documentName,
        fileType: documentType,
        fileData,
        certificationId: id,
        providerId: cert.providerId,
        uploadedBy: req.session.user?.id,
        category,
      });

      // Verificar si se completaron todos los documentos requeridos
      const phaseReqs = PHASE_REQUIREMENTS[cert.currentPhase as CertificationPhase];
      const missingDocs = phaseReqs.requiredDocuments.filter(
        (doc: string) => !uploadedDocuments.includes(doc)
      );

      res.json({
        success: true,
        message: "Documento subido exitosamente",
        uploadedDocuments,
        missingDocuments: missingDocs,
        allDocumentsComplete: missingDocs.length === 0,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  /**
   * POST /api/certifications/:id/checklist
   * Marca un item del checklist como completado
   */
  app.post("/api/certifications/:id/checklist", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { checklistItemId, notes } = req.body;

      const cert = await storage.getCertification(id);
      if (!cert) {
        return res.status(404).json({ message: "Certificación no encontrada" });
      }

      // Agregar item al checklist completado
      const completedChecklist = cert.completedChecklist || [];
      if (!completedChecklist.includes(checklistItemId)) {
        completedChecklist.push(checklistItemId);
      }

      await storage.updateCertification(id, {
        completedChecklist,
      });

      // Verificar progreso
      const phaseReqs = PHASE_REQUIREMENTS[cert.currentPhase as CertificationPhase];
      const totalItems = phaseReqs.checklist.length;
      const completedItems = completedChecklist.length;
      const progressPercentage = Math.round((completedItems / totalItems) * 100);

      res.json({
        success: true,
        message: "Checklist actualizado",
        completedChecklist,
        progress: {
          completed: completedItems,
          total: totalItems,
          percentage: progressPercentage,
        },
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  /**
   * GET /api/certifications/:id/requirements
   * Obtiene los requisitos faltantes para avanzar
   */
  app.get("/api/certifications/:id/requirements", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const cert = await storage.getCertification(id);

      if (!cert) {
        return res.status(404).json({ message: "Certificación no encontrada" });
      }

      const currentPhase = cert.currentPhase as CertificationPhase;
      const phaseReqs = PHASE_REQUIREMENTS[currentPhase];
      const validation = canAdvanceToNextPhase(
        currentPhase,
        cert.isPaid || false,
        cert.uploadedDocuments || [],
        cert.completedChecklist || []
      );

      res.json({
        currentPhase: phaseReqs,
        canAdvance: validation.canAdvance,
        missingRequirements: validation.missingRequirements,
        requiredDocuments: phaseReqs.requiredDocuments,
        uploadedDocuments: cert.uploadedDocuments || [],
        checklist: phaseReqs.checklist,
        completedChecklist: cert.completedChecklist || [],
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  /**
   * POST /api/certifications/:id/advance-with-validation
   * Avanza a la siguiente fase CON validación de requisitos
   */
  app.post("/api/certifications/:id/advance-with-validation",
    requireRole('admin', 'evaluador', 'auditor'),
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { userId, override } = req.body;

        const cert = await storage.getCertification(id);
        if (!cert) {
          return res.status(404).json({ message: "Certificación no encontrada" });
        }

        // Validar requisitos
        const validation = canAdvanceToNextPhase(
          cert.currentPhase,
          cert.isPaid || false,
          cert.uploadedDocuments || [],
          cert.completedChecklist || []
        );

        // Si no puede avanzar y no hay override, rechazar
        if (!validation.canAdvance && !override) {
          return res.status(400).json({
            message: "No se cumplen todos los requisitos",
            missingRequirements: validation.missingRequirements,
            canOverride: req.session.user?.role === 'admin',
          });
        }

        // Obtener siguiente fase
        const phaseOrder = Object.keys(PHASE_REQUIREMENTS);
        const currentIndex = phaseOrder.indexOf(cert.currentPhase);
        const nextPhase = phaseOrder[currentIndex + 1];

        if (!nextPhase) {
          return res.status(400).json({
            message: "La certificación ya está en la fase final"
          });
        }

        // Avanzar fase
        const updatedCert = await storage.updateCertification(id, {
          currentPhase: nextPhase,
          status: nextPhase,
        });

        // Crear workflow history
        await storage.createWorkflowHistory({
          certificationId: id,
          phase: nextPhase,
          status: "in_progress",
          userId,
          notes: override ? "Avanzado con override administrativo" : "Requisitos cumplidos",
        });

        res.json({
          success: true,
          message: `Avanzado a fase: ${nextPhase}`,
          certification: updatedCert,
          nextPhaseRequirements: PHASE_REQUIREMENTS[nextPhase as CertificationPhase],
        });
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    }
  );

  /**
   * POST /api/certifications/:id/generate-nfc
   * Genera código NFC/QR para trazabilidad
   */
  app.post("/api/certifications/:id/generate-nfc",
    requireRole('admin', 'auditor'),
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const cert = await storage.getCertification(id);

        if (!cert) {
          return res.status(404).json({ message: "Certificación no encontrada" });
        }

        // Solo si está en fase de emisión o posterior
        const allowedPhases = ["emision_certificado", "publicacion", "seguimiento"];
        if (!allowedPhases.includes(cert.currentPhase)) {
          return res.status(400).json({
            message: "Solo se puede generar NFC en fase de emisión o posterior"
          });
        }

        // Generar códigos únicos
        const timestamp = Date.now();
        const random = Math.random().toString(36).substring(2, 8).toUpperCase();
        const nfcTag = `NFC-${cert.code}-${random}`;
        const blockchainHash = `0x${Array.from({ length: 64 }, () =>
          Math.floor(Math.random() * 16).toString(16)
        ).join('')}`;
        const qrCode = `QR-${cert.code}-${timestamp}`;

        // Actualizar certificación
        await storage.updateCertification(id, {
          nfcTag,
          blockchainHash,
          qrCode,
        });

        // Crear tag NFC en sistema
        await storage.createNFCTag({
          tagId: nfcTag,
          uid: `UID-${nfcTag}`,
          type: "NTAG215",
          entityType: "certification",
          entityId: id,
          data: JSON.stringify({
            certificationCode: cert.code,
            providerId: cert.providerId,
            cpsId: cert.cpsId,
            issuedAt: new Date().toISOString(),
            blockchainHash,
          }),
          signature: blockchainHash,
          active: true,
        });

        res.json({
          success: true,
          message: "Códigos de trazabilidad generados",
          nfcTag,
          qrCode,
          blockchainHash,
          validationUrl: `${process.env.APP_URL || 'https://sicrep.cl'}/validate/${qrCode}`,
        });
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    }
  );

  /**
   * GET /api/certifications/:id/international-standards
   * Evalúa cumplimiento con estándares internacionales
   */
  app.get("/api/certifications/:id/international-standards", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const cert = await storage.getCertification(id);

      if (!cert) {
        return res.status(404).json({ message: "Certificación no encontrada" });
      }

      const completedRequirements = cert.completedChecklist || [];
      const evidence = {}; // Aquí se pueden pasar evidencias específicas

      // Evaluar contra cada estándar
      const standardScores: Record<string, any> = {};

      for (const [standardId, standard] of Object.entries(INTERNATIONAL_STANDARDS)) {
        const score = calculateStandardScore(standardId, completedRequirements, evidence);
        standardScores[standardId] = {
          name: standard.name,
          fullName: standard.fullName,
          ...score,
          progress: Math.round((score.totalScore / standard.scoring.maxScore) * 100),
        };
      }

      res.json({
        certificationId: id,
        certificationCode: cert.code,
        standards: standardScores,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  /**
   * GET /api/nfc/:tagId/trace
   * Trazabilidad completa de un tag NFC
   */
  app.get("/api/nfc/:tagId/trace", async (req: Request, res: Response) => {
    try {
      const { tagId } = req.params;
      const tag = await storage.getNFCTagByTagId(tagId);

      if (!tag) {
        return res.status(404).json({ message: "Tag NFC no encontrado" });
      }

      // Obtener certificación asociada
      const cert = await storage.getCertification(tag.entityId);
      if (!cert) {
        return res.status(404).json({ message: "Certificación no encontrada" });
      }

      // Obtener proveedor y CPS
      const provider = await storage.getProvider(cert.providerId);
      const cps = await storage.getCPS(cert.cpsId);

      // Obtener historial de escaneos
      const events = await storage.getNFCEvents(cert.id);

      // Obtener workflow history
      const workflowHistory = await storage.getWorkflowHistory(cert.id);

      res.json({
        tag: {
          tagId: tag.tagId,
          type: tag.type,
          active: tag.active,
          scanCount: tag.scanCount,
          lastScanned: tag.lastScanned,
        },
        certification: {
          code: cert.code,
          status: cert.status,
          currentPhase: cert.currentPhase,
          issuedAt: cert.issuedAt,
          expiresAt: cert.expiresAt,
          scoreTotal: cert.scoreTotal,
          blockchainHash: cert.blockchainHash,
        },
        provider: {
          name: provider?.name,
          rut: provider?.rut,
        },
        material: {
          code: cps?.code,
          material: cps?.material,
          type: cps?.type,
          recyclability: cps?.recyclability,
        },
        traceability: {
          totalScans: events.length,
          events: events.map((e: any) => ({
            action: e.action,
            location: e.location,
            timestamp: e.createdAt,
            user: e.userName,
          })),
          workflow: workflowHistory.map((w: any) => ({
            phase: w.phase,
            status: w.status,
            completedAt: w.completedAt,
          })),
        },
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
}

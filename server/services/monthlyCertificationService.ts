/**
 * Monthly Certification Service
 * Servicio para manejo de certificaciones mensuales (renovaciones)
 */

import { db } from "../db";
import { certifications, providers } from "../../shared/schema";
import { eq, and } from "drizzle-orm";
import { generateCode } from "../../shared/code-generator";
import { canCreateMonthlyRenewal } from "../certification-flows";
import { createDocumentRequestsForPhase } from "./documentService";

/**
 * Crear certificación mensual (renovación)
 * Solo aplica para módulo packaging
 */
export async function createMonthlyCertification(
  parentCertificationId: string,
  createdBy: string
): Promise<{ success: boolean; certificationId?: string; error?: string }> {
  // Obtener certificación padre (inicial)
  const parentCert = await db
    .select()
    .from(certifications)
    .where(eq(certifications.id, parentCertificationId))
    .limit(1);

  if (parentCert.length === 0) {
    return { success: false, error: "Certificación padre no encontrada" };
  }

  const parent = parentCert[0];

  // Verificar que se puede crear renovación mensual
  if (!canCreateMonthlyRenewal(parent.module, parent.status, parent.certificationType)) {
    return {
      success: false,
      error: "No se puede crear renovación mensual. Verifica que el módulo sea 'packaging' y la certificación inicial esté aprobada.",
    };
  }

  // Generar código para la nueva certificación
  const newCode = await generateCode("certification");

  // Crear nueva certificación mensual
  const newCert = await db
    .insert(certifications)
    .values({
      code: newCode,
      providerId: parent.providerId,
      cpsId: parent.cpsId,
      module: parent.module,
      certificationType: "monthly_renewal",
      parentCertificationId: parent.id,
      status: "draft",
      currentPhase: "renovacion_mensual",
      // Copiar algunos datos del padre
      nfcTag: parent.nfcTag,
      empresaOrigen: parent.empresaOrigen,
      createdBy,
    })
    .returning();

  const certification = newCert[0];

  // Crear solicitudes de documentos para la fase inicial de renovación
  await createDocumentRequestsForPhase(
    certification.id,
    "renovacion_mensual",
    parent.module,
    "monthly_renewal",
    createdBy
  );

  return {
    success: true,
    certificationId: certification.id,
  };
}

/**
 * Obtener certificaciones mensuales de una certificación inicial
 */
export async function getMonthlyRenewals(parentCertificationId: string) {
  return await db
    .select()
    .from(certifications)
    .where(eq(certifications.parentCertificationId, parentCertificationId))
    .orderBy(certifications.createdAt);
}

/**
 * Verificar si un proveedor tiene certificación inicial aprobada de packaging
 */
export async function hasApprovedPackagingCertification(providerId: string): Promise<boolean> {
  const certs = await db
    .select()
    .from(certifications)
    .where(
      and(
        eq(certifications.providerId, providerId),
        eq(certifications.module, "packaging"),
        eq(certifications.certificationType, "initial")
      )
    );

  const approved = certs.filter(
    (c) => c.status === "publicacion" || c.status === "activacion"
  );

  return approved.length > 0;
}

/**
 * Obtener última certificación mensual de un proveedor
 */
export async function getLatestMonthlyCertification(providerId: string) {
  const monthlyCerts = await db
    .select()
    .from(certifications)
    .where(
      and(
        eq(certifications.providerId, providerId),
        eq(certifications.certificationType, "monthly_renewal")
      )
    )
    .orderBy(certifications.createdAt);

  if (monthlyCerts.length === 0) {
    return null;
  }

  return monthlyCerts[monthlyCerts.length - 1];
}

/**
 * Verificar si un proveedor puede crear renovación mensual este mes
 * Solo puede crear una renovación por mes
 */
export async function canCreateRenewalThisMonth(providerId: string): Promise<boolean> {
  const latest = await getLatestMonthlyCertification(providerId);

  if (!latest) {
    return true; // No hay renovaciones previas, puede crear
  }

  // Verificar si la última renovación fue creada este mes
  const now = new Date();
  const latestDate = new Date(latest.createdAt);

  const sameMonth = now.getMonth() === latestDate.getMonth();
  const sameYear = now.getFullYear() === latestDate.getFullYear();

  // Si ya creó una este mes, no puede crear otra
  return !(sameMonth && sameYear);
}

/**
 * Aprobar renovación mensual
 */
export async function approveMonthlyRenewal(
  certificationId: string,
  approvedBy: string
): Promise<void> {
  const now = new Date();
  const expiresAt = new Date(now);
  expiresAt.setMonth(expiresAt.getMonth() + 1); // Válido por 1 mes

  await db
    .update(certifications)
    .set({
      status: "renovacion_aprobada",
      currentPhase: "renovacion_aprobada",
      issuedAt: now,
      expiresAt: expiresAt,
      updatedAt: now,
    })
    .where(eq(certifications.id, certificationId));
}

/**
 * Obtener estadísticas de renovaciones mensuales de un proveedor
 */
export async function getMonthlyRenewalStats(providerId: string) {
  const renewals = await db
    .select()
    .from(certifications)
    .where(
      and(
        eq(certifications.providerId, providerId),
        eq(certifications.certificationType, "monthly_renewal")
      )
    );

  const stats = {
    total: renewals.length,
    approved: renewals.filter((r) => r.status === "renovacion_aprobada").length,
    pending: renewals.filter((r) => r.status === "draft" || r.status === "revision_rapida")
      .length,
    rejected: renewals.filter((r) => r.status === "rechazado").length,
    currentStreak: 0, // Racha de meses consecutivos con renovación
  };

  // Calcular racha actual
  if (renewals.length > 0) {
    const sortedRenewals = renewals
      .filter((r) => r.status === "renovacion_aprobada")
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    let streak = 0;
    const now = new Date();
    let currentMonth = now.getMonth();
    let currentYear = now.getFullYear();

    for (const renewal of sortedRenewals) {
      const renewalDate = new Date(renewal.createdAt);
      const renewalMonth = renewalDate.getMonth();
      const renewalYear = renewalDate.getFullYear();

      if (renewalMonth === currentMonth && renewalYear === currentYear) {
        streak++;
        // Retroceder un mes
        currentMonth--;
        if (currentMonth < 0) {
          currentMonth = 11;
          currentYear--;
        }
      } else {
        break;
      }
    }

    stats.currentStreak = streak;
  }

  return stats;
}

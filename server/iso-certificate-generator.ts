import jsPDF from "jspdf";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export interface ISOCertificateData {
  certificateNumber: string;
  companyName: string;
  companyAddress: string;
  standard: string; // e.g., "ISO 14001:2015"
  scope: string;
  issueDate: Date;
  expiryDate: Date;
  auditorName: string;
  auditDetails: {
    totalScore: number;
    findings: {
      compliances: number;
      nonCompliances: number;
      observations: number;
    };
    summary: string;
  };
}

/**
 * Generates a professional, ISO-style certificate and report.
 */
export async function generateISOCertificate(data: ISOCertificateData): Promise<Buffer> {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  // ========== CERTIFICATE PAGE ==========
  doc.addPage();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;

  // Border
  doc.setDrawColor(0, 82, 33);
  doc.setLineWidth(1);
  doc.rect(margin, margin, pageWidth - 2 * margin, pageHeight - 2 * margin);

  // Header
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("CERTIFICADO DE CUMPLIMIENTO", pageWidth / 2, margin + 20, { align: "center" });

  // Company Details
  doc.setFontSize(14);
  doc.text(data.companyName, pageWidth / 2, margin + 40, { align: "center" });
  doc.setFontSize(10);
  doc.text(data.companyAddress, pageWidth / 2, margin + 48, { align: "center" });

  // Standard
  doc.setFontSize(12);
  doc.text(`Estándar: ${data.standard}`, margin + 10, margin + 70);
  doc.text(`Alcance: ${data.scope}`, margin + 10, margin + 78);

  // Dates
  doc.text(`Fecha de Emisión: ${format(data.issueDate, "dd/MM/yyyy", { locale: es })}`, margin + 10, margin + 100);
  doc.text(`Fecha de Expiración: ${format(data.expiryDate, "dd/MM/yyyy", { locale: es })}`, margin + 10, margin + 108);

  // Signature
  doc.line(margin + 10, pageHeight - margin - 40, margin + 80, pageHeight - margin - 40);
  doc.text(data.auditorName, margin + 10, pageHeight - margin - 35);
  doc.text("Auditor Líder", margin + 10, pageHeight - margin - 30);
  
  // ========== REPORT PAGE ==========
  doc.addPage();
  doc.setFontSize(20);
  doc.text("INFORME DE AUDITORÍA", margin, margin + 10);

  // Scores
  doc.setFontSize(12);
  doc.text(`Puntaje Total: ${data.auditDetails.totalScore}/100`, margin, margin + 30);
  doc.text(`Cumplimientos: ${data.auditDetails.findings.compliances}`, margin, margin + 38);
  doc.text(`No Conformidades: ${data.auditDetails.findings.nonCompliances}`, margin, margin + 46);
  doc.text(`Observaciones: ${data.auditDetails.findings.observations}`, margin, margin + 54);

  // Summary
  doc.text("Resumen de Auditoría:", margin, margin + 70);
  doc.setFontSize(10);
  doc.text(data.auditDetails.summary, margin, margin + 78, {
    maxWidth: pageWidth - 2 * margin,
  });

  return Buffer.from(doc.output("arraybuffer"));
}

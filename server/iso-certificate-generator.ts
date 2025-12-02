import PDFDocument from "pdfkit";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export interface ISOCertificateData {
  certificateNumber: string;
  companyName: string;
  companyAddress: string;
  standard: string;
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
 * Generates a professional, ISO-style certificate and report using PDFKit.
 */
export async function generateISOCertificate(data: ISOCertificateData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        layout: "portrait",
        size: "A4",
        margins: { top: 20, bottom: 20, left: 20, right: 20 },
      });

      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const pageWidth = doc.page.width;
      const pageHeight = doc.page.height;
      const margin = 20;

      // ========== CERTIFICATE PAGE ==========
      // Border
      doc.strokeColor("#005221");
      doc.lineWidth(1);
      doc.rect(margin, margin, pageWidth - 2 * margin, pageHeight - 2 * margin).stroke();

      // Header
      doc.fillColor("#000000");
      doc.font("Helvetica-Bold");
      doc.fontSize(24);
      doc.text("CERTIFICADO DE CUMPLIMIENTO", 0, margin + 20, { 
        align: "center", 
        width: pageWidth 
      });

      // Company Details
      doc.fontSize(14);
      doc.text(data.companyName, 0, margin + 50, { align: "center", width: pageWidth });
      doc.font("Helvetica");
      doc.fontSize(10);
      doc.text(data.companyAddress, 0, margin + 65, { align: "center", width: pageWidth });

      // Standard
      doc.fontSize(12);
      doc.text(`Estándar: ${data.standard}`, margin + 10, margin + 90);
      doc.text(`Alcance: ${data.scope}`, margin + 10, margin + 105);

      // Dates
      doc.text(`Fecha de Emisión: ${format(data.issueDate, "dd/MM/yyyy", { locale: es })}`, margin + 10, margin + 130);
      doc.text(`Fecha de Expiración: ${format(data.expiryDate, "dd/MM/yyyy", { locale: es })}`, margin + 10, margin + 145);

      // Signature
      doc.moveTo(margin + 10, pageHeight - margin - 80)
         .lineTo(margin + 100, pageHeight - margin - 80)
         .stroke();
      doc.text(data.auditorName, margin + 10, pageHeight - margin - 75);
      doc.text("Auditor Líder", margin + 10, pageHeight - margin - 60);

      // ========== REPORT PAGE ==========
      doc.addPage();
      
      doc.font("Helvetica-Bold");
      doc.fontSize(20);
      doc.text("INFORME DE AUDITORÍA", margin, margin + 10);

      // Scores
      doc.font("Helvetica");
      doc.fontSize(12);
      doc.text(`Puntaje Total: ${data.auditDetails.totalScore}/100`, margin, margin + 45);
      doc.text(`Cumplimientos: ${data.auditDetails.findings.compliances}`, margin, margin + 60);
      doc.text(`No Conformidades: ${data.auditDetails.findings.nonCompliances}`, margin, margin + 75);
      doc.text(`Observaciones: ${data.auditDetails.findings.observations}`, margin, margin + 90);

      // Summary
      doc.font("Helvetica-Bold");
      doc.text("Resumen de Auditoría:", margin, margin + 115);
      doc.font("Helvetica");
      doc.fontSize(10);
      doc.text(data.auditDetails.summary, margin, margin + 130, {
        width: pageWidth - 2 * margin,
      });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

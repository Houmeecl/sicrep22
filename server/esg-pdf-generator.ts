import PDFDocument from "pdfkit";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { ESGMetrics } from "./esg-calculator";
import type { DigitalSignature } from "./services/firmaGobService";

export interface ESGReportData {
  providerName: string;
  providerRut: string;
  reportPeriod: string;
  generatedDate: Date;
  certifications: Array<{
    code: string;
    material: string;
    weight: string;
    recyclability: number;
  }>;
  esgMetrics: ESGMetrics;
  copperMarkCompliance: {
    score: number;
    status: "Approved" | "Conditional" | "Not Approved";
    validUntil: Date;
  };
  blockchainHash: string;
  sdgAlignment: Array<{
    goal: string;
    description: string;
    indicator: string;
  }>;
  digitalSignature?: DigitalSignature | null;
}

/**
 * Generate comprehensive ESG Report with Copper Mark compliance
 * Based on real carbon footprint calculations and mining industry standards
 * Uses PDFKit for Node.js server-side PDF generation.
 */
export async function generateESGReport(data: ESGReportData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        layout: "portrait",
        size: "LETTER",
        margins: { top: 20, bottom: 20, left: 20, right: 20 },
      });

      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const pageWidth = doc.page.width;
      const pageHeight = doc.page.height;
      const margin = 20;
      let yPos = margin;

      // =============== HEADER ===============
      doc.rect(0, 0, pageWidth, 50).fill("#166534");

      doc.fillColor("#ffffff");
      doc.font("Helvetica-Bold");
      doc.fontSize(20);
      doc.text("INFORME ESG - HUELLA DE CARBONO", 0, 12, { align: "center", width: pageWidth });

      doc.fontSize(14);
      doc.text("SISTEMA SICREP - LEY 20.920", 0, 32, { align: "center", width: pageWidth });

      doc.fontSize(11);
      doc.text("Copper Mark Compliance Framework", 0, 46, { align: "center", width: pageWidth });

      yPos = 60;

      // =============== PROVIDER INFO ===============
      doc.fillColor("#000000");
      doc.font("Helvetica-Bold");
      doc.fontSize(14);
      doc.text("Información del Proveedor", margin, yPos);
      yPos += 12;

      doc.rect(margin, yPos, pageWidth - 2 * margin, 35).fill("#f5f5f5");

      doc.fillColor("#000000");
      doc.font("Helvetica");
      doc.fontSize(10);
      yPos += 10;
      doc.text(`Proveedor: ${data.providerName}`, margin + 5, yPos);
      yPos += 12;
      doc.text(`RUT: ${data.providerRut}`, margin + 5, yPos);
      doc.text(`Período: ${data.reportPeriod}`, margin + 150, yPos);
      doc.text(
        `Generado: ${format(data.generatedDate, "dd 'de' MMMM 'de' yyyy", { locale: es })}`,
        pageWidth - margin - 140,
        yPos
      );
      yPos += 20;

      // =============== COPPER MARK STATUS ===============
      doc.rect(margin, yPos, pageWidth - 2 * margin, 12).fill("#ffc107");
      doc.fillColor("#000000");
      doc.font("Helvetica-Bold");
      doc.fontSize(11);
      doc.text("COPPER MARK COMPLIANCE STATUS", margin + 5, yPos + 3);

      yPos += 16;
      doc.font("Helvetica");
      doc.fontSize(10);

      const statusColor =
        data.copperMarkCompliance.status === "Approved"
          ? "#228b22"
          : data.copperMarkCompliance.status === "Conditional"
          ? "#ffa500"
          : "#dc143c";

      doc.fillColor(statusColor);
      doc.font("Helvetica-Bold");
      doc.text(`Estado: ${data.copperMarkCompliance.status}`, margin + 5, yPos);

      doc.fillColor("#000000");
      doc.font("Helvetica");
      yPos += 12;
      doc.text(`Puntaje Copper Mark: ${data.copperMarkCompliance.score.toFixed(2)}/100`, margin + 5, yPos);
      doc.text(
        `Válido hasta: ${format(data.copperMarkCompliance.validUntil, "dd/MM/yyyy")}`,
        pageWidth / 2 + 10,
        yPos
      );
      yPos += 18;

      // =============== ESG METRICS SUMMARY ===============
      doc.font("Helvetica-Bold");
      doc.fontSize(14);
      doc.text("Métricas Ambientales (ESG)", margin, yPos);
      yPos += 12;

      const metricsBoxHeight = 80;
      const boxWidth = (pageWidth - 2 * margin - 10) / 2;

      // Left column - Carbon
      doc.rect(margin, yPos, boxWidth, metricsBoxHeight).fillAndStroke("#f0f8ff", "#6495ed");

      doc.fillColor("#000000");
      doc.font("Helvetica-Bold");
      doc.fontSize(10);
      doc.text("Huella de Carbono", margin + 5, yPos + 8);

      doc.font("Helvetica");
      doc.fontSize(9);
      doc.text("Emisiones Absolutas:", margin + 5, yPos + 22);
      doc.fillColor("#dc2626");
      doc.font("Helvetica-Bold");
      doc.fontSize(12);
      doc.text(`${data.esgMetrics.absoluteEmissions.toFixed(2)} kg CO₂e`, margin + 5, yPos + 34);

      doc.fillColor("#000000");
      doc.font("Helvetica");
      doc.fontSize(9);
      doc.text("CO₂ Evitado:", margin + 5, yPos + 48);
      doc.fillColor("#228b22");
      doc.font("Helvetica-Bold");
      doc.fontSize(14);
      doc.text(`${data.esgMetrics.avoidedEmissions.toFixed(2)} kg`, margin + 5, yPos + 60);

      doc.fillColor("#000000");
      doc.font("Helvetica");
      doc.fontSize(9);
      doc.text(`Reducción: ${data.esgMetrics.carbonReductionPercent.toFixed(1)}%`, margin + 5, yPos + 74);

      // Right column - Resources
      const rightX = margin + boxWidth + 10;
      doc.rect(rightX, yPos, boxWidth, metricsBoxHeight).fillAndStroke("#fffaf0", "#ff8c00");

      doc.fillColor("#000000");
      doc.font("Helvetica-Bold");
      doc.fontSize(10);
      doc.text("Recursos Conservados", rightX + 5, yPos + 8);

      doc.font("Helvetica");
      doc.fontSize(9);
      doc.text("Agua Ahorrada:", rightX + 5, yPos + 22);
      doc.fillColor("#0077b6");
      doc.font("Helvetica-Bold");
      doc.fontSize(12);
      doc.text(`${data.esgMetrics.waterSaved.toLocaleString()} L`, rightX + 5, yPos + 34);

      doc.fillColor("#000000");
      doc.font("Helvetica");
      doc.fontSize(9);
      doc.text("Energía Ahorrada:", rightX + 5, yPos + 48);
      doc.fillColor("#ff8c00");
      doc.font("Helvetica-Bold");
      doc.fontSize(12);
      doc.text(`${data.esgMetrics.energySaved.toFixed(2)} kWh`, rightX + 5, yPos + 60);

      doc.fillColor("#000000");
      doc.font("Helvetica");
      doc.fontSize(9);
      doc.text(`Score Copper Mark: ${data.esgMetrics.copperMarkScore.toFixed(1)}/100`, rightX + 5, yPos + 74);

      yPos += metricsBoxHeight + 15;

      // =============== MATERIAL BREAKDOWN ===============
      doc.fillColor("#000000");
      doc.font("Helvetica-Bold");
      doc.fontSize(12);
      doc.text("Desglose por Material", margin, yPos);
      yPos += 12;

      // Table header
      doc.rect(margin, yPos, pageWidth - 2 * margin, 14).fill("#166534");
      doc.fillColor("#ffffff");
      doc.fontSize(8);
      doc.font("Helvetica-Bold");
      doc.text("Material", margin + 5, yPos + 4);
      doc.text("Peso (kg)", margin + 80, yPos + 4);
      doc.text("CO₂ (kg)", margin + 140, yPos + 4);
      doc.text("Agua (L)", margin + 200, yPos + 4);
      doc.text("Energía (kWh)", margin + 260, yPos + 4);
      yPos += 14;

      // Table rows
      doc.fillColor("#000000");
      doc.font("Helvetica");
      doc.fontSize(8);

      data.esgMetrics.details.materialBreakdown.slice(0, 8).forEach((mat, index) => {
        if (index % 2 === 0) {
          doc.rect(margin, yPos, pageWidth - 2 * margin, 12).fill("#fafafa");
        }
        doc.fillColor("#000000");
        doc.text(mat.material.substring(0, 15), margin + 5, yPos + 3);
        doc.text(mat.weight.toFixed(2), margin + 80, yPos + 3);
        doc.text(mat.co2Impact.toFixed(2), margin + 140, yPos + 3);
        doc.text(mat.waterImpact.toLocaleString(), margin + 200, yPos + 3);
        doc.text(mat.energyImpact.toFixed(2), margin + 260, yPos + 3);
        yPos += 12;
      });

      yPos += 10;

      // =============== METHODOLOGY ===============
      doc.font("Helvetica-Bold");
      doc.fontSize(11);
      doc.text("Metodología de Cálculo", margin, yPos);
      yPos += 10;

      doc.font("Helvetica");
      doc.fontSize(8);
      doc.text(`Fórmula: ${data.esgMetrics.details.calculations.formula}`, margin + 5, yPos);
      yPos += 10;

      doc.font("Helvetica-Oblique");
      doc.text("Supuestos y Fuentes:", margin + 5, yPos);
      yPos += 10;

      data.esgMetrics.details.calculations.assumptions.slice(0, 3).forEach((assumption) => {
        doc.font("Helvetica");
        doc.text(`• ${assumption}`, margin + 10, yPos, { width: pageWidth - 2 * margin - 20 });
        yPos += 10;
      });

      yPos += 5;
      doc.font("Helvetica-Bold");
      doc.text("Referencias Científicas:", margin + 5, yPos);
      yPos += 10;

      doc.font("Helvetica");
      data.esgMetrics.details.calculations.sources.slice(0, 2).forEach((source) => {
        doc.text(`• ${source}`, margin + 10, yPos, { width: pageWidth - 2 * margin - 20 });
        yPos += 10;
      });

      // =============== Blockchain & Digital Signature ===============
      yPos += 10;
      doc.font("Helvetica-Bold");
      doc.fontSize(10);
      doc.text("Trazabilidad Blockchain y Firma Digital", margin, yPos);
      yPos += 10;

      doc.font("Helvetica");
      doc.fontSize(8);
      doc.text(`Hash Polygon: ${data.blockchainHash.substring(0, 60)}...`, margin + 5, yPos);
      yPos += 10;

      if (data.digitalSignature) {
        doc.text(
          `Firma (${data.digitalSignature.algorithm}): ${data.digitalSignature.signature.substring(0, 60)}...`,
          margin + 5,
          yPos
        );
        yPos += 10;
        doc.text(
          `Firmado por ${data.digitalSignature.signedBy} el ${format(data.digitalSignature.signedAt, "dd/MM/yyyy HH:mm", { locale: es })}`,
          margin + 5,
          yPos
        );
        yPos += 10;
      }

      // =============== ODS Alignment ===============
      yPos += 5;
      doc.font("Helvetica-Bold");
      doc.fontSize(10);
      doc.text("Contribución a los Objetivos de Desarrollo Sostenible", margin, yPos);
      yPos += 10;
      
      doc.font("Helvetica");
      doc.fontSize(8);
      data.sdgAlignment.slice(0, 3).forEach((ods) => {
        doc.text(`• ${ods.goal}: ${ods.description} (${ods.indicator})`, margin + 5, yPos, {
          width: pageWidth - 2 * margin - 10
        });
        yPos += 12;
      });

      // =============== FOOTER ===============
      const footerY = pageHeight - 40;
      doc.rect(0, footerY, pageWidth, 40).fill("#f5f5f5");

      doc.fillColor("#666666");
      doc.fontSize(7);
      doc.font("Helvetica-Oblique");
      doc.text(
        "Este informe ESG ha sido generado según los estándares de Copper Mark y la Ley 20.920 de Chile.",
        0,
        footerY + 8,
        { align: "center", width: pageWidth }
      );
      doc.text(
        "Los cálculos están basados en datos científicos de IPCC, EPA, ICMM y Water Footprint Network.",
        0,
        footerY + 18,
        { align: "center", width: pageWidth }
      );
      doc.text(
        `Generado: ${format(data.generatedDate, "dd/MM/yyyy HH:mm:ss")} - SICREP v1.0`,
        0,
        footerY + 28,
        { align: "center", width: pageWidth }
      );

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

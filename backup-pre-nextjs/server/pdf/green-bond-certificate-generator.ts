import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { DigitalSignature } from "./services/firmaGobService";

export interface GreenBondCertificateData {
  certificateId: string;
  projectName: string;
  projectId: string;
  issuerName: string;
  issuerId: string;
  carbonCredits: number;
  tokenizationId: string;
  blockchainHash: string;
  issuedAt: Date;
  expiresAt: Date;
  esgImpact: Array<{ metric: string; value: string; unit: string; description: string; }>;
  sdgAlignment: Array<{ goal: string; description: string; impact: string; }>;
  digitalSignature?: DigitalSignature | null;
}

/**
 * Generates an official Green Bond, Carbon Token, and ESG Crypto certificate.
 */
export async function generateGreenBondCertificate(data: GreenBondCertificateData): Promise<Buffer> {
  const doc = new PDFDocument({
    layout: "landscape",
    size: "LETTER",
    margins: { top: 15, bottom: 15, left: 15, right: 15 },
  });

  const chunks: Buffer[] = [];
  
  return new Promise((resolve, reject) => {
    let settled = false;
    
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => { if (!settled) { settled = true; resolve(Buffer.concat(chunks)); } });
    doc.on("error", (err) => { if (!settled) { settled = true; reject(err); } });

    const render = async () => {
      const pageWidth = doc.page.width;
      const pageHeight = doc.page.height;
      const margin = 15;

      // Background
      doc.rect(0, 0, pageWidth, pageHeight).fill("#f5f8fa");

      // Border
      doc.strokeColor("#005221").lineWidth(1.5);
      doc.rect(margin / 2, margin / 2, pageWidth - margin, pageHeight - margin).stroke();
      doc.strokeColor("#000000").lineWidth(1);

      // Header
      doc.fillColor("#005221").font("Helvetica-Bold").fontSize(24);
      doc.text("CERTIFICADO DE BONO VERDE Y TOKEN DE CARBONO", 0, margin + 15, { align: "center", width: pageWidth });
      doc.fillColor("#005221").fontSize(12).font("Helvetica");
      doc.text("Emitido por SICREP - Sistema de Cumplimiento REP Chile", 0, margin + 40, { align: "center", width: pageWidth });

      let yPos = margin + 70;
      doc.fillColor("#000000").fontSize(11);

      // Project Information
      doc.font("Helvetica-Bold").text("Proyecto:", margin + 10, yPos);
      doc.font("Helvetica").text(data.projectName, margin + 80, yPos);
      yPos += 18;
      doc.font("Helvetica-Bold").text("ID de Proyecto:", margin + 10, yPos);
      doc.font("Helvetica").text(data.projectId, margin + 80, yPos);
      yPos += 18;
      doc.font("Helvetica-Bold").text("Emitido a:", margin + 10, yPos);
      doc.font("Helvetica").text(data.issuerName, margin + 80, yPos);

      // Carbon Credits
      yPos += 25;
      doc.font("Helvetica-Bold").fontSize(14);
      doc.text("Créditos de Carbono (tCO2e):", margin + 10, yPos);
      doc.fontSize(16).text(data.carbonCredits.toFixed(2), margin + 180, yPos);

      // ESG Impact
      yPos += 30;
      doc.fontSize(11).font("Helvetica-Bold").text("Impacto ESG Auditado", margin + 10, yPos);
      yPos += 15;
      
      const cardWidth = (pageWidth - 2 * margin - 40) / 3;
      const cardHeight = 60;
      
      data.esgImpact.slice(0, 3).forEach((impact, index) => {
        const cardX = margin + 10 + index * (cardWidth + 10);
        doc.strokeColor("#005221").lineWidth(1);
        doc.rect(cardX, yPos, cardWidth, cardHeight).fillAndStroke("#ffffff", "#005221");
        doc.strokeColor("#000000").lineWidth(1);
        doc.fillColor("#000000").font("Helvetica-Bold").fontSize(9);
        doc.text(`${impact.metric}: ${impact.value} ${impact.unit}`, cardX + 5, yPos + 8, { width: cardWidth - 10 });
        doc.font("Helvetica").fontSize(8);
        doc.text(impact.description, cardX + 5, yPos + 25, { width: cardWidth - 10, height: cardHeight - 30 });
      });

      yPos += cardHeight + 20;

      // Blockchain Section
      doc.rect(margin + 10, yPos - 5, pageWidth - 2 * margin - 20, 55).fill("#e6f5e9");
      doc.fillColor("#000000").font("Helvetica-Bold").fontSize(11);
      doc.text("TOKENIZACIÓN Y TRAZABILIDAD BLOCKCHAIN", margin + 15, yPos + 5);
      doc.font("Helvetica").fontSize(9);
      doc.text(`ID de Tokenización: ${data.tokenizationId}`, margin + 15, yPos + 22);
      doc.text(`Hash Blockchain (Polygon): ${data.blockchainHash}`, margin + 15, yPos + 36);
      yPos += 65;

      // ODS Alignment
      doc.rect(margin + 10, yPos, pageWidth - 2 * margin - 100, 50).fill("#f0f0f0");
      doc.fillColor("#000000").font("Helvetica-Bold").fontSize(10);
      doc.text("Alineación a los ODS (Agenda 2030)", margin + 15, yPos + 8);
      doc.font("Helvetica").fontSize(8);
      let odsY = yPos + 22;
      data.sdgAlignment.slice(0, 3).forEach((ods) => {
        doc.text(`• ${ods.goal}: ${ods.description} (${ods.impact})`, margin + 15, odsY, { width: pageWidth - 2 * margin - 120 });
        odsY += 10;
      });

      // QR Code - wrapped in try/catch that doesn't propagate
      try {
        const baseUrl = process.env.APP_URL || process.env.REPLIT_DEV_DOMAIN || 'https://sicrep.cl';
        const qrDataUrl = await QRCode.toDataURL(`${baseUrl}/verify-bond/${data.certificateId}`, { errorCorrectionLevel: "H", margin: 1, width: 250 });
        doc.image(qrDataUrl, pageWidth - margin - 80, yPos - 10, { width: 60, height: 60 });
        doc.fillColor("#000000").fontSize(7);
        doc.text("Escanear para verificar", pageWidth - margin - 80, yPos + 52, { width: 60, align: "center" });
      } catch (qrError) {
        console.error("Error generating QR code:", qrError);
      }

      // Dates and Signatures
      yPos = pageHeight - margin - 60;
      doc.fillColor("#000000").fontSize(9);
      doc.text(`Fecha de Emisión: ${format(data.issuedAt, "dd 'de' MMMM 'de' yyyy", { locale: es })}`, margin + 10, yPos);
      doc.text(`Fecha de Expiración: ${format(data.expiresAt, "dd 'de' MMMM 'de' yyyy", { locale: es })}`, margin + 10, yPos + 12);

      const signatureX = pageWidth / 2 - 50;
      doc.strokeColor("#000000").lineWidth(1);
      doc.moveTo(signatureX, yPos + 5).lineTo(signatureX + 100, yPos + 5).stroke();
      doc.fontSize(9).text("Firma Autorizada", signatureX, yPos + 10, { width: 100, align: "center" });
      doc.text("SICREP Chile", signatureX, yPos + 22, { width: 100, align: "center" });

      if (data.digitalSignature) {
        doc.fontSize(7);
        doc.text(`Hash Documento: ${data.digitalSignature.documentHash.substring(0, 50)}...`, margin + 10, yPos - 20);
        doc.text(`Firma (${data.digitalSignature.algorithm}): ${data.digitalSignature.signature.substring(0, 50)}...`, margin + 10, yPos - 10);
        doc.text(`Firmado por ${data.digitalSignature.signedBy} el ${format(data.digitalSignature.signedAt, "dd/MM/yyyy HH:mm", { locale: es })}`, pageWidth / 2 + 80, yPos - 10);
      }

      // Official Seal
      doc.strokeColor("#005221").lineWidth(1);
      doc.circle(pageWidth - margin - 50, pageHeight - margin - 60, 20).fillAndStroke("#e6f5e9", "#005221");
      doc.strokeColor("#000000").lineWidth(1);
      doc.fillColor("#005221").font("Helvetica-Bold").fontSize(8);
      doc.text("SELLO", pageWidth - margin - 65, pageHeight - margin - 65, { width: 30, align: "center" });
      doc.text("SICREP", pageWidth - margin - 65, pageHeight - margin - 55, { width: 30, align: "center" });

      // Footer
      doc.fillColor("#666666").fontSize(7).font("Helvetica");
      doc.text(`Certificado ID: ${data.certificateId}. La validez de este certificado está registrada en la blockchain de Polygon.`, 0, pageHeight - margin - 5, { align: "center", width: pageWidth });
    };

    render()
      .then(() => doc.end())
      .catch((err) => {
        doc.end();
        if (!settled) { settled = true; reject(err); }
      });
  });
}

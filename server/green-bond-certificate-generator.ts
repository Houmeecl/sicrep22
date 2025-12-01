import jsPDF from "jspdf";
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
  esgImpact: Array<{
    metric: string;
    value: string;
    unit: string;
    description: string;
  }>;
  sdgAlignment: Array<{
    goal: string;
    description: string;
    impact: string;
  }>;
  digitalSignature?: DigitalSignature | null;
}

/**
 * Generates an official Green Bond, Carbon Token, and ESG Crypto certificate.
 * The design is formal, secure, and suitable for financial instruments.
 */
export async function generateGreenBondCertificate(data: GreenBondCertificateData): Promise<Buffer> {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "letter",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;

  // =============== Certificate Background & Border ===============
  doc.setFillColor(245, 248, 250); // Light grey-blue background
  doc.rect(0, 0, pageWidth, pageHeight, "F");

  doc.setDrawColor(0, 82, 33); // Dark green border
  doc.setLineWidth(1.5);
  doc.rect(margin / 2, margin / 2, pageWidth - margin, pageHeight - margin);

  // =============== Header ===============
  doc.setTextColor(0, 82, 33);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.text("CERTIFICADO DE BONO VERDE Y TOKEN DE CARBONO", pageWidth / 2, margin + 15, { align: "center" });

  doc.setFontSize(14);
  doc.setFont("helvetica", "normal");
  doc.text("Emitido por SICREP - Sistema de Cumplimiento REP Chile", pageWidth / 2, margin + 25, { align: "center" });

  // =============== Certificate Details ===============
  let yPos = margin + 45;
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);

  // Project Information
  doc.setFont("helvetica", "bold");
  doc.text("Proyecto:", margin, yPos);
  doc.setFont("helvetica", "normal");
  doc.text(data.projectName, margin + 40, yPos);

  yPos += 10;
  doc.setFont("helvetica", "bold");
  doc.text("ID de Proyecto:", margin, yPos);
  doc.setFont("helvetica", "normal");
  doc.text(data.projectId, margin + 40, yPos);
  
  // Issuer Information
  yPos += 10;
  doc.setFont("helvetica", "bold");
  doc.text("Emitido a:", margin, yPos);
  doc.setFont("helvetica", "normal");
  doc.text(data.issuerName, margin + 40, yPos);

  // Carbon Credits
  yPos += 15;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("Créditos de Carbono (tCO2e):", margin, yPos);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(18);
  doc.text(data.carbonCredits.toFixed(2), margin + 80, yPos);

  // ESG Impact cards
  yPos += 15;
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Impacto ESG Auditado", margin, yPos);
  yPos += 5;

  const cardWidth = (pageWidth - 2 * margin - 10) / 3;
  const cardHeight = 28;
  data.esgImpact.slice(0, 3).forEach((impact, index) => {
    const cardX = margin + index * (cardWidth + 5);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(0, 82, 33);
    doc.rect(cardX, yPos, cardWidth, cardHeight, "FD");
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(`${impact.metric}: ${impact.value} ${impact.unit}`, cardX + 3, yPos + 8);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(impact.description, cardX + 3, yPos + 15, { maxWidth: cardWidth - 6 });
  });

  yPos += cardHeight + 15;

  // =============== Blockchain & Tokenization ===============
  doc.setFillColor(230, 245, 233); // Light green background for this section
  doc.rect(margin, yPos - 5, pageWidth - 2 * margin, 35, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("TOKENIZACIÓN Y TRAZABILIDAD BLOCKCHAIN", margin + 5, yPos);
  
  yPos += 10;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`ID de Tokenización: ${data.tokenizationId}`, margin + 5, yPos);
  
  yPos += 8;
  doc.text(`Hash Blockchain (Polygon): ${data.blockchainHash}`, margin + 5, yPos);

  // ODS Alignment
  yPos += 18;
  doc.setFillColor(240, 240, 240);
  doc.rect(margin, yPos, pageWidth - 2 * margin - 60, 30, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Alineación a los ODS (Agenda 2030)", margin + 5, yPos + 7);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  let odsY = yPos + 14;
  const odsTextWidth = pageWidth - 2 * margin - 70;
  data.sdgAlignment.forEach((ods) => {
    doc.text(`• ${ods.goal}: ${ods.description} (${ods.impact})`, margin + 5, odsY, { maxWidth: odsTextWidth });
    odsY += 5;
  });
  const qrSectionY = odsY + 10;

  // =============== QR Code for Verification ===============
  try {
    const baseUrl = process.env.APP_URL || process.env.REPLIT_DEV_DOMAIN || 'https://sicrep.cl';
    const qrDataUrl = await QRCode.toDataURL(
      `${baseUrl}/verify-bond/${data.certificateId}`,
      {
        errorCorrectionLevel: "H",
        margin: 1,
        width: 250,
      }
    );
    doc.addImage(qrDataUrl, "PNG", pageWidth - margin - 50, qrSectionY - 45, 45, 45);
    doc.setFontSize(8);
    doc.text("Escanear para verificar", pageWidth - margin - 48, qrSectionY + 2);
  } catch (error) {
    console.error("Error generating QR code:", error);
  }

  // =============== Dates and Signatures ===============
  yPos = pageHeight - margin - 25;
  doc.setFontSize(10);
  
  // Dates
  doc.text(`Fecha de Emisión: ${format(data.issuedAt, "dd 'de' MMMM 'de' yyyy", { locale: es })}`, margin, yPos);
  doc.text(`Fecha de Expiración: ${format(data.expiresAt, "dd 'de' MMMM 'de' yyyy", { locale: es })}`, margin, yPos + 8);
  
  // Signature
  const signatureX = pageWidth / 2 - 30;
  doc.line(signatureX, yPos, signatureX + 60, yPos);
  doc.text("Firma Autorizada", signatureX + 10, yPos + 8);
  doc.text("SICREP Chile", signatureX + 18, yPos + 13);
  if (data.digitalSignature) {
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text(
      `Hash Documento: ${data.digitalSignature.documentHash.substring(0, 46)}...`,
      margin,
      yPos - 10
    );
    doc.text(
      `Firma (${data.digitalSignature.algorithm}): ${data.digitalSignature.signature.substring(0, 46)}...`,
      margin,
      yPos - 4
    );
    doc.text(
      `Firmado por ${data.digitalSignature.signedBy} el ${format(data.digitalSignature.signedAt, "dd/MM/yyyy HH:mm", { locale: es })}`,
      pageWidth / 2 + 50,
      yPos - 4
    );
  }
  
  // Official Seal Placeholder
  doc.setDrawColor(0, 82, 33);
  doc.setFillColor(230, 245, 233);
  doc.circle(pageWidth - margin - 25, pageHeight - margin - 35, 15, "FD");
  doc.setTextColor(0, 82, 33);
  doc.setFont("helvetica", "bold");
  doc.text("SELLO", pageWidth - margin - 30, pageHeight - margin - 35);
  doc.text("SICREP", pageWidth - margin - 32, pageHeight - margin - 30);
  
  // =============== Footer ===============
  doc.setTextColor(100);
  doc.setFontSize(8);
  doc.text(
    `Certificado ID: ${data.certificateId}. La validez de este certificado está registrada en la blockchain de Polygon.`,
    pageWidth / 2,
    pageHeight - margin / 2 - 5,
    { align: "center" }
  );

  return Buffer.from(doc.output("arraybuffer"));
}

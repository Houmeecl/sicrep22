import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { DigitalSignature } from "./services/firmaGobService";

interface SdgAlignmentItem {
  goal: string;
  description: string;
  indicator?: string;
}

export interface CertificationPDFData {
  code: string;
  providerName: string;
  providerRut: string;
  cpsCode: string;
  materialType: string;
  weight: string;
  recyclability: number;
  scoreDocumentales: number;
  scoreOperativos: number;
  scoreValorAgregado: number;
  scoreTotal: number;
  nfcTag: string;
  blockchainHash: string;
  qrCode: string;
  issuedAt: Date;
  expiresAt: Date;
  evaluatorName?: string;
  auditorName?: string;
  digitalSignature?: DigitalSignature | null;
  sdgAlignment?: SdgAlignmentItem[];
}

/**
 * Generates an official REP certification PDF according to Chilean Law 20.920
 */
export async function generateOfficialREPCertificate(data: CertificationPDFData): Promise<Buffer> {
  const doc = new PDFDocument({
    layout: "portrait",
    size: "LETTER",
    margins: { top: 20, bottom: 20, left: 20, right: 20 },
  });

  const chunks: Buffer[] = [];
  
  return new Promise((resolve, reject) => {
    let settled = false;
    
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => {
      if (!settled) { settled = true; resolve(Buffer.concat(chunks)); }
    });
    doc.on("error", (err) => {
      if (!settled) { settled = true; reject(err); }
    });

    const render = async () => {
      const pageWidth = doc.page.width;
      const pageHeight = doc.page.height;
      const margin = 20;
      let yPos = margin;

      // COLORS
      const primaryColor = '#0033A0'; // Azul corporativo
      const secondaryColor = '#D1E2FF'; // Azul claro
      const textColor = '#333333';
      const headerColor = '#FFFFFF';
      const successColor = '#008000';
      const errorColor = '#D00000';

      // FONTS
      const boldFont = 'Helvetica-Bold';
      const regularFont = 'Helvetica';

      // HEADER
      doc.rect(0, 0, pageWidth, 60).fill(primaryColor);
      doc.image('./client/public/favicon.png', margin, 15, { height: 30 });
      doc.fillColor(headerColor).font(boldFont).fontSize(18);
      doc.text("CERTIFICACIÓN OFICIAL REP", margin + 40, 22, { align: 'left' });
      doc.fontSize(12).font(regularFont);
      doc.text("Ley 20.920 - Ministerio del Medio Ambiente", margin + 40, 42, { align: 'left' });

      yPos = 80;

      // Title
      doc.fillColor(textColor).font(boldFont).fontSize(22);
      doc.text("Certificado de Cumplimiento REP", 0, yPos, { align: 'center', width: pageWidth });
      yPos += 30;
      doc.font(regularFont).fontSize(14);
      doc.text(`N° ${data.code}`, 0, yPos, { align: 'center', width: pageWidth });
      yPos += 30;

      // Provider Info
      doc.rect(margin, yPos, pageWidth - 2 * margin, 55).fill(secondaryColor);
      doc.fillColor(primaryColor).font(boldFont).fontSize(12);
      yPos += 10;
      doc.text("INFORMACIÓN DEL PROVEEDOR", margin + 10, yPos);
      yPos += 18;
      doc.fillColor(textColor).font(regularFont).fontSize(10);
      doc.text(`Razón Social: ${data.providerName}`, margin + 10, yPos);
      doc.text(`RUT: ${data.providerRut}`, margin + 250, yPos);
      yPos += 15;
      doc.text(`Certificado CPS: ${data.cpsCode}`, margin + 10, yPos);
      yPos += 25;

      // Material Info
      doc.rect(margin, yPos, pageWidth - 2 * margin, 40).fill(secondaryColor);
      doc.fillColor(primaryColor).font(boldFont).fontSize(12);
      yPos += 10;
      doc.text("INFORMACIÓN DEL MATERIAL", margin + 10, yPos);
      yPos += 18;
      doc.fillColor(textColor).font(regularFont).fontSize(10);
      doc.text(`Tipo de Material: ${data.materialType}`, margin + 10, yPos);
      doc.text(`Peso (kg): ${data.weight}`, margin + 250, yPos);
      doc.text(`Reciclabilidad: ${data.recyclability}%`, margin + 450, yPos);
      yPos += 25;
      
      // Scoring Section
      doc.fillColor(primaryColor).font(boldFont).fontSize(12);
      doc.text("EVALUACIÓN DE CUMPLIMIENTO REP", margin, yPos);
      yPos += 18;

      // Score table header
      doc.rect(margin, yPos, pageWidth - 2 * margin, 20).fill(primaryColor);
      doc.fillColor(headerColor).font(boldFont).fontSize(10);
      doc.text("CRITERIO", margin + 10, yPos + 6);
      doc.text("PUNTAJE", margin + 250, yPos + 6, { width: 60, align: 'center' });
      doc.text("MÁXIMO", margin + 350, yPos + 6, { width: 60, align: 'center' });
      doc.text("CUMPLE", margin + 450, yPos + 6, { width: 60, align: 'center' });
      yPos += 25;

      // Score rows
      const scoreRows = [
        { label: "Documentales", score: data.scoreDocumentales, max: 30 },
        { label: "Operativos", score: data.scoreOperativos, max: 40 },
        { label: "Valor Agregado", score: data.scoreValorAgregado, max: 30 },
      ];

      scoreRows.forEach((row) => {
        doc.fillColor(textColor).font(regularFont).fontSize(10);
        doc.text(row.label, margin + 10, yPos);
        doc.text(row.score.toString(), margin + 250, yPos, { width: 60, align: 'center' });
        doc.text(row.max.toString(), margin + 350, yPos, { width: 60, align: 'center' });
        const compliance = row.score >= row.max * 0.7 ? "SÍ" : "NO";
        doc.fillColor(compliance === "SÍ" ? successColor : errorColor).font(boldFont);
        doc.text(compliance, margin + 450, yPos, { width: 60, align: 'center' });
        yPos += 15;
      });
      
      // Total Score
      yPos += 5;
      doc.rect(margin, yPos, pageWidth - 2 * margin, 25).fill(primaryColor);
      doc.fillColor(headerColor).font(boldFont).fontSize(12);
      doc.text("PUNTAJE TOTAL", margin + 10, yPos + 8);
      doc.text(`${data.scoreTotal} / 100`, margin + 250, yPos + 8, { width: 60, align: 'center' });
      const totalCompliance = data.scoreTotal >= 70 ? "APROBADO" : "RECHAZADO";
      doc.text(totalCompliance, margin + 400, yPos + 8, { width: 100, align: 'center' });
      yPos += 40;

      // ODS Section
      if (data.sdgAlignment && data.sdgAlignment.length > 0) {
        doc.rect(margin, yPos, pageWidth - 2 * margin, 60).fill('#f0f0f0');
        doc.fillColor(primaryColor).font(boldFont).fontSize(11);
        doc.text("CONTRIBUCIÓN A OBJETIVOS DE DESARROLLO SOSTENIBLE (ODS)", margin + 10, yPos + 8);
        yPos += 25;
        doc.fillColor(textColor).font(regularFont).fontSize(9);
        let odsText = '';
        data.sdgAlignment.slice(0, 3).forEach(ods => {
          odsText += `• ${ods.goal}: ${ods.description} `;
        });
        doc.text(odsText, margin + 10, yPos, {
          width: pageWidth - 2 * margin - 20,
          align: 'justify',
        });
        yPos += 45;
      }
      
      // Bottom Section (QR, Dates, Signature)
      const bottomSectionY = pageHeight - 180;
      yPos = bottomSectionY;

      // QR Code
      try {
        const baseUrl = process.env.APP_URL || process.env.REPLIT_DEV_DOMAIN || 'https://sicrep.cl';
        const qrDataUrl = await QRCode.toDataURL(`${baseUrl}/validate/${data.code}`, {
          errorCorrectionLevel: "H", margin: 1, width: 100,
        });
        doc.image(qrDataUrl, pageWidth - margin - 110, yPos, { width: 100, height: 100 });
        doc.fillColor(textColor).fontSize(8).font(regularFont);
        doc.text("Escanear para validar", pageWidth - margin - 110, yPos + 105, { width: 100, align: "center" });
      } catch (qrError) {
        console.error("Error generating QR code:", qrError);
      }
      
      // Dates & Hashes
      doc.fillColor(textColor).font(boldFont).fontSize(10);
      doc.text("VIGENCIA DEL CERTIFICADO", margin, yPos);
      doc.font(regularFont).fontSize(9);
      yPos += 15;
      doc.text(`Fecha de Emisión: ${format(data.issuedAt, "dd 'de' MMMM 'de' yyyy", { locale: es })}`, margin, yPos);
      yPos += 12;
      doc.text(`Fecha de Expiración: ${format(data.expiresAt, "dd 'de' MMMM 'de' yyyy", { locale: es })}`, margin, yPos);
      yPos += 15;
      doc.font(boldFont).text("TRAZABILIDAD", margin, yPos);
      yPos += 12;
      doc.font(regularFont);
      doc.text(`Tag NFC: ${data.nfcTag}`, margin, yPos);
      yPos += 12;
      doc.text(`Hash Blockchain: ${data.blockchainHash.substring(0, 48)}...`, margin, yPos);

      // Signature
      yPos += 25;
      doc.strokeColor(primaryColor).lineWidth(1).moveTo(margin, yPos).lineTo(margin + 180, yPos).stroke();
      yPos += 5;
      doc.fillColor(textColor).font(boldFont).fontSize(10);
      doc.text(data.evaluatorName || "EVALUADOR AUTORIZADO", margin, yPos);
      doc.font(regularFont).fontSize(9);
      doc.text("Evaluador Oficial REP", margin, yPos + 12);
      
      // Footer
      const footerY = pageHeight - 60;
      doc.rect(0, footerY, pageWidth, 60).fill('#f0f0f0');
      doc.fillColor('#666666').fontSize(8).font(regularFont);
      doc.text("Este certificado es emitido bajo los términos de la Ley 20.920 sobre Gestión de Residuos, Responsabilidad Extendida del Productor y Fomento al Reciclaje.", 0, footerY + 15, { align: "center", width: pageWidth });
      const baseUrl = process.env.APP_URL || process.env.REPLIT_DEV_DOMAIN || 'https://sicrep.cl';
      doc.text(`La autenticidad puede ser verificada en ${baseUrl} con el código ${data.code}.`, 0, footerY + 28, { align: "center", width: pageWidth });
      doc.text(`Generado el ${format(new Date(), "dd/MM/yyyy HH:mm:ss")} por SICREP`, 0, footerY + 41, { align: "center", width: pageWidth });
    };

    render()
      .then(() => doc.end())
      .catch((err) => {
        doc.end();
        if (!settled) { settled = true; reject(err); }
      });
  });
}

/**
 * Generate a simple evaluation report for internal use
 */
export async function generateEvaluationReport(data: CertificationPDFData): Promise<Buffer> {
  const doc = new PDFDocument({
    size: "LETTER",
    margins: { top: 20, bottom: 20, left: 20, right: 20 },
  });

  const chunks: Buffer[] = [];
  
  return new Promise((resolve, reject) => {
    let settled = false;
    
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => { if (!settled) { settled = true; resolve(Buffer.concat(chunks)); } });
    doc.on("error", (err) => { if (!settled) { settled = true; reject(err); } });

    try {
      const pageWidth = doc.page.width;
      let yPos = 20;

      doc.fillColor("#000000").font("Helvetica-Bold").fontSize(18);
      doc.text("Reporte de Evaluación REP", 0, yPos, { align: "center", width: pageWidth });
      yPos += 30;
      doc.fontSize(12).font("Helvetica");
      doc.text(`Código: ${data.code}`, 20, yPos);
      yPos += 15;
      doc.text(`Proveedor: ${data.providerName}`, 20, yPos);
      yPos += 15;
      doc.text(`RUT: ${data.providerRut}`, 20, yPos);
      yPos += 25;
      doc.font("Helvetica-Bold").text("Resultados de Evaluación:", 20, yPos);
      yPos += 15;
      doc.font("Helvetica");
      doc.text(`Documentales: ${data.scoreDocumentales}/30`, 20, yPos);
      yPos += 12;
      doc.text(`Operativos: ${data.scoreOperativos}/40`, 20, yPos);
      yPos += 12;
      doc.text(`Valor Agregado: ${data.scoreValorAgregado}/30`, 20, yPos);
      yPos += 15;
      doc.font("Helvetica-Bold").text(`TOTAL: ${data.scoreTotal}/100`, 20, yPos);

      doc.end();
    } catch (err) {
      doc.end();
      if (!settled) { settled = true; reject(err); }
    }
  });
}

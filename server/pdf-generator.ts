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

      // HEADER
      doc.rect(0, 0, pageWidth, 35).fill("#166534");
      doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(24);
      doc.text("REPÚBLICA DE CHILE", 0, 12, { align: "center", width: pageWidth });
      doc.fontSize(16).text("MINISTERIO DEL MEDIO AMBIENTE", 0, 32, { align: "center", width: pageWidth });
      doc.fontSize(14).text("CERTIFICACIÓN REP - LEY 20.920", 0, 50, { align: "center", width: pageWidth });

      yPos = 75;

      // Document Title
      doc.fillColor("#000000").font("Helvetica-Bold").fontSize(18);
      doc.text("CERTIFICADO DE CUMPLIMIENTO REP", 0, yPos, { align: "center", width: pageWidth });
      yPos += 20;
      doc.font("Helvetica").fontSize(12);
      doc.text(`N° ${data.code}`, 0, yPos, { align: "center", width: pageWidth });
      yPos += 20;

      // Company Information Section
      doc.rect(margin, yPos, pageWidth - 2 * margin, 45).fill("#f0f0f0");
      doc.fillColor("#000000").font("Helvetica-Bold").fontSize(11);
      yPos += 10;
      doc.text("INFORMACIÓN DEL PROVEEDOR", margin + 5, yPos);
      doc.font("Helvetica");
      yPos += 12;
      doc.text(`Razón Social: ${data.providerName}`, margin + 5, yPos);
      yPos += 10;
      doc.text(`RUT: ${data.providerRut}`, margin + 5, yPos);
      yPos += 10;
      doc.text(`Certificado CPS: ${data.cpsCode}`, margin + 5, yPos);
      yPos += 18;

      // Material Information Section
      doc.rect(margin, yPos, pageWidth - 2 * margin, 35).fill("#f0f0f0");
      doc.fillColor("#000000").font("Helvetica-Bold");
      yPos += 10;
      doc.text("INFORMACIÓN DEL MATERIAL", margin + 5, yPos);
      doc.font("Helvetica");
      yPos += 12;
      doc.text(`Tipo de Material: ${data.materialType}`, margin + 5, yPos);
      yPos += 10;
      doc.text(`Peso (kg): ${data.weight}`, margin + 5, yPos);
      doc.text(`Reciclabilidad: ${data.recyclability}%`, pageWidth / 2 + 10, yPos);
      yPos += 18;

      // Scoring Section Header
      doc.rect(margin, yPos, pageWidth - 2 * margin, 18).fill("#166534");
      doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(12);
      doc.text("EVALUACIÓN DE CUMPLIMIENTO REP", margin + 5, yPos + 5);
      yPos += 22;

      // Score table header
      doc.rect(margin, yPos, pageWidth - 2 * margin, 15).fill("#e6e6e6");
      doc.fillColor("#000000").font("Helvetica-Bold").fontSize(9);
      doc.text("CRITERIO", margin + 5, yPos + 5);
      doc.text("PUNTAJE", margin + 120, yPos + 5);
      doc.text("MAX", margin + 180, yPos + 5);
      doc.text("CUMPLE", margin + 230, yPos + 5);
      yPos += 18;

      // Score rows
      const scoreRows = [
        { label: "Documentales", score: data.scoreDocumentales, max: 30 },
        { label: "Operativos", score: data.scoreOperativos, max: 40 },
        { label: "Valor Agregado", score: data.scoreValorAgregado, max: 30 },
      ];

      scoreRows.forEach((row) => {
        doc.fillColor("#000000").font("Helvetica");
        doc.text(row.label, margin + 5, yPos);
        doc.text(row.score.toString(), margin + 125, yPos);
        doc.text(row.max.toString(), margin + 185, yPos);
        const compliance = row.score >= row.max * 0.6 ? "SÍ" : "NO";
        doc.fillColor(compliance === "SÍ" ? "#008000" : "#ff0000").font("Helvetica-Bold");
        doc.text(compliance, margin + 235, yPos);
        yPos += 12;
      });

      // Total Score
      yPos += 5;
      doc.rect(margin, yPos, pageWidth - 2 * margin, 18).fill("#166534");
      doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(11);
      doc.text("PUNTAJE TOTAL", margin + 5, yPos + 5);
      doc.text(`${data.scoreTotal} / 100`, margin + 120, yPos + 5);
      const totalCompliance = data.scoreTotal >= 60 ? "APROBADO" : "RECHAZADO";
      doc.text(totalCompliance, margin + 200, yPos + 5);
      yPos += 25;

      // Blockchain & NFC Section
      doc.rect(margin, yPos, pageWidth - 2 * margin, 45).fill("#f0f0f0");
      doc.fillColor("#000000").font("Helvetica-Bold").fontSize(10);
      doc.text("TRAZABILIDAD BLOCKCHAIN & NFC", margin + 5, yPos + 8);
      doc.font("Helvetica").fontSize(9);
      doc.text(`Tag NFC: ${data.nfcTag}`, margin + 5, yPos + 22);
      doc.text(`Hash Blockchain: ${data.blockchainHash.substring(0, 42)}...`, margin + 5, yPos + 34);
      yPos += 50;

      // Digital Signature Section
      if (data.digitalSignature) {
        doc.rect(margin, yPos, pageWidth - 2 * margin, 40).fill("#e9f9f0");
        doc.fillColor("#000000").font("Helvetica-Bold").fontSize(11);
        doc.text("FIRMA DIGITAL AVANZADA", margin + 5, yPos + 8);
        doc.font("Helvetica").fontSize(8);
        doc.text(`Hash Documento: ${data.digitalSignature.documentHash.substring(0, 48)}...`, margin + 5, yPos + 20);
        doc.text(`Firma (${data.digitalSignature.algorithm}): ${data.digitalSignature.signature.substring(0, 48)}...`, margin + 5, yPos + 30);
        yPos += 45;
      }

      // QR Code - wrapped in try/catch that doesn't propagate
      try {
        const baseUrl = process.env.APP_URL || process.env.REPLIT_DEV_DOMAIN || 'https://sicrep.cl';
        const qrDataUrl = await QRCode.toDataURL(`${baseUrl}/validate/${data.code}`, {
          errorCorrectionLevel: "H", margin: 1, width: 200,
        });
        doc.image(qrDataUrl, pageWidth - margin - 55, yPos - 60, { width: 45, height: 45 });
        doc.fillColor("#000000").fontSize(7);
        doc.text("Escanear para validar", pageWidth - margin - 55, yPos - 12, { width: 45, align: "center" });
      } catch (qrError) {
        console.error("Error generating QR code:", qrError);
      }

      // Dates Section
      doc.fillColor("#000000").fontSize(10).font("Helvetica-Bold");
      doc.text("VIGENCIA DEL CERTIFICADO", margin, yPos);
      doc.font("Helvetica");
      yPos += 12;
      doc.text(`Fecha de Emisión: ${format(data.issuedAt, "dd 'de' MMMM 'de' yyyy", { locale: es })}`, margin, yPos);
      yPos += 10;
      doc.text(`Fecha de Expiración: ${format(data.expiresAt, "dd 'de' MMMM 'de' yyyy", { locale: es })}`, margin, yPos);

      // ODS Alignment
      if (data.sdgAlignment && data.sdgAlignment.length > 0) {
        yPos += 15;
        doc.rect(margin, yPos, pageWidth - 2 * margin, 12).fill("#f0f0f0");
        doc.fillColor("#000000").fontSize(10).font("Helvetica-Bold");
        doc.text("Contribución a los Objetivos de Desarrollo Sostenible (ODS)", margin + 5, yPos + 3);
        yPos += 15;
        doc.fontSize(8).font("Helvetica");
        data.sdgAlignment.slice(0, 3).forEach((ods) => {
          const indicatorText = ods.indicator ? ` - ${ods.indicator}` : "";
          doc.text(`• ${ods.goal}: ${ods.description}${indicatorText}`, margin + 5, yPos, { width: pageWidth - 2 * margin - 10 });
          yPos += 10;
        });
      }

      // Signatures Section
      yPos = pageHeight - 100;
      doc.fillColor("#000000").strokeColor("#000000").lineWidth(1);
      doc.moveTo(margin, yPos).lineTo(margin + 80, yPos).stroke();
      doc.fontSize(9).text(data.evaluatorName || "EVALUADOR AUTORIZADO", margin, yPos + 5);
      doc.fontSize(8).text("Evaluador REP", margin, yPos + 15);

      if (data.auditorName) {
        doc.moveTo(pageWidth - margin - 80, yPos).lineTo(pageWidth - margin, yPos).stroke();
        doc.fontSize(9).text(data.auditorName, pageWidth - margin - 80, yPos + 5);
        doc.fontSize(8).text("Auditor REP", pageWidth - margin - 80, yPos + 15);
      }

      // Footer
      yPos = pageHeight - 45;
      doc.rect(0, yPos, pageWidth, 45).fill("#f0f0f0");
      doc.fillColor("#000000").fontSize(7).font("Helvetica-Oblique");
      doc.text("Este certificado es emitido bajo los términos de la Ley 20.920 sobre Gestión de Residuos,", 0, yPos + 8, { align: "center", width: pageWidth });
      doc.text("Responsabilidad Extendida del Productor y Fomento al Reciclaje de la República de Chile.", 0, yPos + 16, { align: "center", width: pageWidth });
      const baseUrl = process.env.APP_URL || process.env.REPLIT_DEV_DOMAIN || 'https://sicrep.cl';
      doc.text(`La autenticidad de este documento puede ser verificada mediante el código QR o en ${baseUrl}`, 0, yPos + 24, { align: "center", width: pageWidth });
      doc.fontSize(6).text(`Documento generado el ${format(new Date(), "dd/MM/yyyy HH:mm:ss")} - Sistema SICREP v1.0`, 0, yPos + 34, { align: "center", width: pageWidth });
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

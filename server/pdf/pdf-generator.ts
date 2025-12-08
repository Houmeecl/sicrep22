import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { DigitalSignature } from "./services/firmaGobService";
import path from "path";
import fs from "fs";

const SICREP_LOGO_PATH = path.join(process.cwd(), "public", "sicrep-logo.png");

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
 * Professional design with security elements
 */
export async function generateOfficialREPCertificate(data: CertificationPDFData): Promise<Buffer> {
  const doc = new PDFDocument({
    layout: "portrait",
    size: "LETTER",
    margins: { top: 40, bottom: 40, left: 50, right: 50 },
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
      const margin = 50;
      const contentWidth = pageWidth - 2 * margin;

      // PROFESSIONAL COLOR PALETTE - SICREP Official Green
      const colors = {
        primary: '#1a5f2a',      // SICREP Dark Green (from logo)
        secondary: '#228b3b',    // Medium green
        accent: '#c9a227',       // Gold
        success: '#22543d',      // Dark green
        lightBg: '#f0fdf4',      // Light green tint
        border: '#86efac',       // Green border
        text: '#1a5f2a',         // Dark green text
        muted: '#4b5563',        // Muted text
        white: '#ffffff',
        firmaGob: '#1e40af',     // FirmaGob blue
      };

      // DECORATIVE BORDER FRAME
      doc.strokeColor(colors.accent).lineWidth(3);
      doc.rect(25, 25, pageWidth - 50, pageHeight - 50).stroke();
      doc.strokeColor(colors.primary).lineWidth(1);
      doc.rect(30, 30, pageWidth - 60, pageHeight - 60).stroke();

      // CORNER DECORATIONS
      const cornerSize = 20;
      [[35, 35], [pageWidth - 55, 35], [35, pageHeight - 55], [pageWidth - 55, pageHeight - 55]].forEach(([x, y]) => {
        doc.strokeColor(colors.accent).lineWidth(2);
        doc.moveTo(x, y).lineTo(x + cornerSize, y).stroke();
        doc.moveTo(x, y).lineTo(x, y + cornerSize).stroke();
      });

      let yPos = 50;

      // HEADER - SICREP LOGO
      try {
        if (fs.existsSync(SICREP_LOGO_PATH)) {
          doc.image(SICREP_LOGO_PATH, pageWidth / 2 - 80, yPos - 10, { width: 160 });
          yPos += 55;
        } else {
          doc.fillColor(colors.primary).font('Helvetica-Bold').fontSize(11);
          doc.text('SICREP - SISTEMA INTEGRAL DE ACREDITACIÓN REP', 0, yPos, { align: 'center', width: pageWidth });
          yPos += 16;
        }
      } catch (logoErr) {
        doc.fillColor(colors.primary).font('Helvetica-Bold').fontSize(11);
        doc.text('SICREP - SISTEMA INTEGRAL DE ACREDITACIÓN REP', 0, yPos, { align: 'center', width: pageWidth });
        yPos += 16;
      }
      doc.fontSize(10).font('Helvetica').fillColor(colors.muted);
      doc.text('Acreditación de Proveedores bajo Ley 20.920', 0, yPos, { align: 'center', width: pageWidth });
      yPos += 25;

      // GOLD DIVIDER LINE
      doc.strokeColor(colors.accent).lineWidth(2);
      doc.moveTo(margin + 100, yPos).lineTo(pageWidth - margin - 100, yPos).stroke();
      yPos += 25;

      // MAIN TITLE
      doc.fillColor(colors.primary).font('Helvetica-Bold').fontSize(24);
      doc.text('CERTIFICADO OFICIAL', 0, yPos, { align: 'center', width: pageWidth });
      yPos += 30;
      doc.fontSize(18);
      doc.text('ACREDITACIÓN REP', 0, yPos, { align: 'center', width: pageWidth });
      yPos += 22;
      doc.fillColor(colors.muted).font('Helvetica').fontSize(11);
      doc.text('Ley N° 20.920 - Responsabilidad Extendida del Productor', 0, yPos, { align: 'center', width: pageWidth });
      yPos += 35;

      // CERTIFICATE NUMBER BOX
      doc.rect(margin + 150, yPos, contentWidth - 300, 28).fill(colors.lightBg);
      doc.strokeColor(colors.accent).lineWidth(1);
      doc.rect(margin + 150, yPos, contentWidth - 300, 28).stroke();
      doc.fillColor(colors.primary).font('Helvetica-Bold').fontSize(14);
      doc.text(`N° ${data.code}`, 0, yPos + 8, { align: 'center', width: pageWidth });
      yPos += 45;

      // CERTIFICATION STATEMENT
      doc.fillColor(colors.text).font('Helvetica').fontSize(11);
      doc.text('Se certifica que el proveedor:', 0, yPos, { align: 'center', width: pageWidth });
      yPos += 25;

      // PROVIDER NAME - HIGHLIGHTED
      doc.rect(margin, yPos, contentWidth, 45).fill(colors.lightBg);
      doc.strokeColor(colors.border).lineWidth(0.5);
      doc.rect(margin, yPos, contentWidth, 45).stroke();
      doc.fillColor(colors.primary).font('Helvetica-Bold').fontSize(16);
      doc.text(data.providerName.toUpperCase(), margin, yPos + 10, { align: 'center', width: contentWidth });
      doc.fillColor(colors.muted).font('Helvetica').fontSize(11);
      doc.text(`RUT: ${data.providerRut}`, margin, yPos + 30, { align: 'center', width: contentWidth });
      yPos += 60;

      // COMPLIANCE TEXT
      doc.fillColor(colors.text).font('Helvetica').fontSize(11);
      doc.text('Ha cumplido satisfactoriamente con los requisitos establecidos para la', 0, yPos, { align: 'center', width: pageWidth });
      yPos += 15;
      doc.text('acreditación de cumplimiento ambiental bajo la Ley 20.920.', 0, yPos, { align: 'center', width: pageWidth });
      yPos += 30;

      // EVALUATION RESULTS TABLE
      doc.fillColor(colors.primary).font('Helvetica-Bold').fontSize(12);
      doc.text('RESULTADOS DE EVALUACIÓN', margin, yPos);
      yPos += 20;

      // Table header
      const colWidths = [200, 80, 80, 80];
      const tableX = margin;
      
      doc.rect(tableX, yPos, contentWidth, 22).fill(colors.primary);
      doc.fillColor(colors.white).font('Helvetica-Bold').fontSize(9);
      doc.text('CRITERIO', tableX + 10, yPos + 7);
      doc.text('PUNTAJE', tableX + 210, yPos + 7, { width: 70, align: 'center' });
      doc.text('MÁXIMO', tableX + 290, yPos + 7, { width: 70, align: 'center' });
      doc.text('ESTADO', tableX + 370, yPos + 7, { width: 70, align: 'center' });
      yPos += 22;

      // Table rows
      const scoreRows = [
        { label: 'Evaluación Documental', score: data.scoreDocumentales, max: 30 },
        { label: 'Evaluación Operativa', score: data.scoreOperativos, max: 40 },
        { label: 'Valor Agregado Ambiental', score: data.scoreValorAgregado, max: 30 },
      ];

      scoreRows.forEach((row, idx) => {
        const rowColor = idx % 2 === 0 ? colors.lightBg : colors.white;
        doc.rect(tableX, yPos, contentWidth, 20).fill(rowColor);
        doc.strokeColor(colors.border).lineWidth(0.5);
        doc.rect(tableX, yPos, contentWidth, 20).stroke();
        
        doc.fillColor(colors.text).font('Helvetica').fontSize(9);
        doc.text(row.label, tableX + 10, yPos + 6);
        doc.text(row.score.toString(), tableX + 210, yPos + 6, { width: 70, align: 'center' });
        doc.text(row.max.toString(), tableX + 290, yPos + 6, { width: 70, align: 'center' });
        
        const passed = row.score >= row.max * 0.7;
        doc.fillColor(passed ? colors.success : '#c53030').font('Helvetica-Bold');
        doc.text(passed ? 'CUMPLE' : 'NO CUMPLE', tableX + 370, yPos + 6, { width: 70, align: 'center' });
        yPos += 20;
      });

      // Total row
      doc.rect(tableX, yPos, contentWidth, 25).fill(colors.secondary);
      doc.fillColor(colors.white).font('Helvetica-Bold').fontSize(10);
      doc.text('PUNTAJE TOTAL', tableX + 10, yPos + 8);
      doc.text(`${data.scoreTotal}`, tableX + 210, yPos + 8, { width: 70, align: 'center' });
      doc.text('100', tableX + 290, yPos + 8, { width: 70, align: 'center' });
      const totalPassed = data.scoreTotal >= 70;
      doc.fillColor(totalPassed ? '#48bb78' : '#fc8181');
      doc.text(totalPassed ? 'APROBADO' : 'RECHAZADO', tableX + 370, yPos + 8, { width: 70, align: 'center' });
      yPos += 40;

      // MATERIAL INFO
      doc.rect(margin, yPos, contentWidth / 2 - 10, 50).fill(colors.lightBg);
      doc.strokeColor(colors.border).rect(margin, yPos, contentWidth / 2 - 10, 50).stroke();
      doc.fillColor(colors.primary).font('Helvetica-Bold').fontSize(9);
      doc.text('MATERIAL ACREDITADO', margin + 10, yPos + 8);
      doc.fillColor(colors.text).font('Helvetica').fontSize(9);
      doc.text(`Tipo: ${data.materialType}`, margin + 10, yPos + 22);
      doc.text(`Peso: ${data.weight} kg | Reciclabilidad: ${data.recyclability}%`, margin + 10, yPos + 35);

      // CPS INFO
      const rightBoxX = margin + contentWidth / 2 + 10;
      doc.rect(rightBoxX, yPos, contentWidth / 2 - 10, 50).fill(colors.lightBg);
      doc.strokeColor(colors.border).rect(rightBoxX, yPos, contentWidth / 2 - 10, 50).stroke();
      doc.fillColor(colors.primary).font('Helvetica-Bold').fontSize(9);
      doc.text('CÓDIGO CPS', rightBoxX + 10, yPos + 8);
      doc.fillColor(colors.text).font('Helvetica').fontSize(11);
      doc.text(data.cpsCode, rightBoxX + 10, yPos + 25);
      yPos += 65;

      // VALIDITY SECTION
      doc.fillColor(colors.primary).font('Helvetica-Bold').fontSize(10);
      doc.text('VIGENCIA', margin, yPos);
      yPos += 15;
      doc.fillColor(colors.text).font('Helvetica').fontSize(9);
      doc.text(`Fecha de Emisión: ${format(data.issuedAt, "dd 'de' MMMM 'de' yyyy", { locale: es })}`, margin, yPos);
      doc.text(`Válido hasta: ${format(data.expiresAt, "dd 'de' MMMM 'de' yyyy", { locale: es })}`, margin + 250, yPos);
      yPos += 25;

      // TRACEABILITY
      doc.fillColor(colors.primary).font('Helvetica-Bold').fontSize(10);
      doc.text('TRAZABILIDAD DIGITAL', margin, yPos);
      yPos += 15;
      doc.fillColor(colors.muted).font('Helvetica').fontSize(8);
      doc.text(`NFC Tag: ${data.nfcTag}`, margin, yPos);
      yPos += 12;
      doc.text(`Blockchain Hash: ${data.blockchainHash}`, margin, yPos);
      yPos += 30;

      // QR CODE SECTION
      try {
        const baseUrl = process.env.APP_URL || process.env.REPLIT_DEV_DOMAIN || 'https://sicrep.cl';
        const qrDataUrl = await QRCode.toDataURL(`${baseUrl}/validate/${data.code}`, {
          errorCorrectionLevel: "H", margin: 1, width: 120,
          color: { dark: colors.primary, light: colors.white }
        });
        
        // QR Box
        const qrBoxX = pageWidth - margin - 130;
        const qrBoxY = yPos - 80;
        doc.rect(qrBoxX - 10, qrBoxY - 10, 140, 140).fill(colors.white);
        doc.strokeColor(colors.accent).lineWidth(1);
        doc.rect(qrBoxX - 10, qrBoxY - 10, 140, 140).stroke();
        doc.image(qrDataUrl, qrBoxX, qrBoxY, { width: 110, height: 110 });
        doc.fillColor(colors.muted).fontSize(7).font('Helvetica');
        doc.text('Escanear para verificar', qrBoxX - 5, qrBoxY + 115, { width: 130, align: 'center' });
      } catch (qrError) {
        console.error("Error generating QR code:", qrError);
      }

      // SIGNATURE SECTION
      const signY = pageHeight - 150;
      
      // Left signature (Evaluator)
      doc.strokeColor(colors.primary).lineWidth(1);
      doc.moveTo(margin, signY).lineTo(margin + 180, signY).stroke();
      doc.fillColor(colors.text).font('Helvetica-Bold').fontSize(10);
      doc.text(data.evaluatorName || 'EVALUADOR AUTORIZADO', margin, signY + 8, { width: 180, align: 'center' });
      doc.font('Helvetica').fontSize(8);
      doc.text('Evaluador Oficial REP', margin, signY + 22, { width: 180, align: 'center' });

      // Right signature (Director)
      doc.strokeColor(colors.primary).lineWidth(1);
      doc.moveTo(pageWidth - margin - 180, signY).lineTo(pageWidth - margin, signY).stroke();
      doc.fillColor(colors.text).font('Helvetica-Bold').fontSize(10);
      doc.text('DIRECTOR EJECUTIVO', pageWidth - margin - 180, signY + 8, { width: 180, align: 'center' });
      doc.font('Helvetica').fontSize(8);
      doc.text('SICREP Chile', pageWidth - margin - 180, signY + 22, { width: 180, align: 'center' });

      // OFFICIAL SEAL (Circle)
      const sealX = pageWidth / 2;
      const sealY = signY - 30;
      doc.circle(sealX, sealY, 35).stroke(colors.accent);
      doc.circle(sealX, sealY, 30).stroke(colors.primary);
      doc.fillColor(colors.primary).font('Helvetica-Bold').fontSize(6);
      doc.text('SICREP', sealX - 15, sealY - 12, { width: 30, align: 'center' });
      doc.fontSize(5);
      doc.text('CERTIFICADO', sealX - 20, sealY - 2, { width: 40, align: 'center' });
      doc.text('OFICIAL', sealX - 15, sealY + 6, { width: 30, align: 'center' });

      // FIRMAGOB DIGITAL SIGNATURE SECTION
      if (data.digitalSignature) {
        const firmaY = signY + 45;
        doc.rect(margin, firmaY, contentWidth, 35).fill('#eef2ff');
        doc.strokeColor(colors.firmaGob).lineWidth(1);
        doc.rect(margin, firmaY, contentWidth, 35).stroke();
        
        doc.fillColor(colors.firmaGob).font('Helvetica-Bold').fontSize(8);
        doc.text('FIRMA ELECTR\u00d3NICA AVANZADA - FIRMAGOB', margin + 10, firmaY + 6);
        doc.fillColor(colors.muted).font('Helvetica').fontSize(7);
        doc.text(`Firmado por: ${data.digitalSignature.signedBy}`, margin + 10, firmaY + 18);
        doc.text(`Fecha: ${format(new Date(data.digitalSignature.signedAt), "dd/MM/yyyy HH:mm:ss")}`, margin + 200, firmaY + 18);
        doc.text(`Hash: ${data.digitalSignature.signature.substring(0, 32)}...`, margin + 350, firmaY + 18);
      }

      // FOOTER
      const footerY = pageHeight - 70;
      doc.strokeColor(colors.accent).lineWidth(1);
      doc.moveTo(margin, footerY).lineTo(pageWidth - margin, footerY).stroke();
      
      doc.fillColor(colors.muted).fontSize(7).font('Helvetica');
      doc.text('Este certificado es emitido bajo los términos de la Ley N° 20.920 sobre Gestión de Residuos, Responsabilidad Extendida del Productor y Fomento al Reciclaje.', margin, footerY + 10, { width: contentWidth, align: 'center' });
      const baseUrl = process.env.APP_URL || process.env.REPLIT_DEV_DOMAIN || 'https://sicrep.cl';
      doc.text(`Verificación en línea: ${baseUrl}/validate/${data.code} | Documento generado el ${format(new Date(), "dd/MM/yyyy HH:mm")}`, margin, footerY + 22, { width: contentWidth, align: 'center' });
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
 * Generate a detailed evaluation report for internal use
 */
export async function generateEvaluationReport(data: CertificationPDFData): Promise<Buffer> {
  const doc = new PDFDocument({
    size: "LETTER",
    margins: { top: 50, bottom: 50, left: 50, right: 50 },
  });

  const chunks: Buffer[] = [];
  
  return new Promise((resolve, reject) => {
    let settled = false;
    
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => { if (!settled) { settled = true; resolve(Buffer.concat(chunks)); } });
    doc.on("error", (err) => { if (!settled) { settled = true; reject(err); } });

    try {
      const pageWidth = doc.page.width;
      const margin = 50;
      const contentWidth = pageWidth - 2 * margin;
      let yPos = 50;

      const colors = {
        primary: '#1a5f2a',      // SICREP Green
        secondary: '#228b3b',
        accent: '#c9a227',
        text: '#1a5f2a',
        muted: '#718096',
        lightBg: '#f7fafc',
        border: '#e2e8f0',
      };

      // Header
      doc.rect(0, 0, pageWidth, 80).fill(colors.primary);
      doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(20);
      doc.text('INFORME DE EVALUACIÓN REP', margin, 25, { width: contentWidth });
      doc.font('Helvetica').fontSize(11);
      doc.text('Sistema Integral de Certificación REP - SICREP', margin, 50);
      yPos = 100;

      // Report Info Box
      doc.rect(margin, yPos, contentWidth, 60).fill(colors.lightBg);
      doc.strokeColor(colors.border).rect(margin, yPos, contentWidth, 60).stroke();
      doc.fillColor(colors.primary).font('Helvetica-Bold').fontSize(10);
      doc.text('DATOS DEL INFORME', margin + 15, yPos + 10);
      doc.fillColor(colors.text).font('Helvetica').fontSize(9);
      doc.text(`Código de Acreditación: ${data.code}`, margin + 15, yPos + 28);
      doc.text(`Fecha de Emisión: ${format(data.issuedAt, "dd/MM/yyyy", { locale: es })}`, margin + 250, yPos + 28);
      doc.text(`Evaluador: ${data.evaluatorName || 'No asignado'}`, margin + 15, yPos + 42);
      yPos += 80;

      // Provider Info
      doc.fillColor(colors.primary).font('Helvetica-Bold').fontSize(12);
      doc.text('INFORMACIÓN DEL PROVEEDOR', margin, yPos);
      yPos += 20;
      
      doc.rect(margin, yPos, contentWidth, 50).fill(colors.lightBg);
      doc.strokeColor(colors.accent).lineWidth(3);
      doc.moveTo(margin, yPos).lineTo(margin, yPos + 50).stroke();
      doc.fillColor(colors.text).font('Helvetica-Bold').fontSize(14);
      doc.text(data.providerName, margin + 15, yPos + 10);
      doc.font('Helvetica').fontSize(10);
      doc.text(`RUT: ${data.providerRut}`, margin + 15, yPos + 30);
      doc.text(`Código CPS: ${data.cpsCode}`, margin + 200, yPos + 30);
      yPos += 70;

      // Material Info
      doc.fillColor(colors.primary).font('Helvetica-Bold').fontSize(12);
      doc.text('MATERIAL EVALUADO', margin, yPos);
      yPos += 20;
      
      const matBoxWidth = (contentWidth - 20) / 3;
      [
        { label: 'Tipo de Material', value: data.materialType },
        { label: 'Peso (kg)', value: data.weight },
        { label: 'Reciclabilidad', value: `${data.recyclability}%` },
      ].forEach((item, idx) => {
        const x = margin + idx * (matBoxWidth + 10);
        doc.rect(x, yPos, matBoxWidth, 45).fill(colors.lightBg);
        doc.strokeColor(colors.border).rect(x, yPos, matBoxWidth, 45).stroke();
        doc.fillColor(colors.muted).font('Helvetica').fontSize(8);
        doc.text(item.label, x + 10, yPos + 8);
        doc.fillColor(colors.text).font('Helvetica-Bold').fontSize(12);
        doc.text(item.value, x + 10, yPos + 24);
      });
      yPos += 65;

      // Evaluation Results
      doc.fillColor(colors.primary).font('Helvetica-Bold').fontSize(12);
      doc.text('RESULTADOS DE EVALUACIÓN', margin, yPos);
      yPos += 20;

      // Score bars
      const scores = [
        { label: 'Evaluación Documental', score: data.scoreDocumentales, max: 30, color: '#3182ce' },
        { label: 'Evaluación Operativa', score: data.scoreOperativos, max: 40, color: '#38a169' },
        { label: 'Valor Agregado Ambiental', score: data.scoreValorAgregado, max: 30, color: '#805ad5' },
      ];

      scores.forEach(item => {
        doc.fillColor(colors.text).font('Helvetica').fontSize(10);
        doc.text(item.label, margin, yPos);
        doc.text(`${item.score} / ${item.max} pts`, margin + 350, yPos, { width: 100, align: 'right' });
        yPos += 15;
        
        // Background bar
        doc.rect(margin, yPos, 450, 12).fill('#e2e8f0');
        // Score bar
        const barWidth = (item.score / item.max) * 450;
        doc.rect(margin, yPos, barWidth, 12).fill(item.color);
        yPos += 25;
      });

      // Total Score
      yPos += 10;
      doc.rect(margin, yPos, contentWidth, 40).fill(colors.primary);
      doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(14);
      doc.text('PUNTAJE TOTAL', margin + 20, yPos + 12);
      doc.fontSize(20);
      doc.text(`${data.scoreTotal} / 100`, margin + 350, yPos + 10, { width: 100, align: 'right' });
      yPos += 55;

      // Status
      const passed = data.scoreTotal >= 70;
      doc.rect(margin, yPos, contentWidth, 35).fill(passed ? '#c6f6d5' : '#fed7d7');
      doc.strokeColor(passed ? '#38a169' : '#e53e3e').lineWidth(2);
      doc.rect(margin, yPos, contentWidth, 35).stroke();
      doc.fillColor(passed ? '#22543d' : '#c53030').font('Helvetica-Bold').fontSize(14);
      doc.text(passed ? 'ACREDITACIÓN APROBADA' : 'ACREDITACIÓN RECHAZADA', margin, yPos + 10, { width: contentWidth, align: 'center' });
      yPos += 55;

      // Traceability
      doc.fillColor(colors.primary).font('Helvetica-Bold').fontSize(12);
      doc.text('TRAZABILIDAD', margin, yPos);
      yPos += 18;
      doc.fillColor(colors.muted).font('Helvetica').fontSize(9);
      doc.text(`NFC Tag: ${data.nfcTag}`, margin, yPos);
      yPos += 12;
      doc.text(`Blockchain Hash: ${data.blockchainHash}`, margin, yPos);

      // Footer
      const footerY = doc.page.height - 50;
      doc.fillColor(colors.muted).fontSize(8);
      doc.text(`Informe generado el ${format(new Date(), "dd/MM/yyyy HH:mm:ss")} por SICREP`, margin, footerY, { width: contentWidth, align: 'center' });

      doc.end();
    } catch (err) {
      doc.end();
      if (!settled) { settled = true; reject(err); }
    }
  });
}

/**
 * Enhanced REP Certificate Generator
 * Professional templates with official SICREP branding
 */

import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import BRAND, {
  drawBrandedHeader,
  drawBrandedFooter,
  drawCertificateBorder,
  getLogoPath
} from "./branding";

export interface EnhancedCertificateData {
  // Core Info
  code: string;
  providerName: string;
  providerRut: string;
  cpsCode?: string;

  // Material Info
  materialType?: string;
  weight?: string;
  recyclability?: number;

  // Scores
  scoreDocumentales: number;
  scoreOperativos: number;
  scoreValorAgregado: number;
  scoreTotal: number;

  // Security & Verification
  nfcTag?: string;
  blockchainHash?: string;
  qrCode: string;

  // Dates
  issuedAt: Date;
  expiresAt: Date;
  evaluationDate?: Date;

  // People
  evaluatorName?: string;
  auditorName?: string;
  approvedBy?: string;

  // Additional
  certificateType?: 'rep' | 'esg' | 'green-bond' | 'iso' | 'packaging';
  observations?: string;
  sdgAlignment?: Array<{ goal: string; description: string }>;
}

/**
 * Generate a professional REP certificate with enhanced branding
 */
export async function generateEnhancedREPCertificate(
  data: EnhancedCertificateData
): Promise<Buffer> {
  const doc = new PDFDocument({
    layout: "portrait",
    size: "LETTER",
    margins: BRAND.layout.page.margin,
    bufferPages: true,
  });

  const chunks: Buffer[] = [];

  return new Promise((resolve, reject) => {
    let settled = false;

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => {
      if (!settled) {
        settled = true;
        resolve(Buffer.concat(chunks));
      }
    });
    doc.on("error", (err) => {
      if (!settled) {
        settled = true;
        reject(err);
      }
    });

    renderCertificate(doc, data)
      .then(() => {
        doc.end();
      })
      .catch(reject);
  });
}

async function renderCertificate(
  doc: any,
  data: EnhancedCertificateData
): Promise<void> {
  const { width: pageWidth, height: pageHeight } = doc.page;
  const margin = BRAND.layout.page.margin.left;
  const contentWidth = pageWidth - 2 * margin;

  // Draw decorative border
  drawCertificateBorder(doc);

  let yPos = 50;

  // === HEADER WITH LOGO ===
  yPos = drawBrandedHeader(doc, yPos, {
    showLogo: true,
    showSubtitle: true,
    logoWidth: 180,
  });

  // Gold divider
  doc.strokeColor(BRAND.colors.accent.gold).lineWidth(2);
  doc.moveTo(margin + 100, yPos)
     .lineTo(pageWidth - margin - 100, yPos)
     .stroke();
  yPos += BRAND.layout.spacing['2xl'];

  // === MAIN TITLE ===
  doc.fillColor(BRAND.colors.primary.dark)
     .font(BRAND.typography.fontFamily.bold)
     .fontSize(BRAND.typography.fontSize['5xl']);
  doc.text('CERTIFICADO OFICIAL', 0, yPos, { align: 'center', width: pageWidth });
  yPos += BRAND.layout.spacing['2xl'];

  doc.fontSize(BRAND.typography.fontSize['3xl']);
  doc.text('ACREDITACIÓN REP', 0, yPos, { align: 'center', width: pageWidth });
  yPos += BRAND.layout.spacing.lg;

  doc.fillColor(BRAND.colors.neutral.gray[600])
     .font(BRAND.typography.fontFamily.primary)
     .fontSize(BRAND.typography.fontSize.md);
  doc.text(BRAND.text.legal.law, 0, yPos, { align: 'center', width: pageWidth });
  yPos += BRAND.layout.spacing['3xl'];

  // === CERTIFICATE NUMBER BOX ===
  const boxX = margin + 120;
  const boxWidth = contentWidth - 240;
  const boxHeight = 32;

  doc.rect(boxX, yPos, boxWidth, boxHeight).fill(BRAND.colors.primary.pale);
  doc.strokeColor(BRAND.colors.accent.gold).lineWidth(1.5);
  doc.rect(boxX, yPos, boxWidth, boxHeight).stroke();

  doc.fillColor(BRAND.colors.primary.dark)
     .font(BRAND.typography.fontFamily.bold)
     .fontSize(BRAND.typography.fontSize['2xl']);
  doc.text(`N° ${data.code}`, 0, yPos + 9, { align: 'center', width: pageWidth });
  yPos += boxHeight + BRAND.layout.spacing['2xl'];

  // === CERTIFICATION STATEMENT ===
  doc.fillColor(BRAND.colors.neutral.gray[800])
     .font(BRAND.typography.fontFamily.primary)
     .fontSize(BRAND.typography.fontSize.md);
  doc.text('Se certifica que el proveedor:', 0, yPos, { align: 'center', width: pageWidth });
  yPos += BRAND.layout.spacing.xl;

  // === PROVIDER NAME - HIGHLIGHTED BOX ===
  const providerBoxHeight = 50;
  doc.rect(margin, yPos, contentWidth, providerBoxHeight)
     .fill(BRAND.colors.primary.pale);
  doc.strokeColor(BRAND.colors.primary.light).lineWidth(0.8);
  doc.rect(margin, yPos, contentWidth, providerBoxHeight).stroke();

  doc.fillColor(BRAND.colors.primary.dark)
     .font(BRAND.typography.fontFamily.bold)
     .fontSize(BRAND.typography.fontSize['3xl']);
  doc.text(data.providerName.toUpperCase(), margin, yPos + 12, {
    align: 'center',
    width: contentWidth
  });

  doc.fillColor(BRAND.colors.neutral.gray[700])
     .font(BRAND.typography.fontFamily.primary)
     .fontSize(BRAND.typography.fontSize.md);
  doc.text(`RUT: ${data.providerRut}`, margin, yPos + 35, {
    align: 'center',
    width: contentWidth
  });
  yPos += providerBoxHeight + BRAND.layout.spacing['2xl'];

  // === COMPLIANCE TEXT ===
  doc.fillColor(BRAND.colors.neutral.gray[800])
     .fontSize(BRAND.typography.fontSize.md);
  const complianceText = `Ha cumplido satisfactoriamente con los requisitos establecidos para la acreditación de cumplimiento ambiental bajo la Ley 20.920, demostrando su compromiso con la sostenibilidad y la responsabilidad extendida del productor.`;
  doc.text(complianceText, margin + 20, yPos, {
    align: 'center',
    width: contentWidth - 40,
    lineGap: 3,
  });
  yPos += 45;

  // === EVALUATION SCORES TABLE ===
  doc.fillColor(BRAND.colors.primary.dark)
     .font(BRAND.typography.fontFamily.bold)
     .fontSize(BRAND.typography.fontSize.lg);
  doc.text('RESULTADOS DE EVALUACIÓN', margin, yPos);
  yPos += BRAND.layout.spacing.lg;

  // Table header
  const tableX = margin;
  const headerHeight = 24;

  doc.rect(tableX, yPos, contentWidth, headerHeight)
     .fill(BRAND.colors.primary.dark);

  doc.fillColor(BRAND.colors.neutral.white)
     .font(BRAND.typography.fontFamily.bold)
     .fontSize(BRAND.typography.fontSize.sm);
  doc.text('CRITERIO', tableX + 10, yPos + 8);
  doc.text('PUNTAJE', tableX + contentWidth - 230, yPos + 8, { width: 70, align: 'center' });
  doc.text('MÁXIMO', tableX + contentWidth - 150, yPos + 8, { width: 70, align: 'center' });
  doc.text('ESTADO', tableX + contentWidth - 70, yPos + 8, { width: 60, align: 'center' });
  yPos += headerHeight;

  // Table rows
  const scoreRows = [
    { label: 'Evaluación Documental', score: data.scoreDocumentales, max: 30 },
    { label: 'Evaluación Operativa', score: data.scoreOperativos, max: 40 },
    { label: 'Valor Agregado Ambiental', score: data.scoreValorAgregado, max: 30 },
  ];

  const rowHeight = 22;
  scoreRows.forEach((row, idx) => {
    const rowColor = idx % 2 === 0 ? BRAND.colors.primary.pale : BRAND.colors.neutral.white;
    const percentage = (row.score / row.max) * 100;
    const status = percentage >= 70 ? '✓ APROBADO' : '✗ NO APROBADO';
    const statusColor = percentage >= 70
      ? BRAND.colors.status.success
      : BRAND.colors.status.error;

    doc.rect(tableX, yPos, contentWidth, rowHeight).fill(rowColor);
    doc.strokeColor(BRAND.colors.neutral.gray[300]).lineWidth(0.5);
    doc.rect(tableX, yPos, contentWidth, rowHeight).stroke();

    doc.fillColor(BRAND.colors.neutral.gray[800])
       .font(BRAND.typography.fontFamily.primary)
       .fontSize(BRAND.typography.fontSize.sm);
    doc.text(row.label, tableX + 10, yPos + 7);
    doc.text(row.score.toString(), tableX + contentWidth - 230, yPos + 7, {
      width: 70,
      align: 'center'
    });
    doc.text(row.max.toString(), tableX + contentWidth - 150, yPos + 7, {
      width: 70,
      align: 'center'
    });

    doc.fillColor(statusColor)
       .font(BRAND.typography.fontFamily.bold);
    doc.text(status, tableX + contentWidth - 70, yPos + 7, { width: 60, align: 'center' });

    yPos += rowHeight;
  });

  // Total score row
  const totalPercentage = (data.scoreTotal / 100) * 100;
  doc.rect(tableX, yPos, contentWidth, rowHeight + 2)
     .fill(BRAND.colors.accent.gold);

  doc.fillColor(BRAND.colors.neutral.white)
     .font(BRAND.typography.fontFamily.bold)
     .fontSize(BRAND.typography.fontSize.md);
  doc.text('PUNTAJE TOTAL', tableX + 10, yPos + 8);
  doc.text(data.scoreTotal.toString(), tableX + contentWidth - 230, yPos + 8, {
    width: 70,
    align: 'center'
  });
  doc.text('100', tableX + contentWidth - 150, yPos + 8, { width: 70, align: 'center' });
  doc.text(`${Math.round(totalPercentage)}%`, tableX + contentWidth - 70, yPos + 8, {
    width: 60,
    align: 'center'
  });
  yPos += rowHeight + BRAND.layout.spacing['2xl'];

  // === QR CODE & VERIFICATION ===
  try {
    const qrCodeBuffer = await QRCode.toBuffer(data.qrCode, {
      errorCorrectionLevel: 'H',
      margin: 1,
      width: 100,
    });

    const qrX = margin + 20;
    doc.image(qrCodeBuffer, qrX, yPos, { width: 80, height: 80 });

    // Verification text
    const textX = qrX + 100;
    doc.fillColor(BRAND.colors.primary.dark)
       .font(BRAND.typography.fontFamily.bold)
       .fontSize(BRAND.typography.fontSize.base);
    doc.text('VERIFICACIÓN DIGITAL', textX, yPos);

    doc.fillColor(BRAND.colors.neutral.gray[700])
       .font(BRAND.typography.fontFamily.primary)
       .fontSize(BRAND.typography.fontSize.xs);
    doc.text('Escanea el código QR para verificar\nla autenticidad de este certificado', textX, yPos + 15, {
      width: 200,
      lineGap: 2,
    });

    if (data.blockchainHash) {
      doc.fillColor(BRAND.colors.special.blockchain)
         .fontSize(BRAND.typography.fontSize.xs);
      doc.text(`Blockchain: ${data.blockchainHash.substring(0, 20)}...`, textX, yPos + 45, {
        width: 200,
      });
    }

    if (data.nfcTag) {
      doc.fillColor(BRAND.colors.special.nfc)
         .fontSize(BRAND.typography.fontSize.xs);
      doc.text(`NFC: ${data.nfcTag}`, textX, yPos + 60, { width: 200 });
    }

    yPos += 90;
  } catch (qrErr) {
    console.error('QR generation error:', qrErr);
    yPos += BRAND.layout.spacing.md;
  }

  // === DATES ===
  yPos += BRAND.layout.spacing.md;
  const datesX = margin + 30;
  const datesWidth = contentWidth - 60;

  doc.fillColor(BRAND.colors.neutral.gray[800])
     .font(BRAND.typography.fontFamily.primary)
     .fontSize(BRAND.typography.fontSize.sm);

  const issuedText = `Fecha de emisión: ${format(data.issuedAt, "dd 'de' MMMM 'de' yyyy", { locale: es })}`;
  const expiresText = `Válido hasta: ${format(data.expiresAt, "dd 'de' MMMM 'de' yyyy", { locale: es })}`;

  doc.text(issuedText, datesX, yPos, { align: 'center', width: datesWidth });
  yPos += BRAND.layout.spacing.md;
  doc.text(expiresText, datesX, yPos, { align: 'center', width: datesWidth });
  yPos += BRAND.layout.spacing['2xl'];

  // === SIGNATURES ===
  const sigWidth = (contentWidth - BRAND.layout.spacing['2xl']) / 2;
  const sigX1 = margin;
  const sigX2 = margin + sigWidth + BRAND.layout.spacing['2xl'];

  doc.strokeColor(BRAND.colors.neutral.gray[400]).lineWidth(0.5);
  doc.moveTo(sigX1, yPos).lineTo(sigX1 + sigWidth - 20, yPos).stroke();
  doc.moveTo(sigX2, yPos).lineTo(sigX2 + sigWidth - 20, yPos).stroke();

  yPos += 8;

  doc.fillColor(BRAND.colors.neutral.gray[700])
     .font(BRAND.typography.fontFamily.primary)
     .fontSize(BRAND.typography.fontSize.xs);

  if (data.evaluatorName) {
    doc.text(data.evaluatorName, sigX1, yPos, { width: sigWidth - 20, align: 'center' });
    doc.text('Evaluador Técnico', sigX1, yPos + 10, { width: sigWidth - 20, align: 'center' });
  }

  if (data.auditorName) {
    doc.text(data.auditorName, sigX2, yPos, { width: sigWidth - 20, align: 'center' });
    doc.text('Auditor Certificado', sigX2, yPos + 10, { width: sigWidth - 20, align: 'center' });
  }

  // === FOOTER ===
  drawBrandedFooter(doc, {
    showContact: true,
    showLegal: true,
    pageNumber: 1,
    totalPages: 1,
  });
}

export default generateEnhancedREPCertificate;

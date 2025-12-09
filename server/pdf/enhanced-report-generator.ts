/**
 * Enhanced Report Generator
 * Professional report templates for ESG, evaluations, and analytics
 */

import PDFDocument from "pdfkit";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import BRAND, { drawBrandedHeader, drawBrandedFooter, getLogoPath } from "./branding";

export interface ReportData {
  // Report metadata
  title: string;
  subtitle?: string;
  reportType: 'esg' | 'evaluation' | 'audit' | 'compliance' | 'analytics';
  reportDate: Date;
  reportPeriod?: { start: Date; end: Date };
  reportCode?: string;

  // Entity info
  entityName: string;
  entityRut?: string;
  entityAddress?: string;

  // Sections - flexible content structure
  sections: ReportSection[];

  // Prepared by
  preparedBy?: string;
  reviewedBy?: string;
  approvedBy?: string;

  // Additional metadata
  confidential?: boolean;
  version?: string;
}

export interface ReportSection {
  title: string;
  subtitle?: string;
  content: ReportContent[];
}

export type ReportContent =
  | { type: 'text'; text: string; style?: 'normal' | 'bold' | 'italic' }
  | { type: 'heading'; text: string; level: 1 | 2 | 3 | 4 }
  | { type: 'list'; items: string[]; ordered?: boolean }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'metrics'; metrics: Array<{ label: string; value: string | number; unit?: string; trend?: 'up' | 'down' | 'stable' }> }
  | { type: 'spacer'; height: number };

/**
 * Generate a professional report with multi-page support
 */
export async function generateEnhancedReport(data: ReportData): Promise<Buffer> {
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

    renderReport(doc, data)
      .then(() => {
        // Add page numbers to all pages
        const pages = doc.bufferedPageRange();
        for (let i = 0; i < pages.count; i++) {
          doc.switchToPage(i);
          drawBrandedFooter(doc, {
            showContact: true,
            showLegal: false,
            pageNumber: i + 1,
            totalPages: pages.count,
          });
        }
        doc.end();
      })
      .catch(reject);
  });
}

async function renderReport(doc: any, data: ReportData): Promise<void> {
  const { width: pageWidth, height: pageHeight } = doc.page;
  const margin = BRAND.layout.page.margin.left;
  const contentWidth = pageWidth - 2 * margin;
  const maxY = pageHeight - BRAND.layout.page.margin.bottom - BRAND.templates.report.footerHeight;

  let yPos = BRAND.layout.page.margin.top;

  // === COVER PAGE ===
  renderCoverPage(doc, data);

  // Move to next page for content
  doc.addPage();
  yPos = BRAND.layout.page.margin.top;

  // === HEADER ===
  yPos = drawBrandedHeader(doc, yPos, {
    showLogo: true,
    showSubtitle: false,
    logoWidth: 120,
  });

  // === DOCUMENT INFO BAR ===
  doc.rect(margin, yPos, contentWidth, 60).fill(BRAND.colors.primary.pale);
  doc.strokeColor(BRAND.colors.primary.light).lineWidth(0.5);
  doc.rect(margin, yPos, contentWidth, 60).stroke();

  doc.fillColor(BRAND.colors.primary.dark)
     .font(BRAND.typography.fontFamily.bold)
     .fontSize(BRAND.typography.fontSize.lg);
  doc.text(data.entityName, margin + 15, yPos + 10, { width: contentWidth - 30 });

  doc.fillColor(BRAND.colors.neutral.gray[700])
     .font(BRAND.typography.fontFamily.primary)
     .fontSize(BRAND.typography.fontSize.sm);

  let infoY = yPos + 28;
  if (data.entityRut) {
    doc.text(`RUT: ${data.entityRut}`, margin + 15, infoY);
    infoY += 12;
  }
  if (data.reportPeriod) {
    const periodText = `Período: ${format(data.reportPeriod.start, 'dd/MM/yyyy', { locale: es })} - ${format(data.reportPeriod.end, 'dd/MM/yyyy', { locale: es })}`;
    doc.text(periodText, margin + 15, infoY);
  }

  yPos += 75;

  // === RENDER SECTIONS ===
  for (const section of data.sections) {
    // Check if we need a new page
    if (yPos > maxY - 100) {
      doc.addPage();
      yPos = BRAND.layout.page.margin.top + 20;
    }

    // Section title
    doc.fillColor(BRAND.colors.primary.dark)
       .font(BRAND.typography.fontFamily.bold)
       .fontSize(BRAND.typography.fontSize['2xl']);
    doc.text(section.title, margin, yPos, { width: contentWidth });
    yPos += BRAND.layout.spacing.xl;

    if (section.subtitle) {
      doc.fillColor(BRAND.colors.neutral.gray[600])
         .font(BRAND.typography.fontFamily.primary)
         .fontSize(BRAND.typography.fontSize.md);
      doc.text(section.subtitle, margin, yPos, { width: contentWidth });
      yPos += BRAND.layout.spacing.lg;
    }

    // Render content items
    for (const content of section.content) {
      // Check if we need a new page
      if (yPos > maxY - 80) {
        doc.addPage();
        yPos = BRAND.layout.page.margin.top + 20;
      }

      yPos = await renderContent(doc, content, margin, yPos, contentWidth, maxY);
    }

    yPos += BRAND.layout.spacing['2xl'];
  }

  // === SIGNATURES (on last page) ===
  if (data.preparedBy || data.reviewedBy || data.approvedBy) {
    // Ensure we're on the last page with enough space
    if (yPos > maxY - 100) {
      doc.addPage();
      yPos = BRAND.layout.page.margin.top + 20;
    }

    yPos = maxY - 80;

    const sigCount = [data.preparedBy, data.reviewedBy, data.approvedBy].filter(Boolean).length;
    const sigWidth = (contentWidth - BRAND.layout.spacing.xl * (sigCount - 1)) / sigCount;
    let sigX = margin;

    if (data.preparedBy) {
      renderSignature(doc, data.preparedBy, 'Preparado por', sigX, yPos, sigWidth);
      sigX += sigWidth + BRAND.layout.spacing.xl;
    }

    if (data.reviewedBy) {
      renderSignature(doc, data.reviewedBy, 'Revisado por', sigX, yPos, sigWidth);
      sigX += sigWidth + BRAND.layout.spacing.xl;
    }

    if (data.approvedBy) {
      renderSignature(doc, data.approvedBy, 'Aprobado por', sigX, yPos, sigWidth);
    }
  }
}

function renderCoverPage(doc: any, data: ReportData): void {
  const { width: pageWidth, height: pageHeight } = doc.page;
  const margin = BRAND.layout.page.margin.left;

  // Background accent
  doc.rect(0, 0, pageWidth, 200).fill(BRAND.colors.primary.dark);

  let yPos = 80;

  // Logo (white version if available)
  const logoPath = getLogoPath();
  if (logoPath) {
    doc.image(logoPath, pageWidth / 2 - 100, yPos, { width: 200 });
    yPos += 90;
  } else {
    doc.fillColor(BRAND.colors.neutral.white)
       .font(BRAND.typography.fontFamily.bold)
       .fontSize(BRAND.typography.fontSize['4xl']);
    doc.text(BRAND.text.systemName.short, 0, yPos, { align: 'center', width: pageWidth });
    yPos += 40;
  }

  // Report type badge
  doc.fillColor(BRAND.colors.neutral.white)
     .font(BRAND.typography.fontFamily.primary)
     .fontSize(BRAND.typography.fontSize.sm);
  doc.text(data.reportType.toUpperCase(), 0, yPos, { align: 'center', width: pageWidth });
  yPos += 80;

  // Main title
  doc.fillColor(BRAND.colors.primary.dark)
     .font(BRAND.typography.fontFamily.bold)
     .fontSize(BRAND.typography.fontSize['6xl']);
  doc.text(data.title, margin + 40, yPos, {
    width: pageWidth - 2 * margin - 80,
    align: 'center',
    lineGap: 10,
  });
  yPos += 120;

  // Subtitle
  if (data.subtitle) {
    doc.fillColor(BRAND.colors.neutral.gray[700])
       .font(BRAND.typography.fontFamily.primary)
       .fontSize(BRAND.typography.fontSize.xl);
    doc.text(data.subtitle, margin + 60, yPos, {
      width: pageWidth - 2 * margin - 120,
      align: 'center',
      lineGap: 5,
    });
    yPos += 60;
  }

  // Entity name box
  yPos += 40;
  const boxWidth = 400;
  const boxX = (pageWidth - boxWidth) / 2;
  doc.rect(boxX, yPos, boxWidth, 50).fill(BRAND.colors.primary.pale);
  doc.strokeColor(BRAND.colors.primary.main).lineWidth(1);
  doc.rect(boxX, yPos, boxWidth, 50).stroke();

  doc.fillColor(BRAND.colors.primary.dark)
     .font(BRAND.typography.fontFamily.bold)
     .fontSize(BRAND.typography.fontSize.lg);
  doc.text(data.entityName, 0, yPos + 18, { align: 'center', width: pageWidth });

  // Date and code
  yPos += 80;
  doc.fillColor(BRAND.colors.neutral.gray[600])
     .font(BRAND.typography.fontFamily.primary)
     .fontSize(BRAND.typography.fontSize.md);
  const dateText = format(data.reportDate, "dd 'de' MMMM 'de' yyyy", { locale: es });
  doc.text(dateText, 0, yPos, { align: 'center', width: pageWidth });

  if (data.reportCode) {
    yPos += 15;
    doc.text(`Código: ${data.reportCode}`, 0, yPos, { align: 'center', width: pageWidth });
  }

  // Confidential watermark
  if (data.confidential) {
    doc.fillColor(BRAND.colors.status.warning)
       .font(BRAND.typography.fontFamily.bold)
       .fontSize(BRAND.typography.fontSize.sm);
    doc.text('⚠ CONFIDENCIAL', 0, pageHeight - 60, { align: 'center', width: pageWidth });
  }
}

async function renderContent(
  doc: any,
  content: ReportContent,
  x: number,
  yPos: number,
  width: number,
  maxY: number
): Promise<number> {
  switch (content.type) {
    case 'text':
      doc.fillColor(BRAND.colors.neutral.gray[800])
         .font(content.style === 'bold' ? BRAND.typography.fontFamily.bold : BRAND.typography.fontFamily.primary)
         .fontSize(BRAND.typography.fontSize.base);
      doc.text(content.text, x, yPos, { width, lineGap: 4, align: 'justify' });
      return yPos + doc.heightOfString(content.text, { width, lineGap: 4 }) + BRAND.layout.spacing.md;

    case 'heading':
      const sizes = {
        1: BRAND.typography.fontSize['4xl'],
        2: BRAND.typography.fontSize['2xl'],
        3: BRAND.typography.fontSize.xl,
        4: BRAND.typography.fontSize.lg,
      };
      doc.fillColor(BRAND.colors.primary.dark)
         .font(BRAND.typography.fontFamily.bold)
         .fontSize(sizes[content.level]);
      doc.text(content.text, x, yPos, { width });
      return yPos + sizes[content.level] + BRAND.layout.spacing.lg;

    case 'list':
      doc.fillColor(BRAND.colors.neutral.gray[800])
         .font(BRAND.typography.fontFamily.primary)
         .fontSize(BRAND.typography.fontSize.base);
      content.items.forEach((item, idx) => {
        const bullet = content.ordered ? `${idx + 1}.` : '•';
        doc.text(`${bullet} ${item}`, x + 10, yPos, { width: width - 10, lineGap: 3 });
        yPos += doc.heightOfString(item, { width: width - 10 }) + 8;
      });
      return yPos + BRAND.layout.spacing.sm;

    case 'metrics':
      const metricsPerRow = Math.min(content.metrics.length, 4);
      const metricWidth = (width - BRAND.layout.spacing.md * (metricsPerRow - 1)) / metricsPerRow;
      let metricX = x;

      content.metrics.forEach((metric, idx) => {
        if (idx > 0 && idx % metricsPerRow === 0) {
          metricX = x;
          yPos += 80;
        }

        // Metric box
        doc.rect(metricX, yPos, metricWidth, 70).fill(BRAND.colors.primary.pale);
        doc.strokeColor(BRAND.colors.primary.light).lineWidth(0.5);
        doc.rect(metricX, yPos, metricWidth, 70).stroke();

        // Label
        doc.fillColor(BRAND.colors.neutral.gray[700])
           .font(BRAND.typography.fontFamily.primary)
           .fontSize(BRAND.typography.fontSize.xs);
        doc.text(metric.label, metricX + 10, yPos + 10, {
          width: metricWidth - 20,
          align: 'center',
        });

        // Value
        doc.fillColor(BRAND.colors.primary.dark)
           .font(BRAND.typography.fontFamily.bold)
           .fontSize(BRAND.typography.fontSize['3xl']);
        const valueText = `${metric.value}${metric.unit || ''}`;
        doc.text(valueText, metricX + 10, yPos + 30, {
          width: metricWidth - 20,
          align: 'center',
        });

        metricX += metricWidth + BRAND.layout.spacing.md;
      });

      return yPos + 80 + BRAND.layout.spacing.lg;

    case 'spacer':
      return yPos + content.height;

    default:
      return yPos;
  }
}

function renderSignature(
  doc: any,
  name: string,
  role: string,
  x: number,
  y: number,
  width: number
): void {
  // Signature line
  doc.strokeColor(BRAND.colors.neutral.gray[400]).lineWidth(0.5);
  doc.moveTo(x, y).lineTo(x + width - 10, y).stroke();

  // Name and role
  doc.fillColor(BRAND.colors.neutral.gray[800])
     .font(BRAND.typography.fontFamily.primary)
     .fontSize(BRAND.typography.fontSize.xs);
  doc.text(name, x, y + 8, { width: width - 10, align: 'center' });
  doc.text(role, x, y + 20, { width: width - 10, align: 'center' });
}

export default generateEnhancedReport;

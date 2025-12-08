import PDFDocument from "pdfkit";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { ESGMetrics } from "../calculators/esg-calculator";
import type { DigitalSignature } from "../services/firmaGobService";

export interface ESGReportData {
  providerName: string;
  providerRut: string;
  reportPeriod: string;
  generatedDate: Date;
  certifications: Array<{ code: string; material: string; weight: string; recyclability: number; }>;
  esgMetrics: ESGMetrics;
  copperMarkCompliance: { score: number; status: "Approved" | "Conditional" | "Not Approved"; validUntil: Date; };
  blockchainHash: string;
  sdgAlignment: Array<{ goal: string; description: string; indicator: string; }>;
  digitalSignature?: DigitalSignature | null;
}

/**
 * Generate comprehensive ESG Report with Copper Mark compliance
 * Professional design aligned with international standards
 */
export async function generateESGReport(data: ESGReportData): Promise<Buffer> {
  const doc = new PDFDocument({
    layout: "portrait",
    size: "LETTER",
    margins: { top: 40, bottom: 40, left: 50, right: 50 },
  });

  const chunks: Buffer[] = [];
  
  return new Promise((resolve, reject) => {
    let settled = false;
    
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => { if (!settled) { settled = true; resolve(Buffer.concat(chunks)); } });
    doc.on("error", (err) => { if (!settled) { settled = true; reject(err); } });

    try {
      const pageWidth = doc.page.width;
      const pageHeight = doc.page.height;
      const margin = 50;
      const contentWidth = pageWidth - 2 * margin;
      let yPos = 0;

      // COLORS
      const colors = {
        primary: '#166534',      // Green primary
        secondary: '#22c55e',    // Light green
        accent: '#c9a227',       // Gold
        navy: '#1a365d',         // Navy for contrast
        text: '#2d3748',
        muted: '#718096',
        lightBg: '#f0fdf4',      // Light green bg
        white: '#ffffff',
        error: '#dc2626',
        warning: '#f59e0b',
      };

      // HEADER
      doc.rect(0, 0, pageWidth, 90).fill(colors.primary);
      
      // Gold accent line
      doc.rect(0, 85, pageWidth, 5).fill(colors.accent);
      
      doc.fillColor(colors.white).font('Helvetica-Bold').fontSize(22);
      doc.text('INFORME ESG', margin, 20, { width: contentWidth });
      doc.fontSize(14).font('Helvetica');
      doc.text('Huella de Carbono y Cumplimiento Copper Mark', margin, 48);
      doc.fontSize(10);
      doc.text('SICREP - Sistema Integral de Certificación REP', margin, 68);
      yPos = 110;

      // REPORT INFO
      doc.rect(margin, yPos, contentWidth, 55).fill(colors.lightBg);
      doc.strokeColor(colors.primary).lineWidth(2);
      doc.moveTo(margin, yPos).lineTo(margin, yPos + 55).stroke();
      
      doc.fillColor(colors.primary).font('Helvetica-Bold').fontSize(11);
      doc.text('INFORMACIÓN DEL INFORME', margin + 15, yPos + 10);
      doc.fillColor(colors.text).font('Helvetica').fontSize(9);
      doc.text(`Proveedor: ${data.providerName}`, margin + 15, yPos + 26);
      doc.text(`RUT: ${data.providerRut}`, margin + 280, yPos + 26);
      doc.text(`Período: ${data.reportPeriod}`, margin + 15, yPos + 40);
      doc.text(`Generado: ${format(data.generatedDate, "dd 'de' MMMM 'de' yyyy", { locale: es })}`, margin + 280, yPos + 40);
      yPos += 70;

      // COPPER MARK STATUS BOX
      const statusColor = data.copperMarkCompliance.status === "Approved" ? colors.primary : 
                          data.copperMarkCompliance.status === "Conditional" ? colors.warning : colors.error;
      
      doc.rect(margin, yPos, contentWidth, 50).fill(statusColor);
      doc.fillColor(colors.white).font('Helvetica-Bold').fontSize(12);
      doc.text('COPPER MARK COMPLIANCE', margin + 15, yPos + 10);
      doc.fontSize(18);
      doc.text(data.copperMarkCompliance.status.toUpperCase(), margin + 15, yPos + 28);
      doc.font('Helvetica').fontSize(10);
      doc.text(`Score: ${data.copperMarkCompliance.score.toFixed(1)}/100`, margin + 280, yPos + 15);
      doc.text(`Válido hasta: ${format(data.copperMarkCompliance.validUntil, "dd/MM/yyyy")}`, margin + 280, yPos + 32);
      yPos += 65;

      // ESG METRICS - 4 BOXES
      doc.fillColor(colors.primary).font('Helvetica-Bold').fontSize(12);
      doc.text('MÉTRICAS AMBIENTALES', margin, yPos);
      yPos += 20;

      const boxWidth = (contentWidth - 30) / 4;
      const metrics = [
        { label: 'Emisiones CO2', value: `${data.esgMetrics.absoluteEmissions.toFixed(1)}`, unit: 'kg CO2e', color: colors.error },
        { label: 'CO2 Evitado', value: `${data.esgMetrics.avoidedEmissions.toFixed(1)}`, unit: 'kg', color: colors.primary },
        { label: 'Agua Ahorrada', value: `${(data.esgMetrics.waterSaved / 1000).toFixed(1)}`, unit: 'm³', color: '#0077b6' },
        { label: 'Energía Ahorrada', value: `${data.esgMetrics.energySaved.toFixed(1)}`, unit: 'kWh', color: '#f59e0b' },
      ];

      metrics.forEach((m, idx) => {
        const x = margin + idx * (boxWidth + 10);
        doc.rect(x, yPos, boxWidth, 60).fill('#f8fafc');
        doc.strokeColor(m.color).lineWidth(3);
        doc.moveTo(x, yPos).lineTo(x, yPos + 60).stroke();
        
        doc.fillColor(colors.muted).font('Helvetica').fontSize(8);
        doc.text(m.label, x + 10, yPos + 8, { width: boxWidth - 20 });
        doc.fillColor(m.color).font('Helvetica-Bold').fontSize(16);
        doc.text(m.value, x + 10, yPos + 24);
        doc.fillColor(colors.muted).font('Helvetica').fontSize(8);
        doc.text(m.unit, x + 10, yPos + 45);
      });
      yPos += 75;

      // CARBON REDUCTION BAR
      doc.fillColor(colors.primary).font('Helvetica-Bold').fontSize(10);
      doc.text('Reducción de Carbono', margin, yPos);
      yPos += 15;
      
      const reduction = data.esgMetrics.carbonReductionPercent;
      doc.rect(margin, yPos, contentWidth, 20).fill('#e2e8f0');
      const barWidth = Math.min(reduction, 100) / 100 * contentWidth;
      doc.rect(margin, yPos, barWidth, 20).fill(reduction >= 50 ? colors.primary : colors.warning);
      doc.fillColor(colors.white).font('Helvetica-Bold').fontSize(10);
      doc.text(`${reduction.toFixed(1)}%`, margin + barWidth / 2 - 15, yPos + 5);
      yPos += 35;

      // MATERIAL BREAKDOWN TABLE
      doc.fillColor(colors.primary).font('Helvetica-Bold').fontSize(11);
      doc.text('DESGLOSE POR MATERIAL', margin, yPos);
      yPos += 18;

      // Table header
      doc.rect(margin, yPos, contentWidth, 20).fill(colors.primary);
      doc.fillColor(colors.white).font('Helvetica-Bold').fontSize(8);
      const cols = [
        { label: 'Material', x: margin + 10, w: 120 },
        { label: 'Peso (kg)', x: margin + 140, w: 60 },
        { label: 'CO2 (kg)', x: margin + 210, w: 60 },
        { label: 'Agua (L)', x: margin + 280, w: 70 },
        { label: 'Energía (kWh)', x: margin + 360, w: 80 },
      ];
      cols.forEach(c => doc.text(c.label, c.x, yPos + 6));
      yPos += 20;

      // Table rows
      doc.fillColor(colors.text).font('Helvetica').fontSize(8);
      data.esgMetrics.details.materialBreakdown.slice(0, 6).forEach((mat, idx) => {
        const rowBg = idx % 2 === 0 ? colors.lightBg : colors.white;
        doc.rect(margin, yPos, contentWidth, 16).fill(rowBg);
        doc.fillColor(colors.text);
        doc.text(mat.material.substring(0, 18), cols[0].x, yPos + 4);
        doc.text(mat.weight.toFixed(2), cols[1].x, yPos + 4);
        doc.text(mat.co2Impact.toFixed(2), cols[2].x, yPos + 4);
        doc.text(mat.waterImpact.toLocaleString(), cols[3].x, yPos + 4);
        doc.text(mat.energyImpact.toFixed(2), cols[4].x, yPos + 4);
        yPos += 16;
      });
      yPos += 15;

      // SDG ALIGNMENT
      if (data.sdgAlignment && data.sdgAlignment.length > 0) {
        doc.fillColor(colors.primary).font('Helvetica-Bold').fontSize(10);
        doc.text('ALINEACIÓN CON ODS', margin, yPos);
        yPos += 15;
        doc.fillColor(colors.text).font('Helvetica').fontSize(8);
        data.sdgAlignment.slice(0, 3).forEach(ods => {
          doc.text(`• ${ods.goal}: ${ods.description}`, margin, yPos, { width: contentWidth });
          yPos += 12;
        });
        yPos += 10;
      }

      // METHODOLOGY (compact)
      doc.fillColor(colors.muted).font('Helvetica-Bold').fontSize(9);
      doc.text('Metodología', margin, yPos);
      yPos += 12;
      doc.font('Helvetica').fontSize(7);
      doc.text(`Fórmula: ${data.esgMetrics.details.calculations.formula}`, margin, yPos, { width: contentWidth });
      yPos += 20;

      // BLOCKCHAIN
      doc.fillColor(colors.navy).font('Helvetica-Bold').fontSize(9);
      doc.text('Trazabilidad Blockchain', margin, yPos);
      yPos += 12;
      doc.fillColor(colors.muted).font('Helvetica').fontSize(7);
      doc.text(`Hash: ${data.blockchainHash}`, margin, yPos);
      yPos += 10;
      
      if (data.digitalSignature) {
        doc.text(`Firma Digital: ${data.digitalSignature.signature.substring(0, 50)}...`, margin, yPos);
        yPos += 10;
        doc.text(`Firmado por ${data.digitalSignature.signedBy} el ${format(data.digitalSignature.signedAt, "dd/MM/yyyy HH:mm")}`, margin, yPos);
      }

      // FOOTER
      const footerY = pageHeight - 50;
      doc.strokeColor(colors.accent).lineWidth(1);
      doc.moveTo(margin, footerY).lineTo(pageWidth - margin, footerY).stroke();
      doc.fillColor(colors.muted).fontSize(7).font('Helvetica');
      doc.text('Este informe ESG es generado automáticamente por SICREP bajo estándares Copper Mark y Ley 20.920.', margin, footerY + 10, { width: contentWidth, align: 'center' });
      doc.text(`Generado el ${format(new Date(), "dd/MM/yyyy HH:mm")} | Verificación: ${data.blockchainHash.substring(0, 20)}...`, margin, footerY + 22, { width: contentWidth, align: 'center' });

      doc.end();
    } catch (err) {
      doc.end();
      if (!settled) { settled = true; reject(err); }
    }
  });
}

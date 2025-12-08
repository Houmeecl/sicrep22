/**
 * Generador de Sello/Adhesivo SICREP en PDF
 * Para impresión profesional en diferentes tamaños
 */

import PDFDocument from "pdfkit";
import QRCode from "qrcode";

export interface SealData {
  certificationCode: string;
  providerName: string;
  providerRut: string;
  nfcTag?: string;
  qrCode?: string;
  blockchainHash?: string;
  issuedAt: Date;
  expiresAt: Date;
  scoreTotal: number;
  status: string;
  materialType?: string;
  recyclability?: number;
}

export type SealSize = "small" | "medium" | "large";

const SIZES = {
  small: { width: 141.7, height: 198.4 }, // 5x7 cm in points (72 DPI)
  medium: { width: 283.5, height: 396.9 }, // 10x14 cm
  large: { width: 425.2, height: 595.3 }, // 15x21 cm (A5)
};

export async function generateSicrepSeal(
  sealData: SealData,
  size: SealSize = "medium"
): Promise<Buffer> {
  return new Promise(async (resolve, reject) => {
    try {
      const dimensions = SIZES[size];
      const doc = new PDFDocument({
        size: [dimensions.width, dimensions.height],
        margins: {
          top: 20,
          bottom: 20,
          left: 20,
          right: 20,
        },
      });

      const buffers: Buffer[] = [];
      doc.on("data", buffers.push.bind(buffers));
      doc.on("end", () => {
        const pdfBuffer = Buffer.concat(buffers);
        resolve(pdfBuffer);
      });

      // Generate QR Code
      const qrCodeDataUrl = await QRCode.toDataURL(
        `${process.env.APP_URL || "https://sicrep.cl"}/validate/${
          sealData.qrCode || sealData.certificationCode
        }`,
        {
          errorCorrectionLevel: "H",
          type: "image/png",
          width: 300,
          margin: 1,
        }
      );

      // Extract base64 data
      const qrCodeBase64 = qrCodeDataUrl.split(",")[1];
      const qrCodeBuffer = Buffer.from(qrCodeBase64, "base64");

      // Calculate responsive sizes based on seal size
      const scale = size === "small" ? 0.5 : size === "medium" ? 1 : 1.5;
      const padding = 15 * scale;
      let currentY = padding;

      // Header with gradient background (simulated with rectangles)
      const headerHeight = 50 * scale;
      doc
        .rect(padding, currentY, dimensions.width - padding * 2, headerHeight)
        .fill("#1e40af");

      // SICREP Logo Text
      doc
        .fontSize(20 * scale)
        .font("Helvetica-Bold")
        .fillColor("#ffffff")
        .text(
          "SICREP",
          padding,
          currentY + headerHeight * 0.25,
          {
            width: dimensions.width - padding * 2,
            align: "center",
          }
        );

      // Subtitle
      doc
        .fontSize(8 * scale)
        .font("Helvetica")
        .text(
          "Sistema de Certificación REP",
          padding,
          currentY + headerHeight * 0.6,
          {
            width: dimensions.width - padding * 2,
            align: "center",
          }
        );

      currentY += headerHeight + padding * 1.5;

      // Status Badge
      const badgeColor = sealData.scoreTotal >= 85 ? "#22c55e" : sealData.scoreTotal >= 70 ? "#3b82f6" : "#f59e0b";
      const badgeWidth = dimensions.width * 0.6;
      const badgeHeight = 20 * scale;
      const badgeX = (dimensions.width - badgeWidth) / 2;

      doc
        .roundedRect(badgeX, currentY, badgeWidth, badgeHeight, 5 * scale)
        .fill(badgeColor);

      doc
        .fontSize(10 * scale)
        .font("Helvetica-Bold")
        .fillColor("#ffffff")
        .text(
          sealData.status.toUpperCase(),
          badgeX,
          currentY + badgeHeight * 0.3,
          {
            width: badgeWidth,
            align: "center",
          }
        );

      currentY += badgeHeight + padding * 1.5;

      // Certification Title
      doc
        .fontSize(10 * scale)
        .font("Helvetica-Bold")
        .fillColor("#0f172a")
        .text("CERTIFICADO REP", padding, currentY, {
          width: dimensions.width - padding * 2,
          align: "center",
        });

      currentY += 15 * scale;

      // Certification Code
      doc
        .fontSize(14 * scale)
        .font("Courier-Bold")
        .fillColor("#1e40af")
        .text(sealData.certificationCode, padding, currentY, {
          width: dimensions.width - padding * 2,
          align: "center",
        });

      currentY += 20 * scale;

      // Provider Name (with text wrapping)
      doc
        .fontSize(9 * scale)
        .font("Helvetica")
        .fillColor("#475569")
        .text(sealData.providerName, padding * 2, currentY, {
          width: dimensions.width - padding * 4,
          align: "center",
          lineGap: 3 * scale,
        });

      currentY += 25 * scale;

      // QR Code
      const qrSize = dimensions.width * 0.35;
      const qrX = (dimensions.width - qrSize) / 2;

      doc.image(qrCodeBuffer, qrX, currentY, {
        width: qrSize,
        height: qrSize,
      });

      // QR Border
      doc
        .rect(qrX, currentY, qrSize, qrSize)
        .stroke("#0f172a");

      currentY += qrSize + padding * 1.5;

      // Score
      if (sealData.scoreTotal > 0) {
        doc
          .fontSize(7 * scale)
          .font("Helvetica")
          .fillColor("#0f172a")
          .text("PUNTAJE DE CUMPLIMIENTO", padding, currentY, {
            width: dimensions.width - padding * 2,
            align: "center",
          });

        currentY += 12 * scale;

        doc
          .fontSize(18 * scale)
          .font("Helvetica-Bold")
          .fillColor(badgeColor)
          .text(`${sealData.scoreTotal}/100`, padding, currentY, {
            width: dimensions.width - padding * 2,
            align: "center",
          });

        currentY += 22 * scale;
      }

      // Dates
      doc
        .fontSize(7 * scale)
        .font("Helvetica")
        .fillColor("#64748b");

      if (sealData.issuedAt) {
        doc.text(
          `Emitido: ${sealData.issuedAt.toLocaleDateString("es-CL")}`,
          padding,
          currentY,
          {
            width: dimensions.width - padding * 2,
            align: "center",
          }
        );
        currentY += 10 * scale;
      }

      if (sealData.expiresAt) {
        doc.text(
          `Válido hasta: ${sealData.expiresAt.toLocaleDateString("es-CL")}`,
          padding,
          currentY,
          {
            width: dimensions.width - padding * 2,
            align: "center",
          }
        );
        currentY += 10 * scale;
      }

      // NFC Tag
      if (sealData.nfcTag) {
        currentY += 5 * scale;
        doc
          .fontSize(6 * scale)
          .font("Courier")
          .fillColor("#475569")
          .text(`NFC: ${sealData.nfcTag}`, padding, currentY, {
            width: dimensions.width - padding * 2,
            align: "center",
          });
      }

      // Footer
      const footerY = dimensions.height - padding * 4;
      doc
        .fontSize(6 * scale)
        .font("Helvetica")
        .fillColor("#94a3b8")
        .text("Certificación oficial Ley REP 20.920", padding, footerY, {
          width: dimensions.width - padding * 2,
          align: "center",
        });

      doc.text("www.sicrep.cl", padding, footerY + 8 * scale, {
        width: dimensions.width - padding * 2,
        align: "center",
      });

      doc
        .fontSize(5 * scale)
        .font("Helvetica-Oblique")
        .text(
          "Escanee el código QR para verificar autenticidad",
          padding,
          footerY + 16 * scale,
          {
            width: dimensions.width - padding * 2,
            align: "center",
          }
        );

      // Blockchain hash (optional watermark at bottom)
      if (sealData.blockchainHash) {
        doc
          .fontSize(4 * scale)
          .font("Courier")
          .fillColor("#d1d5db")
          .text(
            sealData.blockchainHash.substring(0, 32) + "...",
            padding,
            footerY + 24 * scale,
            {
              width: dimensions.width - padding * 2,
              align: "center",
            }
          );
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Generate a sheet of multiple seals for batch printing
 */
export async function generateSealSheet(
  seals: SealData[],
  sealsPerRow: number = 2,
  sealSize: SealSize = "small"
): Promise<Buffer> {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        layout: "portrait",
        margins: { top: 20, bottom: 20, left: 20, right: 20 },
      });

      const buffers: Buffer[] = [];
      doc.on("data", buffers.push.bind(buffers));
      doc.on("end", () => {
        const pdfBuffer = Buffer.concat(buffers);
        resolve(pdfBuffer);
      });

      const sealDimensions = SIZES[sealSize];
      const spacing = 10;
      let currentX = 20;
      let currentY = 20;
      let sealCount = 0;

      for (const sealData of seals) {
        // Generate individual seal
        const sealBuffer = await generateSicrepSeal(sealData, sealSize);

        // Place seal on sheet (simplified - in production would use proper PDF composition)
        // This is a placeholder - actual implementation would require proper PDF merging

        sealCount++;
        currentX += sealDimensions.width + spacing;

        if (sealCount % sealsPerRow === 0) {
          currentX = 20;
          currentY += sealDimensions.height + spacing;

          // New page if needed
          if (currentY + sealDimensions.height > 800) {
            doc.addPage();
            currentY = 20;
          }
        }
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

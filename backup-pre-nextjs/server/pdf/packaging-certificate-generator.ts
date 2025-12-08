/**
 * Generador de Certificado de Embalaje REP
 * Genera certificado PDF con datos ambientales y trazabilidad
 */

import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import type { DigitalSignature } from "./services/firmaGobService";

export interface PackagingCertificateData {
  shipmentCode: string;
  providerName: string;
  providerRut: string;
  clientName: string;
  clientRut?: string;

  // Métricas de embalaje
  totalWeightGr: number;
  recyclableWeightGr: number;
  recyclabilityPercent: number;
  recyclabilityLevel: string;

  // Componentes
  components: Array<{
    material: string;
    description: string;
    unitWeightGr: number;
    quantity: number;
    totalWeightGr: number;
    isRecyclable: boolean;
  }>;

  // Datos ambientales
  carbonFootprint?: number; // kg CO2e
  waterUsage?: number; // litros
  energyUsage?: number; // kWh
  recyclabilityScore?: number; // 0-100

  // Trazabilidad
  qrCode: string;
  nfcTag?: string;
  blockchainHash: string;

  // Fechas
  certifiedAt: Date;
  deliveredAt?: Date;

  // Certificador
  certifiedBy?: string;
  digitalSignature?: DigitalSignature | null;
  sdgAlignment?: string[];
}

export async function generatePackagingCertificate(
  data: PackagingCertificateData
): Promise<Buffer> {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margins: { top: 50, bottom: 50, left: 50, right: 50 },
      });

      const buffers: Buffer[] = [];
      doc.on("data", buffers.push.bind(buffers));
      doc.on("end", () => {
        const pdfBuffer = Buffer.concat(buffers);
        resolve(pdfBuffer);
      });

      // Generate QR Code
      const qrCodeDataUrl = await QRCode.toDataURL(
        `${process.env.APP_URL || "https://sicrep.cl"}/validate/${data.qrCode}`,
        {
          errorCorrectionLevel: "H",
          type: "image/png",
          width: 200,
          margin: 1,
        }
      );
      const qrCodeBase64 = qrCodeDataUrl.split(",")[1];
      const qrCodeBuffer = Buffer.from(qrCodeBase64, "base64");

      let currentY = 50;

      // Header with logo area
      doc
        .rect(50, currentY, 495, 80)
        .fill("#1e40af");

      doc
        .fontSize(28)
        .font("Helvetica-Bold")
        .fillColor("#ffffff")
        .text("CERTIFICADO REP", 50, currentY + 20, {
          width: 495,
          align: "center",
        });

      doc
        .fontSize(12)
        .font("Helvetica")
        .text("Sistema de Certificación de Embalajes", 50, currentY + 55, {
          width: 495,
          align: "center",
        });

      currentY += 100;

      // Shipment code prominent display
      doc
        .fontSize(10)
        .font("Helvetica")
        .fillColor("#64748b")
        .text("CÓDIGO DE DESPACHO", 50, currentY, {
          width: 495,
          align: "center",
        });

      currentY += 15;

      doc
        .fontSize(20)
        .font("Courier-Bold")
        .fillColor("#1e40af")
        .text(data.shipmentCode, 50, currentY, {
          width: 495,
          align: "center",
        });

      currentY += 35;

      // Provider and Client information in two columns
      const leftCol = 50;
      const rightCol = 300;

      doc
        .fontSize(10)
        .font("Helvetica-Bold")
        .fillColor("#0f172a")
        .text("PROVEEDOR", leftCol, currentY);

      doc
        .font("Helvetica-Bold")
        .text("CLIENTE", rightCol, currentY);

      currentY += 20;

      doc
        .fontSize(9)
        .font("Helvetica")
        .fillColor("#475569")
        .text(data.providerName, leftCol, currentY, { width: 230 });

      doc.text(data.clientName, rightCol, currentY, { width: 230 });

      currentY += 15;

      doc
        .fontSize(8)
        .fillColor("#64748b")
        .text(`RUT: ${data.providerRut}`, leftCol, currentY);

      if (data.clientRut) {
        doc.text(`RUT: ${data.clientRut}`, rightCol, currentY);
      }

      currentY += 35;

      // Environmental metrics section
      doc
        .rect(50, currentY, 495, 25)
        .fill("#f1f5f9");

      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .fillColor("#0f172a")
        .text("MÉTRICAS AMBIENTALES", 60, currentY + 8);

      currentY += 35;

      // Metrics in grid
      const metricsY = currentY;

      // Recyclability
      const recyclabilityColor =
        data.recyclabilityPercent >= 70 ? "#22c55e" :
        data.recyclabilityPercent >= 50 ? "#3b82f6" : "#f59e0b";

      doc
        .fontSize(8)
        .font("Helvetica")
        .fillColor("#64748b")
        .text("RECICLABILIDAD", leftCol, metricsY);

      doc
        .fontSize(24)
        .font("Helvetica-Bold")
        .fillColor(recyclabilityColor)
        .text(`${data.recyclabilityPercent}%`, leftCol, metricsY + 15);

      doc
        .fontSize(8)
        .font("Helvetica")
        .fillColor("#64748b")
        .text(data.recyclabilityLevel.toUpperCase(), leftCol, metricsY + 45);

      // Total weight
      doc
        .fontSize(8)
        .fillColor("#64748b")
        .text("PESO TOTAL", leftCol + 120, metricsY);

      doc
        .fontSize(18)
        .font("Helvetica-Bold")
        .fillColor("#0f172a")
        .text(`${(data.totalWeightGr / 1000).toFixed(2)} kg`, leftCol + 120, metricsY + 15);

      doc
        .fontSize(7)
        .font("Helvetica")
        .fillColor("#64748b")
        .text(`${data.totalWeightGr.toLocaleString()} gramos`, leftCol + 120, metricsY + 40);

      // Recyclable weight
      doc
        .fontSize(8)
        .fillColor("#64748b")
        .text("RECICLABLE", leftCol + 240, metricsY);

      doc
        .fontSize(18)
        .font("Helvetica-Bold")
        .fillColor("#22c55e")
        .text(`${(data.recyclableWeightGr / 1000).toFixed(2)} kg`, leftCol + 240, metricsY + 15);

      doc
        .fontSize(7)
        .font("Helvetica")
        .fillColor("#64748b")
        .text(`${data.recyclableWeightGr.toLocaleString()} gramos`, leftCol + 240, metricsY + 40);

      // Carbon footprint (if available)
      if (data.carbonFootprint !== undefined) {
        doc
          .fontSize(8)
          .fillColor("#64748b")
          .text("HUELLA DE CARBONO", leftCol + 360, metricsY);

        doc
          .fontSize(16)
          .font("Helvetica-Bold")
          .fillColor("#ef4444")
          .text(`${data.carbonFootprint.toFixed(2)} kg`, leftCol + 360, metricsY + 15);

        doc
          .fontSize(7)
          .font("Helvetica")
          .fillColor("#64748b")
          .text("CO₂ equivalente", leftCol + 360, metricsY + 38);
      }

      currentY += 70;

      // Components table
      doc
        .rect(50, currentY, 495, 25)
        .fill("#f1f5f9");

      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .fillColor("#0f172a")
        .text("COMPONENTES DE EMBALAJE", 60, currentY + 8);

      currentY += 35;

      // Table header
      doc
        .fontSize(8)
        .font("Helvetica-Bold")
        .fillColor("#0f172a");

      doc.text("MATERIAL", 60, currentY, { width: 100 });
      doc.text("DESCRIPCIÓN", 170, currentY, { width: 140 });
      doc.text("CANTIDAD", 320, currentY, { width: 60, align: "right" });
      doc.text("PESO UNIT.", 390, currentY, { width: 60, align: "right" });
      doc.text("TOTAL", 460, currentY, { width: 70, align: "right" });

      currentY += 15;

      // Draw line
      doc
        .strokeColor("#cbd5e1")
        .lineWidth(0.5)
        .moveTo(50, currentY)
        .lineTo(545, currentY)
        .stroke();

      currentY += 10;

      // Table rows
      doc
        .fontSize(8)
        .font("Helvetica")
        .fillColor("#475569");

      data.components.forEach((comp, index) => {
        if (currentY > 700) {
          doc.addPage();
          currentY = 50;
        }

        const materialLabels: Record<string, string> = {
          papel_carton: "Papel/Cartón",
          plasticos: "Plásticos",
          vidrio: "Vidrio",
          metales: "Metales",
          madera: "Madera",
          compuestos: "Compuestos",
          otros: "Otros",
        };

        doc.text(materialLabels[comp.material] || comp.material, 60, currentY, { width: 100 });
        doc.text(comp.description, 170, currentY, { width: 140 });
        doc.text(`${comp.quantity}`, 320, currentY, { width: 60, align: "right" });
        doc.text(`${comp.unitWeightGr}g`, 390, currentY, { width: 60, align: "right" });
        doc.text(`${comp.totalWeightGr}g`, 460, currentY, { width: 70, align: "right" });

        if (comp.isRecyclable) {
          doc
            .fontSize(7)
            .fillColor("#22c55e")
            .text("♻", 530, currentY);
        }

        currentY += 15;
      });

      currentY += 10;

      // Traceability section
      if (currentY > 650) {
        doc.addPage();
        currentY = 50;
      }

      doc
        .rect(50, currentY, 495, 25)
        .fill("#f1f5f9");

      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .fillColor("#0f172a")
        .text("TRAZABILIDAD BLOCKCHAIN", 60, currentY + 8);

      currentY += 35;

      // QR Code
      doc.image(qrCodeBuffer, 60, currentY, {
        width: 100,
        height: 100,
      });

      // Traceability info
      doc
        .fontSize(8)
        .font("Helvetica")
        .fillColor("#64748b")
        .text("Código QR:", 180, currentY);

      doc
        .fontSize(9)
        .font("Courier")
        .fillColor("#0f172a")
        .text(data.qrCode, 180, currentY + 12);

      if (data.nfcTag) {
        doc
          .fontSize(8)
          .font("Helvetica")
          .fillColor("#64748b")
          .text("Tag NFC:", 180, currentY + 30);

        doc
          .fontSize(9)
          .font("Courier")
          .fillColor("#0f172a")
          .text(data.nfcTag, 180, currentY + 42);
      }

      doc
        .fontSize(8)
        .font("Helvetica")
        .fillColor("#64748b")
        .text("Hash Blockchain:", 180, currentY + 60);

      doc
        .fontSize(7)
        .font("Courier")
        .fillColor("#0f172a")
        .text(data.blockchainHash.substring(0, 40) + "...", 180, currentY + 72, {
          width: 350,
        });

      if (data.digitalSignature) {
        doc
          .fontSize(7)
          .font("Helvetica")
          .fillColor("#475569")
          .text(`Hash documento: ${data.digitalSignature.documentHash.substring(0, 60)}...`, 180, currentY + 88);

        doc
          .fontSize(7)
          .text(
            `Firma (${data.digitalSignature.algorithm}): ${data.digitalSignature.signature.substring(0, 60)}...`,
            180,
            currentY + 98
          );

        doc
          .fontSize(7)
          .text(
            `Firmado por ${data.digitalSignature.signedBy} el ${data.digitalSignature.signedAt.toLocaleString("es-CL")}`,
            180,
            currentY + 108
          );
      }

      if (data.sdgAlignment && data.sdgAlignment.length > 0) {
        if (currentY + 180 > 750) {
          doc.addPage();
          currentY = 50;
        }
        doc
          .fontSize(8)
          .font("Helvetica-Bold")
          .fillColor("#0f172a")
          .text("Contribución ODS", 60, currentY + 130);

        let odsY = currentY + 145;
        data.sdgAlignment.forEach((ods) => {
          doc
            .fontSize(7)
            .font("Helvetica")
            .fillColor("#475569")
            .text(`• ${ods}`, 60, odsY, { width: 440 });
          odsY += 12;
        });
        currentY = odsY - 10;
      } else {
        currentY += 120;
      }

      // Dates and certification info
      doc
        .fontSize(8)
        .font("Helvetica")
        .fillColor("#64748b");

      doc.text(
        `Certificado: ${data.certifiedAt.toLocaleDateString("es-CL", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })}`,
        50,
        currentY
      );

      if (data.deliveredAt) {
        doc.text(
          `Entregado: ${data.deliveredAt.toLocaleDateString("es-CL", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}`,
          300,
          currentY
        );
      }

      currentY += 20;

      if (data.certifiedBy) {
        doc.text(`Certificado por: ${data.certifiedBy}`, 50, currentY);
      }

      // Footer
      const footerY = 750;
      doc
        .fontSize(7)
        .font("Helvetica-Oblique")
        .fillColor("#94a3b8")
        .text(
          "Certificación oficial según Ley REP 20.920 - Sistema SICREP",
          50,
          footerY,
          {
            width: 495,
            align: "center",
          }
        );

      doc.text("www.sicrep.cl", 50, footerY + 10, {
        width: 495,
        align: "center",
      });

      doc
        .fontSize(6)
        .text(
          "Este certificado es válido solo con código QR verificable",
          50,
          footerY + 20,
          {
            width: 495,
            align: "center",
          }
        );

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

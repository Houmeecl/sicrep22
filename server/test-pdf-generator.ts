import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export interface TestPDFData {
  title?: string;
  content?: string;
  includeQR?: boolean;
  qrData?: string;
}

/**
 * Generates a simple test PDF for debugging and testing
 */
export async function generateTestPDF(data: TestPDFData = {}): Promise<Buffer> {
  const {
    title = "PDF de Prueba - SICREP",
    content = "Este es un documento PDF generado automáticamente para pruebas del sistema SICREP.",
    includeQR = true,
    qrData = "https://sicrep.cl/test"
  } = data;

  const doc = new PDFDocument({
    layout: "portrait",
    size: "LETTER",
    margins: { top: 50, bottom: 50, left: 50, right: 50 },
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

    const render = async () => {
      try {
        const pageWidth = doc.page.width;
        const margin = 50;
        let yPos = margin;

        // Header with gradient effect
        doc.rect(0, 0, pageWidth, 80).fill("#166534");

        doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(28);
        doc.text("SICREP", 0, 20, { align: "center", width: pageWidth });

        doc.fontSize(14).font("Helvetica");
        doc.text("Sistema Integrado de Certificación REP", 0, 50, {
          align: "center",
          width: pageWidth
        });

        yPos = 100;

        // Title
        doc.fillColor("#000000").font("Helvetica-Bold").fontSize(20);
        doc.text(title, margin, yPos, {
          align: "left",
          width: pageWidth - 2 * margin
        });
        yPos += 40;

        // Date
        doc.font("Helvetica").fontSize(10).fillColor("#666666");
        const now = new Date();
        doc.text(`Generado el: ${format(now, "d 'de' MMMM 'de' yyyy, HH:mm", { locale: es })}`,
          margin, yPos);
        yPos += 30;

        // Content box
        doc.fillColor("#000000").fontSize(12).font("Helvetica");
        const contentLines = content.split('\n');
        contentLines.forEach(line => {
          doc.text(line, margin, yPos, {
            width: pageWidth - 2 * margin,
            align: 'justify'
          });
          yPos += 20;
        });

        yPos += 20;

        // Info boxes
        const boxes = [
          { label: "Estado", value: "Activo", color: "#22c55e" },
          { label: "Tipo", value: "Documento de Prueba", color: "#3b82f6" },
          { label: "Versión", value: "1.0.0", color: "#8b5cf6" },
        ];

        boxes.forEach((box, index) => {
          const boxY = yPos + (index * 35);

          // Box background
          doc.rect(margin, boxY, pageWidth - 2 * margin, 30)
             .fill("#f3f4f6");

          // Color indicator
          doc.rect(margin, boxY, 5, 30).fill(box.color);

          // Text
          doc.fillColor("#000000").font("Helvetica-Bold").fontSize(10);
          doc.text(box.label, margin + 15, boxY + 8);

          doc.font("Helvetica").fontSize(10);
          doc.text(box.value, margin + 150, boxY + 8);
        });

        yPos += 120;

        // QR Code if requested
        if (includeQR) {
          try {
            const qrCodeDataUrl = await QRCode.toDataURL(qrData, {
              width: 150,
              margin: 1,
              errorCorrectionLevel: 'H',
            });

            yPos += 20;
            doc.fillColor("#000000").font("Helvetica-Bold").fontSize(12);
            doc.text("Código QR de Verificación", margin, yPos, {
              align: "center",
              width: pageWidth - 2 * margin
            });
            yPos += 20;

            const qrSize = 120;
            const qrX = (pageWidth - qrSize) / 2;
            doc.image(qrCodeDataUrl, qrX, yPos, {
              width: qrSize,
              height: qrSize,
            });
            yPos += qrSize + 10;

            doc.font("Helvetica").fontSize(8).fillColor("#666666");
            doc.text(qrData, margin, yPos, {
              align: "center",
              width: pageWidth - 2 * margin
            });
          } catch (qrError) {
            console.error("Error generating QR code:", qrError);
          }
        }

        // Footer
        const footerY = doc.page.height - 50;
        doc.fontSize(8).fillColor("#999999");
        doc.text(
          "Este es un documento de prueba generado por SICREP",
          0,
          footerY,
          { align: "center", width: pageWidth }
        );
        doc.text(
          "Ley 20.920 - Responsabilidad Extendida del Productor",
          0,
          footerY + 12,
          { align: "center", width: pageWidth }
        );

        doc.end();
      } catch (error) {
        doc.end();
        reject(error);
      }
    };

    render().catch(reject);
  });
}

/**
 * Generates a simple "Hello World" PDF
 */
export async function generateSimpleTestPDF(): Promise<Buffer> {
  const doc = new PDFDocument();
  const chunks: Buffer[] = [];

  return new Promise((resolve, reject) => {
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // Simple content
    doc.fontSize(25).text("¡Hola Mundo!", 100, 100);
    doc.fontSize(12).text("Este es un PDF de prueba simple.", 100, 150);
    doc.text(`Fecha: ${new Date().toLocaleString('es-CL')}`, 100, 180);

    // Add a colored rectangle
    doc.rect(100, 220, 200, 50).fill("#166534");
    doc.fillColor("#ffffff").text("SICREP - Sistema REP", 120, 235);

    doc.end();
  });
}

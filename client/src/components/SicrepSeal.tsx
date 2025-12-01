import { useEffect, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, Printer, Award, Shield } from "lucide-react";
import QRCode from "qrcode";
import { useToast } from "@/hooks/use-toast";

interface SicrepSealProps {
  certificationCode: string;
  providerName: string;
  nfcTag?: string;
  qrCode?: string;
  issuedAt?: Date;
  expiresAt?: Date;
  scoreTotal?: number;
  status?: string;
  size?: "small" | "medium" | "large";
}

export default function SicrepSeal({
  certificationCode,
  providerName,
  nfcTag,
  qrCode,
  issuedAt,
  expiresAt,
  scoreTotal = 0,
  status = "Certificado",
  size = "medium",
}: SicrepSealProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const { toast } = useToast();

  // Size configurations
  const sizes = {
    small: { width: 300, height: 400, fontSize: 10 },
    medium: { width: 600, height: 800, fontSize: 16 },
    large: { width: 900, height: 1200, fontSize: 24 },
  };

  const config = sizes[size];

  useEffect(() => {
    generateSeal();
  }, [certificationCode, providerName, nfcTag, qrCode, issuedAt, expiresAt, scoreTotal, size]);

  const generateQRCode = async () => {
    try {
      const qrUrl = qrCode || certificationCode;
      const dataUrl = await QRCode.toDataURL(
        `${window.location.origin}/validate/${qrUrl}`,
        {
          errorCorrectionLevel: "H",
          type: "image/png",
          width: config.width * 0.4,
          margin: 1,
          color: {
            dark: "#000000",
            light: "#FFFFFF",
          },
        }
      );
      setQrDataUrl(dataUrl);
      return dataUrl;
    } catch (error) {
      console.error("Error generating QR code:", error);
      return "";
    }
  };

  const generateSeal = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    canvas.width = config.width;
    canvas.height = config.height;

    // Generate QR code
    const qrImage = await generateQRCode();

    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(0.5, "#f8fafc");
    gradient.addColorStop(1, "#e2e8f0");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Border
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = config.fontSize / 2;
    ctx.strokeRect(
      config.fontSize,
      config.fontSize,
      canvas.width - config.fontSize * 2,
      canvas.height - config.fontSize * 2
    );

    // Header with SICREP branding
    const headerHeight = canvas.height * 0.15;
    const headerGradient = ctx.createLinearGradient(0, 0, 0, headerHeight);
    headerGradient.addColorStop(0, "#1e40af");
    headerGradient.addColorStop(1, "#3b82f6");
    ctx.fillStyle = headerGradient;
    ctx.fillRect(config.fontSize, config.fontSize, canvas.width - config.fontSize * 2, headerHeight);

    // SICREP Logo Text
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold ${config.fontSize * 2.5}px Arial`;
    ctx.textAlign = "center";
    ctx.fillText("SICREP", canvas.width / 2, headerHeight * 0.4);

    // Subtitle
    ctx.font = `${config.fontSize}px Arial`;
    ctx.fillText(
      "Sistema de Certificación REP",
      canvas.width / 2,
      headerHeight * 0.7
    );

    // Status Badge
    const statusY = headerHeight + config.fontSize * 2;
    ctx.fillStyle = scoreTotal >= 70 ? "#22c55e" : "#f59e0b";
    const badgeWidth = canvas.width * 0.6;
    const badgeHeight = config.fontSize * 2.5;
    const badgeX = (canvas.width - badgeWidth) / 2;
    roundRect(ctx, badgeX, statusY, badgeWidth, badgeHeight, config.fontSize / 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = `bold ${config.fontSize * 1.2}px Arial`;
    ctx.textAlign = "center";
    ctx.fillText(status.toUpperCase(), canvas.width / 2, statusY + badgeHeight * 0.65);

    // Certification Code
    let currentY = statusY + badgeHeight + config.fontSize * 3;
    ctx.fillStyle = "#0f172a";
    ctx.font = `bold ${config.fontSize * 1.5}px Arial`;
    ctx.fillText("CERTIFICADO REP", canvas.width / 2, currentY);

    currentY += config.fontSize * 2;
    ctx.font = `bold ${config.fontSize * 1.8}px monospace`;
    ctx.fillStyle = "#1e40af";
    ctx.fillText(certificationCode, canvas.width / 2, currentY);

    // Provider Name
    currentY += config.fontSize * 2.5;
    ctx.fillStyle = "#475569";
    ctx.font = `${config.fontSize * 1.1}px Arial`;

    // Wrap text if too long
    const maxWidth = canvas.width * 0.8;
    const words = providerName.split(" ");
    let line = "";
    for (const word of words) {
      const testLine = line + word + " ";
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && line !== "") {
        ctx.fillText(line, canvas.width / 2, currentY);
        line = word + " ";
        currentY += config.fontSize * 1.5;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, canvas.width / 2, currentY);

    // QR Code
    if (qrImage) {
      const qrSize = canvas.width * 0.35;
      const qrX = (canvas.width - qrSize) / 2;
      currentY += config.fontSize * 2.5;

      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, qrX, currentY, qrSize, qrSize);

        // QR Code border
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2;
        ctx.strokeRect(qrX, currentY, qrSize, qrSize);

        // Continue with rest of seal after QR loads
        finishSeal(currentY + qrSize + config.fontSize * 2);
      };
      img.src = qrImage;
    } else {
      finishSeal(currentY + config.fontSize * 2);
    }
  };

  const finishSeal = (startY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let currentY = startY;

    // Score
    if (scoreTotal > 0) {
      ctx.fillStyle = "#0f172a";
      ctx.font = `${config.fontSize * 0.9}px Arial`;
      ctx.textAlign = "center";
      ctx.fillText("PUNTAJE DE CUMPLIMIENTO", canvas.width / 2, currentY);

      currentY += config.fontSize * 2;
      ctx.font = `bold ${config.fontSize * 2.5}px Arial`;
      ctx.fillStyle = scoreTotal >= 70 ? "#22c55e" : "#f59e0b";
      ctx.fillText(`${scoreTotal}/100`, canvas.width / 2, currentY);
    }

    // Dates
    currentY += config.fontSize * 2.5;
    ctx.fillStyle = "#64748b";
    ctx.font = `${config.fontSize * 0.8}px Arial`;

    if (issuedAt) {
      ctx.fillText(
        `Emitido: ${new Date(issuedAt).toLocaleDateString("es-CL")}`,
        canvas.width / 2,
        currentY
      );
      currentY += config.fontSize * 1.3;
    }

    if (expiresAt) {
      ctx.fillText(
        `Válido hasta: ${new Date(expiresAt).toLocaleDateString("es-CL")}`,
        canvas.width / 2,
        currentY
      );
      currentY += config.fontSize * 1.3;
    }

    // NFC Tag
    if (nfcTag) {
      currentY += config.fontSize;
      ctx.fillStyle = "#475569";
      ctx.font = `${config.fontSize * 0.7}px monospace`;
      ctx.fillText(`NFC: ${nfcTag}`, canvas.width / 2, currentY);
    }

    // Footer
    const footerY = canvas.height - config.fontSize * 3;
    ctx.fillStyle = "#94a3b8";
    ctx.font = `${config.fontSize * 0.7}px Arial`;
    ctx.fillText(
      "Certificación oficial Ley REP 20.920",
      canvas.width / 2,
      footerY
    );
    ctx.fillText(
      "www.sicrep.cl",
      canvas.width / 2,
      footerY + config.fontSize * 1.2
    );

    // Verification note
    ctx.font = `italic ${config.fontSize * 0.6}px Arial`;
    ctx.fillText(
      "Escanee el código QR para verificar autenticidad",
      canvas.width / 2,
      footerY + config.fontSize * 2.4
    );
  };

  // Helper function to draw rounded rectangles
  const roundRect = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
  ) => {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  };

  const downloadSeal = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Sello-SICREP-${certificationCode}.png`;
      link.click();
      URL.revokeObjectURL(url);

      toast({
        title: "Sello descargado",
        description: "El sello SICREP ha sido descargado como imagen PNG",
      });
    });
  };

  const printSeal = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL("image/png");
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Sello SICREP - ${certificationCode}</title>
          <style>
            body {
              margin: 0;
              padding: 20px;
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 100vh;
            }
            img {
              max-width: 100%;
              height: auto;
            }
            @media print {
              body {
                padding: 0;
              }
            }
          </style>
        </head>
        <body>
          <img src="${dataUrl}" alt="Sello SICREP" />
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);

    toast({
      title: "Imprimiendo sello",
      description: "Se ha abierto la ventana de impresión",
    });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex justify-center">
            <canvas
              ref={canvasRef}
              className="border-2 border-gray-200 rounded-lg shadow-lg max-w-full h-auto"
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3 justify-center flex-wrap">
        <Button onClick={downloadSeal} variant="default">
          <Download className="h-4 w-4 mr-2" />
          Descargar PNG
        </Button>
        <Button onClick={printSeal} variant="outline">
          <Printer className="h-4 w-4 mr-2" />
          Imprimir
        </Button>
      </div>

      <div className="text-center text-sm text-muted-foreground">
        <p>Este sello puede ser impreso en adhesivos de 5x7 cm o 10x14 cm</p>
        <p className="mt-1">Recomendado: Papel adhesivo glossy para mejor calidad</p>
      </div>
    </div>
  );
}

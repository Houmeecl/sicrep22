/**
 * SICREP Official Branding System
 * Centralized brand identity for consistent design across all documents
 */

import path from "path";
import fs from "fs";

export const BRAND = {
  // Official Colors - SICREP Corporate Identity
  colors: {
    // Primary Green Palette
    primary: {
      dark: '#1a5f2a',      // SICREP Dark Green (main brand color)
      main: '#228b3b',      // Medium Green
      light: '#2ea44f',     // Light Green
      pale: '#f0fdf4',      // Very light green tint
    },

    // Secondary Palette
    secondary: {
      emerald: '#10b981',   // Emerald accent
      teal: '#14b8a6',      // Teal accent
      forest: '#22543d',    // Forest green
    },

    // Accent Colors
    accent: {
      gold: '#c9a227',      // Gold for certificates
      amber: '#f59e0b',     // Amber for warnings
      blue: '#3b82f6',      // Blue for info
    },

    // Status Colors
    status: {
      success: '#22c55e',
      warning: '#f59e0b',
      error: '#ef4444',
      info: '#3b82f6',
    },

    // Neutral Colors
    neutral: {
      black: '#111827',
      gray: {
        900: '#1f2937',
        800: '#374151',
        700: '#4b5563',
        600: '#6b7280',
        500: '#9ca3af',
        400: '#d1d5db',
        300: '#e5e7eb',
        200: '#f3f4f6',
        100: '#f9fafb',
      },
      white: '#ffffff',
    },

    // Special Colors
    special: {
      firmaGob: '#1e40af',   // Chilean digital signature blue
      blockchain: '#8b5cf6', // Blockchain purple
      nfc: '#06b6d4',        // NFC cyan
    }
  },

  // Typography
  typography: {
    fontFamily: {
      primary: 'Helvetica',
      bold: 'Helvetica-Bold',
      oblique: 'Helvetica-Oblique',
      boldOblique: 'Helvetica-BoldOblique',
    },

    fontSize: {
      xs: 8,
      sm: 9,
      base: 10,
      md: 11,
      lg: 12,
      xl: 14,
      '2xl': 16,
      '3xl': 18,
      '4xl': 20,
      '5xl': 24,
      '6xl': 30,
      '7xl': 36,
    },

    lineHeight: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.75,
    }
  },

  // Layout
  layout: {
    page: {
      width: 612,        // Letter width in points
      height: 792,       // Letter height in points
      margin: {
        top: 40,
        bottom: 40,
        left: 50,
        right: 50,
      }
    },

    spacing: {
      xs: 5,
      sm: 10,
      md: 15,
      lg: 20,
      xl: 25,
      '2xl': 30,
      '3xl': 40,
    }
  },

  // Logo Paths
  assets: {
    logo: {
      main: path.join(process.cwd(), "public", "sicrep-logo.png"),
      white: path.join(process.cwd(), "public", "sicrep-logo-white.png"), // If exists
      icon: path.join(process.cwd(), "public", "sicrep-icon.png"),        // If exists
    },

    seals: {
      small: path.join(process.cwd(), "public", "prueba", "06a-sello-sicrep-pequeno.pdf"),
      medium: path.join(process.cwd(), "public", "prueba", "06b-sello-sicrep-mediano.pdf"),
      large: path.join(process.cwd(), "public", "prueba", "06c-sello-sicrep-grande.pdf"),
    }
  },

  // Document Templates
  templates: {
    // Certificate standard decorations
    certificate: {
      borderWidth: {
        outer: 3,
        inner: 1,
      },
      cornerSize: 20,
      sealSize: {
        small: 60,
        medium: 80,
        large: 100,
      }
    },

    // Report standard layout
    report: {
      headerHeight: 80,
      footerHeight: 60,
      columnGap: 15,
    }
  },

  // Official Text
  text: {
    systemName: {
      short: 'SICREP',
      full: 'Sistema Integral de Certificación REP',
      subtitle: 'Acreditación de Proveedores bajo Ley 20.920'
    },

    legal: {
      law: 'Ley N° 20.920 - Responsabilidad Extendida del Productor',
      authority: 'Ministerio del Medio Ambiente - Chile',
      validity: 'Este certificado tiene validez oficial para efectos de cumplimiento normativo.',
    },

    contact: {
      email: 'acreditacion@sicrep.com',
      phone: '+56 2 2345 6789',
      website: 'www.sicrep.com',
      address: 'Santiago, Chile',
    }
  }
};

/**
 * Helper function to check if logo exists
 */
export function getLogoPath(): string | null {
  if (fs.existsSync(BRAND.assets.logo.main)) {
    return BRAND.assets.logo.main;
  }
  if (fs.existsSync(BRAND.assets.logo.white)) {
    return BRAND.assets.logo.white;
  }
  if (fs.existsSync(BRAND.assets.logo.icon)) {
    return BRAND.assets.logo.icon;
  }
  return null;
}

/**
 * Helper to draw branded header
 */
export function drawBrandedHeader(
  doc: any,
  yPos: number,
  options?: {
    showLogo?: boolean;
    showSubtitle?: boolean;
    logoWidth?: number;
    titleFontSize?: number;
  }
): number {
  const {
    showLogo = true,
    showSubtitle = true,
    logoWidth = 160,
    titleFontSize = 11,
  } = options || {};

  const pageWidth = doc.page.width;
  let currentY = yPos;

  // Logo
  if (showLogo) {
    const logoPath = getLogoPath();
    if (logoPath) {
      try {
        doc.image(logoPath, pageWidth / 2 - logoWidth / 2, currentY, { width: logoWidth });
        currentY += Math.round(logoWidth * 0.35); // Proportional spacing
      } catch (err) {
        // Fallback to text
        doc.fillColor(BRAND.colors.primary.dark)
           .font(BRAND.typography.fontFamily.bold)
           .fontSize(titleFontSize);
        doc.text(BRAND.text.systemName.full, 0, currentY, { align: 'center', width: pageWidth });
        currentY += titleFontSize + 5;
      }
    } else {
      // Fallback to text
      doc.fillColor(BRAND.colors.primary.dark)
         .font(BRAND.typography.fontFamily.bold)
         .fontSize(titleFontSize);
      doc.text(BRAND.text.systemName.full, 0, currentY, { align: 'center', width: pageWidth });
      currentY += titleFontSize + 5;
    }
  }

  // Subtitle
  if (showSubtitle) {
    doc.fontSize(BRAND.typography.fontSize.base)
       .font(BRAND.typography.fontFamily.primary)
       .fillColor(BRAND.colors.neutral.gray[700]);
    doc.text(BRAND.text.systemName.subtitle, 0, currentY, { align: 'center', width: pageWidth });
    currentY += BRAND.typography.fontSize.base + BRAND.layout.spacing.lg;
  }

  return currentY;
}

/**
 * Helper to draw branded footer
 */
export function drawBrandedFooter(
  doc: any,
  options?: {
    showContact?: boolean;
    showLegal?: boolean;
    pageNumber?: number;
    totalPages?: number;
  }
): void {
  const {
    showContact = true,
    showLegal = true,
    pageNumber,
    totalPages,
  } = options || {};

  const pageWidth = doc.page.width;
  const pageHeight = doc.page.height;
  const margin = BRAND.layout.page.margin.left;
  const footerY = pageHeight - BRAND.layout.page.margin.bottom + 10;

  // Divider line
  doc.strokeColor(BRAND.colors.neutral.gray[300]).lineWidth(0.5);
  doc.moveTo(margin, footerY)
     .lineTo(pageWidth - margin, footerY)
     .stroke();

  let currentY = footerY + 10;

  // Contact info
  if (showContact) {
    doc.fontSize(BRAND.typography.fontSize.xs)
       .font(BRAND.typography.fontFamily.primary)
       .fillColor(BRAND.colors.neutral.gray[600]);

    const contactText = `${BRAND.text.contact.email} | ${BRAND.text.contact.phone} | ${BRAND.text.contact.website}`;
    doc.text(contactText, 0, currentY, { align: 'center', width: pageWidth });
    currentY += BRAND.typography.fontSize.xs + 5;
  }

  // Legal text
  if (showLegal) {
    doc.fontSize(BRAND.typography.fontSize.xs)
       .fillColor(BRAND.colors.neutral.gray[500]);
    doc.text(BRAND.text.legal.validity, margin, currentY, {
      align: 'center',
      width: pageWidth - 2 * margin
    });
  }

  // Page number
  if (pageNumber !== undefined) {
    const pageText = totalPages
      ? `Página ${pageNumber} de ${totalPages}`
      : `Página ${pageNumber}`;
    doc.fontSize(BRAND.typography.fontSize.xs)
       .fillColor(BRAND.colors.neutral.gray[500]);
    doc.text(pageText, pageWidth - margin - 60, footerY + 5);
  }
}

/**
 * Draw decorative border for certificates
 */
export function drawCertificateBorder(doc: any): void {
  const { width: pageWidth, height: pageHeight } = doc.page;
  const { borderWidth, cornerSize } = BRAND.templates.certificate;

  // Outer gold border
  doc.strokeColor(BRAND.colors.accent.gold).lineWidth(borderWidth.outer);
  doc.rect(25, 25, pageWidth - 50, pageHeight - 50).stroke();

  // Inner green border
  doc.strokeColor(BRAND.colors.primary.dark).lineWidth(borderWidth.inner);
  doc.rect(30, 30, pageWidth - 60, pageHeight - 60).stroke();

  // Corner decorations
  const corners = [
    [35, 35],
    [pageWidth - 55, 35],
    [35, pageHeight - 55],
    [pageWidth - 55, pageHeight - 55]
  ];

  corners.forEach(([x, y]) => {
    doc.strokeColor(BRAND.colors.accent.gold).lineWidth(2);
    doc.moveTo(x, y).lineTo(x + cornerSize, y).stroke();
    doc.moveTo(x, y).lineTo(x, y + cornerSize).stroke();
  });
}

export default BRAND;

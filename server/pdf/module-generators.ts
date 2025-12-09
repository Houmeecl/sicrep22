/**
 * Generadores PDF Específicos por Módulo
 * Cada módulo tiene sus propios certificados e informes personalizados
 * Integrado con calculadoras ESG, Huella de Carbono y ODS
 */

import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import BRAND, { drawBrandedHeader, drawBrandedFooter } from "./branding";
import { generateEnhancedReport, ReportData, ReportSection } from "./enhanced-report-generator";

// Import calculators
import { calculateCarbonFootprint, CarbonFootprintInput, CarbonFootprintResult } from "../calculators/carbon-footprint-calculator";
import { calculateComprehensiveESG, ComprehensiveESGInput, ComprehensiveESGResult } from "../calculators/esg-calculator";
import { calculateSDGAlignment, SDGAlignmentInput, SDGAlignmentResult, generateSDGReportSummary } from "../calculators/sdg-alignment";

// ============================================================================
// MÓDULO CPS - Certificación de Productos y Servicios
// ============================================================================

export interface CPSCertificateData {
  code: string;
  productName: string;
  productCategory: string;
  providerName: string;
  providerRut: string;
  specifications: {
    material: string;
    dimensions?: string;
    weight?: string;
    certifiedUse: string;
  };
  complianceScore: number;
  qrCode: string;
  issuedAt: Date;
  expiresAt: Date;
  evaluatorName?: string;
  nfcTag?: string;
}

export async function generateCPSCertificate(data: CPSCertificateData): Promise<Buffer> {
  const doc = new PDFDocument({
    layout: "portrait",
    size: "LETTER",
    margins: BRAND.layout.page.margin,
  });

  const chunks: Buffer[] = [];

  return new Promise((resolve, reject) => {
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    renderCPSCertificate(doc, data)
      .then(() => doc.end())
      .catch(reject);
  });
}

async function renderCPSCertificate(doc: any, data: CPSCertificateData): Promise<void> {
  const { width: pageWidth } = doc.page;
  const margin = BRAND.layout.page.margin.left;
  const contentWidth = pageWidth - 2 * margin;

  let yPos = 50;

  // Header
  yPos = drawBrandedHeader(doc, yPos, { logoWidth: 160 });

  // Title
  doc.fillColor(BRAND.colors.primary.dark)
     .font(BRAND.typography.fontFamily.bold)
     .fontSize(BRAND.typography.fontSize['5xl']);
  doc.text('CERTIFICADO CPS', 0, yPos, { align: 'center', width: pageWidth });
  yPos += 30;

  doc.fontSize(BRAND.typography.fontSize.xl);
  doc.text('Certificación de Producto y Servicio', 0, yPos, { align: 'center', width: pageWidth });
  yPos += 40;

  // Certificate Code
  const boxWidth = 350;
  const boxX = (pageWidth - boxWidth) / 2;
  doc.rect(boxX, yPos, boxWidth, 30).fill(BRAND.colors.primary.pale);
  doc.strokeColor(BRAND.colors.accent.gold).lineWidth(1);
  doc.rect(boxX, yPos, boxWidth, 30).stroke();
  doc.fillColor(BRAND.colors.primary.dark)
     .fontSize(BRAND.typography.fontSize['2xl']);
  doc.text(`Código: ${data.code}`, 0, yPos + 8, { align: 'center', width: pageWidth });
  yPos += 50;

  // Product Info Box
  doc.rect(margin, yPos, contentWidth, 80).fill(BRAND.colors.primary.pale);
  doc.strokeColor(BRAND.colors.primary.light).lineWidth(0.8);
  doc.rect(margin, yPos, contentWidth, 80).stroke();

  doc.fillColor(BRAND.colors.primary.dark)
     .font(BRAND.typography.fontFamily.bold)
     .fontSize(BRAND.typography.fontSize['2xl']);
  doc.text(data.productName, margin + 20, yPos + 15, { width: contentWidth - 40 });

  doc.fillColor(BRAND.colors.neutral.gray[700])
     .font(BRAND.typography.fontFamily.primary)
     .fontSize(BRAND.typography.fontSize.md);
  doc.text(`Categoría: ${data.productCategory}`, margin + 20, yPos + 42);
  doc.text(`Proveedor: ${data.providerName} - RUT: ${data.providerRut}`, margin + 20, yPos + 58);
  yPos += 100;

  // Specifications Table
  doc.fillColor(BRAND.colors.primary.dark)
     .font(BRAND.typography.fontFamily.bold)
     .fontSize(BRAND.typography.fontSize.lg);
  doc.text('ESPECIFICACIONES TÉCNICAS', margin, yPos);
  yPos += 20;

  const specs = [
    ['Material:', data.specifications.material],
    ['Dimensiones:', data.specifications.dimensions || 'Variable'],
    ['Peso:', data.specifications.weight || 'Variable'],
    ['Uso Certificado:', data.specifications.certifiedUse],
  ];

  specs.forEach(([label, value]) => {
    doc.fillColor(BRAND.colors.neutral.gray[800])
       .font(BRAND.typography.fontFamily.bold)
       .fontSize(BRAND.typography.fontSize.base);
    doc.text(label, margin + 20, yPos, { width: 150 });

    doc.font(BRAND.typography.fontFamily.primary);
    doc.text(value, margin + 170, yPos, { width: contentWidth - 190 });
    yPos += 18;
  });

  yPos += 20;

  // Compliance Score
  doc.rect(margin, yPos, contentWidth, 50).fill(BRAND.colors.accent.gold);
  doc.strokeColor(BRAND.colors.primary.dark).lineWidth(1);
  doc.rect(margin, yPos, contentWidth, 50).stroke();

  doc.fillColor(BRAND.colors.neutral.white)
     .font(BRAND.typography.fontFamily.bold)
     .fontSize(BRAND.typography.fontSize.lg);
  doc.text('PUNTUACIÓN DE CUMPLIMIENTO', margin + 20, yPos + 10);
  doc.fontSize(BRAND.typography.fontSize['4xl']);
  doc.text(`${data.complianceScore}/100`, margin + 20, yPos + 25, {
    width: contentWidth - 40,
    align: 'right'
  });
  yPos += 70;

  // QR Code
  try {
    const qrBuffer = await QRCode.toBuffer(data.qrCode, {
      errorCorrectionLevel: 'H',
      width: 100,
    });
    doc.image(qrBuffer, margin + 20, yPos, { width: 80 });

    doc.fillColor(BRAND.colors.neutral.gray[700])
       .font(BRAND.typography.fontFamily.primary)
       .fontSize(BRAND.typography.fontSize.xs);
    doc.text('Escanea para verificar\nautenticidad del certificado', margin + 110, yPos + 20, {
      width: 200,
    });
  } catch (err) {
    console.error('QR error:', err);
  }

  yPos += 100;

  // Dates
  doc.fillColor(BRAND.colors.neutral.gray[800])
     .font(BRAND.typography.fontFamily.primary)
     .fontSize(BRAND.typography.fontSize.sm);
  doc.text(`Fecha de emisión: ${format(data.issuedAt, "dd 'de' MMMM 'de' yyyy", { locale: es })}`,
    margin, yPos, { align: 'center', width: contentWidth });
  yPos += 15;
  doc.text(`Válido hasta: ${format(data.expiresAt, "dd 'de' MMMM 'de' yyyy", { locale: es })}`,
    margin, yPos, { align: 'center', width: contentWidth });

  // Footer
  drawBrandedFooter(doc, { showContact: true, showLegal: true, pageNumber: 1 });
}

// ============================================================================
// MÓDULO SHIPMENTS - Certificación de Despachos
// ============================================================================

export interface ShipmentCertificateData {
  shipmentCode: string;
  providerName: string;
  destinationCompany: string;
  items: Array<{
    productName: string;
    quantity: number;
    unit: string;
    weight: string;
  }>;
  departureDate: Date;
  estimatedArrival: Date;
  qrCode: string;
  nfcTag: string;
  blockchainHash?: string;
  driverName?: string;
  vehiclePlate?: string;
}

export async function generateShipmentCertificate(data: ShipmentCertificateData): Promise<Buffer> {
  const reportData: ReportData = {
    title: 'Certificado de Despacho',
    subtitle: `Despacho N° ${data.shipmentCode}`,
    reportType: 'compliance',
    reportDate: data.departureDate,
    entityName: data.providerName,

    sections: [
      {
        title: 'Información del Despacho',
        content: [
          {
            type: 'text',
            text: `Proveedor: ${data.providerName}\nDestino: ${data.destinationCompany}\nFecha de Salida: ${format(data.departureDate, "dd/MM/yyyy HH:mm", { locale: es })}\nLlegada Estimada: ${format(data.estimatedArrival, "dd/MM/yyyy HH:mm", { locale: es })}`
          },
          { type: 'spacer', height: 20 },
        ]
      },
      {
        title: 'Productos Despachados',
        content: [
          {
            type: 'table',
            headers: ['Producto', 'Cantidad', 'Unidad', 'Peso'],
            rows: data.items.map(item => [
              item.productName,
              item.quantity.toString(),
              item.unit,
              item.weight
            ])
          }
        ]
      },
      {
        title: 'Verificación y Trazabilidad',
        content: [
          {
            type: 'text',
            text: `Código QR: ${data.qrCode}\nTag NFC: ${data.nfcTag}${data.blockchainHash ? `\nBlockchain: ${data.blockchainHash.substring(0, 30)}...` : ''}`
          }
        ]
      }
    ],

    preparedBy: data.driverName || 'Logística',
  };

  return generateEnhancedReport(reportData);
}

// ============================================================================
// MÓDULO TRACEABILITY - Reporte de Trazabilidad
// ============================================================================

export interface TraceabilityEvent {
  timestamp: Date;
  action: string;
  location: string;
  responsible: string;
  status: 'success' | 'warning' | 'info';
  details?: string;
}

export interface TraceabilityReportData {
  entityName: string;
  certificateCode: string;
  events: TraceabilityEvent[];
  blockchainHash?: string;
  verificationUrl: string;
}

export async function generateTraceabilityReport(
  data: TraceabilityReportData
): Promise<Buffer> {
  const sections: ReportSection[] = [
    {
      title: 'Información General',
      content: [
        { type: 'text', text: `Entidad: ${data.entityName}` },
        { type: 'text', text: `Código de Certificado: ${data.certificateCode}` },
        {
          type: 'text',
          text: data.blockchainHash
            ? `Hash Blockchain: ${data.blockchainHash}`
            : 'Sin registro blockchain'
        },
        { type: 'spacer', height: 20 },
      ]
    },
    {
      title: 'Línea de Tiempo de Eventos',
      subtitle: `Total de eventos registrados: ${data.events.length}`,
      content: data.events.map((event, idx) => ({
        type: 'text' as const,
        text: `[${format(event.timestamp, "dd/MM/yyyy HH:mm", { locale: es })}] ${event.action}\nUbicación: ${event.location} | Responsable: ${event.responsible}${event.details ? `\nDetalles: ${event.details}` : ''}\n`
      }))
    }
  ];

  const reportData: ReportData = {
    title: 'Reporte de Trazabilidad',
    subtitle: 'Cadena de custodia completa',
    reportType: 'compliance',
    reportDate: new Date(),
    entityName: data.entityName,
    reportCode: data.certificateCode,
    sections,
    preparedBy: 'Sistema SICREP',
  };

  return generateEnhancedReport(reportData);
}

// ============================================================================
// MÓDULO MONITORING - Reporte de Monitoreo
// ============================================================================

export interface MonitoringMetric {
  label: string;
  value: number | string;
  unit?: string;
  trend?: 'up' | 'down' | 'stable';
  status: 'good' | 'warning' | 'critical';
}

export interface MonitoringReportData {
  entityName: string;
  reportPeriod: { start: Date; end: Date };
  metrics: MonitoringMetric[];
  alerts: Array<{
    date: Date;
    type: 'warning' | 'critical';
    message: string;
  }>;
  observations?: string;
}

export async function generateMonthlyMonitoringReport(
  data: MonitoringReportData
): Promise<Buffer> {
  const sections: ReportSection[] = [
    {
      title: 'Métricas del Período',
      subtitle: `${format(data.reportPeriod.start, "dd/MM/yyyy", { locale: es })} - ${format(data.reportPeriod.end, "dd/MM/yyyy", { locale: es })}`,
      content: [
        {
          type: 'metrics',
          metrics: data.metrics.map(m => ({
            label: m.label,
            value: m.value,
            unit: m.unit,
            trend: m.trend
          }))
        },
        { type: 'spacer', height: 30 },
      ]
    }
  ];

  if (data.alerts.length > 0) {
    sections.push({
      title: 'Alertas y Notificaciones',
      subtitle: `Total: ${data.alerts.length} ${data.alerts.length === 1 ? 'alerta' : 'alertas'}`,
      content: [
        {
          type: 'list',
          items: data.alerts.map(alert =>
            `[${format(alert.date, "dd/MM/yyyy HH:mm", { locale: es })}] ${alert.type === 'critical' ? '🔴' : '⚠️'} ${alert.message}`
          )
        }
      ]
    });
  }

  if (data.observations) {
    sections.push({
      title: 'Observaciones',
      content: [
        { type: 'text', text: data.observations }
      ]
    });
  }

  const reportData: ReportData = {
    title: 'Reporte de Monitoreo Mensual',
    subtitle: 'Sistema de Monitoreo Continuo SICREP',
    reportType: 'analytics',
    reportDate: new Date(),
    reportPeriod: data.reportPeriod,
    entityName: data.entityName,
    sections,
    preparedBy: 'Sistema Automático de Monitoreo',
  };

  return generateEnhancedReport(reportData);
}

// ============================================================================
// MÓDULO ESG - Reporte ESG Completo con Calculadoras
// ============================================================================

export interface ESGReportData {
  entityName: string;
  reportDate: Date;
  esgInput: ComprehensiveESGInput;
  carbonFootprintData?: CarbonFootprintInput;
  sdgActivities?: SDGAlignmentInput;
}

export async function generateComprehensiveESGReport(
  data: ESGReportData
): Promise<Buffer> {
  // Calculate ESG score
  const esgResult = calculateComprehensiveESG(data.esgInput);

  // Calculate carbon footprint if provided
  let carbonResult: CarbonFootprintResult | undefined;
  if (data.carbonFootprintData) {
    carbonResult = calculateCarbonFootprint(data.carbonFootprintData);
  }

  // Calculate SDG alignment if provided
  let sdgResult: SDGAlignmentResult | undefined;
  if (data.sdgActivities) {
    sdgResult = calculateSDGAlignment(data.sdgActivities);
  }

  const sections: ReportSection[] = [
    {
      title: 'Resumen Ejecutivo ESG',
      subtitle: `Puntuación General: ${esgResult.overallScore}/100 - ${getClassificationText(esgResult.classification)}`,
      content: [
        {
          type: 'metrics',
          metrics: [
            { label: 'Score ESG Total', value: esgResult.overallScore, unit: '/100' },
            { label: 'Clasificación', value: getClassificationText(esgResult.classification) },
            { label: 'vs Promedio Sistema', value: esgResult.comparison.vsSystemAverage, unit: '%', trend: esgResult.comparison.vsSystemAverage > 0 ? 'up' : 'down' },
            { label: 'vs Copper Mark', value: esgResult.comparison.vsCopperMarkThreshold, unit: '%', trend: esgResult.comparison.vsCopperMarkThreshold > 0 ? 'up' : 'down' },
          ],
        },
        { type: 'spacer', height: 20 },
      ],
    },
    {
      title: 'Desglose por Dimensión',
      content: [
        {
          type: 'text',
          text: `AMBIENTAL (E): ${esgResult.breakdown.environmental.score}/${esgResult.breakdown.environmental.maxScore} (${esgResult.breakdown.environmental.percentage}%)`,
          style: 'bold',
        },
        {
          type: 'metrics',
          metrics: [
            { label: 'Huella de Carbono', value: esgResult.breakdown.environmental.subScores.carbonFootprint, unit: '/12' },
            { label: 'Reciclabilidad', value: esgResult.breakdown.environmental.subScores.recyclability, unit: '/10' },
            { label: 'Gestión Energética', value: esgResult.breakdown.environmental.subScores.energyManagement, unit: '/8' },
            { label: 'Gestión de Residuos', value: esgResult.breakdown.environmental.subScores.wasteManagement, unit: '/6' },
          ],
        },
        { type: 'spacer', height: 15 },
        {
          type: 'text',
          text: `SOCIAL (S): ${esgResult.breakdown.social.score}/${esgResult.breakdown.social.maxScore} (${esgResult.breakdown.social.percentage}%)`,
          style: 'bold',
        },
        {
          type: 'metrics',
          metrics: [
            { label: 'Seguridad Laboral', value: esgResult.breakdown.social.subScores.employeeSafety, unit: '/10' },
            { label: 'Capacitación', value: esgResult.breakdown.social.subScores.training, unit: '/8' },
            { label: 'Salarios Justos', value: esgResult.breakdown.social.subScores.fairWages, unit: '/6' },
            { label: 'Diversidad', value: esgResult.breakdown.social.subScores.diversity, unit: '/6' },
          ],
        },
        { type: 'spacer', height: 15 },
        {
          type: 'text',
          text: `GOBERNANZA (G): ${esgResult.breakdown.governance.score}/${esgResult.breakdown.governance.maxScore} (${esgResult.breakdown.governance.percentage}%)`,
          style: 'bold',
        },
        {
          type: 'metrics',
          metrics: [
            { label: 'Ética y Anti-Corrupción', value: esgResult.breakdown.governance.subScores.ethics, unit: '/10' },
            { label: 'Auditoría', value: esgResult.breakdown.governance.subScores.audit, unit: '/8' },
            { label: 'Transparencia', value: esgResult.breakdown.governance.subScores.transparency, unit: '/6' },
            { label: 'Gestión Proveedores', value: esgResult.breakdown.governance.subScores.supplierManagement, unit: '/6' },
          ],
        },
        { type: 'spacer', height: 20 },
      ],
    },
  ];

  // Carbon Footprint Section
  if (carbonResult) {
    sections.push({
      title: 'Análisis de Huella de Carbono',
      subtitle: `Total: ${carbonResult.totalCO2e} kg CO₂e - ${carbonResult.classification.toUpperCase()}`,
      content: [
        {
          type: 'metrics',
          metrics: [
            { label: 'Emisiones Totales', value: carbonResult.totalCO2e, unit: 'kg CO₂e' },
            { label: 'Material', value: carbonResult.breakdown.material, unit: 'kg CO₂e' },
            { label: 'Producción', value: carbonResult.breakdown.production, unit: 'kg CO₂e' },
            { label: 'Transporte', value: carbonResult.breakdown.transport, unit: 'kg CO₂e' },
            { label: 'Fin de Vida', value: carbonResult.breakdown.endOfLife, unit: 'kg CO₂e' },
            { label: 'vs Promedio Sistema (4.2)', value: carbonResult.comparison.vsSystemAverage, unit: '%', trend: carbonResult.comparison.vsSystemAverage < 0 ? 'up' : 'down' },
          ],
        },
        { type: 'spacer', height: 15 },
        {
          type: 'text',
          text: 'Recomendaciones para Reducción:',
          style: 'bold',
        },
        {
          type: 'list',
          items: carbonResult.recommendations,
        },
      ],
    });
  }

  // SDG Alignment Section
  if (sdgResult) {
    sections.push({
      title: 'Alineación con Objetivos de Desarrollo Sostenible (ODS)',
      subtitle: `${sdgResult.totalSDGsAddressed}/17 ODS abordados - ${sdgResult.overallAlignment}% alineación`,
      content: [
        {
          type: 'text',
          text: generateSDGReportSummary(sdgResult),
        },
      ],
    });
  }

  // Certification Readiness
  sections.push({
    title: 'Estado de Certificaciones',
    content: [
      {
        type: 'text',
        text: `Copper Mark: ${esgResult.certificationReadiness.copperMark.ready ? '✅ LISTO' : '❌ PENDIENTE'} (Score: ${esgResult.certificationReadiness.copperMark.score}/80)`,
        style: 'bold',
      },
      ...(esgResult.certificationReadiness.copperMark.gaps.length > 0
        ? [{ type: 'list' as const, items: esgResult.certificationReadiness.copperMark.gaps }]
        : []
      ),
      { type: 'spacer', height: 10 },
      {
        type: 'text',
        text: `Ley REP: ${esgResult.certificationReadiness.repCompliance.ready ? '✅ CUMPLE' : '❌ NO CUMPLE'} (Score: ${esgResult.certificationReadiness.repCompliance.score}/70)`,
        style: 'bold',
      },
      ...(esgResult.certificationReadiness.repCompliance.gaps.length > 0
        ? [{ type: 'list' as const, items: esgResult.certificationReadiness.repCompliance.gaps }]
        : []
      ),
      { type: 'spacer', height: 10 },
      {
        type: 'text',
        text: `ISO 14001: ${esgResult.certificationReadiness.iso14001.ready ? '✅ LISTO' : '❌ PENDIENTE'} (Score: ${esgResult.certificationReadiness.iso14001.score}/30)`,
        style: 'bold',
      },
      ...(esgResult.certificationReadiness.iso14001.gaps.length > 0
        ? [{ type: 'list' as const, items: esgResult.certificationReadiness.iso14001.gaps }]
        : []
      ),
    ],
  });

  // Recommendations
  if (esgResult.recommendations.length > 0) {
    sections.push({
      title: 'Recomendaciones Prioritarias',
      subtitle: `Top ${esgResult.recommendations.length} acciones para mejorar score ESG`,
      content: [
        {
          type: 'list',
          items: esgResult.recommendations.map((rec, idx) =>
            `[${rec.dimension}] ${rec.priority.toUpperCase()}: ${rec.action} (Mejora: +${rec.potentialImprovement.toFixed(1)} pts)${rec.estimatedCostCLP ? ` - Costo: ${rec.estimatedCostCLP}` : ''}`
          ),
        },
      ],
    });
  }

  // Strengths and Weaknesses
  sections.push({
    title: 'Fortalezas y Áreas de Mejora',
    content: [
      {
        type: 'text',
        text: 'FORTALEZAS:',
        style: 'bold',
      },
      {
        type: 'list',
        items: esgResult.strengths.length > 0 ? esgResult.strengths : ['No se identificaron fortalezas destacadas'],
      },
      { type: 'spacer', height: 15 },
      {
        type: 'text',
        text: 'ÁREAS DE MEJORA:',
        style: 'bold',
      },
      {
        type: 'list',
        items: esgResult.weaknesses.length > 0 ? esgResult.weaknesses : ['Todas las áreas tienen desempeño aceptable'],
      },
    ],
  });

  const reportData: ReportData = {
    title: 'Reporte ESG Completo',
    subtitle: 'Environmental, Social & Governance Assessment',
    reportType: 'analytics',
    reportDate: data.reportDate,
    entityName: data.entityName,
    sections,
    preparedBy: 'Sistema SICREP - Calculadoras ESG',
  };

  return generateEnhancedReport(reportData);
}

function getClassificationText(classification: string): string {
  const map: Record<string, string> = {
    industry_leader: 'LÍDER DE INDUSTRIA',
    strong: 'FUERTE',
    average: 'PROMEDIO',
    needs_improvement: 'REQUIERE MEJORA',
    critical: 'CRÍTICO',
  };
  return map[classification] || classification.toUpperCase();
}

// ============================================================================
// MÓDULO CARBON FOOTPRINT - Reporte Standalone
// ============================================================================

export interface CarbonFootprintReportData {
  entityName: string;
  reportDate: Date;
  carbonInput: CarbonFootprintInput;
}

export async function generateCarbonFootprintReport(
  data: CarbonFootprintReportData
): Promise<Buffer> {
  const result = calculateCarbonFootprint(data.carbonInput);

  const sections: ReportSection[] = [
    {
      title: 'Resumen de Huella de Carbono',
      subtitle: `Basado en ISO 14067:2018 y Manual ESG SICREP 2025`,
      content: [
        {
          type: 'metrics',
          metrics: [
            { label: 'Emisiones Totales', value: result.totalCO2e, unit: 'kg CO₂e' },
            { label: 'Clasificación', value: result.classification.toUpperCase() },
            { label: 'vs Promedio Sistema (4.2)', value: result.comparison.vsSystemAverage, unit: '%', trend: result.comparison.vsSystemAverage < 0 ? 'up' : 'down' },
            { label: 'vs Benchmark Industria', value: result.comparison.vsIndustryBenchmark, unit: '%', trend: result.comparison.vsIndustryBenchmark < 0 ? 'up' : 'down' },
          ],
        },
        { type: 'spacer', height: 20 },
      ],
    },
    {
      title: 'Desglose de Emisiones',
      content: [
        {
          type: 'table',
          headers: ['Fuente', 'kg CO₂e', '% del Total'],
          rows: [
            ['Material', result.breakdown.material.toString(), `${((result.breakdown.material / result.totalCO2e) * 100).toFixed(1)}%`],
            ['Producción', result.breakdown.production.toString(), `${((result.breakdown.production / result.totalCO2e) * 100).toFixed(1)}%`],
            ['Transporte', result.breakdown.transport.toString(), `${((result.breakdown.transport / result.totalCO2e) * 100).toFixed(1)}%`],
            ['Fin de Vida', result.breakdown.endOfLife.toString(), `${((result.breakdown.endOfLife / result.totalCO2e) * 100).toFixed(1)}%`],
            ['TOTAL', result.totalCO2e.toString(), '100%'],
          ],
        },
        { type: 'spacer', height: 20 },
      ],
    },
    {
      title: 'Recomendaciones para Reducción',
      content: [
        {
          type: 'list',
          items: result.recommendations,
        },
      ],
    },
    {
      title: 'Metodología',
      content: [
        {
          type: 'text',
          text: 'Este análisis se basa en:',
        },
        {
          type: 'list',
          items: [
            'ISO 14067:2018 - Huella de carbono de productos',
            'Base de datos Ecoinvent 3.8',
            'Manual Técnico ESG SICREP 2025',
            'Estándares Copper Mark 2026',
            'Promedio sistema SICREP: 4.2 kg CO₂e por embalaje',
          ],
        },
      ],
    },
  ];

  const reportData: ReportData = {
    title: 'Reporte de Huella de Carbono',
    subtitle: 'Análisis según ISO 14067:2018',
    reportType: 'compliance',
    reportDate: data.reportDate,
    entityName: data.entityName,
    sections,
    preparedBy: 'Sistema SICREP - Calculadora de Carbono',
  };

  return generateEnhancedReport(reportData);
}

// ============================================================================
// EXPORTS
// ============================================================================

export const ModuleGenerators = {
  cps: {
    certificate: generateCPSCertificate,
  },
  shipments: {
    certificate: generateShipmentCertificate,
  },
  traceability: {
    report: generateTraceabilityReport,
  },
  monitoring: {
    monthlyReport: generateMonthlyMonitoringReport,
  },
  esg: {
    comprehensiveReport: generateComprehensiveESGReport,
    carbonFootprintReport: generateCarbonFootprintReport,
  },
};

export default ModuleGenerators;

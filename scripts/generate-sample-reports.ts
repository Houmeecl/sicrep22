/**
 * Script para generar ejemplos de todos los tipos de reportes
 * Ejecutar con: npx tsx scripts/generate-sample-reports.ts
 */

import { writeFileSync, mkdirSync } from "fs";
import { join } from "path";

// Importar generadores
import { generateOfficialREPCertificate, generateEvaluationReport } from "../server/pdf-generator";
import { generateGreenBondCertificate } from "../server/green-bond-certificate-generator";
import { generateISOCertificate } from "../server/iso-certificate-generator";
import { generateESGReport } from "../server/esg-pdf-generator";
import { generatePackagingCertificate } from "../server/packaging-certificate-generator";
import { generateSicrepSeal } from "../server/sicrep-seal-generator";

const OUTPUT_DIR = "./prueba";

async function generateAllReports() {
  console.log("Generando reportes de ejemplo...\n");

  // Crear carpeta si no existe
  mkdirSync(OUTPUT_DIR, { recursive: true });

  // 1. Certificado REP Oficial
  console.log("1. Generando Certificado REP Oficial...");
  try {
    const repCertData = {
      code: "REP-2024-001234",
      providerName: "Reciclajes Andinos SpA",
      providerRut: "76.543.210-K",
      cpsCode: "CPS-2024-0567",
      materialType: "Plástico PET",
      weight: "1500",
      recyclability: 95,
      scoreDocumentales: 28,
      scoreOperativos: 36,
      scoreValorAgregado: 25,
      scoreTotal: 89,
      nfcTag: "NFC-A1B2C3D4E5F6",
      blockchainHash: "0x7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b",
      qrCode: "REP-2024-001234",
      issuedAt: new Date(),
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      evaluatorName: "Juan Pérez González",
      auditorName: "María López Silva",
      sdgAlignment: [
        { goal: "ODS 12", description: "Producción y Consumo Responsables", indicator: "12.5" },
        { goal: "ODS 13", description: "Acción por el Clima", indicator: "13.2" },
        { goal: "ODS 14", description: "Vida Submarina", indicator: "14.1" },
      ],
    };
    const repPdf = await generateOfficialREPCertificate(repCertData);
    writeFileSync(join(OUTPUT_DIR, "01-certificado-rep-oficial.pdf"), repPdf);
    console.log("   ✓ Guardado: 01-certificado-rep-oficial.pdf");
  } catch (err) {
    console.error("   ✗ Error:", err);
  }

  // 2. Certificado de Bono Verde
  console.log("2. Generando Certificado de Bono Verde...");
  try {
    const greenBondData = {
      certificateId: "GB-2024-000789",
      projectName: "Proyecto Solar Atacama",
      projectId: "PSA-2024-001",
      issuerName: "EnergíaVerde Chile S.A.",
      issuerId: "96.789.012-3",
      carbonCredits: 1250.75,
      tokenizationId: "TOKEN-2024-ABC123",
      blockchainHash: "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
      issuedAt: new Date(),
      expiresAt: new Date(Date.now() + 730 * 24 * 60 * 60 * 1000),
      esgImpact: [
        { metric: "CO2 Evitado", value: "1250.75", unit: "tCO2e", description: "Reducción anual de emisiones" },
        { metric: "Energía Limpia", value: "5000", unit: "MWh", description: "Generación solar anual" },
        { metric: "Empleos Verdes", value: "45", unit: "puestos", description: "Empleos directos creados" },
      ],
      sdgAlignment: [
        { goal: "ODS 7", description: "Energía Asequible y No Contaminante", impact: "Alto" },
        { goal: "ODS 13", description: "Acción por el Clima", impact: "Muy Alto" },
        { goal: "ODS 8", description: "Trabajo Decente y Crecimiento Económico", impact: "Medio" },
      ],
    };
    const greenBondPdf = await generateGreenBondCertificate(greenBondData);
    writeFileSync(join(OUTPUT_DIR, "02-certificado-bono-verde.pdf"), greenBondPdf);
    console.log("   ✓ Guardado: 02-certificado-bono-verde.pdf");
  } catch (err) {
    console.error("   ✗ Error:", err);
  }

  // 3. Informe ESG
  console.log("3. Generando Informe ESG...");
  try {
    const esgData = {
      providerName: "Minera Sustentable Ltda.",
      providerRut: "77.888.999-0",
      reportPeriod: "Enero - Diciembre 2024",
      generatedDate: new Date(),
      certifications: [
        { code: "REP-001", material: "Cobre", weight: "5000", recyclability: 98 },
        { code: "REP-002", material: "Aluminio", weight: "2500", recyclability: 95 },
      ],
      esgMetrics: {
        absoluteEmissions: 125.5,
        avoidedEmissions: 450.25,
        carbonReductionPercent: 78.2,
        waterSaved: 15000,
        energySaved: 2500.5,
        wasteReduced: 800,
        recyclabilityScore: 92,
        copperMarkScore: 87.5,
        details: {
          materialBreakdown: [
            { material: "Cobre", weight: 5000, co2Impact: 45.2, waterImpact: 8000, energyImpact: 1200 },
            { material: "Aluminio", weight: 2500, co2Impact: 32.1, waterImpact: 4500, energyImpact: 800 },
            { material: "Plástico", weight: 1200, co2Impact: 28.3, waterImpact: 1500, energyImpact: 350 },
            { material: "Vidrio", weight: 800, co2Impact: 12.5, waterImpact: 600, energyImpact: 150 },
          ],
          calculations: {
            formula: "CO2e = Σ(Material_i × Factor_i × (1 - Reciclabilidad_i))",
            assumptions: [
              "Factores de emisión según IPCC 2021",
              "Eficiencia de reciclaje del 85%",
              "Mix eléctrico chileno 2024",
            ],
            sources: [
              "IPCC Guidelines for National GHG Inventories",
              "Copper Mark Assurance Framework v2.0",
            ],
          },
        },
      },
      copperMarkCompliance: {
        score: 87.5,
        status: "Approved" as const,
        validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      },
      blockchainHash: "0xabc123def456789abc123def456789abc123def456789abc123def456789abc1",
      sdgAlignment: [
        { goal: "ODS 12", description: "Producción Responsable", indicator: "12.2" },
        { goal: "ODS 13", description: "Acción Climática", indicator: "13.2" },
        { goal: "ODS 15", description: "Vida de Ecosistemas Terrestres", indicator: "15.1" },
      ],
    };
    const esgPdf = await generateESGReport(esgData);
    writeFileSync(join(OUTPUT_DIR, "03-informe-esg-huella-carbono.pdf"), esgPdf);
    console.log("   ✓ Guardado: 03-informe-esg-huella-carbono.pdf");
  } catch (err) {
    console.error("   ✗ Error:", err);
  }

  // 4. Certificado ISO
  console.log("4. Generando Certificado ISO...");
  try {
    const isoData = {
      certificateNumber: "ISO-14001-2024-0123",
      companyName: "EcoPackaging Chile S.A.",
      companyAddress: "Av. Providencia 1234, Piso 5, Santiago, Chile",
      standard: "ISO 14001:2015",
      scope: "Sistema de Gestión Ambiental para fabricación de embalajes sustentables",
      issueDate: new Date(),
      expiryDate: new Date(Date.now() + 1095 * 24 * 60 * 60 * 1000),
      auditorName: "Carlos Rodríguez Mendoza",
      auditDetails: {
        totalScore: 92,
        findings: {
          compliances: 45,
          nonCompliances: 2,
          observations: 8,
        },
        summary: "La organización demuestra un sólido compromiso con la gestión ambiental. Se identificaron 2 no conformidades menores relacionadas con la documentación de procedimientos de emergencia y la calibración de equipos de medición. Se recomienda fortalecer el programa de capacitación ambiental para nuevos empleados.",
      },
    };
    const isoPdf = await generateISOCertificate(isoData);
    writeFileSync(join(OUTPUT_DIR, "04-certificado-iso-auditoria.pdf"), isoPdf);
    console.log("   ✓ Guardado: 04-certificado-iso-auditoria.pdf");
  } catch (err) {
    console.error("   ✗ Error:", err);
  }

  // 5. Certificado de Embalaje
  console.log("5. Generando Certificado de Embalaje...");
  try {
    const packagingData = {
      shipmentCode: "EMB-2024-005678",
      providerName: "Empaques Verdes SpA",
      providerRut: "76.111.222-3",
      clientName: "Supermercados Del Sur S.A.",
      clientRut: "96.555.666-7",
      totalWeightGr: 2500,
      recyclableWeightGr: 2375,
      recyclabilityPercent: 95,
      recyclabilityLevel: "Excelente",
      components: [
        { material: "Cartón Corrugado", description: "Caja principal", unitWeightGr: 450, quantity: 2, totalWeightGr: 900, isRecyclable: true },
        { material: "PET Reciclado", description: "Film protector", unitWeightGr: 50, quantity: 5, totalWeightGr: 250, isRecyclable: true },
        { material: "Papel Kraft", description: "Relleno amortiguador", unitWeightGr: 150, quantity: 3, totalWeightGr: 450, isRecyclable: true },
        { material: "Cinta adhesiva", description: "Sellado", unitWeightGr: 25, quantity: 4, totalWeightGr: 100, isRecyclable: false },
      ],
      carbonFootprint: 0.85,
      waterUsage: 12.5,
      energyUsage: 3.2,
      recyclabilityScore: 95,
      qrCode: "EMB-2024-005678",
      nfcTag: "NFC-EMB-12345",
      blockchainHash: "0xdef789abc123456789def789abc123456789def789abc123456789def789abc1",
      certifiedAt: new Date(),
      deliveredAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      certifiedBy: "Inspector Ambiental REP",
      sdgAlignment: ["ODS 12", "ODS 13", "ODS 14"],
    };
    const packagingPdf = await generatePackagingCertificate(packagingData);
    writeFileSync(join(OUTPUT_DIR, "05-certificado-embalaje.pdf"), packagingPdf);
    console.log("   ✓ Guardado: 05-certificado-embalaje.pdf");
  } catch (err) {
    console.error("   ✗ Error:", err);
  }

  // 6. Sello SICREP (3 tamaños)
  console.log("6. Generando Sellos SICREP...");
  try {
    const sealData = {
      certificationCode: "SICREP-2024-001234",
      providerName: "Reciclajes Andinos SpA",
      providerRut: "76.543.210-K",
      nfcTag: "NFC-SEAL-ABC123",
      qrCode: "SICREP-2024-001234",
      blockchainHash: "0x123abc456def789",
      issuedAt: new Date(),
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      scoreTotal: 89,
      status: "APROBADO",
      materialType: "Plástico PET",
      recyclability: 95,
    };

    const sealSmall = await generateSicrepSeal(sealData, "small");
    writeFileSync(join(OUTPUT_DIR, "06a-sello-sicrep-pequeno.pdf"), sealSmall);
    console.log("   ✓ Guardado: 06a-sello-sicrep-pequeno.pdf");

    const sealMedium = await generateSicrepSeal(sealData, "medium");
    writeFileSync(join(OUTPUT_DIR, "06b-sello-sicrep-mediano.pdf"), sealMedium);
    console.log("   ✓ Guardado: 06b-sello-sicrep-mediano.pdf");

    const sealLarge = await generateSicrepSeal(sealData, "large");
    writeFileSync(join(OUTPUT_DIR, "06c-sello-sicrep-grande.pdf"), sealLarge);
    console.log("   ✓ Guardado: 06c-sello-sicrep-grande.pdf");
  } catch (err) {
    console.error("   ✗ Error:", err);
  }

  // 7. Reporte de Evaluación
  console.log("7. Generando Reporte de Evaluación...");
  try {
    const evalData = {
      code: "EVAL-2024-000456",
      providerName: "Plásticos Reciclados del Norte Ltda.",
      providerRut: "77.222.333-4",
      cpsCode: "CPS-2024-0789",
      materialType: "HDPE",
      weight: "3200",
      recyclability: 88,
      scoreDocumentales: 25,
      scoreOperativos: 32,
      scoreValorAgregado: 22,
      scoreTotal: 79,
      nfcTag: "NFC-EVAL-XYZ789",
      blockchainHash: "0x999888777666555444333222111000aaabbbcccdddeeefff",
      qrCode: "EVAL-2024-000456",
      issuedAt: new Date(),
      expiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
    };
    const evalPdf = await generateEvaluationReport(evalData);
    writeFileSync(join(OUTPUT_DIR, "07-reporte-evaluacion.pdf"), evalPdf);
    console.log("   ✓ Guardado: 07-reporte-evaluacion.pdf");
  } catch (err) {
    console.error("   ✗ Error:", err);
  }

  console.log("\n========================================");
  console.log("Generación completada!");
  console.log(`Todos los reportes guardados en: ${OUTPUT_DIR}/`);
  console.log("========================================\n");
}

generateAllReports().catch(console.error);

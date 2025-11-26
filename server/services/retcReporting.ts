/**
 * RETC Reporting Service - Ley 20.920 Compliance
 * Generates RETC XML exports for Chilean environmental authority (MMA)
 */

import { db } from "../db";
import { eq } from "drizzle-orm";
import { shipments, packagingComponents, providers, retcReports } from "@shared/schema";

export interface RETCReportParams {
  providerId: string;
  year: number;
  period: "annual" | "quarterly" | "monthly";
  startDate: Date;
  endDate: Date;
}

export async function generateRETCReport(params: RETCReportParams): Promise<string> {
  const { providerId, year, period, startDate, endDate } = params;

  // Fetch provider
  const [provider] = await db.select().from(providers).where(eq(providers.id, providerId));
  if (!provider) throw new Error("Proveedor no encontrado");

  // Fetch shipments in period
  const shipmentsList = await db.select().from(shipments)
    .where(eq(shipments.providerId, providerId));

  const filteredShipments = shipmentsList.filter(s => 
    s.certifiedAt && s.certifiedAt >= startDate && s.certifiedAt <= endDate
  );

  // Calculate totals by material
  const materialTotals: Record<string, { kg: number; count: number }> = {
    papel_carton: { kg: 0, count: 0 },
    plasticos: { kg: 0, count: 0 },
    vidrio: { kg: 0, count: 0 },
    metales: { kg: 0, count: 0 },
    madera: { kg: 0, count: 0 },
    compuestos: { kg: 0, count: 0 },
    otros: { kg: 0, count: 0 },
  };

  for (const shipment of filteredShipments) {
    const components = await db.select().from(packagingComponents)
      .where(eq(packagingComponents.shipmentId, shipment.id));

    for (const comp of components) {
      const kg = (comp.totalWeightGr || 0) / 1000;
      materialTotals[comp.material].kg += kg;
      materialTotals[comp.material].count += 1;
    }
  }

  // Generate XML for RETC (Ministerio del Medio Ambiente)
  const xmlContent = buildRETCXML(
    provider.rut,
    provider.name,
    provider.email,
    year,
    period,
    startDate,
    endDate,
    materialTotals,
    filteredShipments
  );

  return xmlContent;
}

function translateMaterial(material: string): string {
  const translations: Record<string, string> = {
    papel_carton: "Papel y Cartón",
    plasticos: "Plásticos",
    vidrio: "Vidrio",
    metales: "Metales",
    madera: "Madera",
    compuestos: "Materiales Compuestos",
    otros: "Otros Materiales",
  };
  return translations[material] || material;
}

function buildRETCXML(
  rut: string,
  name: string,
  email: string,
  year: number,
  period: string,
  startDate: Date,
  endDate: Date,
  materialTotals: Record<string, { kg: number; count: number }>,
  shipments: any[]
): string {
  const materialesXML = Object.entries(materialTotals)
    .filter(([_, data]) => data.kg > 0)
    .map(([material, data]) => `
    <Material>
      <Nombre>${translateMaterial(material)}</Nombre>
      <Codigo>${material}</Codigo>
      <PesoTotal_kg>${data.kg.toFixed(2)}</PesoTotal_kg>
      <Cantidad_Unidades>${data.count}</Cantidad_Unidades>
      <Origen>Reciclado</Origen>
      <Destino>Valorización</Destino>
    </Material>`)
    .join("");

  const co2Offset = (shipments.reduce((sum, s) => sum + (s.recyclableWeightGr || 0), 0) * 0.0015).toFixed(2);

  return `<?xml version="1.0" encoding="UTF-8"?>
<RETC xmlns="http://www.mma.gob.cl/retc" version="1.0">
  <Declarante>
    <RUT>${rut}</RUT>
    <RazonSocial>${name}</RazonSocial>
    <Email>${email}</Email>
  </Declarante>
  <Periodo>
    <Año>${year}</Año>
    <Tipo>${period.toUpperCase()}</Tipo>
    <FechaInicio>${startDate.toISOString().split("T")[0]}</FechaInicio>
    <FechaFin>${endDate.toISOString().split("T")[0]}</FechaFin>
  </Periodo>
  <Envases>
${materialesXML}
  </Envases>
  <CO2_Offset>
    <Total_kg>${co2Offset}</Total_kg>
  </CO2_Offset>
  <Firmante>
    <Nombre>${name}</Nombre>
    <Cargo>Gerente de Cumplimiento</Cargo>
    <Fecha>${new Date().toISOString().split("T")[0]}</Fecha>
  </Firmante>
</RETC>`;
}

export async function saveRETCReport(
  providerId: string,
  year: number,
  period: string,
  xmlContent: string,
  userId: string
): Promise<any> {
  const code = `RETC-${year}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

  const report = {
    code,
    providerId,
    year,
    period,
    xmlContent,
    status: "generated",
    generatedBy: userId,
    generatedAt: new Date(),
  };

  return await db.insert(retcReports).values(report as any).returning();
}

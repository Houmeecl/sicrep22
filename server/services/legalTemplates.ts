/**
 * Legal Templates Service
 * Generates required compliance documents per Chilean Law 20.920
 */

export interface ComplianceDocument {
  title: string;
  content: string;
  generatedAt: string;
}

/**
 * POE - Procedimiento Operación Estándar
 * Information to customers about packaging and environmental responsibility
 */
export function generatePOETemplate(companyName: string, companyRut: string): ComplianceDocument {
  return {
    title: "Procedimiento Operación Estándar (POE) - Información a Clientes",
    content: `
# PROCEDIMIENTO OPERACIÓN ESTÁNDAR
## Información sobre Responsabilidad Extendida del Productor (REP)

**Empresa:** ${companyName}
**RUT:** ${companyRut}
**Fecha de Emisión:** ${new Date().toLocaleDateString("es-CL")}

---

## 1. INTRODUCCIÓN

De conformidad con la Ley 20.920 sobre Responsabilidad Extendida del Productor (REP), esta empresa se compromete a informar a sus clientes sobre el sistema de gestión de envases y embalajes.

## 2. OBLIGACIONES DEL PRODUCTOR

- Garantizar el reciclaje y valorización de envases
- Mantener un sistema de trazabilidad de embalajes
- Reportar pesos y materiales al RETC anualmente
- Implementar mejoras en sostenibilidad de envases

## 3. INFORMACIÓN AL CLIENTE

Todos los envases/embalajes de ${companyName} son:
- ✓ Reciclables o valorizables según Ley 20.920
- ✓ Rastreables mediante tecnología NFC/QR
- ✓ Certificados por SICREP (Sistema Integral de Certificación REP)

## 4. PARTICIPACIÓN EN META

${companyName} se compromete a participar activamente en la meta nacional de:
- Recolección y valorización de envases
- Reducción de residuos en origen
- Educación ambiental de clientes

## 5. CONTACTO

Para consultas sobre REP contactar a: compliance@${companyName.toLowerCase().replace(/\\s+/g, "-")}.cl

---

**Certificación:** Sistema de Trazabilidad NFC implementado
**Validación:** Blockchain - Polygon Mumbai Testnet
**Próxima Renovación:** ${new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toLocaleDateString("es-CL")}
    `,
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Plantilla de Reporte de Envases
 * Mandatory document showing weight and material composition
 */
export function generatePackagingReportTemplate(
  companyName: string,
  year: number,
  materials: Record<string, number>
): ComplianceDocument {
  const totalKg = Object.values(materials).reduce((a, b) => a + b, 0);

  const materialRows = Object.entries(materials)
    .map(([material, kg]) => {
      const percent = ((kg / totalKg) * 100).toFixed(1);
      return `| ${translateMaterial(material)} | ${kg.toFixed(2)} kg | ${percent}% |`;
    })
    .join("\n");

  return {
    title: `Reporte de Envases ${year}`,
    content: `
# REPORTE DE ENVASES Y EMBALAJES
## Declaración de Responsabilidad Extendida del Productor

**Empresa:** ${companyName}
**Año:** ${year}
**Fecha de Generación:** ${new Date().toLocaleDateString("es-CL")}
**Cumplimiento:** Ley 20.920 - D.S. 12/2020

---

## RESUMEN EJECUTIVO

Total de Envases Reportados: **${totalKg.toFixed(2)} kg**

### Desglose por Material

| Material | Peso | Porcentaje |
|----------|------|-----------|
${materialRows}

---

## CUMPLIMIENTO DE METAS

✓ Meta Nacional de Recolección: En proceso
✓ Meta Nacional de Valorización: En proceso
✓ Reducción de Residuos: Implementado
✓ Educación Ambiental: Activo

## CERTIFICACIÓN

- Todos los envases incluidos han sido certificados por SICREP
- Trazabilidad completa mediante NFC tags
- Registro en blockchain para inmutabilidad

## DECLARO BAJO PROTESTA DE DECIR VERDAD

Las informaciones consignadas en este reporte son fidedignas y han sido obtenidas de nuestros registros de producción y distribución.

---

*Documento generado automáticamente por Sistema SICREP*
*Firma digital de conformidad con Ley 19.799*
    `,
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Plan de Manejo de Residuos
 * Required management plan for packaging waste
 */
export function generateWasteManagementPlanTemplate(companyName: string): ComplianceDocument {
  return {
    title: "Plan de Manejo de Residuos de Envases",
    content: `
# PLAN DE MANEJO DE RESIDUOS DE ENVASES
## Gestión de Responsabilidad Extendida del Productor

**Empresa:** ${companyName}
**Fecha de Elaboración:** ${new Date().toLocaleDateString("es-CL")}
**Vigencia:** 12 meses
**Ley Base:** 20.920 - D.S. 12/2020

---

## OBJETIVO GENERAL

Implementar un sistema integral para la gestión responsable de envases y embalajes de conformidad con la Ley REP.

## ALCANCE

Este plan aplica a:
- Todos los envases producidos/distribuidos
- Materiales: papel, cartón, plásticos, vidrio, metales, maderas, compuestos
- Volumen: ${companyName} toda su operación

## DESCRIPCIÓN DE ENVASES

### Tipos de Envases Utilizados

1. **Primarios** - Contacto directo con producto
2. **Secundarios** - Agrupación de primarios
3. **Terciarios** - Transporte y almacenaje

## SISTEMA DE TRAZABILIDAD

### Tecnología Implementada

- **NFC Tags:** Identificación única de bultos
- **QR Codes:** Acceso público a información
- **Blockchain:** Registro inmutable de trazabilidad
- **Dashboard:** Seguimiento en tiempo real

## METAS DE GESTIÓN

### Año ${new Date().getFullYear()}

- Recolección: 50% de envases
- Valorización: 100% de recolectados
- Reciclaje: 80% material reciclable
- Energía de residuos: 20% complementario

## PLAN DE ACCIÓN

1. **Identificación y clasificación** de envases
2. **Etiquetado** con información ambiental
3. **Distribución** con instrucciones de reciclaje
4. **Recolección** asociada con recicladores
5. **Reporte** anual a MMA/RETC

## RESPONSABLES

- Gerente de Cumplimiento Ambiental
- Jefe de Logística
- Coordinador de Sustentabilidad
- Equipo de Operaciones

## REVISIÓN Y MEJORA CONTINUA

Este plan será revisado semestralmente para incorporar mejoras y ajustarse a regulaciones actualizadas.

---

*Plan certificado por SICREP - Sistema Integral de Certificación REP*
*Vigencia hasta: ${new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toLocaleDateString("es-CL")}*
    `,
    generatedAt: new Date().toISOString(),
  };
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

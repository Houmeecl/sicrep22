# Análisis: Evaluación Inicial Basada en Normas y Ley REP

## 📋 Resumen Ejecutivo

Este documento analiza el sistema de **Evaluación Inicial** de SICREP, que está fundamentado en **normas técnicas**, **estándares internacionales**, y la **Ley 20.920 (LEY REP)** con su umbral de **300 kg/año**.

---

## 1. Marco Normativo y Legal

### 1.1 Ley 20.920 - Responsabilidad Extendida del Productor (REP)

**Artículo Clave - Umbral de 300 kg:**

```
Los productores que introduzcan al mercado menos de 300 kg de productos
prioritarios al año estarán EXENTOS de cumplir las metas de recolección
y valorización.
```

**Interpretación SICREP:**
- Los proveedores que venden productos con embalaje son considerados "productores"
- Si manejan **< 300 kg/año** → EXENTOS de metas obligatorias
- Pero pueden **certificarse voluntariamente** para demostrar cumplimiento
- **Target de SICREP:** PYMES locales con < 300 kg/año que venden a mineras

**Ubicación:** `MANUAL_EVALUADOR_AUDITOR.md:41`, `LandingHero.tsx:21-28`

---

### 1.2 Normas Técnicas Aplicables

| Norma/Decreto | Aplicación | Referencia |
|---------------|------------|------------|
| **Ley 20.920** | Responsabilidad Extendida del Productor | Base legal |
| **D.S. 12/2020** | Metas para envases y embalajes | Obligaciones específicas |
| **D.S. 148** | Reglamento de residuos peligrosos | Plan gestión residuos |
| **ISO 19011:2018** | Directrices para auditoría de sistemas | Proceso auditoría |
| **ISO 14001:2015** | Sistemas de gestión ambiental | Certificación ambiental |
| **ISO 14067:2018** | Huella de carbono | Cálculo emisiones |
| **NCh 3322** | Norma chilena (embalajes) | Reportes técnicos |
| **NCh 3485:2022** | Factores de emisión | Cálculo CO₂e |
| **Copper Mark** | Estándar minería responsable | Benchmark sector |

**Referencias:**
- `MANUAL_AUDITOR_INTERNO.md:284-291`
- `MANUAL_EVALUADOR_AUDITOR.md:274-282`
- `SISTEMA_NORMATIVO_COMPLETO.md:55`

---

## 2. Evaluación Inicial: Proceso de 10 Fases

### 2.1 Flujo Completo (15-20 días)

```
┌─────────────────────────────────────────────────────────────────┐
│  FASE 0: Solicitud Inicial                                      │
│  ├─ Proveedor completa formulario                               │
│  ├─ Declaración: < 300 kg/año (clave)                           │
│  └─ Documentos básicos (RUT, certificado vigencia)              │
├─────────────────────────────────────────────────────────────────┤
│  FASE 1: Pago Pendiente                                         │
│  ├─ Monto: $250,000 CLP / 500 PEN                               │
│  └─ Validación factura                                          │
├─────────────────────────────────────────────────────────────────┤
│  FASE 2: Revisión Documental ⭐ BASADO EN NORMAS               │
│  ├─ Manual Gestión Ambiental (ISO 14001)                        │
│  ├─ Política Sustentabilidad (firmada gerencia)                 │
│  ├─ Licencias Ambientales (vigentes)                            │
│  ├─ Fichas Técnicas Materiales (NCh 3322)                       │
│  ├─ Plan Gestión Residuos (D.S. 148)                            │
│  └─ Mínimo: 80% documentación completa                          │
├─────────────────────────────────────────────────────────────────┤
│  FASE 3: Evaluación Preliminar ⭐ BASADO EN NORMAS             │
│  ├─ Autoevaluación del proveedor                                │
│  ├─ Matriz de Cumplimiento Legal (Ley 20.920, DS 12/2020)       │
│  ├─ Evidencias fotográficas                                     │
│  └─ Identificación de gaps                                      │
├─────────────────────────────────────────────────────────────────┤
│  FASE 4: Visita en Terreno                                      │
│  ├─ Verificación instalaciones                                  │
│  ├─ Entrevistas personal                                        │
│  └─ Documentación hallazgos                                     │
├─────────────────────────────────────────────────────────────────┤
│  FASE 5: Análisis de Cumplimiento ⭐ CLASIFICACIÓN NC          │
│  ├─ NC Mayor: Incumplimiento crítico                            │
│  ├─ NC Menor: Desviación parcial                                │
│  ├─ Observación: Oportunidad de mejora                          │
│  └─ Plan de Acción Correctiva                                   │
├─────────────────────────────────────────────────────────────────┤
│  FASE 6: Dictamen Técnico ⭐ CÁLCULO SCORES                    │
│  ├─ Score ESG (70+ aprueba, 60-69 condicional)                  │
│  ├─ Score Copper Mark (60+ aprueba)                             │
│  ├─ Reciclabilidad (60%+ mínimo)                                │
│  ├─ Reducción CO₂ (40%+ mínimo, NCh 3485:2022)                  │
│  ├─ Trazabilidad (50%+ mínimo)                                  │
│  └─ Sin NC Mayores pendientes                                   │
├─────────────────────────────────────────────────────────────────┤
│  FASE 7: Aprobación Comité                                      │
│  ├─ Quorum: 3 miembros mínimo                                   │
│  ├─ Votación mayoría simple                                     │
│  └─ Acta firmada                                                │
├─────────────────────────────────────────────────────────────────┤
│  FASE 8: Emisión Certificado                                    │
│  ├─ Código SICREP-CERT-YYYY-XXXXX                               │
│  ├─ Certificado PDF oficial                                     │
│  ├─ Tag NFC asignado                                            │
│  └─ Registro blockchain (opcional)                              │
├─────────────────────────────────────────────────────────────────┤
│  FASE 9: Publicación                                            │
│  └─ Directorio público de proveedores                           │
├─────────────────────────────────────────────────────────────────┤
│  FASE 10: Seguimiento                                           │
│  ├─ Auditorías semestrales                                      │
│  ├─ Reportes trimestrales                                       │
│  └─ Renovación anual                                            │
└─────────────────────────────────────────────────────────────────┘
```

**Fuente:** `MANUAL_EVALUADOR_AUDITOR.md:33-260`

---

## 3. Criterios de Evaluación Basados en Normas

### 3.1 Scores Mínimos para Aprobación

| Categoría | Norma Base | Mínimo Aprobación | Óptimo |
|-----------|------------|-------------------|--------|
| **Documentación** | ISO 14001 | 80% | 100% |
| **Score ESG** | Copper Mark | 70 (60 condicional) | 85+ |
| **Score Copper Mark** | Copper Mark | 60 | 75+ |
| **Reciclabilidad** | NCh 3322 | 60% | 85%+ |
| **Reducción CO₂** | ISO 14067 | 40% | 60%+ |
| **Trazabilidad** | Sistema NFC | 50% | 80%+ |

**Fuente:** `MANUAL_EVALUADOR_AUDITOR.md:263-273`

---

### 3.2 Fórmula Score ESG

```javascript
SCORE_ESG = Σ(Métrica × Peso)

Componentes:
- Reducción CO₂:       30%  (ISO 14067:2018, NCh 3485:2022)
- Reciclabilidad:      25%  (NCh 3322)
- Eficiencia Agua:     20%  (ISO 14001)
- Eficiencia Energía:  15%  (ISO 14001)
- Trazabilidad:        10%  (Sistema SICREP NFC)

Total:                100%
```

**Decisión:**
- Score ≥ 70 y sin NC Mayores → **APROBAR**
- Score ≥ 60 con NC Menores → **APROBAR CON CONDICIONES**
- Score < 60 o NC Mayores pendientes → **RECHAZAR**

**Fuente:** `MANUAL_EVALUADOR_AUDITOR.md:174-200`

---

### 3.3 Factores de Emisión (NCh 3485:2022)

| Material | Virgen (kg CO₂e/kg) | Reciclado (kg CO₂e/kg) | Reducción |
|----------|---------------------|------------------------|-----------|
| Metales | 8.9 | 0.89 | 90% |
| Plásticos | 6.0 | 2.1 | 65% |
| Papel/Cartón | 1.32 | 0.77 | 42% |
| Vidrio | 0.85 | 0.59 | 31% |

**Aplicación:**
```javascript
CO₂_Total = Σ(Peso_Material × Factor_Emisión)

Peso por Ley REP:
- Si < 300 kg/año → Certificación VOLUNTARIA
- Si ≥ 300 kg/año → Certificación OBLIGATORIA
```

**Fuente:** `MANUAL_EVALUADOR_AUDITOR.md:274-282`

---

## 4. Clasificación de No Conformidades (NC)

### 4.1 Tipos según ISO 19011:2018

| Tipo | Definición | Acción Requerida | Plazo |
|------|------------|------------------|-------|
| **NC Mayor** | Incumplimiento crítico de requisitos normativos | Corrección inmediata obligatoria | N/A |
| **NC Menor** | Desviación parcial de estándares | Plan de acción documentado | 30 días |
| **Observación** | Riesgo potencial o mejora sugerida | Recomendación (opcional) | N/A |
| **Fortaleza** | Buena práctica identificada | Documentar para benchmark | N/A |

**Ejemplos NC Mayor:**
- No tener Plan de Gestión de Residuos (D.S. 148)
- Licencias ambientales vencidas
- Score ESG < 60
- Peso real ≥ 300 kg pero declaró < 300 kg (falsedad)

**Ejemplos NC Menor:**
- Manual de Gestión Ambiental incompleto
- Política de Sustentabilidad sin firma de gerencia
- Documentación fotográfica insuficiente

**Fuente:**
- `MANUAL_EVALUADOR_AUDITOR.md:144-152`
- `MANUAL_AUDITOR_INTERNO.md:206-211`

---

## 5. Conexión con Sistema de Solicitud de Documentos

### 5.1 Implementación Actual

Creé un sistema estructurado de solicitud de documentos que **SE ALINEA** con las normas:

**Archivo:** `server/document-requirements.ts`

#### REP Module - 13 Documentos (5 fases)

```typescript
FASE: solicitud_inicial (Día 1)
├─ Certificado RUT (requisito SII)
├─ Escritura constitución empresa (requisito legal)
└─ Poderes representante legal (validación)

FASE: revision_documental (Días 2-7) ⭐ BASADO EN NORMAS
├─ Factura de pago (15 UF)
├─ Guía despacho tipo (D.S. 12/2020)
├─ Catálogo productos (trazabilidad)
└─ Declaración jurada peso < 300kg (Ley 20.920) ⭐⭐⭐

FASE: evaluacion_preliminar (Días 8-15) ⭐ BASADO EN NORMAS
├─ Ficha técnica embalajes (NCh 3322)
└─ Listado proveedores embalajes

FASE: visita_terreno (Días 16-20)
├─ Plano instalaciones (opcional)
└─ Protocolo seguridad (opcional)

FASE: analisis_cumplimiento (Días 21-25) ⭐ BASADO EN NORMAS
├─ Certificado ISO 14001 (opcional pero suma puntos)
└─ Reporte sustentabilidad (opcional pero suma puntos ESG)
```

**Ubicación:** `server/document-requirements.ts:34-155`

---

### 5.2 Packaging Module - Certificación Inicial (8 fases)

```typescript
FASE: solicitud_inicial
├─ Certificado RUT
└─ Acreditación REP vigente ⭐ (requiere certificación REP previa)

FASE: revision_documental ⭐ BASADO EN NORMAS
├─ Ficha técnica embalaje (NCh 3322)
├─ Análisis composición material (laboratorio)
└─ Certificado reciclabilidad (fabricante/lab)

FASE: evaluacion_preliminar ⭐ BASADO EN NORMAS
├─ Plano/esquema empaque
└─ Volumen mensual estimado (para verificar < 300kg/año)
```

**Ubicación:** `server/document-requirements.ts:161-228`

---

### 5.3 Packaging Module - Renovación Mensual (3 fases)

```typescript
FASE: renovacion_mensual (Días 1-2)
├─ Reporte uso mensual ⭐ (peso total del mes)
├─ Registro despachos del mes (trazabilidad NFC)
└─ Novedades materiales (opcional)

FASE: revision_rapida (Días 3-4)
└─ Evaluador verifica: peso acumulado < 300kg/año

FASE: renovacion_aprobada (Día 5)
└─ Certificado renovado por 1 mes adicional
```

**Ubicación:** `server/document-requirements.ts:230-259`

---

## 6. Peso por Ley REP: Lógica de Validación

### 6.1 Declaración Inicial (< 300 kg/año)

**Documento Requerido:**
```typescript
{
  documentType: "declaracion_peso",
  documentName: "Declaración jurada de peso anual de embalajes",
  description: "Declaración jurada firmada indicando que manejan
                menos de 300kg anuales de embalajes",
  phase: "revision_documental",
  isRequired: true,  // ⭐ OBLIGATORIO
  daysToComplete: 3
}
```

**Validación:**
1. Proveedor declara peso anual estimado
2. Si < 300 kg → Certificación voluntaria (exento de metas)
3. Si ≥ 300 kg → No aplica SICREP (debe cumplir metas REP directamente)

**Ubicación:** `server/document-requirements.ts:91-97`

---

### 6.2 Verificación Mensual (Packaging)

**Para renovaciones mensuales, el sistema debe:**

```typescript
// Pseudo-código propuesto
async function canRenewMonthlyPackaging(certificationId: string) {
  // 1. Obtener certificación inicial
  const initialCert = await getInitialCertification(certificationId);

  // 2. Sumar peso de todos los reportes mensuales del año
  const monthlyReports = await getMonthlyReports(
    initialCert.id,
    currentYear
  );

  const totalYearWeight = monthlyReports.reduce(
    (sum, report) => sum + report.weightKg,
    0
  );

  // 3. Validar umbral 300 kg ⭐
  if (totalYearWeight >= 300) {
    return {
      canRenew: false,
      reason: "Ha superado el umbral de 300 kg/año. Debe aplicar
               directamente a metas REP según Ley 20.920"
    };
  }

  return { canRenew: true };
}
```

**Actualmente implementado:**
- ✅ Sistema de renovación mensual
- ✅ Reporte de uso mensual obligatorio
- ❌ **FALTA:** Validación automática del umbral 300 kg acumulado anual

**Ubicación a implementar:** `server/services/monthlyCertificationService.ts`

---

## 7. Auditoría Interna vs Auditoría de Evaluación

### 7.1 Diferencias Clave

| Aspecto | Auditor Interno | Evaluador/Auditor Externo |
|---------|-----------------|---------------------------|
| **Objetivo** | Verificar calidad del PROCESO | Evaluar cumplimiento del PROVEEDOR |
| **Enfoque** | Sistema de gestión SICREP | Requisitos normativos (Ley 20.920, ISOs) |
| **Reporta a** | Gerencia SICREP | Comité de Certificación |
| **Frecuencia** | Trimestral | Por cada certificación |
| **Norma base** | ISO 19011:2018 | Ley 20.920 + ISOs |

**Fuentes:**
- `MANUAL_AUDITOR_INTERNO.md:18-25`
- `MANUAL_EVALUADOR_AUDITOR.md:10-15`

---

### 7.2 Roles en el Sistema

```
┌─────────────────────────────────────────────────────────────┐
│  PROVEEDOR                                                   │
│  └─ Solicita certificación, sube documentos                 │
├─────────────────────────────────────────────────────────────┤
│  EVALUADOR (evaluador1)                                      │
│  ├─ Revisa documentos (Fase 2-3)                            │
│  ├─ Realiza visita terreno (Fase 4)                         │
│  ├─ Clasifica NC (Fase 5)                                   │
│  └─ Basado en: Ley 20.920, D.S. 148, ISOs, NCh             │
├─────────────────────────────────────────────────────────────┤
│  AUDITOR EXTERNO (auditor1)                                  │
│  ├─ Emite dictamen técnico (Fase 6)                         │
│  ├─ Calcula scores ESG y Copper Mark                        │
│  ├─ Recomienda: Aprobar / Condicional / Rechazar            │
│  └─ Presenta al comité (Fase 7)                             │
├─────────────────────────────────────────────────────────────┤
│  COMITÉ DE CERTIFICACIÓN                                     │
│  ├─ Revisa dictamen                                         │
│  ├─ Vota (quorum 3, mayoría simple)                         │
│  └─ Emite resolución final                                  │
├─────────────────────────────────────────────────────────────┤
│  AUDITOR INTERNO (auditor_interno)                           │
│  ├─ Audita el PROCESO (no al proveedor)                     │
│  ├─ Verifica calidad de evaluaciones                        │
│  ├─ Revisa KPIs (tiempo ≤60 días, aprobación ≥70%)          │
│  └─ Reporta a Gerencia SICREP                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 8. Integración con Calculadoras y NFC

### 8.1 Carbon Footprint Calculator

**Basado en:** ISO 14067:2018 + NCh 3485:2022

```typescript
// server/calculators/carbon-footprint-calculator.ts
export function calculateCarbonFootprint(packaging: Packaging) {
  const emissionFactors = {
    PLASTICOS: { virgin: 6.0, recycled: 2.1 },
    PAPEL_CARTON: { virgin: 1.32, recycled: 0.77 },
    METALES: { virgin: 8.9, recycled: 0.89 },
    VIDRIO: { virgin: 0.85, recycled: 0.59 }
  };

  const factor = packaging.recyclability > 50
    ? emissionFactors[packaging.material].recycled
    : emissionFactors[packaging.material].virgin;

  return packaging.weightKg * factor; // kg CO₂e
}
```

**Usado en:** Fase 6 (Dictamen Técnico) para calcular Score ESG

---

### 8.2 ESG Calculator

**Basado en:** Copper Mark + ISO 14001

```typescript
// server/calculators/esg-calculator.ts
export function calculateESGScore(data: ProviderData) {
  const environmental = (
    data.co2Reduction * 0.30 +      // 30% - NCh 3485:2022
    data.recyclability * 0.25 +     // 25% - NCh 3322
    data.waterEfficiency * 0.20 +   // 20% - ISO 14001
    data.energyEfficiency * 0.15    // 15% - ISO 14001
  );

  const social = data.socialScore;    // Copper Mark
  const governance = data.govScore;   // Copper Mark

  // E (40%) + S (30%) + G (30%) = 100%
  return (environmental * 0.40) + (social * 0.30) + (governance * 0.30);
}
```

**Usado en:** Fase 6 (Dictamen Técnico)

---

### 8.3 NFC Event Aggregator

**Basado en:** Sistema de trazabilidad SICREP

```typescript
// server/calculators/nfc-event-aggregator.ts
export async function aggregateMonthlyWeight(
  certificationId: string,
  month: number,
  year: number
) {
  // Agregar eventos NFC del mes
  const events = await getNFCEvents(certificationId, month, year);

  const totalWeight = events
    .filter(e => e.eventType === 'DESPACHO')
    .reduce((sum, e) => sum + e.weightKg, 0);

  // ⭐ VALIDACIÓN CRÍTICA
  if (totalWeight > 25) { // ~300kg/año ÷ 12 meses = 25 kg/mes
    throw new Error(
      `Peso mensual (${totalWeight} kg) excede promedio permitido.
       Riesgo de superar 300 kg/año`
    );
  }

  return totalWeight;
}
```

**Usado en:** Renovación mensual (Packaging)

---

## 9. Análisis de Gaps y Recomendaciones

### 9.1 ✅ Implementado Correctamente

1. **Sistema de solicitud de documentos estructurado**
   - Documentos específicos por fase y módulo
   - Fechas límite calculadas automáticamente
   - Estados de seguimiento (pending, uploaded, approved, rejected)

2. **Flujos de certificación diferenciados**
   - Initial: 10 fases (REP), 8 fases (Packaging)
   - Monthly Renewal: 3 fases (solo Packaging)

3. **Servicios de gestión de documentos**
   - `documentService.ts`: CRUD completo
   - `monthlyCertificationService.ts`: Renovaciones

4. **Calculadoras basadas en normas**
   - Carbon footprint (ISO 14067, NCh 3485)
   - ESG (Copper Mark, ISO 14001)
   - NFC aggregation (trazabilidad)

---

### 9.2 ❌ Falta Implementar

#### A. Validación Automática Umbral 300 kg

**Problema:** Sistema no valida acumulado anual

**Solución propuesta:**

```typescript
// server/services/monthlyCertificationService.ts

export async function validateAnnualWeightThreshold(
  parentCertificationId: string
): Promise<{ valid: boolean; currentWeight: number; reason?: string }> {

  const currentYear = new Date().getFullYear();

  // Obtener todas las renovaciones aprobadas del año
  const renewals = await db
    .select()
    .from(certifications)
    .where(
      and(
        eq(certifications.parentCertificationId, parentCertificationId),
        eq(certifications.certificationType, "monthly_renewal"),
        eq(certifications.status, "renovacion_aprobada"),
        sql`EXTRACT(YEAR FROM created_at) = ${currentYear}`
      )
    );

  // Sumar peso de reportes mensuales
  let totalWeight = 0;
  for (const renewal of renewals) {
    const monthlyReport = await getMonthlyReport(renewal.id);
    totalWeight += monthlyReport.weightKg;
  }

  // Validar umbral 300 kg
  if (totalWeight >= 300) {
    return {
      valid: false,
      currentWeight: totalWeight,
      reason: `Ha superado el umbral de 300 kg/año (actual: ${totalWeight} kg).
               Según Ley 20.920, debe aplicar directamente a metas REP
               obligatorias y no puede usar el sistema simplificado SICREP.`
    };
  }

  // Advertencia si está cerca del límite
  if (totalWeight >= 270) { // 90% del límite
    return {
      valid: true,
      currentWeight: totalWeight,
      reason: `ADVERTENCIA: Está cerca del límite (${totalWeight}/300 kg).
               Quedan ${300 - totalWeight} kg disponibles este año.`
    };
  }

  return {
    valid: true,
    currentWeight: totalWeight
  };
}

// Modificar createMonthlyCertification para incluir validación
export async function createMonthlyCertification(
  parentCertificationId: string,
  createdBy: string
): Promise<{ success: boolean; certificationId?: string; error?: string }> {

  // ... código existente ...

  // ⭐ NUEVA VALIDACIÓN
  const weightValidation = await validateAnnualWeightThreshold(parentCertificationId);

  if (!weightValidation.valid) {
    return {
      success: false,
      error: weightValidation.reason
    };
  }

  // Continuar con creación...
}
```

**Archivos a modificar:**
- `server/services/monthlyCertificationService.ts`
- `server/routes.ts` (endpoint para obtener peso acumulado)

---

#### B. Integración de Normas en Documentos

**Problema:** Documentos no indican explícitamente qué norma requieren

**Solución propuesta:**

```typescript
// server/document-requirements.ts

export interface DocumentRequirement {
  documentType: string;
  documentName: string;
  description: string;
  phase: string;
  isRequired: boolean;
  daysToComplete?: number;

  // ⭐ NUEVOS CAMPOS
  normReference?: string;        // Ej: "Ley 20.920 Art. 3"
  evaluationCriteria?: string;   // Ej: "Peso < 300 kg/año"
  scoringWeight?: number;        // Ej: 15 (contribuye 15 puntos al score)
}

// Ejemplo actualizado:
{
  documentType: "declaracion_peso",
  documentName: "Declaración jurada de peso anual de embalajes",
  description: "Declaración jurada firmada indicando que manejan
                menos de 300kg anuales de embalajes",
  phase: "revision_documental",
  isRequired: true,
  daysToComplete: 3,
  normReference: "Ley 20.920, Artículo 3 - Umbral de Exención",
  evaluationCriteria: "Peso declarado < 300 kg/año",
  scoringWeight: 20  // Documento crítico, alto peso
}
```

**Archivos a modificar:**
- `server/document-requirements.ts`
- `shared/schema.ts` (agregar campos a tabla documentRequests)

---

#### C. Panel de Evaluación con Checklists

**Problema:** Frontend no tiene interfaz para evaluadores con checklists de normas

**Solución propuesta:**

```typescript
// app/(dashboard)/evaluaciones/[id]/page.tsx

export default function EvaluationPage({ certificationId }) {
  return (
    <div className="space-y-6">
      {/* Fase actual */}
      <PhaseProgress certification={cert} />

      {/* Checklist basado en normas */}
      <ChecklistCard
        phase="revision_documental"
        items={[
          {
            id: "manual_gestion",
            label: "Manual de Gestión Ambiental",
            norm: "ISO 14001:2015",
            criteria: "Contenido completo: política, objetivos, procedimientos",
            weight: 15
          },
          {
            id: "declaracion_peso",
            label: "Declaración peso < 300 kg/año",
            norm: "Ley 20.920 Art. 3",
            criteria: "Declaración firmada por representante legal",
            weight: 20
          },
          {
            id: "plan_residuos",
            label: "Plan de Gestión de Residuos",
            norm: "D.S. 148",
            criteria: "Conforme a reglamento residuos peligrosos",
            weight: 15
          }
        ]}
      />

      {/* Calculadora de scores */}
      <ScoreCalculator certification={cert} />

      {/* Clasificación NC */}
      <NonConformityClassifier />
    </div>
  );
}
```

**Archivos a crear:**
- `app/(dashboard)/evaluaciones/[id]/page.tsx`
- `app/components/ChecklistCard.tsx`
- `app/components/ScoreCalculator.tsx`
- `app/components/NonConformityClassifier.tsx`

---

#### D. Validación de Peso en Formulario de Solicitud

**Problema:** Formulario inicial no valida declaración de peso

**Solución propuesta:**

```typescript
// app/(dashboard)/certifications/new/page.tsx

const formSchema = z.object({
  empresaOrigen: z.string().min(2),
  // ...otros campos...

  // ⭐ NUEVO CAMPO
  pesoAnualEmbalajes: z.number()
    .min(0, "El peso no puede ser negativo")
    .max(300, {
      message: `El peso anual declarado (${value} kg) supera el umbral de
                300 kg/año. No aplica para certificación SICREP simplificada.
                Debe cumplir metas REP directamente según Ley 20.920.`
    }),

  declaracionJurada: z.boolean().refine(val => val === true, {
    message: "Debe aceptar la declaración jurada de peso"
  })
});

// En el formulario:
<FormField
  control={form.control}
  name="pesoAnualEmbalajes"
  render={({ field }) => (
    <FormItem>
      <FormLabel>
        Peso Anual Estimado de Embalajes (kg) ⭐
      </FormLabel>
      <FormDescription>
        Según Ley 20.920, si maneja menos de 300 kg/año, está EXENTO
        de metas obligatorias. SICREP certifica voluntariamente a
        proveedores con &lt; 300 kg/año.
      </FormDescription>
      <FormControl>
        <Input
          type="number"
          placeholder="Ej: 250"
          {...field}
        />
      </FormControl>
      {field.value >= 270 && field.value < 300 && (
        <Alert variant="warning">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Está cerca del límite de 300 kg/año. Monitoree su peso
            mensual cuidadosamente.
          </AlertDescription>
        </Alert>
      )}
      <FormMessage />
    </FormItem>
  )}
/>

<FormField
  control={form.control}
  name="declaracionJurada"
  render={({ field }) => (
    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
      <FormControl>
        <Checkbox
          checked={field.value}
          onCheckedChange={field.onChange}
        />
      </FormControl>
      <div className="space-y-1 leading-none">
        <FormLabel>
          Declaro bajo juramento que mi empresa introduce al mercado
          MENOS DE 300 kg anuales de envases y embalajes, según lo
          establecido en la Ley 20.920 (REP)
        </FormLabel>
      </div>
    </FormItem>
  )}
/>
```

**Archivos a modificar:**
- `app/(dashboard)/certifications/new/page.tsx`
- `shared/schema.ts` (agregar campo `pesoAnualEmbalajes` a tabla certifications)

---

### 9.3 Prioridad de Implementación

| # | Tarea | Impacto | Esfuerzo | Prioridad |
|---|-------|---------|----------|-----------|
| 1 | Validación automática umbral 300 kg | 🔴 Alto | 🟡 Medio | **P0** |
| 2 | Campo peso en formulario solicitud | 🔴 Alto | 🟢 Bajo | **P0** |
| 3 | Integración normas en documentos | 🟡 Medio | 🟡 Medio | **P1** |
| 4 | Panel evaluación con checklists | 🟡 Medio | 🔴 Alto | **P1** |
| 5 | Dashboard auditor interno | 🟢 Bajo | 🟡 Medio | **P2** |

---

## 10. Conclusiones

### 10.1 Sistema Bien Fundamentado

El sistema de evaluación inicial de SICREP está **sólidamente basado en normas**:

✅ **Ley 20.920 (REP)** - Define umbral 300 kg y obligaciones
✅ **D.S. 148** - Plan de gestión de residuos
✅ **D.S. 12/2020** - Metas para envases y embalajes
✅ **ISO 14001:2015** - Gestión ambiental
✅ **ISO 14067:2018** - Huella de carbono
✅ **ISO 19011:2018** - Auditorías
✅ **NCh 3322** - Embalajes (Chile)
✅ **NCh 3485:2022** - Factores de emisión
✅ **Copper Mark** - Minería responsable

---

### 10.2 Peso por Ley REP es Pilar Fundamental

El umbral de **300 kg/año** es el **diferenciador clave** de SICREP:

- ❌ Sistema NO certifica empresas con ≥ 300 kg/año (deben ir a proceso REP completo)
- ✅ Sistema certifica VOLUNTARIAMENTE empresas con < 300 kg/año (exentas de metas)
- 🎯 Target: PYMES proveedoras de mineras que quieren demostrar cumplimiento proactivo

**Esto DEBE estar:**
1. Validado en formulario inicial
2. Verificado en cada renovación mensual
3. Monitoreado con alertas al acercarse al límite
4. Documentado en certificado ("Proveedor REP Exento < 300 kg/año")

---

### 10.3 Documentación Completa y Clara

Los manuales existentes son **excelentes**:

- ✅ `MANUAL_AUDITOR_INTERNO.md` - Auditoría de sistema (325 líneas)
- ✅ `MANUAL_EVALUADOR_AUDITOR.md` - Evaluación de proveedores (327 líneas)
- ✅ `IMPLEMENTACION_CERTIFICACION_DETALLADA.md` - Sistema técnico (580+ líneas)

**Todos referencian normas específicas y dan criterios objetivos.**

---

### 10.4 Próximos Pasos Inmediatos

1. **Implementar validación umbral 300 kg** (P0)
2. **Agregar campo peso en schema y formulario** (P0)
3. **Probar flujo completo:** Solicitud → Evaluación → Renovación mensual
4. **Migrar base de datos:** `npx drizzle-kit push`

---

**Documento generado:** 2025-12-09
**Versión:** 1.0.0
**Autor:** Claude Code (Análisis técnico)
**Sistema:** SICREP - Sistema Integral de Certificación REP

---

## Referencias

1. **Ley 20.920** - Marco Legal para Gestión de Residuos, REP y Reciclaje (Chile)
2. **D.S. 12/2020** - Decreto Supremo Envases y Embalajes
3. **D.S. 148** - Reglamento Residuos Peligrosos
4. **ISO 14001:2015** - Sistemas de Gestión Ambiental
5. **ISO 14067:2018** - Huella de Carbono de Productos
6. **ISO 19011:2018** - Directrices para Auditoría de Sistemas
7. **NCh 3322** - Norma Chilena de Embalajes
8. **NCh 3485:2022** - Factores de Emisión GEI
9. **Copper Mark** - Responsible Production Framework
10. **MANUAL_AUDITOR_INTERNO.md** - SICREP v1.0.0
11. **MANUAL_EVALUADOR_AUDITOR.md** - SICREP v1.0.0

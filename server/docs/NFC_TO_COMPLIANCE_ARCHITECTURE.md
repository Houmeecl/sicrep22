# Arquitectura: NFC → Cumplimiento → Certificación

## Flujo de Datos Completo

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         EVENTO NFC (Validación)                          │
│  Cliente escanea tag NFC → Sistema registra evento con todos los datos  │
└────────────────────────────┬────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    AGREGADOR DE EVENTOS NFC                              │
│  • Consolida eventos por período (mes/trimestre/año)                    │
│  • Calcula peso total, contenido reciclado, distribuciones              │
│  • Genera métricas de cumplimiento                                      │
│                                                                          │
│  Archivo: server/calculators/nfc-event-aggregator.ts                   │
│  Output: SIIComplianceMetrics                                           │
└────────────────────────────┬────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    CALCULADORAS ESPECIALIZADAS                           │
│                                                                          │
│  ┌──────────────────────┐  ┌──────────────────────┐                   │
│  │  Huella de Carbono   │  │  Score ESG           │                   │
│  │  • Por material      │  │  • Environmental     │                   │
│  │  • Por transporte    │  │  • Social            │                   │
│  │  • Total CO2e        │  │  • Governance        │                   │
│  │                      │  │  • Rating AAA-C      │                   │
│  │  carbon-footprint-   │  │  esg-calculator.ts   │                   │
│  │  calculator.ts       │  └──────────────────────┘                   │
│  └──────────────────────┘                                              │
│                                                                          │
│  ┌──────────────────────┐  ┌──────────────────────┐                   │
│  │  Alineación ODS      │  │  Cumplimiento REP    │                   │
│  │  • ODS primarios     │  │  • Meta reciclaje    │                   │
│  │  • Score alineación  │  │  • Umbral 300kg      │                   │
│  │  • Impacto ONU       │  │  • Exenciones        │                   │
│  │                      │  │                      │                   │
│  │  sdg-alignment.ts    │  │  nfc-event-          │                   │
│  └──────────────────────┘  │  aggregator.ts       │                   │
│                             └──────────────────────┘                   │
└────────────────────────────┬────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                  INTEGRACIÓN CON DATOS SII                               │
│  • Conexión API SII o upload manual                                     │
│  • Formularios F29 (IVA mensual)                                        │
│  • Formulario F50 (Renta anual)                                         │
│  • Datos laborales (Previred)                                           │
│  • Datos aduaneros (importaciones/exportaciones)                        │
│                                                                          │
│  Archivo: server/reports/sii-retc-generator.ts                         │
└────────────────────────────┬────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                  ANÁLISIS DE CONSISTENCIA                                │
│  • Cross-validation entre fuentes de datos                              │
│  • Validación ingresos vs validaciones NFC                              │
│  • Validación peso vs ingresos                                          │
│  • Validación empleados vs volumen                                      │
│  • Alertas de inconsistencias                                           │
│                                                                          │
│  Archivo: server/reports/sii-retc-generator.ts                         │
│  Función: performConsistencyChecks()                                    │
└────────────────────────────┬────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                  SNAPSHOT DE CUMPLIMIENTO                                │
│  • Consolidación de todas las métricas                                  │
│  • Score de certificación (100 puntos)                                  │
│    - Documental: 40 pts                                                 │
│    - Operacional: 40 pts                                                │
│    - Valor agregado: 20 pts                                             │
│  • Alertas y umbrales                                                   │
│  • Recomendaciones                                                      │
│                                                                          │
│  Archivo: server/integrations/nfc-compliance-integration.ts            │
│  Tipo: ComplianceSnapshot                                               │
└────────────────────────────┬────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                  GENERACIÓN DE REPORTES OFICIALES                        │
│                                                                          │
│  ┌──────────────────────┐  ┌──────────────────────┐                   │
│  │  Declaración RETC    │  │  Reporte SII         │                   │
│  │  • Formato XML MMA   │  │  • F29 consolidado   │                   │
│  │  • Materiales        │  │  • F50 anual         │                   │
│  │  • Destinos          │  │  • KPIs financieros  │                   │
│  │  • Emisiones CO2e    │  │                      │                   │
│  └──────────────────────┘  └──────────────────────┘                   │
│                                                                          │
│  ┌──────────────────────┐  ┌──────────────────────┐                   │
│  │  Reporte ESG         │  │  Dashboard Cliente   │                   │
│  │  • Score + Rating    │  │  • KPIs real-time    │                   │
│  │  • Benchmark         │  │  • Alertas           │                   │
│  │  • Recomendaciones   │  │  • Distribuciones    │                   │
│  └──────────────────────┘  └──────────────────────┘                   │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Archivos del Sistema

### 1. Calculadoras Base

#### `server/calculators/nfc-event-aggregator.ts`
**Responsabilidad:** Agregar eventos NFC y calcular métricas de cumplimiento

**Funciones principales:**
- `aggregateNFCEvents()` - Consolida eventos por período
- `generateRETCDeclaration()` - Genera declaración RETC
- `calculateREPTargetCompliance()` - Evalúa cumplimiento metas REP

**Output:**
- `SIIComplianceMetrics` - Métricas consolidadas
- `RETCDeclarationData` - Datos para declaración XML

#### `server/calculators/carbon-footprint-calculator.ts`
**Responsabilidad:** Calcular huella de carbono

**Funciones principales:**
- `calculateCarbonFootprint()` - Huella por embalaje
- `calculateAnnualCarbonFootprint()` - Huella anual

**Output:**
- Total CO2e, breakdown, comparación vs benchmark

#### `server/calculators/esg-calculator.ts`
**Responsabilidad:** Calcular score ESG

**Funciones principales:**
- `calculateESGScore()` - Score 0-100 + Rating AAA-C

**Output:**
- Score por pilar (E/S/G), overall, rating, recomendaciones

#### `server/calculators/sdg-alignment.ts`
**Responsabilidad:** Analizar alineación con ODS de la ONU

**Funciones principales:**
- `analyzeSDGAlignment()` - Identifica ODS principales

**Output:**
- ODS alineados, score de alineación, evidencias

---

### 2. Generadores de Reportes

#### `server/reports/sii-retc-generator.ts`
**Responsabilidad:** Generar reportes oficiales integrando múltiples fuentes

**Funciones principales:**
- `generateIntegratedReport()` - Reporte completo
- `fetchSIIFinancialData()` - Obtiene F29/F50
- `performConsistencyChecks()` - Valida consistencia de datos

**Input:**
- Eventos NFC
- Conexión SII (API o upload)
- Datos laborales
- Datos aduaneros

**Output:**
- `IntegratedReportOutput` con todo consolidado

---

### 3. Integración

#### `server/integrations/nfc-compliance-integration.ts`
**Responsabilidad:** Orquestar todo el flujo de datos

**Clase principal:** `ComplianceIntegrationService`

**Métodos clave:**
```typescript
// Procesar evento NFC individual
processNFCValidation(event: NFCValidationEvent)
  → { snapshot: ComplianceSnapshot, systemEvents: SystemEvent[] }

// Generar snapshot completo
generateComplianceSnapshot(providerId, nfcEvents)
  → ComplianceSnapshot

// Verificar umbrales y alertas
checkThresholds(snapshot)
  → SystemEvent[]

// Calcular scores de certificación
calculateDocumentalScore()   // 40 pts max
calculateOperationalScore()  // 40 pts max
calculateValueAddedScore()   // 20 pts max
```

---

### 4. API Endpoints

#### `server/api/compliance-endpoints-example.ts`
**Responsabilidad:** Exponer funcionalidad vía REST API

**Endpoints:**

```typescript
POST /api/v1/nfc/validate
  → Registra validación NFC + dispara cálculos

GET /api/v1/provider/:providerId/compliance
  → Obtiene snapshot de cumplimiento

GET /api/v1/provider/:providerId/dashboard
  → Dashboard con KPIs en tiempo real

GET /api/v1/provider/:providerId/alerts
  → Alertas activas (umbrales, cumplimiento)

GET /api/v1/provider/:providerId/reports/retc
  → Genera XML de declaración RETC

POST /api/v1/provider/:providerId/reports/integrated
  → Reporte integrado completo (SII+RETC+ESG+NFC)
```

---

## Flujo de Datos Detallado

### 1. Validación NFC → Evento

```typescript
// Cliente escanea tag NFC
const event: NFCValidationEvent = {
  eventId: "EVT-1234567890",
  tagUid: "04E123A23D6F80",
  timestamp: new Date(),
  batchId: "LOT-2025-11-001",
  productSku: "CAJ-CART-100L-80R",
  productName: "Caja cartón corrugado",
  material: "carton_corrugado",
  weight: 2.5, // kg
  recycledContent: 80, // %
  validatedBy: {
    clientId: "CLI-00456",
    clientName: "Minera Copper S.A.",
    location: {
      lat: -33.4489,
      lng: -70.6693,
      city: "Santiago",
      region: "RM"
    }
  },
  providerId: "PROV-00123",
  providerName: "Cartones Sustentables S.A.",
  blockchainTx: "0x7d3a9f8e..."
};

// Sistema procesa evento
const result = await complianceIntegration.processNFCValidation(event);
```

### 2. Agregación de Eventos → Métricas

```typescript
// Sistema obtiene todos los eventos del año
const events = [...]; // Eventos del último año

// Agrega eventos
const metrics = aggregateNFCEvents(
  events,
  "PROV-00123",
  startDate,
  endDate
);

// Output:
metrics = {
  totalWeight: 2450.5, // kg
  totalUnits: 980,
  recycledContent: {
    averagePercentage: 78.5,
    totalRecycledWeight: 1923.6,
    totalVirginWeight: 526.9
  },
  compliance: {
    under300kg: false, // 2.45 toneladas
    exemptFromREP: false,
    requiresRETCDeclaration: true, // >2 toneladas
    meetsRecyclingTargets: false, // 78.5% < 80% meta 2026
    recyclingTargetPercentage: 80,
    actualRecyclingPercentage: 78.5
  }
};
```

### 3. Cálculo Huella de Carbono

```typescript
const carbonFootprint = calculateAnnualCarbonFootprint({
  shipments: events.map(e => ({
    material: e.material,
    weight: e.weight,
    transport: "camion_diesel",
    distanceKm: 100,
    date: e.timestamp
  })),
  energySource: "grid_mix"
});

// Output:
carbonFootprint = {
  totalAnnualCO2e: 3156.8, // kg CO2e/año
  averageCO2ePerKg: 1.29, // kg CO2e/kg embalaje
  complianceStatus: {
    meetsCopperMark: true // <3.5 kg CO2e/kg
  }
};
```

### 4. Cálculo Score ESG

```typescript
const esgScore = calculateESGScore({
  providerId: "PROV-00123",
  period: { year: 2025, quarter: 4 },

  environmental: {
    totalWasteKg: 2450.5,
    recycledWasteKg: 1923.6,
    co2EmissionsTonnes: 3.16,
    compliancePercentage: 78.5
  },

  social: { /* datos laborales */ },
  governance: { /* certificaciones */ },
  targets: { /* metas */ }
});

// Output:
esgScore = {
  overallScore: 76,
  rating: "A",
  scores: {
    environmental: 82,
    social: 68,
    governance: 75
  }
};
```

### 5. Snapshot de Cumplimiento

```typescript
const snapshot: ComplianceSnapshot = {
  snapshotId: "SNAP-PROV-00123-1234567890",
  timestamp: new Date(),
  providerId: "PROV-00123",

  nfcMetrics: { /* métricas NFC */ },
  siiData: { /* datos F29/F50 */ },
  carbonFootprint: { /* huella CO2e */ },
  esgScore: { /* score ESG */ },
  sdgAlignment: { /* ODS */ },

  repCompliance: {
    status: "NON_COMPLIANT",
    recyclingPercentage: 78.5,
    targetPercentage: 80,
    meetsTarget: false
  },

  retcCompliance: {
    required: true,
    declarationGenerated: true,
    declaration: { /* XML data */ }
  },

  certificationScore: 73.5 // 100 puntos max
};
```

### 6. Alertas y Umbrales

```typescript
// Sistema verifica umbrales
const alerts = checkThresholds(snapshot);

// Alertas generadas:
alerts = [
  {
    eventType: "COMPLIANCE_ALERT",
    severity: "WARNING",
    data: {
      type: "REP_TARGET",
      message: "⚠️ No cumple meta REP: 78.5% vs 80% requerido",
      gap: 1.5
    }
  },
  {
    eventType: "COMPLIANCE_ALERT",
    severity: "WARNING",
    data: {
      type: "RETC_DECLARATION",
      message: "📋 Declaración RETC pendiente"
    }
  }
];
```

### 7. Declaración RETC (XML)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<DeclaracionRETCRetc>
  <Encabezado>
    <RutDeclarante>76.XXX.XXX-X</RutDeclarante>
    <NombreDeclarante>Cartones Sustentables S.A.</NombreDeclarante>
    <PeriodoDeclaracion>
      <Anio>2025</Anio>
      <Semestre>2</Semestre>
    </PeriodoDeclaracion>
  </Encabezado>

  <Materiales>
    <Material>
      <Codigo>07.01.01</Codigo>
      <Descripcion>Cartón corrugado para embalajes</Descripcion>
      <Tipo>NO_PELIGROSO</Tipo>
      <CantidadGenerada unidad="toneladas">2.451</CantidadGenerada>
      <CantidadValorizada unidad="toneladas">1.924</CantidadValorizada>
      <CantidadEliminada unidad="toneladas">0.527</CantidadEliminada>
    </Material>
  </Materiales>

  <Emisiones>
    <CO2Equivalente unidad="tCO2e">3.157</CO2Equivalente>
    <Fuente>TRANSPORTE</Fuente>
  </Emisiones>

  <Verificacion>
    <Verificado>SI</Verificado>
    <HashBlockchain>0x7d3a9f8e...</HashBlockchain>
  </Verificacion>
</DeclaracionRETCRetc>
```

---

## Integración con Workflow de Certificación

### Fase 5: Análisis de Cumplimiento

El snapshot de cumplimiento se usa para calcular el score de certificación:

```typescript
// Score Documental (40 pts)
const docScore = calculateDocumentalScore(nfcMetrics, repTarget);
// - Cumplimiento REP: 15 pts
// - Trazabilidad blockchain: 10 pts
// - Volumen validaciones: 10 pts
// - Diversidad clientes: 5 pts

// Score Operacional (40 pts)
const opScore = calculateOperationalScore(nfcMetrics, carbonFootprint);
// - Contenido reciclado: 15 pts
// - Huella carbono: 15 pts
// - Distribución geográfica: 5 pts
// - Diversidad materiales: 5 pts

// Score Valor Agregado (20 pts)
const valueScore = calculateValueAddedScore(esgScore, sdgAlignment);
// - Score ESG: 10 pts
// - Alineación ODS: 10 pts

// TOTAL
const certificationScore = docScore + opScore + valueScore; // 0-100

// Clasificación
if (certificationScore >= 85) return "GREEN";     // Apto
if (certificationScore >= 70) return "YELLOW";   // Con observaciones
return "RED";                                     // No apto
```

---

## Monitoreo en Tiempo Real

### Dashboard del Proveedor

```typescript
GET /api/v1/provider/PROV-00123/dashboard

Response:
{
  "kpis": {
    "totalWeight": 2450.5,
    "totalValidations": 980,
    "uniqueClients": 15,
    "recyclingPercentage": 78.5,
    "certificationScore": 73.5
  },

  "scores": {
    "esg": {
      "overall": 76,
      "rating": "A"
    },
    "carbon": {
      "totalCO2e": 3156.8,
      "classification": "good"
    }
  },

  "compliance": {
    "rep": {
      "status": "NON_COMPLIANT",
      "gap": 1.5
    },
    "threshold": {
      "currentKg": 2450.5,
      "limitKg": 300,
      "percentage": 816.8,
      "status": "EXCEEDED" // ⚠️ Debe migrar a SG
    }
  }
}
```

---

## Próximos Pasos

### 1. Implementar Conexión SII API
```typescript
// Integrar con API oficial del SII
// https://api.sii.cl/v1/contribuyentes
```

### 2. Crear Webhooks para Eventos NFC
```typescript
// Notificar en tiempo real cuando:
// - Se valida un tag NFC
// - Se alcanza un umbral
// - Se genera una alerta
```

### 3. Integrar con PDF Generators
```typescript
// Los datos generados aquí alimentan:
// - server/pdf/enhanced-certificate-generator.ts
// - server/pdf/enhanced-report-generator.ts
// - server/pdf/module-generators.ts
```

### 4. Crear Tests Unitarios
```typescript
// Testear cada calculadora independientemente
// Testear integración end-to-end
```

---

**Versión:** 1.0
**Fecha:** Diciembre 2025
**Autores:** Sistema SICREP

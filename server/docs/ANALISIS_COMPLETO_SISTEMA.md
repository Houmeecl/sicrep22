# 📊 ANÁLISIS COMPLETO DEL SISTEMA SICREP

## Tabla de Contenidos

1. [Marco Legal: Ley REP 20.920](#marco-legal)
2. [Arquitectura de Rutas API](#arquitectura-rutas)
3. [Flujo de Certificación](#flujo-certificacion)
4. [Proceso de Certificación de Envases/Embalajes](#certificacion-envases)
5. [Códigos y Estructuras de Datos](#codigos-estructuras)
6. [Calculadoras y Algoritmos](#calculadoras)
7. [Integración Completa](#integracion)

---

<a name="marco-legal"></a>
## 1. 📜 MARCO LEGAL: LEY REP 20.920

### 1.1 Ley 20.920 - Marco para la Gestión de Residuos

**Promulgada:** 1 de junio de 2016
**Publicada:** Diario Oficial, 1 de junio de 2016
**Objetivo:** Responsabilidad Extendida del Productor (REP)

#### Artículo 2° Transitorio - EL UMBRAL DE 300KG

```
"Los productores que anualmente comercialicen menos de 300 kilogramos
de envases y embalajes quedarán EXENTOS de las metas de recolección
y valorización, pero DEBERÁN INFORMAR ANUALMENTE en el RETC las
cantidades y características de los productos comercializados."
```

### 1.2 La Paradoja Legal 300kg

```
┌─────────────────────────────────────────────────────────────┐
│                    PARADOJA LEGAL 300KG                      │
└─────────────────────────────────────────────────────────────┘

MENOS DE 300KG/AÑO:
  ✅ EXENTO de metas de recolección
  ✅ EXENTO de metas de valorización
  ✅ EXENTO de adherirse a Sistema de Gestión

  ❌ PERO... OBLIGADO a:
     • Declarar anualmente en RETC
     • Mantener registros actualizados
     • Informar cantidades y características
     • Clasificar materiales correctamente
     • Saber peso EXACTO de cada tipo de envase

MÁS DE 300KG/AÑO:
  ❌ OBLIGADO a:
     • Adherirse a Sistema de Gestión (SG)
     • Pagar costos de gestión (~$3-5M CLP/año)
     • Cumplir metas progresivas de reciclaje
     • Auditorías anuales
     • Declaraciones mensuales
```

### 1.3 Decretos Complementarios

#### DS 12/2020 - Metas de Recolección de Envases

**Metas progresivas:**

| Año  | Meta Reciclaje | Observaciones |
|------|----------------|---------------|
| 2023 | 50% | Inicio obligatorio |
| 2024 | 60% | Incremento anual |
| 2025 | 70% | **Año actual** |
| 2026 | 80% | Target Copper Mark |
| 2027 | 85% | - |
| 2028 | 90% | Meta final |

**Clasificación de Envases:**
- **Primario:** En contacto directo con el producto
- **Secundario:** Agrupa envases primarios
- **Terciario:** Para transporte y distribución

#### Resolución Exenta 406/2021 - RETC

**Obligaciones de declaración:**
- Plazo: Antes del 31 de marzo (año siguiente)
- Formato: XML según esquema MMA
- Contenido:
  - Cantidad total de envases (kg)
  - Materiales utilizados
  - % contenido reciclado
  - Destinos de distribución

### 1.4 Sanciones SMA

**Infracciones graves:**
- No declarar en RETC: **50-500 UTM** ($3-30M CLP)
- Declarar información falsa: **100-1000 UTM** ($6-60M CLP)
- No mantener registros: **25-250 UTM** ($1.5-15M CLP)

---

<a name="arquitectura-rutas"></a>
## 2. 🛣️ ARQUITECTURA DE RUTAS API

### 2.1 Estructura Principal

```
server/
├── index.ts                 # Punto de entrada, configuración Express
├── routes.ts                # Registro de todas las rutas
├── routes/
│   ├── certification-endpoints.ts
│   └── blockchain-routes.ts
├── workflows/
│   └── certification-workflow.ts  # Lógica de workflow 10 fases
├── calculators/
│   ├── packaging-calculator.ts    # Cálculo peso/reciclabilidad
│   ├── carbon-footprint-calculator.ts
│   ├── esg-calculator.ts
│   ├── sdg-alignment.ts
│   └── nfc-event-aggregator.ts
├── services/
│   ├── blockchainService.ts
│   ├── firmaGobService.ts
│   ├── notificationService.ts
│   └── certificationRequests.ts
└── pdf/
    ├── pdf-generator.ts
    ├── enhanced-certificate-generator.ts
    └── module-generators.ts
```

### 2.2 Mapa Completo de Rutas

#### **AUTENTICACIÓN**

```typescript
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me
POST   /api/auth/register    // DESHABILITADO por seguridad
```

#### **USUARIOS** (Requiere: `admin`)

```typescript
GET    /api/users            // Lista todos
POST   /api/users            // Crear nuevo
PATCH  /api/users/:id        // Actualizar
DELETE /api/users/:id        // Eliminar (con protecciones)
```

**Protecciones especiales:**
- ❌ No puedes eliminar tu propio usuario
- ❌ No puedes eliminar el último admin activo
- ❌ No puedes cambiar el rol del último admin

#### **DASHBOARD**

```typescript
GET    /api/dashboard/stats  // Estadísticas generales
```

**Respuesta:**
```json
{
  "totalCompanies": 45,
  "totalCertifications": 128,
  "activeCertifications": 67,
  "totalNFCTags": 3420,
  "recentActivities": [...]
}
```

#### **EMPRESAS** (Requiere: autenticado)

```typescript
GET    /api/companies        // Lista todas
GET    /api/companies/:id    // Detalle específico
POST   /api/companies        // Crear (admin)
PATCH  /api/companies/:id    // Actualizar (admin)
```

#### **PROVEEDORES** (Requiere: autenticado)

```typescript
GET    /api/providers                    // Lista todos
GET    /api/providers/:id                // Detalle
POST   /api/providers                    // Crear (admin)
PATCH  /api/providers/:id                // Actualizar (admin)
GET    /api/providers/:id/dashboard      // Dashboard proveedor
GET    /api/providers/:id/certifications // Certificaciones
```

**Dashboard del proveedor:**
```json
{
  "provider": { "id": "...", "name": "..." },
  "summary": {
    "totalShipments": 156,
    "totalWeightKg": 245.8,
    "averageRecyclability": 78.5,
    "certificationStatus": "ACTIVE"
  },
  "compliance": {
    "under300kg": true,
    "remainingKg": 54.2,
    "percentageUsed": 81.9
  },
  "monthlyTrend": [...]
}
```

#### **CPS (Código Producto SICREP)** (Requiere: autenticado)

```typescript
GET    /api/cps              // Lista todos los CPS
GET    /api/cps/:id          // Detalle CPS
POST   /api/cps              // Crear nuevo CPS
PATCH  /api/cps/:id          // Actualizar CPS
DELETE /api/cps/:id          // Eliminar CPS
```

**Estructura CPS:**
```typescript
{
  code: "CPS-76123456-001",  // Auto-generado
  providerId: "...",
  productName: "Caja Cartón Corrugado",
  description: "100L capacidad, 80% reciclado",
  material: "carton_corrugado",
  weightGrams: 2500,
  isRecyclable: true,
  recycledContent: 80,
  dimensions: "100x60x40 cm"
}
```

#### **DESPACHOS / ENVÍOS** (Requiere: autenticado)

```typescript
GET    /api/shipments                  // Lista despachos
GET    /api/shipments/:id              // Detalle despacho
POST   /api/shipments                  // Crear despacho
PATCH  /api/shipments/:id              // Actualizar
GET    /api/shipments/:id/certificate  // Descargar PDF
```

**Validación 300kg:**
```typescript
// Antes de crear despacho, sistema verifica:
const yearlyTotal = await getProviderYearlyWeight(providerId);
const newWeight = calculateShipmentWeight(components);

if (yearlyTotal + newWeight > 300) {
  throw new Error("Supera límite anual de 300kg. Debe migrar a Sistema de Gestión");
}
```

#### **TAGS NFC** (Requiere: `nfc:read` o `nfc:scan`)

```typescript
GET    /api/nfc-tags           // Lista todos
GET    /api/nfc-tags/:tagId    // Info por UID del tag
POST   /api/nfc-tags           // Crear tag
POST   /api/nfc-tags/validate  // Validar tag (público)
```

**Validación NFC:**
```typescript
POST /api/nfc-tags/validate
Body: {
  tagId: "04E123A23D6F80",
  scannedBy: "Cliente Industrial",
  location: { lat: -33.4489, lng: -70.6693 }
}

Response: {
  valid: true,
  certificate: {
    providerId: "PROV-00123",
    providerName: "Cartones S.A.",
    status: "ACTIVE",
    badge: "GREEN"
  },
  product: {
    sku: "CAJ-100L",
    material: "carton_corrugado",
    recycledContent: 80
  },
  blockchain: {
    txHash: "0x7d3a9f8e...",
    verified: true
  }
}
```

#### **CERTIFICACIONES** (Requiere: autenticado)

```typescript
GET    /api/certifications                    // Lista todas
GET    /api/certifications/:id                // Detalle
POST   /api/certifications                    // Crear solicitud
PATCH  /api/certifications/:id                // Actualizar
GET    /api/certifications/:id/certificate    // PDF certificado
GET    /api/certifications/:id/progress       // Progreso workflow
POST   /api/certifications/:id/advance-phase  // Avanzar fase (admin)
```

**Workflow de 10 fases:**
```
1. solicitud_inicial       (0 CLP)
2. pago_pendiente          (250,000 CLP)
3. revision_documental
4. evaluacion_preliminar
5. visita_terreno
6. analisis_cumplimiento
7. dictamen_tecnico
8. aprobacion_comite
9. emision_certificado
10. publicacion
```

#### **DOCUMENTOS** (Requiere: autenticado)

```typescript
POST   /api/documents/upload    // Subir documento (multipart)
GET    /api/documents/:id       // Descargar documento
DELETE /api/documents/:id       // Eliminar (admin)
```

**Tipos aceptados:**
- PDF (preferido)
- JPEG, PNG (fotos de evidencia)
- Max 5MB por archivo
- Hasta 5 archivos por upload

#### **PDF GENERATORS** (Requiere: autenticado)

```typescript
POST   /api/pdf/certificate                 // Certificado REP
POST   /api/pdf/evaluation-report           // Informe evaluación
POST   /api/pdf/esg-report                  // Reporte ESG
POST   /api/pdf/packaging-certificate       // Certificado embalaje
POST   /api/pdf/green-bond                  // Certificado Green Bond
GET    /api/pdf/seal/:size                  // Sello SICREP
```

#### **ESG METRICS** (Requiere: autenticado)

```typescript
GET    /api/esg/metrics/:providerId         // Métricas ESG
POST   /api/esg/calculate                   // Calcular score
GET    /api/esg/comparison                  // Comparativa industria
```

#### **BLOCKCHAIN** (Requiere: autenticado)

```typescript
POST   /api/blockchain/register             // Registrar en blockchain
GET    /api/blockchain/verify/:hash         // Verificar transacción
GET    /api/blockchain/certificate/:certId  // Certificado blockchain
```

#### **INTEGRACIONES** (Requiere: autenticado)

```typescript
GET    /api/integrations/status             // Estado integraciones
POST   /api/integrations/hubspot/sync       // Sincronizar HubSpot
POST   /api/integrations/notion/create      // Crear tarea Notion
```

#### **CUMPLIMIENTO NFC** (Nuevo - basado en módulos creados)

```typescript
POST   /api/v1/nfc/validate                     // Validar tag NFC
GET    /api/v1/provider/:id/compliance          // Snapshot cumplimiento
GET    /api/v1/provider/:id/dashboard           // Dashboard real-time
GET    /api/v1/provider/:id/alerts              // Alertas activas
GET    /api/v1/provider/:id/reports/retc        // XML RETC
POST   /api/v1/provider/:id/reports/integrated  // Reporte integrado
```

### 2.3 Middlewares de Seguridad

```typescript
// 1. requireAuth - Usuario debe estar logueado
function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ message: "No autenticado" });
  }
  next();
}

// 2. requireRole - Usuario debe tener rol específico
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.session.user) return res.status(401);
    if (!roles.includes(req.session.user.role)) {
      return res.status(403).json({ message: "No autorizado" });
    }
    next();
  };
}

// 3. requirePermission - Usuario debe tener permiso específico
function requirePermission(...permissions) {
  return (req, res, next) => {
    if (!hasAnyPermission(req.session.user, permissions)) {
      return res.status(403).json({ message: "Sin permisos" });
    }
    next();
  };
}
```

**Roles del sistema:**
- `super_admin` - Acceso total
- `admin` - Gestión usuarios/empresas
- `manager_cps` - Orquestar proyectos
- `evaluador` - Evaluación documental
- `auditor` - Auditorías terreno
- `comite` - Votaciones
- `proveedor` - Portal cliente
- `viewer` - Solo lectura

---

<a name="flujo-certificacion"></a>
## 3. 🔄 FLUJO DE CERTIFICACIÓN DE PROVEEDORES

### 3.1 Workflow de 10 Fases

**Archivo:** `server/workflows/certification-workflow.ts`

```typescript
export type CertificationPhase =
  | "solicitud_inicial"        // Fase 1
  | "pago_pendiente"           // Fase 2
  | "revision_documental"      // Fase 3
  | "evaluacion_preliminar"    // Fase 4
  | "visita_terreno"           // Fase 5
  | "analisis_cumplimiento"    // Fase 6
  | "dictamen_tecnico"         // Fase 7
  | "aprobacion_comite"        // Fase 8
  | "emision_certificado"      // Fase 9
  | "publicacion"              // Fase 10
  | "seguimiento";             // Fase 11 (continuo)
```

### 3.2 Matriz de Requisitos por Fase

#### FASE 1: Solicitud Inicial (1 día, $0)

**Documentos requeridos:**
- ✅ Formulario de Solicitud
- ✅ Certificado de Vigencia (<30 días)
- ✅ RUT Empresa

**Checklist:**
```typescript
[
  { id: "doc_solicitud", description: "Formulario completo", required: true },
  { id: "cert_vigencia", description: "Certificado válido", required: true },
  { id: "rut_empresa", description: "RUT registrado", required: true }
]
```

#### FASE 2: Pago Pendiente (5 días, $250,000 CLP)

**Acción:** Pago de certificación

**Validación:**
```typescript
if (!isPaid && phase === "pago_pendiente") {
  missingRequirements.push("Pago pendiente: $250,000");
  canAdvance = false;
}
```

#### FASE 3: Revisión Documental (10 días, $0)

**Documentos requeridos:**
- ✅ Manual de Gestión Ambiental
- ✅ Política de Sustentabilidad
- ✅ Licencias Ambientales
- ✅ Fichas Técnicas de Materiales
- ✅ Plan de Gestión de Residuos

**Score:** 40 puntos máximo

#### FASE 4: Evaluación Preliminar (7 días, $0)

**Documentos:**
- ✅ Informe de Autoevaluación
- ✅ Matriz de Cumplimiento Legal
- ✅ Evidencias Fotográficas

**Score:** 40 puntos máximo (operativo)

#### FASE 5: Visita en Terreno (15 días, $0)

**Acciones:**
- Coordinar fecha
- Inspección presencial
- Entrevistas con personal
- Captura de evidencias

**Checklist:**
```typescript
[
  { id: "fecha_coordinada", description: "Fecha confirmada", required: true },
  { id: "protocolo_seg", description: "Protocolo aprobado", required: true },
  { id: "visita_realizada", description: "Visita completada", required: true }
]
```

#### FASE 6: Análisis de Cumplimiento (20 días, $0)

**Salidas:**
- Informe de hallazgos
- Identificación de no conformidades
- Plan de acción correctiva

**Score total:** 100 puntos
- Documental: 40 pts
- Operativo: 40 pts
- Valor agregado: 20 pts

**Clasificación:**
```typescript
if (score >= 85) return "GREEN";      // Proveedor Comprometido
if (score >= 70) return "YELLOW";     // En Proceso (con observaciones)
return "RED";                          // No Apto
```

#### FASE 7: Dictamen Técnico (5 días, $0)

**Responsable:** Jefe Técnico

**Salidas:**
- Informe técnico final
- Recomendaciones
- Presentación para comité

#### FASE 8: Aprobación Comité (7 días, $0)

**Quorum:** 3 de 5 miembros

**Decisiones posibles:**
- ✅ Aprobado
- ⚠️ Aprobado con condiciones
- ❌ Rechazado
- ⏸️ Diferido (más información)

#### FASE 9: Emisión de Certificado (3 días, $0)

**Acciones automáticas:**
```typescript
1. Generar PDF con template oficial
2. Crear código QR único
3. Registrar en blockchain (Polygon)
4. Aplicar firma digital
5. Asignar códigos NFC
6. Crear sello SICREP
```

**Certificado incluye:**
- Código único: `REP-CL-2025-001234`
- QR verificable
- Hash blockchain
- Firma digital
- Vigencia: 12 meses

#### FASE 10: Publicación (2 días, $0)

**Acciones:**
- Publicar en directorio público
- Notificar al proveedor
- Actualizar dashboard

**Notificación:**
```typescript
{
  email: true,
  sms: true,
  whatsapp: true,
  attachments: ["certificado.pdf", "qr_code.png", "sello.png"]
}
```

### 3.3 Validación de Avance

```typescript
export function canAdvanceToNextPhase(
  currentPhase: CertificationPhase,
  isPaid: boolean,
  uploadedDocuments: string[],
  completedChecklist: string[]
): { canAdvance: boolean; missingRequirements: string[] }
```

**Ejemplo de uso:**
```typescript
const result = canAdvanceToNextPhase(
  "revision_documental",
  true,
  ["Manual Gestión", "Política Sustentabilidad"],
  ["manual_gestion", "politica_sust"]
);

if (!result.canAdvance) {
  console.log("Falta:", result.missingRequirements);
  // ["Documento faltante: Licencias Ambientales"]
}
```

---

<a name="certificacion-envases"></a>
## 4. 📦 PROCESO DE CERTIFICACIÓN DE ENVASES/EMBALAJES

### 4.1 Concepto de CPS (Código Producto SICREP)

**CPS = Ficha técnica certificada de un tipo de embalaje**

```
┌─────────────────────────────────────────────┐
│         CPS-76123456-001                     │
├─────────────────────────────────────────────┤
│  Nombre: Caja Cartón Corrugado               │
│  Material: Cartón corrugado                  │
│  Peso: 2,500g                                │
│  Reciclable: SÍ (80% contenido reciclado)   │
│  Dimensiones: 100x60x40 cm                   │
│  Capacidad: 100 litros                       │
└─────────────────────────────────────────────┘
```

### 4.2 Flujo de Certificación de Embalaje

```
PASO 1: SETUP INICIAL (Una sola vez por tipo)
├─ Proveedor define sus tipos de embalaje
├─ Sistema genera código CPS automático
├─ Se registran especificaciones técnicas
└─ Se certifican pesos y materiales

PASO 2: PREPARAR DESPACHO
├─ Proveedor prepara envío al cliente
├─ Identifica qué embalajes usará
├─ Escanea códigos CPS de cada tipo
└─ Indica cantidades

PASO 3: CÁLCULO AUTOMÁTICO
├─ Sistema calcula peso total automático
│   pesoTotal = Σ(CPS.peso × cantidad)
├─ Calcula reciclabilidad
│   recicl% = (pesoReciclable / pesoTotal) × 100
└─ Valida límite anual 300kg

PASO 4: GENERACIÓN DE CERTIFICADO
├─ Sistema genera QR único
├─ Registra hash en blockchain (Polygon)
├─ Crea PDF con desglose de embalajes
├─ Asigna tags NFC (opcional)
└─ Notifica al cliente minero

PASO 5: VALIDACIÓN POR CLIENTE
├─ Cliente escanea QR o NFC
├─ Sistema muestra certificado verificable
├─ Registra evento de validación
└─ Actualiza métricas de trazabilidad
```

### 4.3 Algoritmo de Cálculo

**Archivo:** `server/calculators/packaging-calculator.ts`

```typescript
export function calculatePackagingMetrics(
  components: PackagingComponent[]
): CalculationResult {
  let totalWeightGr = 0;
  let recyclableWeightGr = 0;

  // Calcular peso total y reciclable
  components.forEach(comp => {
    const totalGr = comp.unitWeightGr * comp.quantity;
    totalWeightGr += totalGr;

    if (comp.isRecyclable) {
      recyclableWeightGr += totalGr;
    }
  });

  // Porcentaje de reciclabilidad
  const recyclabilityPercent = (recyclableWeightGr / totalWeightGr) * 100;

  // Clasificación
  let recyclabilityLevel: "Alto" | "Medio" | "Bajo";
  if (recyclabilityPercent >= 70) {
    recyclabilityLevel = "Alto";
  } else if (recyclabilityPercent >= 50) {
    recyclabilityLevel = "Medio";
  } else {
    recyclabilityLevel = "Bajo";
  }

  return {
    totalWeightGr,
    recyclableWeightGr,
    recyclabilityPercent,
    recyclabilityLevel,
    components: processedComponents
  };
}
```

**Ejemplo de uso:**
```typescript
const components = [
  {
    material: "carton_corrugado",
    description: "Caja exterior",
    unitWeightGr: 2500,
    quantity: 10,
    isRecyclable: true
  },
  {
    material: "plastico_ldpe",
    description: "Film protector",
    unitWeightGr: 150,
    quantity: 10,
    isRecyclable: false
  }
];

const result = calculatePackagingMetrics(components);

console.log(result);
// {
//   totalWeightGr: 26500,
//   recyclableWeightGr: 25000,
//   recyclabilityPercent: 94.34,
//   recyclabilityLevel: "Alto",
//   components: [...]
// }
```

### 4.4 Ejemplo Real de Despacho

```json
{
  "shipmentCode": "DESP-CL-2025-000123",
  "providerId": "PROV-00045",
  "clientName": "Minera Los Pelambres",
  "date": "2025-12-09",
  "components": [
    {
      "cpsCode": "CPS-76123456-001",
      "productName": "Caja Cartón 100L",
      "material": "carton_corrugado",
      "unitWeightGr": 2500,
      "quantity": 50,
      "isRecyclable": true,
      "recycledContent": 80
    },
    {
      "cpsCode": "CPS-76123456-002",
      "productName": "Film Stretch",
      "material": "plastico_ldpe",
      "unitWeightGr": 200,
      "quantity": 15,
      "isRecyclable": false,
      "recycledContent": 0
    }
  ],
  "calculated": {
    "totalWeightKg": 128.0,  // (50 × 2.5) + (15 × 0.2)
    "recyclableKg": 125.0,
    "recyclabilityPercent": 97.66,
    "recyclabilityLevel": "Alto"
  },
  "yearlyTotal": {
    "currentKg": 245.8,
    "newKg": 128.0,
    "projectedKg": 373.8,
    "exceedsLimit": true,  // ⚠️ Supera 300kg
    "alert": "CRITICAL"
  },
  "blockchain": {
    "txHash": "0x7d3a9f8e...",
    "timestamp": "2025-12-09T14:30:00Z",
    "verified": true
  },
  "qrCode": "QR-3K8F2A1-7B9C4D",
  "nfcTags": [
    "NFC-2025-000890",
    "NFC-2025-000891"
  ]
}
```

### 4.5 Certificado de Despacho

**PDF Generado:**
```
╔═══════════════════════════════════════════════════════════╗
║                  CERTIFICADO DE DESPACHO                   ║
║              Sistema SICREP - Ley REP 20.920               ║
╠═══════════════════════════════════════════════════════════╣
║                                                            ║
║  Código: DESP-CL-2025-000123                              ║
║  Fecha: 09 de Diciembre de 2025                           ║
║                                                            ║
║  PROVEEDOR:                                                ║
║  Cartones Sustentables S.A.                               ║
║  RUT: 76.123.456-0                                        ║
║  Certificación REP: REP-CL-2025-001234 (Vigente)         ║
║                                                            ║
║  CLIENTE:                                                  ║
║  Minera Los Pelambres                                      ║
║                                                            ║
║  EMBALAJES CERTIFICADOS:                                   ║
║  ┌────────────────────────────────────────────────────┐  ║
║  │ CPS-001: Caja Cartón 100L                          │  ║
║  │  • Cantidad: 50 unidades                           │  ║
║  │  • Peso unitario: 2.5 kg                           │  ║
║  │  • Peso total: 125.0 kg                            │  ║
║  │  • Reciclable: SÍ (80% reciclado)                 │  ║
║  │                                                    │  ║
║  │ CPS-002: Film Stretch LDPE                         │  ║
║  │  • Cantidad: 15 unidades                           │  ║
║  │  • Peso unitario: 0.2 kg                           │  ║
║  │  • Peso total: 3.0 kg                              │  ║
║  │  • Reciclable: NO                                  │  ║
║  └────────────────────────────────────────────────────┘  ║
║                                                            ║
║  RESUMEN:                                                  ║
║  • Peso total embalajes: 128.0 kg                         ║
║  • Material reciclable: 125.0 kg (97.7%)                  ║
║  • Nivel reciclabilidad: ALTO                             ║
║                                                            ║
║  CUMPLIMIENTO LEGAL:                                       ║
║  • Ley 20.920 - REP: ✅ CUMPLE                            ║
║  • Art. 2° transitorio: ✅ EXENTO (<300kg)                ║
║  • RETC 2025: ✅ DECLARABLE                               ║
║                                                            ║
║  TRAZABILIDAD:                                             ║
║  • Blockchain: 0x7d3a9f8e... ✅ VERIFICADO                ║
║  • QR Code: QR-3K8F2A1-7B9C4D                             ║
║  • Tags NFC: 2 asignados                                   ║
║                                                            ║
║  [QR CODE]                                                 ║
║                                                            ║
║  Firma Digital: ✅ Firmado electrónicamente               ║
║  por Cartones Sustentables S.A.                           ║
║                                                            ║
╚═══════════════════════════════════════════════════════════╝
```

---

<a name="codigos-estructuras"></a>
## 5. 💾 CÓDIGOS Y ESTRUCTURAS DE DATOS

### 5.1 Esquema de Base de Datos

**Tablas principales:**

```typescript
// users
{
  id: string;
  username: string;
  password: string; // bcrypt hash
  email: string;
  fullName: string;
  rut: string | null;
  role: "admin" | "evaluador" | "proveedor" | ...;
  active: boolean;
  createdAt: Date;
}

// providers
{
  id: string;
  name: string;
  rut: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  region: string;
  certificationStatus: "pending" | "active" | "suspended";
  annualLimitKg: number; // Default: 300
  currentYearTotalKg: number;
  createdAt: Date;
}

// cps (Código Producto SICREP)
{
  id: string;
  code: string; // "CPS-76123456-001"
  providerId: string;
  productName: string;
  description: string;
  material: MaterialType;
  weightGrams: number;
  isRecyclable: boolean;
  recycledContent: number; // 0-100%
  dimensions: string;
  active: boolean;
  createdAt: Date;
}

// shipments
{
  id: string;
  code: string; // "DESP-CL-2025-000123"
  providerId: string;
  clientName: string;
  shipmentDate: Date;
  totalWeightKg: number;
  recyclableWeightKg: number;
  recyclabilityPercent: number;
  recyclabilityLevel: "Alto" | "Medio" | "Bajo";
  qrCode: string;
  blockchainHash: string | null;
  certificatePdfUrl: string | null;
  status: "draft" | "confirmed" | "delivered";
  createdAt: Date;
}

// packaging_components (componentes de cada despacho)
{
  id: string;
  shipmentId: string;
  cpsId: string;
  quantity: number;
  totalWeightGr: number;
  createdAt: Date;
}

// nfc_tags
{
  id: string;
  tagId: string; // UID único del tag (ej: "04E123A23D6F80")
  shipmentId: string | null;
  status: "active" | "revoked";
  createdAt: Date;
  lastValidated: Date | null;
}

// nfc_events (validaciones)
{
  id: string;
  tagId: string;
  eventType: "scan" | "validation";
  scannedBy: string | null;
  location: object | null; // { lat, lng }
  timestamp: Date;
}

// certifications
{
  id: string;
  code: string; // "REP-CL-2025-001234"
  providerId: string;
  currentPhase: CertificationPhase;
  status: "active" | "pending" | "suspended" | "expired";
  isPaid: boolean;
  documentalScore: number;
  operationalScore: number;
  valueAddedScore: number;
  totalScore: number;
  classification: "GREEN" | "YELLOW" | "RED";
  certificatePdfUrl: string | null;
  qrCode: string | null;
  blockchainHash: string | null;
  issuedAt: Date | null;
  expiresAt: Date | null;
  createdAt: Date;
}

// workflow_history
{
  id: string;
  certificationId: string;
  fromPhase: CertificationPhase | null;
  toPhase: CertificationPhase;
  changedBy: string; // userId
  notes: string | null;
  timestamp: Date;
}

// esg_metrics
{
  id: string;
  providerId: string;
  period: { year: number; quarter: number };
  environmentalScore: number;
  socialScore: number;
  governanceScore: number;
  overallScore: number;
  rating: "AAA" | "AA" | ... | "C";
  createdAt: Date;
}
```

### 5.2 Tipos TypeScript

```typescript
// Material types
export type MaterialType =
  | 'carton_corrugado'
  | 'plastico_hdpe'
  | 'plastico_pet'
  | 'plastico_ldpe'
  | 'madera'
  | 'metal_acero'
  | 'metal_aluminio'
  | 'vidrio'
  | 'papel'
  | 'carton_simple'
  | 'plastico_pp'
  | 'textil'
  | 'mixto';

// Transport types
export type TransportType =
  | 'camion_diesel'
  | 'camion_gas'
  | 'camion_electrico'
  | 'tren'
  | 'barco'
  | 'avion';

// Certification phases
export type CertificationPhase =
  | "solicitud_inicial"
  | "pago_pendiente"
  | "revision_documental"
  | "evaluacion_preliminar"
  | "visita_terreno"
  | "analisis_cumplimiento"
  | "dictamen_tecnico"
  | "aprobacion_comite"
  | "emision_certificado"
  | "publicacion"
  | "seguimiento";

// Roles
export type UserRole =
  | "super_admin"
  | "admin"
  | "manager_cps"
  | "evaluador"
  | "auditor"
  | "comite"
  | "proveedor"
  | "viewer";
```

---

<a name="calculadoras"></a>
## 6. 🧮 CALCULADORAS Y ALGORITMOS

### 6.1 Calculadora de Huella de Carbono

**Archivo:** `server/calculators/carbon-footprint-calculator.ts`

**Fórmula:**
```
CO2e Total = Material + Producción + Transporte + Fin de Vida

Material = Peso × Factor_Material × (% Virgen + % Reciclado)
Producción = Material × 0.20 × Factor_Energía
Transporte = (Peso/1000) × Distancia × Factor_Transporte
Fin de Vida = Peso × Factor_EOL
```

**Factores de emisión (kg CO₂e/kg):**

| Material | Virgen | Reciclado |
|----------|--------|-----------|
| Cartón corrugado | 0.95 | 0.65 |
| PET | 3.40 | 1.20 |
| HDPE | 1.90 | 0.85 |
| Aluminio | 11.50 | 0.75 |
| Acero | 2.75 | 0.95 |

**Benchmark del sistema:** 4.2 kg CO₂e/embalaje

### 6.2 Calculadora ESG

**Archivo:** `server/calculators/esg-calculator.ts`

**Score por pilar:**
- **Environmental (E):** 0-100 pts
  - Residuos gestionados
  - % Reciclado
  - Emisiones CO2
  - Energía renovable
  - Cumplimiento normativo

- **Social (S):** 0-100 pts
  - Empleados
  - Diversidad
  - Capacitación
  - Seguridad laboral
  - Inversión comunitaria

- **Governance (G):** 0-100 pts
  - Políticas documentadas
  - Código de ética
  - Independencia directorio
  - Gestión de riesgos
  - Transparencia

**Rating final:**
```typescript
if (score >= 85) return "AAA";
if (score >= 75) return "AA";
if (score >= 65) return "A";
if (score >= 55) return "BBB";
if (score >= 45) return "BB";
if (score >= 35) return "B";
if (score >= 25) return "CCC";
if (score >= 15) return "CC";
return "C";
```

### 6.3 Calculadora de Alineación ODS

**Archivo:** `server/calculators/sdg-alignment.ts`

**ODS relevantes para envases:**
- **ODS 12:** Producción y consumo responsable (principal)
- **ODS 13:** Acción por el clima
- **ODS 17:** Alianzas para lograr los objetivos
- **ODS 8:** Trabajo decente
- **ODS 9:** Industria, innovación

**Algoritmo de alineación:**
```typescript
// Score por ODS: 0-100
const alignment = {
  sdg12: calculateCircularEconomyScore(),
  sdg13: calculateClimateActionScore(),
  sdg17: calculatePartnershipScore(),
  sdg8: calculateDecentWorkScore(),
  sdg9: calculateInnovationScore()
};

// Score overall
const overallScore = Object.values(alignment).reduce((a,b) => a+b) / 5;
```

### 6.4 Agregador de Eventos NFC

**Archivo:** `server/calculators/nfc-event-aggregator.ts`

**Funciones principales:**
```typescript
// Agrega eventos por período
aggregateNFCEvents(
  events: NFCValidationEvent[],
  providerId: string,
  startDate: Date,
  endDate: Date
): SIIComplianceMetrics

// Genera declaración RETC
generateRETCDeclaration(
  metrics: SIIComplianceMetrics,
  establishmentInfo: {...},
  declarantInfo: {...}
): RETCDeclarationData

// Evalúa cumplimiento metas REP
calculateREPTargetCompliance(
  metrics: SIIComplianceMetrics,
  targetYear: number
): {
  compliant: boolean;
  targetPercentage: number;
  actualPercentage: number;
  gap: number;
  recommendations: string[];
}
```

---

<a name="integracion"></a>
## 7. 🔗 INTEGRACIÓN COMPLETA

### 7.1 Flujo End-to-End

```
1. PROVEEDOR SE CERTIFICA
   ├─ Solicita certificación REP
   ├─ Pasa por 10 fases de evaluación
   ├─ Recibe certificado oficial
   └─ Badge: GREEN / YELLOW / RED

2. SETUP DE EMBALAJES
   ├─ Define sus tipos de embalaje (CPS)
   ├─ Registra especificaciones técnicas
   ├─ Sistema genera códigos CPS
   └─ Embalajes quedan certificados

3. PREPARAR DESPACHO
   ├─ Selecciona embalajes a usar
   ├─ Sistema calcula peso automático
   ├─ Valida límite anual 300kg
   └─ Genera certificado de despacho

4. BLOCKCHAIN + NFC
   ├─ Hash se registra en Polygon
   ├─ QR code se genera
   ├─ Tags NFC se asignan (opcional)
   └─ Todo queda trazable

5. CLIENTE VALIDA
   ├─ Escanea QR o NFC
   ├─ Ve certificado verificable
   ├─ Sistema registra evento
   └─ Métricas se actualizan

6. AGREGACIÓN ANUAL
   ├─ Sistema consolida eventos NFC
   ├─ Calcula huella de carbono
   ├─ Genera score ESG
   ├─ Evalúa alineación ODS
   └─ Produce snapshot cumplimiento

7. REPORTES OFICIALES
   ├─ Declaración RETC (XML)
   ├─ Reporte SII (consolidado)
   ├─ Informe ESG
   └─ Certificado anual REP
```

### 7.2 Tecnologías Utilizadas

```typescript
// Backend
- Node.js 20+
- Express 4.21
- TypeScript 5.6
- PostgreSQL 17
- DrizzleORM

// Frontend
- Next.js 16
- React 18.3
- Tailwind CSS 3.4
- Framer Motion

// Blockchain
- Polygon Mumbai (testnet)
- Ethers.js / Web3.js

// PDF Generation
- Puppeteer
- PDFKit

// Integraciones
- HubSpot CRM
- Notion
- Resend (emails)
- Firma.gob.cl (firma digital)

// NFC
- NTAG216 tags
- ISO/IEC 14443 Type A
- NDEF message format
```

### 7.3 Seguridad

```typescript
// Autenticación
- express-session + PostgreSQL store
- bcrypt (salt rounds: 12)
- Cookie httpOnly + sameSite: 'lax'
- Timeout: 24 horas

// Autorización
- RBAC por rol
- Permisos granulares
- Middleware de validación

// Datos
- Validación con Zod schemas
- Sanitización de inputs
- Rate limiting (futuro)
- Audit logging de acciones críticas

// Blockchain
- Hash SHA-256 para integridad
- Registro inmutable en Polygon
- Verificación pública sin auth
```

---

## Conclusiones

El sistema SICREP es una plataforma completa que:

1. ✅ **Cumple con Ley REP 20.920** - Especialmente Art. 2° transitorio
2. ✅ **Certifica proveedores** - Workflow de 10 fases según ISO
3. ✅ **Certifica embalajes** - Sistema CPS con trazabilidad
4. ✅ **Genera reportes oficiales** - RETC, SII, ESG
5. ✅ **Blockchain + NFC** - Trazabilidad inmutable
6. ✅ **Valida 300kg** - Protección automática de umbral
7. ✅ **Calcula métricas** - CO2, ESG, ODS
8. ✅ **Integra fuentes** - NFC events + SII data

**El flujo completo toma un envase desde su definición técnica hasta su trazabilidad post-entrega, pasando por certificación, blockchain y cumplimiento normativo.**

---

**Versión:** 1.0
**Fecha:** Diciembre 2025
**Sistema:** SICREP - Certificación REP Chile

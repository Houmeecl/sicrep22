# SICREP - Estructura Técnica Completa

## 📋 Definición de Proyecto

**SICREP** es un sistema integral de **acreditación REP + certificación de sostenibilidad** para **proveedores locales con <300kg de empaque anual**.

```
┌─────────────────────────────────────────────────────┐
│  ACREDITACIÓN REP (Ley 20.920)                      │
│  ✓ 10 fases verificadas                            │
│  ✓ Código SICREP-CERT-XXXX único                   │
│  ✓ Certificado REP oficial descargable             │
│  ✓ Reporte RETC automático                         │
└─────────────────────────────────────────────────────┘
                        +
┌─────────────────────────────────────────────────────┐
│  CERTIFICACIÓN DE SOSTENIBILIDAD                    │
│  ✓ ESG Scorecard                                   │
│  ✓ Carbon Footprint                                │
│  ✓ Copper Mark, ISO 14001, GRI                    │
│  ✓ Métricas de cumplimiento                        │
└─────────────────────────────────────────────────────┘
                        +
┌─────────────────────────────────────────────────────┐
│  SOPORTE A PROVEEDORES LOCALES                      │
│  ✓ Portal dedicado                                 │
│  ✓ Evaluaciones in-situ                            │
│  ✓ Seguimiento personalizado                       │
│  ✓ Red de proveedores acreditados                  │
└─────────────────────────────────────────────────────┘
```

---

## 📁 Estructura de Directorios

```
SICREP/
├── client/                          # Frontend React/TypeScript
│   ├── src/
│   │   ├── pages/
│   │   │   ├── CountrySelector.tsx          # Selector País
│   │   │   ├── Home.tsx                     # Landing
│   │   │   ├── Login.tsx                    # Auth
│   │   │   ├── Dashboard.tsx                # Dashboard
│   │   │   ├── admin/
│   │   │   │   ├── CalendarManagement.tsx   # Evaluaciones
│   │   │   │   ├── ProviderManagement.tsx   # Gestión proveedores
│   │   │   │   ├── RetcReporting.tsx        # Reportes RETC
│   │   │   │   └── Analytics.tsx            # Analytics
│   │   │   ├── provider/
│   │   │   │   ├── MyCertification.tsx      # Estado acreditación
│   │   │   │   ├── SustainabilityMetrics.tsx # ESG dashboard
│   │   │   │   ├── Downloads.tsx             # Descarga certificado
│   │   │   │   └── Contact.tsx              # Contacto evaluador
│   │   │   ├── evaluator/
│   │   │   │   ├── Evaluations.tsx          # Mis evaluaciones
│   │   │   │   ├── EvaluationForm.tsx       # Formulario
│   │   │   │   └── Reports.tsx              # Reportes
│   │   │   └── public/
│   │   │       ├── PublicProviders.tsx      # Directorio público
│   │   │       └── VerifyCode.tsx           # Verificar código QR
│   │   ├── components/
│   │   │   ├── ui/                          # shadcn/ui
│   │   │   ├── AppSidebar.tsx               # Navegación
│   │   │   ├── AppBreadcrumbs.tsx           # Migas de pan
│   │   │   ├── ProtectedRoute.tsx           # RBAC
│   │   │   ├── CertificationPhases.tsx      # Visualización 10 fases
│   │   │   ├── SustainabilityCard.tsx       # Card sostenibilidad
│   │   │   ├── NFCScanner.tsx               # Lector NFC
│   │   │   └── [otros componentes]
│   │   ├── lib/
│   │   │   ├── auth.tsx                     # Autenticación
│   │   │   ├── queryClient.ts               # TanStack Query
│   │   │   ├── countryContext.ts            # Contexto país
│   │   │   ├── translations.ts              # i18n
│   │   │   ├── pdf-generator.ts             # PDF certs
│   │   │   ├── nfc-rfid-manager.ts          # NFC/RFID
│   │   │   ├── blockchain-client.ts         # Blockchain
│   │   │   ├── offline-cache.ts             # Cache offline
│   │   │   └── [utilities]
│   │   ├── hooks/
│   │   ├── index.css                        # Estilos globales
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── vite.config.ts
│
├── server/                          # Backend Node.js/Express
│   ├── routes.ts                    # Rutas API principales
│   ├── storage.ts                   # Abstracción BD
│   ├── db.ts                        # Conexión BD
│   ├── permissions.ts               # RBAC
│   ├── logger.ts                    # Sistema logging
│   ├── index.ts                     # Entry point
│   ├── pdf/                         # 📄 Generadores PDF (6 archivos)
│   │   ├── pdf-generator.ts         # Generador principal (8 tipos)
│   │   ├── esg-pdf-generator.ts     # Reportes ESG
│   │   ├── green-bond-certificate-generator.ts
│   │   ├── iso-certificate-generator.ts
│   │   ├── packaging-certificate-generator.ts
│   │   └── sicrep-seal-generator.ts
│   ├── calculators/                 # 🧮 Calculadoras
│   │   ├── esg-calculator.ts        # Métricas ESG
│   │   └── packaging-calculator.ts  # Cálculos empaque
│   ├── workflows/                   # ⚙️ Motores de flujo
│   │   ├── certification-workflow.ts # Motor 10 fases
│   │   └── international-standards.ts # Estándares internacionales
│   ├── routes/                      # 🛣️ Rutas modulares
│   │   ├── certification-endpoints.ts # API certificaciones
│   │   └── blockchain-routes.ts     # API blockchain
│   ├── utils/
│   │   ├── code-generator.ts        # Códigos SICREP
│   │   ├── rut.ts                   # Validación RUT
│   │   ├── password.ts              # Hash
│   │   └── [utilities]
│   ├── services/
│   │   ├── emailService.ts          # Resend
│   │   ├── calendarService.ts       # Google Calendar
│   │   ├── notificationService.ts   # Push/Email
│   │   ├── sustainabilityService.ts # ESG + métricas
│   │   ├── blockchainService.ts     # Polygon Mainnet
│   │   ├── greenBondService.ts      # Bonos Verdes
│   │   ├── hubspotService.ts        # HubSpot CRM
│   │   ├── notionService.ts         # Notion
│   │   └── firmaGobService.ts       # FirmaGob (pendiente)
│   ├── contracts/                   # 📜 Contratos Blockchain
│   │   └── SicrepCertificateRegistry.sol
│   ├── seed.ts                      # Datos iniciales
│   └── vite.ts
│
├── shared/                          # Código compartido
│   ├── schema.ts                    # Drizzle + Zod
│   ├── code-generator.ts            # Códigos SICREP
│   ├── packaging-codes.ts           # Códigos empaque
│   ├── nfc-generator.ts             # NFC
│   ├── blockchain-utils.ts          # Blockchain
│   ├── validators.ts                # Validadores
│   └── panel-permissions.ts         # Definición paneles
│
├── attached_assets/                 # Assets estáticos
├── LICENSE                          # MIT
├── TERMS_OF_SERVICE.md              # Términos
├── PRIVACY_POLICY.md                # Privacidad
├── COPYRIGHT.md                     # Derechos de autor
├── TECHNICAL_STRUCTURE.md           # Este archivo
└── README.md
```

---

## 🔑 Sistema de Códigos Propios SICREP

### 8 Tipos de Códigos Generados Automáticamente

#### 1️⃣ **Código de Certificación REP**
```
Formato: SICREP-CERT-YYYY-XXXXX
Ejemplo: SICREP-CERT-2025-00142

Uso: Identificador único inmutable
Ubicación: Certificado PDF oficial
Generación: Al completar fase 10
Propiedad: Proveedor - permite identificarse
```

#### 2️⃣ **Código de Verificación (QR/NFC)**
```
Formato: SICREP-VER-XXXXXXXXXXXX
Ejemplo: SICREP-VER-A7K2M9P5Q8X1

Uso: Escanear en puntos de recepción (BHP, etc)
Ubicación: Etiqueta QR + NFC física
Generación: Al crear certificación
Seguridad: Hash criptográfico de 12 caracteres
```

#### 3️⃣ **Etiqueta NFC Física**
```
Formato: SICREP-NFC-XXXXXXXXXXXXXXXX
Ejemplo: SICREP-NFC-A1B2C3D4E5F6G7H8

Uso: Tag RFID/NFC en empaques
Ubicación: Etiqueta física pegada
Generación: Al emitir certificado
Tecnología: Lectura cercana + blockchain
```

#### 4️⃣ **Código de Lote**
```
Formato: SICREP-BATCH-YYYYMMDD-XXXXX
Ejemplo: SICREP-BATCH-20250207-00015

Uso: Agrupar múltiples acreditaciones
Generación: Por procesamiento en lote
Análisis: Reportes por período
```

#### 5️⃣ **Código RETC Oficial**
```
Formato: RETC-SICREP-YYYYMMDD-XXXXX
Ejemplo: RETC-SICREP-20250207-00023

Uso: Reportar a SERNAP/RETC
Generación: Al aprobar certificación
Compliance: Vínculo oficial con autoridades
```

#### 6️⃣ **Código de Rastreo (Tracking)**
```
Formato: SICREP-TRACK-XXXXXXXXXXXXXXXX
Ejemplo: SICREP-TRACK-7A3F9C2D1E5B6K4M

Uso: Trazabilidad de envíos
Generación: Por cada despacho
Logística: Seguimiento en cadena de suministro
```

#### 7️⃣ **Código de Auditoría**
```
Formato: SICREP-AUDIT-YYYYMMDD-XXXXXX
Ejemplo: SICREP-AUDIT-20250207-123456

Uso: Pista de auditoría inmutable
Generación: En cada acción importante
Cumplimiento: Registro para compliance
```

#### 8️⃣ **Código de Sello (Certificado)**
```
Formato: SICREP-SEAL-YYYY-XXXXXXXXXXXXXXXX
Ejemplo: SICREP-SEAL-2025-A1B2C3D4E5F6G7H8

Uso: Marca de agua en PDF
Generación: Automático al generar certificado
Seguridad: Verifica autenticidad
```

---

## 📦 Códigos de Empaque (Ley 20.920)

**13 códigos estándar** clasificados por material y uso:

```
PAPEL/CARTÓN (100% reciclable):
├─ PKG-PC-001: Contacto directo
├─ PKG-PC-002: Empaque exterior
└─ PKG-PC-003: Cajas de envío

PLÁSTICO (80-90% reciclable):
├─ PKG-PL-001: PET (botellas)
├─ PKG-PL-002: LDPE (film flexible)
└─ PKG-PL-003: HDPE (contenedores rígidos)

VIDRIO (100% reciclable):
├─ PKG-GL-001: Botellas
└─ PKG-GL-002: Frascos

METALES (90-95% reciclable):
├─ PKG-MT-001: Aluminio (latas)
└─ PKG-MT-002: Acero (bidones)

OTROS:
├─ PKG-WD-001: Madera (pallets)
├─ PKG-CM-001: Compuestos (cartones de bebida)
└─ PKG-AL-001: Aluminio foil
```

---

## 🏗️ Flujo de 10 Fases (Acreditación REP)

```
FASE 1: SOLICITUD INICIAL
└─ Formulario + validación RUT
   └─ Status: pending_initial_review

FASE 2: REVISIÓN DOCUMENTAL
└─ Verificación documentos comerciales
   └─ Status: under_review

FASE 3: EVALUACIÓN PRELIMINAR
└─ Análisis cumplimiento inicial
   └─ Status: preliminary_assessment

FASE 4: INSPECCIÓN IN-SITU
└─ Visita a instalaciones (si aplica)
   └─ Calendario appointment + notificación
   └─ Status: field_inspection

FASE 5: ANÁLISIS DE EMPAQUE
└─ Clasificación según PKG-XX-XXX codes
   └─ Cálculo % reciclaje
   └─ Status: packaging_analysis

FASE 6: PLAN DE CUMPLIMIENTO
└─ Definición metas de reciclaje
   └─ Compromiso ambiental
   └─ Status: compliance_plan

FASE 7: VALIDACIÓN DE SISTEMAS
└─ Prueba integración RETC
   └─ Test NFC/QR
   └─ Status: system_validation

FASE 8: APROBACIÓN PRELIMINAR
└─ Comité revisa
   └─ Documento de aprobación
   └─ Status: committee_approval

FASE 9: EMISIÓN DE CERTIFICADO
└─ Generación PDF oficial
   └─ Asignación SICREP-CERT-XXXX
   └─ Sello SICREP-SEAL-XXXX
   └─ Status: certificate_issued

FASE 10: ACTIVACIÓN REP
└─ Proveedor acreditado en plataforma
   └─ Código SICREP-VER asignado
   └─ Tag NFC generado
   └─ Status: active_accredited
```

---

## 📊 Base de Datos (Drizzle ORM)

### Tablas Principales

```typescript
// Usuarios
users
  ├─ id: UUID (PK)
  ├─ email: string (unique)
  ├─ password_hash: string
  ├─ role: enum (admin | evaluator | provider | viewer)
  └─ company_id: FK → companies

// Proveedores Locales
providers
  ├─ id: UUID (PK)
  ├─ name: string
  ├─ rut: string (unique)
  ├─ country: enum (CHILE | PERU)
  ├─ annual_kg: number (<300)
  ├─ email: string
  ├─ status: enum (normal | warning | critical | suspended)
  └─ accreditation_status: enum (pending | in_progress | accredited | rejected)

// Certificaciones REP
certifications
  ├─ id: UUID (PK)
  ├─ provider_id: FK → providers
  ├─ code: string (SICREP-CERT-YYYY-XXXXX) - UNIQUE
  ├─ verification_code: string (SICREP-VER-XXX) - UNIQUE
  ├─ seal_code: string (SICREP-SEAL-YYYY-XXX)
  ├─ batch_code: string (SICREP-BATCH-YYYYMMDD-XXXXX)
  ├─ retc_code: string (RETC-SICREP-YYYYMMDD-XXXXX)
  ├─ current_phase: integer (1-10)
  ├─ status: enum (in_progress | approved | rejected)
  ├─ expires_at: timestamp
  └─ issued_at: timestamp

// Historial de Flujo
workflow_history
  ├─ id: UUID (PK)
  ├─ certification_id: FK → certifications
  ├─ phase: integer
  ├─ status: string
  ├─ audit_code: string (SICREP-AUDIT-YYYYMMDD-XXXXXX)
  ├─ nfc_tag_id: string
  └─ completed_at: timestamp

// Eventos NFC
nfc_events
  ├─ id: UUID (PK)
  ├─ certification_id: FK → certifications
  ├─ nfc_tag: string (SICREP-NFC-XXXX)
  ├─ event_type: enum (scanned | verified)
  ├─ location: string (BHP Escondida, etc)
  ├─ timestamp: timestamp
  └─ verification_result: enum (verified | failed)

// Métricas de Sostenibilidad
sustainability_metrics
  ├─ id: UUID (PK)
  ├─ provider_id: FK → providers
  ├─ carbon_footprint: decimal (kg CO2)
  ├─ water_usage: decimal (m³)
  ├─ waste_recycled_pct: integer
  ├─ esg_score: integer (0-100)
  └─ last_updated: timestamp

// Certificaciones Externas
external_certifications
  ├─ id: UUID (PK)
  ├─ provider_id: FK → providers
  ├─ type: enum (copper_mark | iso_14001 | gri | b_corp)
  ├─ issued_date: timestamp
  ├─ expiration_date: timestamp
  └─ document_url: string
```

---

## 🔗 Integraciones Externas

### 📧 Email (Resend)
```typescript
De: acreditacion@sicrep.com
Templates:
  ✓ Bienvenida a plataforma
  ✓ Aprobación de acreditación
  ✓ Rechazo de acreditación
  ✓ Recordatorio de expiración
  ✓ Invitación a evaluación
  ✓ Descarga de certificado disponible
```

### 📅 Calendario (Google Calendar)
```typescript
Eventos:
  ✓ Evaluaciones iniciales
  ✓ Seguimientos
  ✓ Recertificaciones
  ✓ Recordatorios de expiración
  ✓ Reuniones evaluador-proveedor
```

### 🛢️ CRM (HubSpot)
```typescript
Contactos: Proveedores locales
Deals: Acreditaciones en progreso
Tasks: Evaluaciones pendientes
Pipelines: Etapas del proceso
```

### ⛓️ Blockchain (Polygon Mumbai)
```typescript
Smart Contracts:
  ✓ Registro inmutable de certificados
  ✓ Trazabilidad de transacciones
  ✓ Timestamp blockchain
  ✓ Verifiable credentials
```

---

## 🔐 Sistema de Permisos (RBAC)

```typescript
SUPER_ADMIN
  → Todos los paneles + configuración global

ADMIN
  → users, providers, calendar, retc_reporting, analytics

EVALUATOR
  → evaluations, calendar, certifications, sustainability

PROVIDER
  → my_certification, sustainability, downloads, contact

VIEWER
  → public_providers, public_statistics

// Validación en cada ruta protegida
<ProtectedRoute requiredRoles={['admin', 'evaluator']} component={...} />
```

---

## 🚀 Herramientas de Desarrollo

```bash
# Instalar
npm install

# Desarrollo
npm run dev              # Frontend + Backend

# Build
npm run build            # Producción
npm start                # Iniciar servidor

# Database
npx drizzle-kit push     # Sincronizar schema
npm run seed             # Datos iniciales

# Testing
npm run test
npm run test:e2e

# Lint
npm run lint
```

---

## 📝 Variables de Entorno

```bash
# BD
DATABASE_URL=postgresql://...

# Auth
JWT_SECRET=...

# Email
RESEND_API_KEY=...
RESEND_FROM_EMAIL=acreditacion@sicrep.com

# Calendar
GOOGLE_CALENDAR_API_KEY=...
GOOGLE_CALENDAR_ID=...

# CRM
HUBSPOT_API_KEY=...

# Task Mgmt
NOTION_API_KEY=...
NOTION_DATABASE_ID=...

# Blockchain (Polygon Mainnet)
BLOCKCHAIN_RPC_URL=https://polygon-rpc.com
BLOCKCHAIN_CONTRACT_ADDRESS=0x...
BLOCKCHAIN_PRIVATE_KEY=... (en Secrets)

# App
NODE_ENV=production
VITE_API_URL=https://sicrep.com
```

---

## ✅ Checklist de Implementación

- [x] Estructura directorios
- [x] Sistema códigos SICREP (8 tipos)
- [x] Códigos empaque (13 tipos)
- [x] Documentación legal (LICENSE, TERMS, PRIVACY, COPYRIGHT)
- [x] UI/UX Dashboards
- [x] Módulo acreditación (10 fases)
- [x] Módulo sostenibilidad (ESG)
- [x] Portal proveedores
- [x] Panel evaluadores
- [x] Integración RETC
- [x] Certificados PDF descargables (8 tipos)
- [x] HubSpot CRM integrado
- [x] Google Calendar integrado
- [x] Sistema de monitoreo (/monitor)
- [ ] Blockchain Polygon Mainnet (esperando MATIC)
- [ ] FirmaGob firma digital (trámite gobierno)

---

**Última actualización:** 08 Diciembre 2025  
**Versión:** 1.1.1  
**Estado:** Production Ready  
**Focus:** REP Accreditation + Sustainability + Local Suppliers

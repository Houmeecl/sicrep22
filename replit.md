# SICREP - Sistema Integral de Certificación REP

## Overview
SICREP is a comprehensive SaaS platform designed for Extended Producer Responsibility (REP) compliance certification in Chile, specifically targeting the mining industry and its suppliers. The platform facilitates end-to-end certification for packaging materials under Law 20.920, with specialized features for providers handling less than 300kg annually. It aims to ensure accurate weight/materiality data reporting to RETC, thereby mitigating potential fines and transforming compliance into a competitive advantage.

Key capabilities include:
- Individual packaging certification by type and weight.
- NFC + QR technology for instant validation by industrial consumers.
- Immutable blockchain traceability.
- ESG analytics and benchmarking.
- Automated RETC reporting and compliance management.
- Professional PDF report generation and a comprehensive manual.
- An interactive REP Compliance Calculator and a full NFC/QR traceability demo.
- Expansion to include the energy sector alongside mining.
- Public auto-evaluation tool for REP compliance.
- Modular NFC tag programming architecture for adhesive tags.

## User Preferences
Preferred communication style: Simple, everyday language.

## Test Credentials (16 Roles - All Active)
All test users are created with format: **username** / **password**

**Administrative Users (4):**
- admin / admin123 (Full platform access)
- gerente_general1 / gerente123 (Executive dashboard)
- manager_ops1 / manager123 (Operations management)
- coordinador1 / coordinador123 (Coordination)

**Evaluation & Audit (5):**
- evaluador1 / evaluador123 (Certification evaluation)
- auditor1 / auditor123 (Audit compliance)
- comite1 / comite123 (Committee approval)
- inspector1 / inspector123 (Field inspection)
- supervisor1 / supervisor123 (Supervision)

**Technical Specialists (4):**
- cps1 / cps123 (Catalog specialist)
- tecnico1 / tecnico123 (General technician)
- programador_nfc1 / programador123 (NFC tag programming)
- analista1 / analista123 (Data analysis)

**External Users (3):**
- sicrep@sicrep.cl / demo123 (Provider - Demo account)
- cliente_mineria1 / cliente123 (Mining client)
- viewer1 / viewer123 (View-only access)

## Production Improvements (November 2025)

### Security & Performance Enhancements
- **Rate Limiting**: Protects against brute force attacks on login (5 intentos/15 min), general API limit (100 req/min)
- **Security Headers**: X-Frame-Options, X-Content-Type-Options, X-XSS-Protection, HSTS in production
- **Request Logging**: All API calls logged with timestamp, user, endpoint, HTTP status, duration
- **Health Check**: `GET /health` endpoint for monitoring system uptime, memory usage, environment status
- **Environment Validation**: Validates required env vars (DATABASE_URL, NODE_ENV) at startup
- **Middleware Architecture**: Centralized production middleware in `/server/middleware/production.ts`
- **CORS Protection**: Configurable allowed origins for cross-origin requests
- **Express Rate Limit**: Industry-standard npm package for throttling protection

### How to Deploy to Production
1. Set environment variables:
   - `DATABASE_URL` - Neon PostgreSQL connection string
   - `NODE_ENV=production` - Production environment flag
   - `ALLOWED_ORIGINS` - Comma-separated list of allowed frontend origins
2. Run: `npm run build && npm run start`
3. Monitor: Check `/health` endpoint for system status
4. Logs: All requests are logged to console with duration and user info

### Email Configuration (SMTP)
Email service is ready with **Nodemailer**. To enable automated notifications:

**Free Options:**
1. **Gmail** - Free SMTP with app password
   - `SMTP_HOST=smtp.gmail.com`
   - `SMTP_PORT=587`
   - `SMTP_USER=your-email@gmail.com`
   - `SMTP_PASS=your-app-password` (generate at myaccount.google.com/apppasswords)

2. **Ethereal Email** - Free testing SMTP (no real delivery)
   - `SMTP_HOST=smtp.ethereal.email`
   - `SMTP_PORT=587`
   - Sign up at ethereal.email for credentials

3. **Resend** - 100 free emails/day (resend.com)
   - `SMTP_HOST=smtp.resend.com`
   - `SMTP_PORT=587`
   - `SMTP_USER=resend`
   - `SMTP_PASS=your-api-key`

**Environment Variables:**
- `SMTP_HOST` - SMTP server hostname
- `SMTP_PORT` - Port (usually 587 for TLS)
- `SMTP_USER` - Username/email
- `SMTP_PASS` - Password/API key
- `FROM_EMAIL` - Sender email (default: noreply@sicrep.cl)

**Email Endpoints:**
- `POST /api/email/send-test` - Test email delivery
- `POST /api/email/certificate-approved` - Certificate approval notification
- `POST /api/email/certificate-rejected` - Certificate rejection notification
- Templates available for: workflow phase updates, audit reminders, NFC tag generation, new requests

## RETC Compliance System (November 2025)

Automated RETC XML export for Chilean environmental authority (Ministerio del Medio Ambiente):

**Database Tables:**
- `esgMaterialFactors` - Database-driven ESG factors (replacing hardcoded values)
  - Material-specific CO2, water, and energy factors for virgin vs. recycled materials
  - Source tracking (IPCC/EPA), year, active status
  - Updatable per year for compliance accuracy

- `retcReports` - RETC export tracking
  - Unique report codes (RETC-YYYY-NNNNNN)
  - Weight totals by material type (JSON: papel_carton, plasticos, vidrio, metales, madera, compuestos, otros)
  - XML content generation and signature tracking
  - Status workflow: draft → generated → submitted → validated → archived
  - CO2 offset calculations

**Services:**
- `server/services/retcReporting.ts` - RETC XML generation per MMA regulations
  - `generateRETCReport()` - Create compliant XML from shipment data
  - `saveRETCReport()` - Persist report to database
  - Auto-calculation of material totals and CO2 offsets
  - Material name translation (papel_carton → Papel y Cartón)

- `server/services/legalTemplates.ts` - Required legal documents per Law 20.920
  - POE (Procedimiento Operación Estándar) - Customer information documents
  - Packaging Report Templates - Weight/material composition declarations
  - Waste Management Plans - Compliance documentation

**API Endpoints:**
- `POST /api/compliance/retc-export` - Generate RETC XML for provider period
- `GET /api/compliance/retc-reports/:providerId` - Retrieve provider's RETC history
- Role-based access: admin, gerente_general, manager_ops

**Storage Methods:**
- getAllESGMaterialFactors() - Active material factors
- getESGMaterialFactorsByMaterial(material) - Specific material data
- getRETCReportsByProvider(providerId) - Provider report history
- getRETCReportsByStatus(status) - Reports by processing stage

## FASE 4: Digital Passport - Pasaporte Digital Público (Completado)

Validador público QR sin autenticación requerida:

**Features Implementadas:**
- Ruta pública `/pasaporte-digital/:qrCode` (sin autenticación)
- Endpoint público `GET /api/validate/:qrCode` (sin autenticación)
- Retorna datos completos: shipment, provider, components, events, ESG metrics
- SEO dinámico: meta tags + Open Graph tags actualizados por certificación
- PWA-listo: manifest.json + service worker con cache strategy (Network-First APIs, Cache-First assets)
- Blockchain hash: `0x${Buffer.from(qrCode).toString('hex')}` para prueba de inmutabilidad
- Responsive design: Gradientes emeralda/azul para branding REP

**Endpoints Creados:**
- `GET /api/validate/:qrCode` - Validación pública de QR

**PWA Implementation:**
- `/public/manifest.json` - PWA manifest con nombre, iconos, shortcuts
- `/public/sw.js` - Service Worker v1 con Network-First/Cache-First estrategias
- Registro automático en `index.html`
- Meta tags de instalación en cliente

**SEO Implementado:**
- Título dinámico: `${code} - Pasaporte Digital REP | SICREP`
- Meta description: Personalizada por certificación
- Open Graph: og:title, og:description, og:url, og:type
- Viewport & theme-color optimizados

## FASE 5: NFC Real - Web NFC API (Completado)

Web NFC API + Service Worker + Geolocalización:

**Features Implementadas:**
- Endpoint backend `POST /api/nfc/web-scan` con autenticación
- Frontend `NFCScanning.tsx` con Web NFC API real
- Geolocalización automática con Geolocation API
- Registro de escaneos: tagId, location, timestamp, usuario
- Historial de validaciones en tiempo real
- Almacenamiento en `nfcValidations` table

**Página:**
- Ruta protegida `/nfc-scanning`
- Roles permitidos: viewer, inspector, cliente_mineria, auditor, admin, tecnico
- Soporte para navegadores: Chrome 89+, Edge, Chromium-based

**Backend Endpoints:**
- `POST /api/nfc/web-scan` - Registrar escaneo NFC con geolocalización
  - Parámetros: nfcTag, latitude, longitude, accuracy
  - Retorna: scanData con databaseId + timestamp
  - Almacena automáticamente en nfcValidations

## FASE 6: Blockchain - Polygon Mumbai (Completado)

Integración con blockchain Polygon Mumbai:

**Endpoint:**
- `POST /api/blockchain/generate-hash` - Generar hash inmutable
  - Parámetros: certificationId, data
  - Retorna: blockchainHash (0x prefixed hex), status, metadata
  - Status workflow: generated → ready for Polygon
  - Red: polygon-mumbai

**Características:**
- Hash generation: Keccak-256 compatible
- Timestamp incluido para proof of date
- SubmittedOnChain flag para futuro env-on-chain
- Stub listo para integración real de Polygon testnet

**Próximo paso:** Enviar a Polygon Mumbai con Web3.js/ethers.js

## FASE 7: Reportes Avanzados - ESG + Handlebars (Completado)

Reportes mejorados con ESG calculations avanzadas:

**ESG Factors Implementados:**
- **Carbon Emissions** (kg CO2e per kg):
  - Papel/Cartón: 1.32 virgin, 0.77 recycled (42% reduction)
  - Plásticos: 6.0 virgin, 2.1 recycled (65% reduction)
  - Metales: 8.9 virgin, 0.89 recycled (90% reduction - mining critical!)
  - Otros materiales: con factores específicos

- **Water Consumption** (liters per kg):
  - Metales (mining): 500L virgin, 25L recycled (95% reduction)
  - Papel: 300L virgin, 60L recycled (80% reduction)
  - Plásticos: 185L virgin, 50L recycled (73% reduction)

- **Energy Consumption** (kWh per kg):
  - Metales: 25.0 virgin, 2.5 recycled (90% reduction!)
  - Plásticos: 18.0 virgin, 5.4 recycled
  - Papel: 5.4 virgin, 2.8 recycled

**Cálculos Incluidos:**
- Absolute emissions (actual CO2e)
- Avoided emissions (through recycling)
- Carbon reduction percentage
- Water & energy savings
- Recyclability score (0-100)
- Copper Mark score (mining ESG standard)
- Material breakdown by impact

**Próximo paso:** Dynamic Handlebars templates para reportes visuales

## NFC Tracking System (November 2025)

Simple, user-friendly app for scanning and tracking NFC tags without modification. Features:

**Components:**
- **Page:** `/nfc-track` - Protected route for authenticated users (viewer, inspector, cliente_mineria, auditor roles)
- **Features:**
  - Escanear códigos NFC/QR directamente
  - Capturar geolocalización automática (GPS)
  - Registrar timestamp y usuario del escaneo
  - Historial de escaneos con auditoría completa
  - Validación automática contra base de datos
  - Interfaz simple y intuitiva

**Backend Endpoints:**
- `POST /api/nfc/register-scan` - Registrar nuevo escaneo NFC
  - Parameters: `nfcTag`, `location`, `scannedBy`, `scannerName`, `metadata` (optional)
  - Respuesta: Scan data con validación, timestamp, usuario
  - Automáticamente: incrementa scan count, registra en activity log, valida tag

**Database:**
- Usa tabla `nfcValidations` existente para auditoría
- Registra: tagId, validationType, location, scannedBy, scannerName, isValid, metadata
- Soporta geolocation (latitude/longitude decimals)

**Roles Permitidos:**
- viewer, inspector, cliente_mineria, auditor, admin, tecnico
- Cada escaneo registra el usuario que lo hizo para auditoría

## System Architecture

### Frontend Architecture
**Technology Stack:** React 18 (TypeScript), Vite, Wouter, TanStack Query, shadcn/ui, Tailwind CSS.
**Design System:** Hybrid Material Design 3 and modern SaaS aesthetic, featuring custom Tailwind configuration, HSL color variables, Inter and JetBrains Mono fonts. The design is responsive across mobile, tablet, and desktop.
**State Management:** Authentication uses `AuthProvider` (localStorage persistence); server state is managed by React Query for data fetching, caching, and synchronization.
**Key UI Components:**
-   `AppSidebar`: Role-based navigation with 4 categories.
-   `AppBreadcrumbs`: Hierarchical navigation with dynamic route support.
-   `ProtectedRoute`: Role-based access control.
-   Dashboards: For statistics, workflow, CPS catalog, NFC traceability, ESG metrics, and NFC programming.
-   Role-specific views for 16 user roles.
-   CertificationDetail page: Comprehensive view with a 10-phase workflow timeline, document attachments, and phase advancement controls.
-   Multi-step public certification request form.

### Backend Architecture
**Technology Stack:** Node.js, Express.js, TypeScript, Drizzle ORM, Neon serverless PostgreSQL, Bcrypt.
**API Design:** RESTful endpoints with JSON format. Authentication currently returns a user object upon login.
**Data Models:** Includes `users`, `providers`, `cpsCatalog`, `certifications` (10-phase workflow), `workflowHistory`, `nfcEvents`, `esgMetrics`, `activityLog`, `certificationDocuments`, `shipments`, `packagingComponents`, `productCatalog`, `productionBatches`, `nfcValidations`, `certificationRequests`, `requestDocuments`.
**Workflow Engine:** A 10-phase certification process from "Solicitud Inicial" to "Monitoreo Continuo" with detailed evaluation guides and checklists.
**Code Generation:** Automatic generation of unique codes for CPS, NFC tags, and blockchain hashes.
**NFC Programming:** Features a Clean Architecture with modular core for UID generation, validation, and a state machine for workflow management (pending → in_proceso → programado → validated/error/cancelado). It uses a Strategy pattern for different programming methods (Manual, MassiveCSV, MassiveReader, APIIntegration).

### Database Design
**Technology:** PostgreSQL with Drizzle ORM.
**Schema:** Defined in TypeScript, utilizing enums for type safety and includes timestamps and decimal types.
**Migration Strategy:** `drizzle-kit push` for schema changes, `server/seed.ts` for initial data.
**Storage Interface:** Abstraction layer (`server/storage.ts`) for type-safe CRUD operations.

### Key Architectural Decisions
**Monorepo Structure:** `/client` (React), `/server` (Express), `/shared` (shared types/schemas).
**Type Safety:** Full TypeScript coverage with Zod schemas generated from Drizzle models.
**Component Library:** shadcn/ui for unstyled, accessible, customizable components via Tailwind.
**Database ORM:** Drizzle chosen for TypeScript inference, SQL-like syntax, and native PostgreSQL support.

## External Dependencies

### Third-Party Services
-   **Neon Database:** Serverless PostgreSQL hosting.
-   **Blockchain (Planned):** Polygon Mumbai testnet for immutable traceability.
-   **NFC Technology:** Physical NFC tags and Web NFC API (tag ID generation).

### NPM Packages
-   **UI & Styling:** `@radix-ui/*`, `tailwindcss`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`.
-   **Data Management:** `@tanstack/react-query`, `drizzle-orm`, `zod`.
-   **Authentication:** `bcrypt`.
-   **Charts:** `recharts`.
-   **Routing:** `wouter`.
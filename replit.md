# SICREP - Sistema Integral de Acreditación y Certificación REP + Sostenibilidad

## Overview

SICREP es una plataforma SaaS especializada en **acreditación REP (Ley 20.920)** combinada con **certificación de sostenibilidad** para proveedores locales. Diseñada específicamente para **pequeños y medianos proveedores con menos de 300kg de empaque anual** que venden a empresas mineras (BHP, Codelco, Antofagasta Minerals, etc.).

### Core Value Proposition
- ✅ **Acreditación REP** - Cumplimiento Ley 20.920 (Chile) y regulaciones equivalentes (Perú)
- ✅ **Certificación de Sostenibilidad** - ESG, Copper Mark, ISO 14001, GRI
- ✅ **Verificación NFC+QR** - Trazabilidad inmediata en puntos de recepción
- ✅ **Reportes RETC automáticos** - Integración oficial con SERNAP/RETC
- ✅ **Generación de Certificados** - 8 tipos de PDFs oficiales descargables
- ✅ **Apoyar Proveedores Locales** - Especialmente PYMES con <300kg/año

### Geographic Focus
- 🇨🇱 **Chile** - Ley 20.920, RETC, SERNAP
- 🇵🇪 **Perú** - Regulaciones equivalentes

---

## User Preferences

Preferred communication style: Simple, everyday language.

**Pricing Model (Acreditación REP Base):**
- **CHILE:** 15 UF inicial + 5 UF/mes
- **PERU:** 500 PEN inicial + 150 PEN/mes

**Certificación de Sostenibilidad (Add-on):**
- **CHILE:** +8 UF inicial + 2 UF/mes
- **PERU:** +300 PEN inicial + 75 PEN/mes

---

## Integrations Status (December 2025)

| Integración | Estado | Notas |
|-------------|--------|-------|
| ✅ **Resend** | Conectado | acreditacion@sicrep.com |
| ✅ **Google Calendar** | Conectado | Evaluaciones automáticas |
| ✅ **HubSpot** | Conectado | CRM sincronizado |
| ✅ **Notion** | Conectado | Task management |
| ✅ **OpenAI** | Conectado | AI features |
| ⏳ **Blockchain (Polygon Mainnet)** | Pendiente MATIC | Contrato listo para deploy |
| 📋 **FirmaGob** | Pendiente trámite | 2-4 semanas gobierno |
| ❌ **Zoho CRM** | No usado | Descartado |

---

## Recent Features (December 2025)

**✅ PDF Generation System (8 Types):**
- Certificado REP Oficial
- Certificado Bono Verde
- Informe ESG + Huella de Carbono
- Certificado ISO Auditoría
- Certificado Embalaje
- Sello SICREP (3 tamaños)
- Reporte de Evaluación

**✅ Country Selector & Auto-Adaptation:**
- Landing page con selector País (Chile/Perú)
- Persistencia en localStorage
- Sistema adapta: terminología, precios, regulaciones

**✅ Monitor-Sicrep Integration:**
- Centro de Control (`/monitor`)
- Paneles Solares (`/monitor/solar`)
- Cámaras en Vivo (`/monitor/cameras`)
- Indicadores ESG (`/monitor/esg`)
- Huella de Carbono (`/monitor/carbon`)
- Trazabilidad (`/monitor/traceability`)
- Blockchain Monitor (`/monitor/blockchain`)

**✅ Code Generation System (8 Types):**
- SICREP-CERT-YYYY-XXXXX (Certificación)
- SICREP-VER-XXXX (Verificación QR/NFC)
- SICREP-NFC-XXXX (Etiqueta física)
- SICREP-BATCH-YYYYMMDD-XXXXX (Lote)
- RETC-SICREP-YYYYMMDD-XXXXX (Reporte oficial)
- SICREP-TRACK-XXXX (Rastreo)
- SICREP-AUDIT-XXXX (Auditoría)
- SICREP-SEAL-YYYY-XXXX (Sello PDF)

---

## Terminology Standard

**CRITICAL: SICREP Terminology Rules (enforced across all UI)**

| Context | Term to Use | Example |
|---------|-------------|---------|
| SICREP verification process | **Acreditación** | "Proceso de acreditación REP" |
| Provider status after approval | **Acreditado** | "Proveedor acreditado REP" |
| Official PDF document issued | **Certificado** | "Certificado Oficial REP" |
| External third-party certs | **Certificación** | "Certificación Copper Mark" |
| ESG/Sustainability focus | **Sostenibilidad** | "Métricas ESG" |
| Local supplier support | **Proveedor Local** | "Red de Proveedores Locales" |

---

## System Architecture

### Frontend Architecture

**Dual-Mode System (Migration in Progress):**
- **Primary:** Vite + React 18 + Wouter (port 5000) - Currently running
- **Migration:** Next.js 14 App Router (~67 pages migrated)

**Next.js App Router Structure:**
- `app/(dashboard)/` - Protected dashboard pages (sidebar layout)
- `app/(admin)/` - Admin-only pages with role validation
- `app/(monitor)/` - Real-time monitoring module
- `app/(public)/` - Public pages (no auth required)
- `app/(standalone)/` - Full-screen widgets
- `app/components/` - Migrated shadcn/ui + custom components

**Key Components:**
- `CountrySelector` - Selector dinámico Chile/Perú
- `AppSidebar` - Role-Based navigation (RBAC)
- `AppBreadcrumbs` - Navegación contextual
- `ProtectedRoute` - Client-side RBAC enforcement
- `middleware.ts` - Server-side session + role validation
- `MonitorLayout` - Sistema de monitoreo

### Backend Architecture

Node.js + Express.js + TypeScript + Drizzle ORM + Neon PostgreSQL

**Core Services:**
- `pdf-generator.ts` - Generación de 8 tipos de PDFs
- `certification-workflow.ts` - Motor de 10 fases
- `code-generator.ts` - Generación de códigos únicos
- `emailService.ts` - Resend integration
- `calendarService.ts` - Google Calendar
- `hubspotService.ts` - HubSpot CRM sync
- `blockchainService.ts` - Polygon Mainnet (pendiente)

### Database Design

PostgreSQL (Drizzle ORM):
- `users` - Usuarios con roles
- `providers` - Proveedores locales
- `certifications` - Acreditaciones REP (10 fases)
- `workflowHistory` - Auditoría de cambios
- `nfcEvents` - Escaneos NFC/QR
- `sustainabilityMetrics` - Métricas ESG

---

## External Dependencies

### Domain & Email
- **Domain:** sicrep.com
- **Email:** acreditacion@sicrep.com (Resend)

### Third-Party Services
- **Neon Database** - PostgreSQL serverless
- **Resend** - Transactional email
- **Google Calendar** - Scheduling evaluations
- **HubSpot** - CRM (conectado)
- **Polygon Mainnet** - Blockchain (pendiente deploy)

---

## Key Features by Module

### 🏆 Acreditación REP (10 Fases)
1. Solicitud inicial
2. Pago pendiente
3. Revisión documental
4. Evaluación preliminar
5. Visita terreno
6. Análisis cumplimiento
7. Dictamen técnico
8. Aprobación comité
9. Emisión certificado
10. Publicación/Seguimiento

### 📄 PDFs Oficiales
- Certificado REP (Ley 20.920)
- Certificado Bono Verde
- Informe ESG
- Reporte Evaluación
- Sellos SICREP

### ♻️ Sostenibilidad
- ESG Scorecard
- Carbon Footprint
- External Certifications
- Compliance Dashboard

---

## Acceso a Paneles (RBAC)

```typescript
admin: ['dashboard', 'users', 'calendar', 'retc_reporting', 'analytics', 'monitor']
evaluator: ['evaluations', 'calendar', 'certifications', 'sustainability']
provider: ['my_certification', 'sustainability', 'downloads', 'contact']
viewer: ['public_providers', 'statistics']
```

---

## Paneles SaaS

Nueva página central (`/paneles-saas`) que muestra todos los dashboards organizados:

**16 Paneles por Rol:**
| Categoría | Paneles |
|-----------|---------|
| Ejecutivos | Admin, Gerente General, Manager Operaciones |
| Operativos | Coordinador, Supervisor, Analista, CPS |
| Evaluación | Evaluador, Auditor, Inspector, Técnico, Comité |
| Proveedores | Proveedor, Sustentabilidad Empresas, Cliente Minería, Viewer |

**6 Módulos de Monitoreo:**
- Centro de Control (`/monitor`)
- Paneles Solares (`/monitor/solar`)
- Cámaras en Vivo (`/monitor/cameras`)
- Indicadores ESG (`/monitor/esg`)
- Huella de Carbono (`/monitor/carbon`)
- Trazabilidad (`/monitor/traceability`)

---

## Próximas Prioridades

1. ✅ PDFs oficiales (8 tipos) - Completado
2. ✅ HubSpot integración - Conectado
3. ✅ Paneles SaaS centralizados - Completado
4. ✅ Next.js App Router Migration - 67 páginas migradas
5. ⏳ Blockchain Polygon Mainnet - Esperando MATIC
6. ⏳ FirmaGob digital signature - Trámite gobierno
7. ⏳ Carbon credit tokenization - Fase 2
8. ⏳ Complete Next.js transition - Remover código Vite legacy

---

## Next.js Migration Status (December 2025)

**Migrated Pages (~67 total):**
- Public pages (9): Landing, Login, CountrySelector, Verify, etc.
- Dashboard pages (22): Certifications, ESG, Reports, Providers, etc.
- Role dashboards (18): Admin, Proveedor, Evaluador, etc.
- Monitor pages (7): Solar, Cameras, ESG, Carbon, Blockchain
- Admin pages (6): Panel, Calendar, Solicitudes, Roles, Users
- Standalone widgets (3): Solar, Cameras, Blockchain

**Migration Pattern Applied:**
- Added 'use client' directive where needed
- Link from wouter → next/link
- useLocation from wouter → usePathname/useRouter from next/navigation
- Component imports updated: @/components → @/app/components

**Pending for Complete Transition:**
1. Migrate remaining client/ code to Next.js fully
2. Remove Vite dependency after full migration
3. Configure production deployment for Next.js

---

**Última actualización:** 08 Diciembre 2025  
**Versión:** 1.3.0  
**Estado:** Migration Ready  
**Focus:** REP Accreditation + Sustainability + Local Suppliers + Next.js Migration

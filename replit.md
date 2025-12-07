# SICREP - Sistema Integral de Acreditación y Certificación REP + Sostenibilidad

## Overview

SICREP es una plataforma SaaS especializada en **acreditación REP (Ley 20.920)** combinada con **certificación de sostenibilidad** para proveedores locales. Diseñada específicamente para **pequeños y medianos proveedores con menos de 300kg de empaque anual** que venden a empresas mineras (BHP, Codelco, Antofagasta Minerals, etc.).

### Core Value Proposition
- ✅ **Acreditación REP** - Cumplimiento Ley 20.920 (Chile) y regulaciones equivalentes (Perú)
- ✅ **Certificación de Sostenibilidad** - ESG, Copper Mark, ISO 14001, GRI
- ✅ **Verificación NFC+QR** - Trazabilidad inmediata en puntos de recepción
- ✅ **Reportes RETC automáticos** - Integración oficial con SERNAP/RETC
- ✅ **Generación de Certificados** - PDFs oficiales descargables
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

## Recent Features Added (December 2025)

**✅ Country Selector & Auto-Adaptation:**
- Landing page con selector País (Chile/Perú)
- Persistencia en localStorage
- Sistema adapta completamente: terminología, precios, regulaciones

**✅ Calendar Management:**
- Integración Google Calendar para evaluaciones
- Notificaciones automáticas a evaluadores y proveedores
- Panel administrativo en `/admin/calendar`

**✅ Email & Notifications:**
- Resend: acreditacion@sicrep.com
- Google Calendar integrado
- Recordatorios de expiración y aprobación

**✅ Code Generation System (8 Types):**
- SICREP-CERT-YYYY-XXXXX (Certificación)
- SICREP-VER-XXXX (Verificación QR/NFC)
- SICREP-NFC-XXXX (Etiqueta física)
- SICREP-BATCH-YYYYMMDD-XXXXX (Lote)
- RETC-SICREP-YYYYMMDD-XXXXX (Reporte oficial)
- SICREP-TRACK-XXXX (Rastreo)
- SICREP-AUDIT-XXXX (Auditoría)
- SICREP-SEAL-YYYY-XXXX (Sello PDF)

**✅ Monitor-Sicrep Integration (December 2025):**
Sistema de monitoreo en tiempo real integrado con:
- **Centro de Control** (`/monitor`) - Dashboard principal con métricas en tiempo real
- **Paneles Solares** (`/monitor/solar`) - Monitoreo de generación solar, eficiencia y temperatura
- **Cámaras en Vivo** (`/monitor/cameras`) - Sistema de videovigilancia con feeds en tiempo real
- **Indicadores ESG** (`/monitor/esg`) - Métricas ambientales, sociales y de gobernanza
- **Huella de Carbono** (`/monitor/carbon`) - Tracking de emisiones y compensaciones CO2
- **Trazabilidad** (`/monitor/traceability`) - Seguimiento de procesos y ciclo de vida
- **Blockchain** (`/monitor/blockchain`) - Monitoreo de red de créditos de carbono en Polygon

**Características del Monitor:**
- Widgets independientes con soporte fullscreen
- Ventanas standalone para configuraciones multi-pantalla (`/standalone/*`)
- Acceso restringido por rol (admin, super_admin, gerente_general, manager_operaciones)
- MonitorLayout con navegación propia y sidebar dedicado
- Gráficos en tiempo real con Recharts
- Control de cámaras CCTV

---

## Terminology Standard

**CRITICAL: SICREP Terminology Rules (enforced across all UI)**

| Context | Term to Use | Example |
|---------|-------------|---------|
| SICREP verification process | **Acreditación** | "Proceso de acreditación REP" |
| Provider status after approval | **Acreditado** | "Proveedor acreditado REP" |
| Official PDF document issued | **Certificado** | "Certificado Oficial REP", "Certificado de Sostenibilidad" |
| External third-party certs | **Certificación** | "Certificación Copper Mark", "ISO 14001" |
| ESG/Sustainability focus | **Sostenibilidad** | "Certificación de Sostenibilidad", "Métricas ESG" |
| Local supplier support | **Proveedor Local** | "Red de Proveedores Locales Acreditados" |

**Key Distinctions:**
- SICREP proporciona "acreditación" (verificación formal)
- El documento emitido se llama "certificado" (documento oficial)
- Estándares externos = "certificación"
- Proveedores locales = el corazón del modelo

---

## System Architecture

### Frontend Architecture

React 18 (TypeScript) + Vite + Wouter. Hybrid Material Design 3 + modern SaaS. Features:
- **CountrySelector** - Selector dinámico Chile/Perú
- **Role-Based Sidebar** (AppSidebar) - Diferentes vistas por rol
- **Dynamic Breadcrumbs** (AppBreadcrumbs) - Navegación contextual
- **Protected Routes** (ProtectedRoute) - RBAC enforcement
- **Dashboards** - Stats, workflow visualization, traceability
- **Certification Detail Page** - Vista 10 fases + documentos + códigos
- **Sustainability Metrics** - ESG scorecard, carbon footprint, certifications

### Backend Architecture

Node.js + Express.js + TypeScript + Drizzle ORM + Neon (serverless PostgreSQL).

**Core Services:**
- `certification-workflow.ts` - Motor de 10 fases
- `code-generator.ts` - Generación de 8 tipos de códigos
- `emailService.ts` - Resend integration
- `calendarService.ts` - Google Calendar integration
- `notificationService.ts` - Notificaciones en tiempo real
- `sustainabilityService.ts` - Cálculo de métricas ESG
- `blockchainService.ts` - Trazabilidad inmutable (Polygon)

### Database Design

PostgreSQL (Drizzle ORM) con tablas para:
- `users` - Usuarios (admin, evaluator, provider)
- `providers` - Proveedores locales
- `certifications` - Acreditaciones REP (10 fases)
- `workflowHistory` - Auditoría de cambios
- `nfcEvents` - Escaneos NFC/QR
- `sustainabilityMetrics` - Métricas ESG por proveedor
- `certifications_external` - Certificaciones externas vinculadas

---

## External Dependencies

### Domain & Email
- **Domain:** sicrep.com
- **Email:** acreditacion@sicrep.com (Resend)
- **App URL:** https://sicrep.com

### Third-Party Services
- **Neon Database** - PostgreSQL serverless
- **Resend** - Transactional email
- **Google Calendar** - Scheduling evaluations
- **HubSpot** - CRM for prospects
- **Notion** - Task management
- **Polygon Mumbai** - Blockchain for immutable records
- **NFC Technology** - Physical tags + Web NFC API

### NPM Packages
- **UI:** @radix-ui/*, tailwindcss, shadcn/ui, lucide-react
- **Data:** @tanstack/react-query, drizzle-orm, zod
- **Auth:** bcrypt, connect-pg-simple
- **Charts:** recharts
- **Dev:** vite, tsx, esbuild, @replit/vite-plugin-*
- **Routing:** wouter

---

## Key Features by Module

### 🏆 Acreditación REP (10 Fases)
1. Solicitud inicial + validación datos
2. Revisión documental
3. Evaluación preliminar
4. Inspección in-situ (si aplica)
5. Análisis empaque (códigos Ley 20.920)
6. Plan de cumplimiento (reciclaje)
7. Validación de sistemas
8. Aprobación preliminar
9. Emisión de Certificado REP
10. Activación como Proveedor Acreditado

### ♻️ Sostenibilidad
- **ESG Scorecard** - Ambiental, Social, Governance
- **Carbon Footprint** - Cálculo de huella de carbono
- **External Certifications** - ISO 14001, Copper Mark, GRI
- **Compliance Dashboard** - Cumplimiento regulatorio

### 🏪 Portal de Proveedores Locales
- Dashboard personal con estado de acreditación
- Descarga de Certificado REP
- Historial de evaluaciones
- Métricas de sostenibilidad
- Contacto con evaluadores

### 👨‍💼 Panel de Evaluadores
- Agenda de evaluaciones
- Formularios de evaluación
- Generación de reportes
- Aprobación/rechazo de acreditaciones

### 👨‍💻 Panel Administrativo
- Gestión de usuarios
- Calendario de evaluaciones
- RETC reporting
- Analytics y reportes
- Configuración de precios por país

---

## Acceso a Paneles (RBAC)

```typescript
// Roles y Permisos

admin: ['dashboard', 'users', 'calendar', 'retc_reporting', 'analytics']
evaluator: ['evaluations', 'calendar', 'certifications', 'sustainability']
provider: ['my_certification', 'sustainability', 'downloads', 'contact']
viewer: ['public_providers', 'statistics']
```

---

## Próximas Prioridades

1. ✅ Estructura y códigos propios
2. ⏳ Dashboard de proveedores locales acreditados
3. ⏳ Módulo de sostenibilidad (ESG + métricas)
4. ⏳ Reportes RETC automáticos
5. ⏳ Integración blockchain productiva
6. ⏳ Certificados PDF descargables

---

**Última actualización:** Diciembre 2025  
**Versión:** 1.0.0  
**Estado:** Core structure complete, Production Ready  
**Focus:** REP Accreditation + Sustainability + Local Suppliers Support

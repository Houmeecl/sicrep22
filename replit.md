# SICREP - Sistema Integral de Acreditación REP

## Overview

SICREP is a comprehensive SaaS platform designed for REP (Extended Producer Responsibility) compliance accreditation in Chile and Peru, specifically targeting the mining industry and its suppliers. The platform now supports dual-country operation with country selector on app opening. When users first access the application, they select between Chile (Ley 20.920) or Peru (Sistema de Acreditación Peruana). The system adapts automatically - terminology, pricing, regulations, and UI language change based on selection. For Chile: individual packaging accreditation, NFC + QR technology, blockchain traceability, ESG analytics, automated RETC reporting, and PDF generation. Peru system includes similar capabilities adapted to Peruvian regulations. Key capabilities include individual packaging accreditation, NFC + QR technology for instant validation, immutable blockchain traceability, ESG analytics, automated RETC reporting, professional PDF report generation, and an interactive REP Compliance Calculator.

## User Preferences

Preferred communication style: Simple, everyday language.

**Pricing Model:**
- **CHILE:** 15 UF initial + 5 UF/month
- **PERU:** 500 PEN initial + 150 PEN/month

## Recent Features Added

**✅ Country Selector (Dec 2025):**
- Landing page with Peru 🇵🇪 and Chile 🇨🇱 flag selection on app opening
- Persists selection in localStorage across sessions
- SVG flags rendered for accuracy
- System fully adapts to selected country: terminology, pricing, regulations, language

**✅ Calendar Management (Dec 2025):**
- Evaluation scheduling system integrated with Google Calendar
- Supports: initial, follow-up, and recertification evaluations
- Email notifications to evaluators and providers via Resend
- Admin/evaluator panel at `/admin/calendar`

**✅ Email & Calendar Integration (Dec 2025):**
- Resend configured for acreditacion@sicrep.com
- Google Calendar integration for appointment management
- Automated email reminders for expirations and approvals

## Terminology Standard

**CRITICAL: SICREP Terminology Rules (enforced across all UI)**

| Context | Term to Use | Example |
|---------|-------------|---------|
| SICREP verification process | **Acreditación** | "Proceso de acreditación REP" |
| Provider status after approval | **Acreditado** | "Proveedor acreditado" |
| Official PDF document issued | **Certificado** | "Certificado Oficial REP", "Descargar Certificado" |
| External third-party certs | **Certificación** | "Certificación Copper Mark", "ISO 14001" |
| External documents | **Certificado** | "Certificado SII", "Certificado RETC" |

**Key Distinctions:**
- The SICREP **service** provides "acreditación" (accreditation/verification)
- The **document** generated after approval is called "certificado" (certificate)
- External standards like Copper Mark, ISO 14001 use "certificación"
- Database field names (certificationCode, etc.) remain unchanged for compatibility

## System Architecture

### Frontend Architecture

The frontend is built with React 18 (TypeScript), Vite, Wouter for routing, and TanStack Query for data management. It features a hybrid Material Design 3 and modern SaaS aesthetic, utilizing shadcn/ui and Tailwind CSS with custom theming. State management relies on `AuthProvider` for authentication persistence via localStorage and React Query for server state. Key UI components include a role-based `AppSidebar`, dynamic `AppBreadcrumbs`, and `ProtectedRoute` for access control. Dashboards provide statistics, workflow visualization, and traceability. The `CertificationDetail` page offers a comprehensive view of the 10-phase accreditation workflow, document management, and phase advancement controls.

### Backend Architecture

The backend is developed with Node.js, Express.js, and TypeScript, using Drizzle ORM for interaction with a Neon serverless PostgreSQL database. It features RESTful API endpoints and uses Bcrypt for password hashing. Data models include `users`, `providers`, `certifications` (with a 10-phase workflow), `workflowHistory`, `nfcEvents`, and `esgMetrics`, among others. A robust workflow engine manages the 10-phase certification process. Authentication currently relies on client-side localStorage, with a recognized need for backend session management and RBAC middleware for production security.

### Database Design

PostgreSQL is used as the database, managed with Drizzle ORM. The schema is defined in TypeScript, incorporating enums for type safety and `createdAt`/`updatedAt` timestamps. `drizzle-kit push` is used for schema migrations, and `server/seed.ts` for initial data. An abstraction layer (`server/storage.ts`) provides type-safe CRUD operations.

### Build & Deployment

Development uses `npm run dev` for hot module reloading, while production builds leverage Vite for React and esbuild for the server, executed via `npm run build` and `npm start`. Environment variables, such as `DATABASE_URL`, manage configuration.

### Key Architectural Decisions

The project employs a monorepo structure with `/client`, `/server`, and `/shared` directories to enhance code sharing and separation. Full TypeScript coverage and Zod schemas derived from Drizzle models ensure type safety. shadcn/ui provides unstyled, accessible, and customizable components via Tailwind. Drizzle ORM was selected for its TypeScript inference and native PostgreSQL support. While authentication is simplified for rapid prototyping, future upgrades for session persistence, CSRF, rate limiting, and backend RBAC are critical.

## External Dependencies

### Domain & Email Configuration

-   **Domain:** sicrep.com (purchased via Replit)
-   **Email:** acreditacion@sicrep.com (transactional emails via Resend)
-   **App URL:** https://sicrep.com
-   **Calendar:** Google Calendar integration for evaluation appointments

### Third-Party Services

-   **Neon Database:** Serverless PostgreSQL hosting.
-   **Resend:** For transactional emails from acreditacion@sicrep.com (approval/rejection notifications, credentials).
-   **Google Calendar:** Integration for scheduling evaluations and certification reminders.
-   **Notion:** For task organization and documentation.
-   **HubSpot:** CRM for prospect management and sales emails.
-   **Blockchain (Planned):** Polygon Mumbai testnet for immutable traceability.
-   **NFC Technology:** Physical NFC tags and Web NFC API (for tag ID generation).

### NPM Packages

-   **UI & Styling:** `@radix-ui/*`, `tailwindcss`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`.
-   **Data Management:** `@tanstack/react-query`, `drizzle-orm`, `zod`.
-   **Authentication:** `bcrypt`, `connect-pg-simple`.
-   **Charts:** `recharts`.
-   **Development Tools:** `vite`, `tsx`, `esbuild`, `@replit/vite-plugin-*`.
-   **Routing:** `wouter`.
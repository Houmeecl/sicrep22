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
- Comprehensive RFID device management system.
- Modular NFC tag programming architecture.

## User Preferences
Preferred communication style: Simple, everyday language.

## Test Credentials (17 Roles - All Active)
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

**Technical Specialists (5):**
- cps1 / cps123 (Catalog specialist)
- tecnico1 / tecnico123 (General technician)
- tecnico_rfid1 / tecnico_rfid123 (RFID device management)
- programador_nfc1 / programador123 (NFC tag programming)
- analista1 / analista123 (Data analysis)

**External Users (3):**
- sicrep@sicrep.cl / demo123 (Provider - Demo account)
- cliente_mineria1 / cliente123 (Mining client)
- viewer1 / viewer123 (View-only access)

## System Architecture

### Frontend Architecture
**Technology Stack:** React 18 (TypeScript), Vite, Wouter, TanStack Query, shadcn/ui, Tailwind CSS.
**Design System:** Hybrid Material Design 3 and modern SaaS aesthetic, featuring custom Tailwind configuration, HSL color variables, Inter and JetBrains Mono fonts. The design is responsive across mobile, tablet, and desktop.
**State Management:** Authentication uses `AuthProvider` (localStorage persistence); server state is managed by React Query for data fetching, caching, and synchronization.
**Key UI Components:**
-   `AppSidebar`: Role-based navigation with 4 categories.
-   `AppBreadcrumbs`: Hierarchical navigation with dynamic route support.
-   `ProtectedRoute`: Role-based access control.
-   Dashboards: For statistics, workflow, CPS catalog, NFC traceability, ESG metrics, RFID technical management, and NFC programming.
-   Role-specific views for 15 user roles.
-   CertificationDetail page: Comprehensive view with a 10-phase workflow timeline, document attachments, and phase advancement controls.
-   Multi-step public certification request form.

### Backend Architecture
**Technology Stack:** Node.js, Express.js, TypeScript, Drizzle ORM, Neon serverless PostgreSQL, Bcrypt.
**API Design:** RESTful endpoints with JSON format. Authentication currently returns a user object upon login.
**Data Models:** Includes `users`, `providers`, `cpsCatalog`, `certifications` (10-phase workflow), `workflowHistory`, `nfcEvents`, `esgMetrics`, `activityLog`, `certificationDocuments`, `shipments`, `packagingComponents`, `productCatalog`, `productionBatches`, `nfcValidations`, `rfidDevices`, `rfidDeviceLogs`, `certificationRequests`, `requestDocuments`.
**Workflow Engine:** A 10-phase certification process from "Solicitud Inicial" to "Monitoreo Continuo" with detailed evaluation guides and checklists.
**Code Generation:** Automatic generation of unique codes for CPS, NFC tags, and blockchain hashes.
**NFC Programming:** Features a Clean Architecture with modular core for UID generation, validation, and a state machine for workflow management (pending → in_proceso → programado → validated/error/cancelado). It uses a Strategy pattern for different programming methods (Manual, MassiveCSV, MassiveReader, APIIntegration).
**RFID Management:** Includes specific roles (`tecnico_rfid`), dedicated database tables, 5 device types, 5 operational states, and 7 REST endpoints for device management, diagnostics, and statistics, along with a real-time dashboard.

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
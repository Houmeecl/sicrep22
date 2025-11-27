# SICREP - Sistema Integral de Certificación REP

## Overview
SICREP is a comprehensive SaaS platform designed for Extended Producer Responsibility (REP) compliance certification in Chile, specifically targeting the mining industry and its suppliers. The platform's core purpose is to streamline the certification process for packaging materials under Law 20.920, ensuring accurate data reporting to RETC, mitigating compliance-related fines, and transforming regulatory adherence into a competitive advantage. Key capabilities include individual packaging certification, NFC+QR validation for traceability, ESG analytics, automated RETC reporting, and professional PDF report generation. The project aims to expand into the energy sector and incorporate advanced NFC tag programming.

## Architecture Documentation

Comprehensive architectural diagrams are available in `docs/architecture/`:

1. **[Platform Architecture (C4 Container View)](docs/architecture/01-platform-architecture.md)**: Complete system overview showing all components (Web App, API Server, databases, external services) and data flows.

2. **[Certification Workflow (State Machine)](docs/architecture/02-certification-workflow.md)**: 10-phase certification process from initial request to final approval, including all transitions, requirements, and role permissions.

3. **[PWA Offline Sync Architecture](docs/architecture/03-pwa-offline-sync.md)**: Offline-first data flow for field evaluations, NFC scans, and PDF generation with Background Sync, IndexedDB schema v2, and browser compatibility.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built with React 18 (TypeScript), Vite, Wouter, TanStack Query, shadcn/ui, and Tailwind CSS. It features a hybrid Material Design 3 and modern SaaS aesthetic, responsive design, and uses HSL color variables and custom fonts. State management utilizes `AuthProvider` for authentication and React Query for server-side data. The UI includes role-based navigation, hierarchical breadcrumbs, various dashboards (workflow, CPS catalog, NFC traceability, ESG), and a 10-phase certification workflow. It's a production-ready Progressive Web App (PWA) with an offline-first architecture, leveraging a Service Worker for caching and an IndexedDB queue system for offline data synchronization via Background Sync. NFC capabilities are multi-platform, detecting Android (Web NFC API), iOS (NDEF URL records), and desktop (QR fallback).

### Backend Architecture
The backend is developed with Node.js, Express.js, TypeScript, Drizzle ORM, and Neon serverless PostgreSQL. It exposes RESTful JSON APIs and implements comprehensive data models for users, providers, certifications (10-phase workflow), NFC events, and ESG metrics. A workflow engine manages the 10-phase certification process with evaluation guides. The system includes code generation for unique identifiers, a clean architecture for NFC programming utilizing a Strategy pattern, and an integrated email service via Nodemailer. The RETC Compliance System automates XML export for Chilean environmental authorities and handles legal document templates. Object storage is managed through Replit Object Storage (Google Cloud Storage backend) for various file types, featuring ACL-based access control and presigned URLs.

### Federated API Gateway Architecture
SICREP now serves as a core platform exposing domain services through an API Gateway for multi-app consumption:

**Namespaces:**
- `/api/core/v1/*` - SICREP internal services (certification, ESG, traceability)
- `/api/regira/v1/*` - ReGira public recycling app (gamification, rewards)
- `/api/analytics/v1/*` - ESG Analytics engine (trends, predictions, cross-app metrics)
- `/api/solar/v1/*` - Solar monitoring (planned Q2 2026)
- `/api/mining/v1/*` - Mining tracking (planned Q2 2026)

**Domain Services:**
- `ESGService` - Environmental calculations, carbon footprint, CopperMark scores
- `TraceabilityService` - NFC/QR tracking with blockchain registration
- `CertificationService` - REP/RETC compliance certification
- `ReportService` - PDF generation with "Certificado por SICREP" seal

**Authentication:**
- API Keys: Per-app access (X-API-Key header)
- JWT Tokens: User/session-based access (Bearer token)
- Session: SICREP internal session-based auth

**Key Files:**
- `server/gateway/index.ts` - Gateway router and namespace registration
- `server/gateway/middleware/auth.ts` - Multi-method authentication
- `server/gateway/middleware/rateLimiter.ts` - Per-app rate limiting
- `server/gateway/routes/core.ts` - SICREP internal API
- `server/gateway/routes/regira.ts` - ReGira public API
- `server/gateway/routes/analytics.ts` - ESG Analytics API
- `server/analytics/esg-analytics.ts` - TypeScript analytics engine
- `server/domain/services/*` - Domain service implementations
- `server/domain/interfaces/*` - Service contracts

### ESG Analytics Service
The analytics service (`/api/analytics/v1`) provides advanced ESG data analysis capabilities:

**Endpoints:**
- `GET /esg/summary` - Cross-app ESG summary with totals and equivalences
- `GET /esg/trends` - Trend analysis with linear regression (supports `source_app`, `metric`, date range)
- `GET /esg/materials` - Material-wise analysis with top performer detection
- `GET /esg/predict` - Future metric predictions using linear regression
- `GET /esg/copper-mark/:companyId` - CopperMark score calculation for companies
- `GET /impact/global` - Global environmental impact with equivalences
- `GET /health` - Service health check

**Features:**
- Linear regression for trend analysis and forecasting
- Cross-application data aggregation
- CopperMark scoring methodology (Platinum/Gold/Silver/Bronze levels)
- Environmental equivalences (trees planted, cars off road, EV charges)
- All responses include "Certificado por SICREP" seal

### NFC Traceability Microservice
A standalone microservice at `/api/v1/nfc-traceability` provides vendible NFC traceability capabilities for external web/PWA integration. Features include:
- **Authentication**: API Key (X-API-Key) and JWT (Bearer token) authentication with permission-based access control
- **Tag Management**: Create, read, update NFC tags with cryptographic signatures
- **Scan Recording**: Record scan events with geolocation and device metadata
- **Blockchain Integration**: Real Polygon blockchain (Amoy testnet/mainnet) registration using ethers.js v6
- **Webhooks**: Event-driven notifications for tag creation and scan events
- **JavaScript SDK**: Type-safe SDK (`client/src/lib/nfc-traceability-sdk.ts`) with Web NFC helpers for PWA integration
- **Security**: CORS whitelist, per-client rate limiting, timing-safe signature verification
- **Documentation**: Comprehensive API docs at `docs/NFC_TRACEABILITY_API.md`

Required environment variables: `NFC_API_MASTER_KEY`, `NFC_SIGNING_SECRET`, `NFC_API_JWT_SECRET` (or `SESSION_SECRET`), optional `NFC_API_ALLOWED_ORIGINS`, `BLOCKCHAIN_PRIVATE_KEY`, `BLOCKCHAIN_NETWORK`.

### Database Design
PostgreSQL is used with Drizzle ORM for type-safe schema definitions, timestamps, and decimal types. Schema changes are managed with `drizzle-kit push`, and initial data is seeded via `server/seed.ts`. A storage interface provides an abstraction layer for type-safe CRUD operations.

### Key Architectural Decisions
The project adopts a monorepo structure (`/client`, `/server`, `/shared`) with full TypeScript coverage and Zod schemas generated from Drizzle models. shadcn/ui is used for unstyled, accessible, and customizable UI components. Drizzle ORM was chosen for its TypeScript inference and native PostgreSQL support. Security and performance are addressed through rate limiting, security headers, request logging, health checks, environment validation, and CORS protection. The system incorporates resilience patterns such as retries with exponential backoff, timeouts, and a Circuit Breaker pattern for external service integrations (e.g., email, object storage). Observability is enhanced with structured JSON logging, request logging middleware, and multi-tier health checks including Prometheus-compatible metrics. Frontend performance is optimized through lazy loading, code splitting, and intelligent React Query caching.

## External Dependencies

### Third-Party Services
-   **Neon Database:** Serverless PostgreSQL hosting.
-   **Polygon Mumbai:** Blockchain testnet for immutable traceability.
-   **NFC Technology:** Physical NFC tags and Web NFC API (Android), NDEF URL records (iOS).
-   **Nodemailer:** For email services (integrates with various SMTP providers).
-   **Replit Object Storage:** Google Cloud Storage-backed object storage.

### NPM Packages
-   **UI & Styling:** `@radix-ui/*`, `tailwindcss`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`.
-   **Data Management:** `@tanstack/react-query`, `drizzle-orm`, `zod`.
-   **Authentication:** `bcrypt`.
-   **Charts:** `recharts`.
-   **Routing:** `wouter`.
-   **Object Storage:** `@google-cloud/storage`, `google-auth-library`.
-   **Offline Support:** IndexedDB (native), Background Sync API (native, Chromium-only).
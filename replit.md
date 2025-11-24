# SICREP - Sistema Integral de Certificación REP

## Overview
SICREP is a comprehensive SaaS platform for Extended Producer Responsibility (REP) compliance certification in Chile, focusing on the mining industry and its suppliers. It facilitates end-to-end certification for packaging materials under Law 20.920, ensuring accurate weight/materiality data reporting to RETC, mitigating fines, and transforming compliance into a competitive advantage. The platform offers individual packaging certification, NFC+QR validation, blockchain traceability, ESG analytics, automated RETC reporting, and professional PDF report generation. Future expansion includes the energy sector and advanced NFC tag programming.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
**Technology Stack:** React 18 (TypeScript), Vite, Wouter, TanStack Query, shadcn/ui, Tailwind CSS.
**Design System:** Hybrid Material Design 3 and modern SaaS aesthetic with custom Tailwind, HSL color variables, Inter and JetBrains Mono fonts, responsive across devices.
**State Management:** `AuthProvider` for authentication (localStorage), React Query for server state.
**Key UI Components:** Role-based navigation (`AppSidebar`, `ProtectedRoute`), hierarchical breadcrumbs, various dashboards (workflow, CPS catalog, NFC traceability, ESG, NFC programming), role-specific views for 16 user roles, a 10-phase certification workflow with document attachments, and a multi-step public certification request form.
**Progressive Web App (PWA):** Production-ready PWA with advanced Service Worker featuring cache versioning, multiple cache strategies (network-first for APIs, cache-first for assets), and precaching of critical routes. Offline-first architecture with IndexedDB queue system (`client/src/lib/offline-db.ts`) for storing offline scans, pending PDFs, and cached data with automatic Background Sync when connection is restored (Chromium-only).
**NFC Capabilities:** Multi-platform NFC detection system (`client/src/lib/nfc-capabilities.ts`) with auto-detection for Android (Web NFC API), iOS (NDEF URL records), and desktop (QR fallback). Provides device-specific UI recommendations and graceful degradation.

### Backend Architecture
**Technology Stack:** Node.js, Express.js, TypeScript, Drizzle ORM, Neon serverless PostgreSQL, Bcrypt.
**API Design:** RESTful endpoints with JSON format.
**Data Models:** Comprehensive models including users, providers, certifications (10-phase workflow), workflow history, NFC events, ESG metrics, activity logs, and more, all defined with type safety using enums.
**Workflow Engine:** Manages a 10-phase certification process with evaluation guides and checklists.
**Code Generation:** Automatic generation of unique codes for CPS, NFC tags, and blockchain hashes.
**NFC Programming:** Clean Architecture with modular core for UID generation, validation, and a state machine, using a Strategy pattern for various programming methods.
**Email Service:** Integrated with Nodemailer, supporting various SMTP providers for automated notifications.
**RETC Compliance System:** Automates XML export for the Chilean environmental authority, including database-driven ESG factors, RETC report tracking, and services for compliant XML generation and legal document templates.
**Object Storage:** Integrated Replit Object Storage (Google Cloud Storage backend) for scalable file management. Handles PDFs (certification reports, evaluation documents), RETC XML exports, and certification attachments. Features ACL-based access control with three group types (Provider, Role, Certification), presigned URLs for direct uploads, and automatic cleanup job for old files (>90 days). Services located at `server/objectStorage.ts` and `server/objectAcl.ts`.

### Database Design
**Technology:** PostgreSQL with Drizzle ORM.
**Schema:** Defined in TypeScript with type safety, timestamps, and decimal types.
**Migration Strategy:** `drizzle-kit push` for schema changes, `server/seed.ts` for initial data.
**Storage Interface:** Abstraction layer (`server/storage.ts`) for type-safe CRUD operations.

### Key Architectural Decisions
**Monorepo Structure:** `/client` (React), `/server` (Express), `/shared` (shared types/schemas).
**Type Safety:** Full TypeScript coverage with Zod schemas generated from Drizzle models.
**Component Library:** shadcn/ui for unstyled, accessible, customizable components via Tailwind.
**Database ORM:** Drizzle chosen for TypeScript inference, SQL-like syntax, and native PostgreSQL support.
**Security & Performance:** Implemented rate limiting, security headers, request logging, health checks, environment validation, and CORS protection.

## External Dependencies

### Third-Party Services
-   **Neon Database:** Serverless PostgreSQL hosting.
-   **Polygon Mumbai:** Blockchain testnet for immutable traceability.
-   **NFC Technology:** Physical NFC tags and Web NFC API (Android Chrome 89+), NDEF URL records (iOS Safari 13+).
-   **Nodemailer:** For email services (integrates with Gmail, Ethereal Email, Resend).
-   **Replit Object Storage:** Google Cloud Storage-backed object storage for PDFs, XMLs, and file attachments.

### NPM Packages
-   **UI & Styling:** `@radix-ui/*`, `tailwindcss`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`.
-   **Data Management:** `@tanstack/react-query`, `drizzle-orm`, `zod`.
-   **Authentication:** `bcrypt`.
-   **Charts:** `recharts`.
-   **Routing:** `wouter`.
-   **Object Storage:** `@google-cloud/storage`, `google-auth-library`.
-   **Offline Support:** IndexedDB (native), Background Sync API (native, Chromium-only).

## Recent Changes (November 24, 2025)

### Production Scalability Infrastructure
1. **Advanced Service Worker (`public/sw.js`)**: Versioned caching system with network-first strategy for APIs, cache-first for static assets, and automatic cleanup of old caches.

2. **Offline Database System (`client/src/lib/offline-db.ts`)**: IndexedDB wrapper with four stores:
   - `offline-scans`: NFC/QR scans made while offline
   - `pending-pdfs`: PDF generation requests queued for later
   - `cached-certifications`: Certification data for offline viewing
   - `cached-esg-metrics`: ESG metrics cache

3. **Offline React Hooks (`client/src/hooks/use-offline.ts`)**: Custom hooks for offline detection, offline scan saving with Background Sync, and sync status monitoring.

4. **NFC Capabilities Detection (`client/src/lib/nfc-capabilities.ts`)**: Multi-platform detection system:
   - Android Chrome 89+: Full Web NFC API support
   - iOS Safari 13+: NDEF URL records (user taps notification)
   - Desktop/Other: QR code fallback

5. **Object Storage Integration**:
   - `server/objectStorage.ts`: Service for uploading/downloading PDFs, RETC XMLs, and attachments to Google Cloud Storage
   - `server/objectAcl.ts`: ACL system with Provider, Role, and Certification-based access groups
   - Routes: `/public-objects/*` (public assets), `/objects/*` (ACL-protected), `/api/objects/upload` (presigned URLs)

6. **TypeScript Definitions (`client/src/types/background-sync.d.ts`)**: Type definitions for Background Sync API (removed from TS stdlib v4.4+).

### Frontend Performance Optimization
7. **Lazy Loading & Code Splitting (`client/src/App.tsx`)**: Implemented React.lazy() for 39+ routes with dynamic imports, reducing initial bundle size. PageLoader component provides loading states during chunk downloads. Wouter routing uses children pattern for optimal lazy loading compatibility.

8. **React Query Optimization (`client/src/lib/queryClient.ts`)**: Intelligent caching configuration with 5-minute staleTime, retry logic (3 attempts with exponential backoff), 10-minute garbage collection time, and background refetching. Reduces unnecessary API calls and improves perceived performance.

### Production Observability
9. **Structured Logging System (`server/logger.ts`)**: JSON-formatted logging with 4 severity levels (debug/info/warn/error), pretty-print in development. Context-aware methods for requests, queries, and metrics with requestId, userId, IP, and userAgent tracking.

10. **Request Logging Middleware (`server/middleware/logging.ts`)**: Automatic request/response logging with unique UUID requestIds for distributed tracing. Captures timing, status codes, and performance warnings (>1000ms). Uses finish event for accurate status code capture.

11. **Production Healthchecks (`server/healthcheck.ts`)**: Three-tier health monitoring:
    - `/health`: Public liveness check for load balancers
    - `/api/internal/health/ready`: Protected readiness probe (DB connectivity, memory usage, env vars)
    - `/api/internal/metrics`: Protected Prometheus-compatible metrics endpoint
    - Auth: X-Monitoring-Token header or authenticated session required in production

### Service Resilience
12. **Resilience Module (`server/resilience.ts`)**: Comprehensive resilience infrastructure for external service integrations:
    - `retry()`: Generic retry with exponential backoff (configurable maxAttempts, delays, backoff factor)
    - `withTimeout()`: Promise timeout wrapper with automatic cleanup
    - `CircuitBreaker` class: Full circuit breaker pattern (CLOSED/OPEN/HALF_OPEN states, configurable thresholds)
    - `shouldRetryNetworkError()`: Network error classifier (5xx, timeouts, connection errors)
    - `shouldRetryDatabaseError()`: Database error classifier (connection errors, serialization failures)
    - `withDatabaseRetry()`: Convenient database operation wrapper

13. **Email Service Resilience (`server/services/email.ts`)**: Triple-layer protection for email operations:
    - Dedicated circuit breaker (3 failure threshold, 30s timeout, 60s reset)
    - Retry logic with exponential backoff (3 attempts, 2s→10s delays)
    - 30s timeout per send attempt
    - Structured logging for retries and circuit state changes

14. **Object Storage Resilience (`server/objectStorage.ts`)**: Resilient uploads to Google Cloud Storage:
    - Dedicated circuit breaker (5 failure threshold, 60s timeout, 120s reset)
    - Applied to `uploadPDF()` and `uploadRETCXML()` methods
    - Retry with exponential backoff (3 attempts, 1s→10s delays)
    - 60s timeout per upload operation
    - Comprehensive structured logging
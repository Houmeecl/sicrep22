# SICREP - Centro de Monitoreo

## Overview

SICREP (Sistema Integral de Control y Reportes en Tiempo Real) is a comprehensive sustainability monitoring platform designed for control room environments. The application provides real-time monitoring and management of solar energy installations, ESG (Environmental, Social, and Governance) metrics, carbon emissions tracking, blockchain monitoring, and supply chain traceability. It serves as an integrated dashboard for companies to track their renewable energy performance, environmental impact, and sustainability initiatives.

The platform focuses on providing actionable insights through data visualization, real-time monitoring of solar panel installations with multi-level granularity (company → panels → areas), camera surveillance integration, and comprehensive sustainability reporting. Designed for control room style displays with large panels and multi-screen support.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18+ with TypeScript for type-safe component development
- Vite as the build tool and development server, configured for fast HMR and optimized production builds
- Wouter for lightweight client-side routing instead of React Router
- Path aliases configured (`@/`, `@shared/`, `@assets/`) for cleaner imports

**UI Component System**
- shadcn/ui component library (New York style variant) with Radix UI primitives
- Tailwind CSS v4 for styling with custom CSS variables for theming
- Component customization through CSS variables defined in `index.css`
- Responsive design with mobile-first approach using custom `useIsMobile` hook
- Custom fonts: Plus Jakarta Sans for headings, Inter for UI elements
- Control room style design with large panels for monitoring screens

**State Management & Data Fetching**
- TanStack Query (React Query) for server state management, caching, and data synchronization
- Custom API client in `lib/api.ts` with typed endpoints
- Query client configured with infinite stale time and disabled automatic refetching to reduce server load
- Form state handled by React Hook Form with Zod validation via `@hookform/resolvers`

**Design Patterns**
- Container/Presenter pattern with dashboard layout wrapper
- Shared component library in `components/ui/` following consistent API patterns
- Type-safe API interfaces imported from shared schema definitions
- Mock data patterns for development (seen in solar-areas page)

### Backend Architecture

**Server Framework**
- Express.js with TypeScript running in ESM mode
- HTTP server creation via Node's `http` module for potential WebSocket support
- Custom logging middleware for request/response tracking
- JSON body parsing with raw body preservation for webhook validation

**API Design**
- RESTful API endpoints under `/api` prefix
- Resource-based routing structure (`/companies`, `/solar-panels`, `/cameras`, etc.)
- CRUD operations following REST conventions (GET, POST, PATCH patterns visible)
- Nested resource routes (e.g., `/companies/:id/solar-panels`)
- Zod schema validation for request payloads using drizzle-zod integration

**Database Layer**
- Drizzle ORM for type-safe database operations
- PostgreSQL as the database (configured in `drizzle.config.ts`)
- Schema-first approach with shared types between frontend and backend
- Connection pooling via `pg.Pool` for efficient database connections
- Storage abstraction layer in `server/storage.ts` providing repository-like interface

**Database Schema Structure**
- **Users**: Authentication with username/password
- **Companies**: Multi-tenant support for different organizations
- **Solar Infrastructure**: Three-level hierarchy (Companies → Solar Panels → Solar Areas)
- **Monitoring**: Cameras, measurements, and alerts
- **Sustainability**: ESG metrics, carbon emissions, traceability records
- Relationships enforced via foreign keys with cascading behavior

**Development vs Production**
- Vite middleware integration in development for HMR
- Static file serving from `dist/public` in production
- Conditional plugin loading based on `NODE_ENV` and Replit environment
- Build script uses esbuild for server bundling with selective dependency bundling (allowlist approach)

### External Dependencies

**UI & Styling**
- Radix UI primitives for accessible component foundations
- Tailwind CSS with custom configuration and CSS variables
- Framer Motion for animations (used in landing page)
- Recharts for data visualization (charts in ESG, carbon, dashboard pages)
- Lucide React for iconography
- Embla Carousel for carousel functionality

**Form & Validation**
- React Hook Form for form state management
- Zod for runtime type validation
- drizzle-zod for automatic Zod schema generation from database schema

**Database & ORM**
- Drizzle ORM for database operations
- node-postgres (pg) for PostgreSQL connectivity
- Drizzle Kit for migrations and schema management

**Development Tools**
- Replit-specific plugins for development environment:
  - `@replit/vite-plugin-runtime-error-modal` for error overlays
  - `@replit/vite-plugin-cartographer` for code mapping
  - `@replit/vite-plugin-dev-banner` for development indicators
- Custom `vite-plugin-meta-images` for OpenGraph image URL generation based on Replit deployment domain

**Build & Deployment**
- esbuild for fast server bundling
- tsx for TypeScript execution in development
- Selective dependency bundling to reduce cold start times
- Static asset serving strategy with SPA fallback

**Notable Architectural Decisions**

1. **Monorepo Structure**: Client, server, and shared code in single repository with path aliases for clean imports
2. **Type Sharing**: Database schema types shared between frontend and backend via `@shared` alias
3. **Session Management**: Infrastructure for sessions (connect-pg-simple) suggesting future authentication implementation
4. **Multi-level Solar Monitoring**: Hierarchical data model (Company → Panel → Area) enables granular monitoring
5. **Mock Data Strategy**: Frontend development can proceed with mock data while backend endpoints are implemented
6. **Replit Optimization**: Special handling for Replit deployment including domain detection and meta tag updates
7. **Modular Build**: Server dependencies selectively bundled vs. external to balance bundle size and cold start performance
8. **Control Room Design**: Optimized for large displays with fullscreen panel support
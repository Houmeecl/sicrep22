# SICREP Platform Architecture (C4 Container View)

This diagram shows the high-level architecture of the SICREP platform, including all major components and their interactions.

```mermaid
C4Container
    title SICREP Platform - Container Diagram

    Person(provider, "Provider", "Mining company seeking REP certification")
    Person(evaluator, "Evaluator/Auditor", "Reviews certification requests")
    Person(admin, "System Admin", "Manages platform configuration")
    Person(public, "Public User", "Accesses digital passports")

    System_Boundary(sicrep, "SICREP Platform") {
        Container(webapp, "Web Application", "React 18, TypeScript, PWA", "Single-page application with offline capabilities")
        Container(api, "API Server", "Express.js, TypeScript", "RESTful API for all business logic")
        Container(sw, "Service Worker", "JavaScript", "Offline caching, background sync")
        Container(emailSvc, "Email Service", "Nodemailer", "Sends certification emails with circuit breaker")
        Container(docValidation, "Document Intelligence", "OCR + AI", "Async validation of uploaded documents")
        Container(nfcService, "NFC Service", "Web NFC API", "Handles NFC tag programming and validation")
    }

    ContainerDb(db, "Database", "PostgreSQL (Neon)", "Stores users, certifications, workflow data, NFC events")
    ContainerDb(indexedDB, "IndexedDB", "Browser storage", "Offline scans, PDFs, field evaluations")
    ContainerDb(objectStorage, "Object Storage", "Replit/GCS", "PDFs, RETC XMLs, attachments, photos")
    ContainerDb(queue, "Queue", "BullMQ/Redis or PG", "Async document validation jobs")

    System_Ext(blockchain, "Polygon Mumbai", "Blockchain immutable traceability")
    System_Ext(retc, "RETC Authority", "Chilean environmental regulatory system")
    System_Ext(smtp, "SMTP Provider", "Gmail/Resend/Ethereal")
    System_Ext(ocrProvider, "OCR Provider", "AWS Textract or Google Vision")

    Rel(provider, webapp, "Uses", "HTTPS")
    Rel(evaluator, webapp, "Reviews certifications", "HTTPS")
    Rel(admin, webapp, "Manages system", "HTTPS")
    Rel(public, webapp, "Views digital passports", "HTTPS")

    Rel(webapp, api, "Makes API calls", "JSON/HTTPS")
    Rel(webapp, sw, "Registers", "Service Worker API")
    Rel(webapp, indexedDB, "Stores offline data", "IndexedDB API")
    Rel(webapp, nfcService, "Scans NFC tags", "Web NFC API")

    Rel(api, db, "Reads/Writes", "SQL via Drizzle ORM")
    Rel(api, objectStorage, "Uploads/Downloads", "GCS SDK")
    Rel(api, emailSvc, "Sends emails", "SMTP")
    Rel(api, queue, "Enqueues jobs", "BullMQ/SQL")
    Rel(api, blockchain, "Records hashes", "JSON-RPC")
    Rel(api, retc, "Exports RETC XML", "HTTPS")

    Rel(docValidation, queue, "Consumes jobs", "BullMQ")
    Rel(docValidation, objectStorage, "Downloads documents", "GCS SDK")
    Rel(docValidation, ocrProvider, "Extracts text", "API")
    Rel(docValidation, db, "Saves validations", "SQL")

    Rel(emailSvc, smtp, "Sends via", "SMTP")
    Rel(sw, indexedDB, "Caches data", "IndexedDB API")

    UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```

## Key Components

### Frontend (Web Application)
- **Technology**: React 18 with TypeScript, Vite build system
- **UI Framework**: shadcn/ui (Radix UI primitives) + Tailwind CSS
- **State Management**: TanStack Query for server state, React Context for auth
- **Routing**: Wouter (lightweight React router)
- **PWA Features**: Service Worker for offline caching, IndexedDB for offline storage, Background Sync for deferred operations

### Backend (API Server)
- **Technology**: Express.js with TypeScript
- **ORM**: Drizzle ORM for type-safe database queries
- **Authentication**: Session-based with bcrypt for password hashing
- **Resilience**: Circuit breaker pattern for external services, retry logic with exponential backoff

### Service Worker
- **Caching Strategy**: Network-first for APIs, cache-first for static assets
- **Version Control**: Automatic cache cleanup on version change
- **Background Sync**: Defers failed requests until network is restored (Chromium-only)

### Document Intelligence Service
- **Purpose**: Automated validation of certification documents
- **OCR**: AWS Textract (primary) or Google Vision API (fallback) or Tesseract.js (local)
- **AI Scoring**: GPT-4o mini for semantic validation of document content
- **Queue**: Async processing to avoid blocking main workflow

### Email Service
- **Provider**: Nodemailer with configurable SMTP (Gmail, Resend, Ethereal)
- **Resilience**: Circuit breaker (3 failures → open, 60s reset), retry logic (3 attempts with exponential backoff)
- **Templates**: HTML email templates for inscription, approval, rejection

### Object Storage
- **Provider**: Replit Object Storage (Google Cloud Storage backend)
- **ACL System**: Provider-based, role-based, and certification-based access groups
- **Content**: Certification PDFs, RETC XML exports, document attachments, field evaluation photos
- **Presigned URLs**: Direct uploads from browser to GCS

### Database (PostgreSQL)
- **Hosting**: Neon (serverless PostgreSQL)
- **Schema**: 25+ tables including users, providers, certifications, workflow history, NFC events, ESG metrics, document validations, field evaluations
- **Migrations**: Drizzle Kit push (no manual SQL migrations)

## External Dependencies

### Blockchain (Polygon Mumbai)
- **Purpose**: Immutable traceability records for NFC-tagged products
- **Network**: Polygon testnet (will migrate to mainnet for production)
- **Data Stored**: Hash of certification data + NFC tag UID

### RETC Authority
- **Purpose**: Chilean environmental regulatory reporting
- **Format**: XML export with packaging weight/materiality data
- **Frequency**: Quarterly or on-demand

### OCR Provider
- **Primary**: AWS Textract (high accuracy, multi-language)
- **Fallback**: Google Vision API
- **Local**: Tesseract.js for development/testing

## Data Flow Examples

### 1. Public Inscription Flow
```
Public User → Web App → API → PostgreSQL (create request)
                    ↓
                Email Service → SMTP → Provider email
```

### 2. Certification Workflow
```
Evaluator → Web App → API → PostgreSQL (update phase)
                         ↓
                    Object Storage (upload documents)
                         ↓
                    Queue (enqueue validation)
                         ↓
                    Document Intelligence → OCR Provider → PostgreSQL (save results)
```

### 3. Offline Field Evaluation
```
Evaluator (offline) → Web App → IndexedDB (store locally)
                                      ↓
                    [Network restored] Service Worker Background Sync
                                      ↓
                                  API → Object Storage (photos)
                                      ↓
                                  PostgreSQL (evaluation data)
```

### 4. NFC Validation
```
Public User → Web App (scan NFC) → API → PostgreSQL (find certification)
                                      ↓
                                  Blockchain (verify hash)
                                      ↓
                                  Digital Passport page
```

## Security Considerations

- **Authentication**: Session-based with secure HTTP-only cookies
- **Authorization**: Role-based access control (16 roles: admin, evaluador, auditor, proveedor, etc.)
- **Data Encryption**: TLS 1.3 for all HTTPS traffic, encrypted at rest in PostgreSQL
- **API Rate Limiting**: Express rate limiter on public endpoints
- **CORS**: Configured for production domain only
- **Input Validation**: Zod schemas for all API inputs
- **File Upload**: Size limits (1MB for payment proofs, configurable for documents), MIME type validation
- **SQL Injection**: Protected via Drizzle ORM parameterized queries

## Performance Characteristics

- **Bundle Size**: ~425KB main bundle (gzipped: 130KB)
- **Time to Interactive**: <2s on 3G
- **API Response Time**: <200ms avg (database queries optimized with indexes)
- **Offline Support**: Full CRUD operations for field evaluations and NFC scans
- **Cache Hit Rate**: ~85% for returning users (Service Worker cache)

## Deployment

- **Platform**: Replit (development and production)
- **Database**: Neon PostgreSQL (serverless, auto-scaling)
- **Object Storage**: Replit Object Storage (unlimited, pay-per-use)
- **CDN**: Automatic via Replit edge network
- **SSL**: Automatic HTTPS on *.replit.app domains

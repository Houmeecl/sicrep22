# Manual Técnico SICREP
## Sistema Integral de Certificación REP

**Versión:** 2.0  
**Última actualización:** Noviembre 2025  
**Ley de Referencia:** Ley 20.920 - Chile

---

## Tabla de Contenidos

1. [Arquitectura del Sistema](#1-arquitectura-del-sistema)
2. [Modelo de Datos](#2-modelo-de-datos)
3. [API REST - Endpoints](#3-api-rest---endpoints)
4. [Flujo de Autenticación](#4-flujo-de-autenticación)
5. [Workflow de Certificación (10 Fases)](#5-workflow-de-certificación-10-fases)
6. [Sistema NFC y Trazabilidad](#6-sistema-nfc-y-trazabilidad)
7. [Motor ESG](#7-motor-esg)
8. [Integraciones Externas](#8-integraciones-externas)
9. [Patrones de Consumo Frontend](#9-patrones-de-consumo-frontend)
10. [Seguridad](#10-seguridad)

---

## 1. Arquitectura del Sistema

### 1.1 Diagrama de Arquitectura C4 (Container View)

```mermaid
C4Container
    title SICREP - Diagrama de Contenedores

    Person(user, "Usuario", "Admin, Evaluador, Proveedor, Cliente Minería")
    
    Container_Boundary(frontend, "Frontend") {
        Container(webapp, "Web Application", "React 18 + Vite", "SPA con PWA offline-first")
    }
    
    Container_Boundary(backend, "Backend") {
        Container(api, "API Server", "Express.js + TypeScript", "REST API con sesiones")
        Container(storage, "Storage Interface", "DatabaseStorage", "Abstracción CRUD")
    }
    
    Container_Boundary(data, "Datos") {
        ContainerDb(postgres, "PostgreSQL", "Neon Serverless", "Base de datos principal")
        ContainerDb(objects, "Object Storage", "Replit/GCS", "PDFs, imágenes, archivos")
    }
    
    Container_Boundary(external, "Servicios Externos") {
        Container(email, "Email Service", "Nodemailer", "Notificaciones")
        Container(blockchain, "Blockchain", "Polygon Mumbai", "Hashes inmutables")
    }

    Rel(user, webapp, "Usa", "HTTPS")
    Rel(webapp, api, "Consume", "REST/JSON")
    Rel(api, storage, "Usa")
    Rel(storage, postgres, "Queries", "Drizzle ORM")
    Rel(api, objects, "Upload/Download")
    Rel(api, email, "Envía")
    Rel(api, blockchain, "Registra")
```

### 1.2 Estructura de Directorios

```
/
├── client/                    # Frontend React
│   ├── src/
│   │   ├── components/        # Componentes reutilizables
│   │   ├── pages/            # Páginas de la aplicación
│   │   ├── hooks/            # Custom hooks
│   │   ├── lib/              # Utilidades (auth, queryClient)
│   │   └── App.tsx           # Router principal
│   └── index.html
├── server/                    # Backend Express
│   ├── routes.ts             # Definición de endpoints
│   ├── storage.ts            # Interfaz de almacenamiento
│   ├── db.ts                 # Conexión PostgreSQL
│   ├── services/             # Lógica de negocio
│   ├── middleware/           # Rate limiting, seguridad
│   └── index.ts              # Entry point
├── shared/                    # Código compartido
│   ├── schema.ts             # Modelos Drizzle + Zod
│   └── panel-permissions.ts  # Permisos por rol
└── docs/                      # Documentación
```

---

## 2. Modelo de Datos

### 2.1 Diagrama Entidad-Relación

```mermaid
erDiagram
    COMPANIES ||--o{ USERS : "tiene"
    COMPANIES ||--o{ ESG_METRICS : "genera"
    
    USERS ||--o{ CERTIFICATIONS : "crea"
    USERS ||--o{ WORKFLOW_HISTORY : "ejecuta"
    USERS ||--o{ FIELD_EVALUATIONS : "realiza"
    
    PROVIDERS ||--o{ CERTIFICATIONS : "solicita"
    PROVIDERS ||--o{ SHIPMENTS : "envía"
    PROVIDERS ||--o{ NFC_PACKAGES : "recibe"
    
    CPS_CATALOG ||--o{ CERTIFICATIONS : "certifica"
    
    CERTIFICATIONS ||--o{ WORKFLOW_HISTORY : "tiene"
    CERTIFICATIONS ||--o{ NFC_EVENTS : "registra"
    CERTIFICATIONS ||--o{ ESG_METRICS : "genera"
    CERTIFICATIONS ||--o{ FIELD_EVALUATIONS : "requiere"
    CERTIFICATIONS ||--o{ DOCUMENT_VALIDATIONS : "contiene"
    
    SHIPMENTS ||--o{ PACKAGING_COMPONENTS : "contiene"
    SHIPMENTS ||--o{ NFC_VALIDATIONS : "valida"
    
    NFC_TAGS ||--o{ NFC_EVENTS : "genera"
    NFC_TAGS ||--o{ NFC_PROGRAMMING_LOGS : "programa"
    
    CERTIFICATION_REQUESTS ||--o{ REQUEST_DOCUMENTS : "adjunta"
```

### 2.2 Tablas Principales

#### 2.2.1 Users (Usuarios)

```typescript
// shared/schema.ts
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),           // bcrypt hash
  email: text("email").notNull().unique(),
  fullName: text("full_name").notNull(),
  rut: text("rut"),                               // RUT chileno
  role: userRoleEnum("role").notNull().default("viewer"),
  companyId: varchar("company_id").references(() => companies.id),
  customPanels: text("custom_panels").array(),    // Paneles personalizados
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
```

**Roles disponibles (16):**
```typescript
export const userRoleEnum = pgEnum("user_role", [
  "admin",              // Acceso total
  "gerente_general",    // Visión ejecutiva
  "manager_operaciones",// Gestión operacional
  "cps",                // Gestor CPS
  "evaluador",          // Evaluador técnico
  "auditor",            // Auditor de campo
  "comite",             // Miembro comité
  "proveedor",          // Proveedor certificado
  "cliente_mineria",    // Cliente minero
  "viewer",             // Solo lectura
  "analista",           // Análisis datos
  "coordinador",        // Coordinación
  "tecnico",            // Técnico campo
  "inspector",          // Inspector
  "supervisor",         // Supervisor
  "programador_nfc"     // Programador NFC
]);
```

#### 2.2.2 Certifications (Certificaciones)

```typescript
export const certifications = pgTable("certifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(),          // CERT-CL-2025-000001
  providerId: varchar("provider_id").notNull().references(() => providers.id),
  cpsId: varchar("cps_id").notNull().references(() => cpsCatalog.id),
  status: text("status").notNull().default("draft"),
  currentPhase: text("current_phase"),            // Fase actual workflow
  
  // Puntuación
  scoreDocumentales: integer("score_documentales").default(0),
  scoreOperativos: integer("score_operativos").default(0),
  scoreValorAgregado: integer("score_valor_agregado").default(0),
  scoreTotal: integer("score_total").default(0),
  
  // Trazabilidad
  nfcTag: text("nfc_tag"),
  blockchainHash: text("blockchain_hash"),
  qrCode: text("qr_code"),
  
  assignedTo: varchar("assigned_to").references(() => users.id),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  issuedAt: timestamp("issued_at"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
```

#### 2.2.3 NFC Tags

```typescript
export const nfcTags = pgTable("nfc_tags", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tagId: text("tag_id").notNull().unique(),       // Identificador único
  uid: text("uid").notNull().unique(),            // UID físico del tag
  type: text("type").notNull().default("NTAG215"),
  entityType: text("entity_type").notNull(),      // "certification", "shipment"
  entityId: varchar("entity_id").notNull(),
  data: text("data").notNull(),                   // JSON con datos
  signature: text("signature").notNull(),         // Firma digital
  active: boolean("active").notNull().default(true),
  lastScanned: timestamp("last_scanned"),
  scanCount: integer("scan_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
```

#### 2.2.4 ESG Metrics

```typescript
export const esgMetrics = pgTable("esg_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  certificationId: varchar("certification_id").notNull().references(() => certifications.id),
  companyId: varchar("company_id").notNull().references(() => companies.id),
  providerId: varchar("provider_id").references(() => providers.id),
  material: text("material").notNull(),           // "Plástico PET", "Aluminio"
  month: text("month").notNull(),                 // "2025-01" formato YYYY-MM
  
  // Métricas ambientales
  co2Avoided: decimal("co2_avoided", { precision: 10, scale: 2 }),
  absoluteEmissions: decimal("absolute_emissions", { precision: 10, scale: 2 }),
  avoidedEmissions: decimal("avoided_emissions", { precision: 10, scale: 2 }),
  carbonReductionPercent: decimal("carbon_reduction_percent", { precision: 5, scale: 2 }),
  
  // Métricas de recursos
  recyclabilityRate: decimal("recyclability_rate", { precision: 5, scale: 2 }),
  waterConserved: decimal("water_conserved", { precision: 10, scale: 2 }),
  waterSaved: decimal("water_saved", { precision: 10, scale: 2 }),
  energySaved: decimal("energy_saved", { precision: 10, scale: 2 }),
  renewableEnergyPercent: decimal("renewable_energy_percent", { precision: 5, scale: 2 }),
  
  // Scores
  copperMarkScore: decimal("copper_mark_score", { precision: 5, scale: 2 }),
  
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
```

### 2.3 Enums del Sistema

| Enum | Valores | Uso |
|------|---------|-----|
| `providerStatusEnum` | normal, warning, critical, suspended | Estado capacidad proveedor |
| `materialREPEnum` | papel_carton, plasticos, vidrio, metales, madera, compuestos, otros | Clasificación material REP |
| `shipmentStatusEnum` | draft, certified, in_transit, delivered, cancelled | Estado despacho |
| `certificationRequestStatusEnum` | pending, reviewing, approved, rejected | Estado solicitud |
| `nfcTagStatusEnum` | disponible, en_uso, completado, inactivo | Estado tag NFC |
| `fieldEvaluationStatusEnum` | draft, pending_sync, synced, failed, approved, rejected | Estado evaluación campo |
| `documentValidationStatusEnum` | pending, validating, valid, invalid, requires_review, approved, rejected | Estado validación documento |

---

## 3. API REST - Endpoints

### 3.1 Diagrama de Flujo API

```mermaid
flowchart TB
    subgraph Cliente
        FE[Frontend React]
    end
    
    subgraph "API Gateway"
        RL[Rate Limiter]
        AUTH[Auth Middleware]
        ROLE[Role Check]
    end
    
    subgraph "Endpoints"
        AUTH_EP["/api/auth/*"]
        USERS_EP["/api/users/*"]
        CERT_EP["/api/certifications/*"]
        NFC_EP["/api/nfc-*/*"]
        ESG_EP["/api/esg/*"]
        RETC_EP["/api/retc-*/*"]
    end
    
    subgraph "Storage Layer"
        DB[(PostgreSQL)]
        OBJ[(Object Storage)]
    end
    
    FE --> RL
    RL --> AUTH
    AUTH --> ROLE
    ROLE --> AUTH_EP
    ROLE --> USERS_EP
    ROLE --> CERT_EP
    ROLE --> NFC_EP
    ROLE --> ESG_EP
    ROLE --> RETC_EP
    
    AUTH_EP --> DB
    USERS_EP --> DB
    CERT_EP --> DB
    CERT_EP --> OBJ
    NFC_EP --> DB
    ESG_EP --> DB
    RETC_EP --> DB
```

### 3.2 Endpoints de Autenticación

| Método | Endpoint | Descripción | Autenticación |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Registro de usuario | No |
| POST | `/api/auth/login` | Inicio de sesión | No |
| POST | `/api/auth/logout` | Cerrar sesión | Sí |
| GET | `/api/auth/me` | Usuario actual | Sí |

**Request Login:**
```json
{
  "username": "admin",
  "password": "password123"
}
```

**Response Login:**
```json
{
  "id": "uuid",
  "username": "admin",
  "email": "admin@sicrep.cl",
  "fullName": "Administrador",
  "role": "admin",
  "customPanels": ["dashboard", "certifications", "users"]
}
```

### 3.3 Endpoints de Usuarios

| Método | Endpoint | Descripción | Roles |
|--------|----------|-------------|-------|
| GET | `/api/users` | Listar usuarios (paginado) | admin |
| POST | `/api/users` | Crear usuario | admin |
| PATCH | `/api/users/:id` | Actualizar usuario | admin |

**Query Parameters (GET /api/users):**
```
?page=1
&limit=10
&sortBy=createdAt
&sortOrder=desc
&role=evaluador
&active=true
&search=juan
```

**Response Paginada:**
```json
{
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "totalPages": 5,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### 3.4 Endpoints de Certificaciones

| Método | Endpoint | Descripción | Roles |
|--------|----------|-------------|-------|
| GET | `/api/certifications` | Listar certificaciones | Autenticado |
| GET | `/api/certifications/:id` | Detalle certificación | Autenticado |
| POST | `/api/certifications` | Crear certificación | admin, evaluador |
| PATCH | `/api/certifications/:id` | Actualizar certificación | admin, evaluador |
| POST | `/api/certifications/:id/workflow` | Avanzar workflow | Según fase |

**Workflow Transition Request:**
```json
{
  "action": "advance",
  "targetPhase": "fase_2_evaluacion_tecnica",
  "notes": "Documentación completa verificada",
  "scores": {
    "documentales": 85,
    "operativos": 90
  }
}
```

### 3.5 Endpoints NFC y Trazabilidad

| Método | Endpoint | Descripción | Roles |
|--------|----------|-------------|-------|
| GET | `/api/nfc-tags` | Listar tags NFC | Autenticado |
| GET | `/api/nfc-tags/:tagId` | Detalle tag | Público |
| POST | `/api/nfc-tags` | Crear tag | Autenticado |
| POST | `/api/nfc-tags/:tagId/scan` | Registrar escaneo | Público |
| GET | `/api/nfc-events` | Eventos NFC | Autenticado |
| POST | `/api/nfc-events` | Crear evento | Autenticado |
| GET | `/api/nfc-programming/workflows` | Workflows programación | programador_nfc, admin |
| POST | `/api/nfc-programming/workflows` | Crear workflow | programador_nfc, admin |

### 3.6 Endpoints ESG

| Método | Endpoint | Descripción | Roles |
|--------|----------|-------------|-------|
| GET | `/api/esg/metrics` | Métricas ESG | Autenticado |
| GET | `/api/esg/metrics/:certificationId` | Métricas por certificación | Autenticado |
| POST | `/api/esg/calculate` | Calcular métricas | admin, evaluador |
| GET | `/api/esg/report/:id/pdf` | Generar reporte PDF | Autenticado |
| GET | `/api/esg/aggregated` | Métricas agregadas | Autenticado |

### 3.7 Endpoints RETC

| Método | Endpoint | Descripción | Roles |
|--------|----------|-------------|-------|
| GET | `/api/retc-reports` | Listar reportes RETC | admin, auditor |
| POST | `/api/retc-reports` | Generar reporte | admin |
| GET | `/api/retc-reports/:id/xml` | Descargar XML | admin, auditor |
| POST | `/api/retc-reports/:id/submit` | Enviar a RETC | admin |

### 3.8 Endpoints Object Storage

| Método | Endpoint | Descripción | Roles |
|--------|----------|-------------|-------|
| GET | `/public-objects/:path` | Descargar público | Público |
| GET | `/objects/:path` | Descargar privado | ACL verificado |
| POST | `/api/objects/upload` | URL presignada upload | Autenticado |
| PUT | `/api/objects/acl` | Configurar ACL | Autenticado |

---

## 4. Flujo de Autenticación

### 4.1 Diagrama de Secuencia

```mermaid
sequenceDiagram
    participant U as Usuario
    participant FE as Frontend
    participant API as API Server
    participant DB as PostgreSQL
    participant Session as Session Store

    U->>FE: Ingresa credenciales
    FE->>API: POST /api/auth/login
    API->>DB: getUserByUsername()
    DB-->>API: User data
    API->>API: bcrypt.compare(password)
    
    alt Credenciales válidas
        API->>Session: Crear sesión
        Session-->>API: Session ID
        API-->>FE: Set-Cookie + User data
        FE->>FE: localStorage.setItem('user')
        FE->>FE: Redirect to /dashboard
    else Credenciales inválidas
        API-->>FE: 401 Unauthorized
        FE->>U: Mostrar error
    end
    
    Note over FE,API: Solicitudes posteriores
    
    FE->>API: GET /api/auth/me (con cookie)
    API->>Session: Verificar sesión
    Session-->>API: User session
    API-->>FE: User data
```

### 4.2 Middleware de Autenticación

```typescript
// server/routes.ts

// Middleware básico de autenticación
function requireAuth(req: Request, res: Response, next: any) {
  if (!req.session.user) {
    return res.status(401).json({ message: "No autenticado" });
  }
  next();
}

// Middleware de autorización por rol
function requireRole(...allowedRoles: string[]) {
  return (req: Request, res: Response, next: any) => {
    if (!req.session.user) {
      return res.status(401).json({ message: "No autenticado" });
    }
    if (!allowedRoles.includes(req.session.user.role)) {
      return res.status(403).json({ message: "No autorizado para esta acción" });
    }
    next();
  };
}

// Uso en endpoints
app.get("/api/users", requireRole('admin'), async (req, res) => { ... });
app.post("/api/certifications", requireRole('admin', 'evaluador'), async (req, res) => { ... });
```

### 4.3 Verificación Frontend

```typescript
// client/src/lib/auth.tsx

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Verificar sesión al cargar
    async function checkSession() {
      try {
        const response = await fetch('/api/auth/me', { credentials: 'include' });
        if (response.ok) {
          const userData = await response.json();
          setUser(userData);
        } else {
          // Sesión inválida - limpiar localStorage
          localStorage.removeItem('user');
          setUser(null);
        }
      } catch (error) {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }
    checkSession();
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, isLoading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
```

---

## 5. Workflow de Certificación (10 Fases)

### 5.1 Diagrama de Estados

```mermaid
stateDiagram-v2
    [*] --> draft: Crear certificación
    
    draft --> fase_1_analisis_documental: Iniciar proceso
    
    fase_1_analisis_documental --> fase_2_evaluacion_tecnica: Docs completos
    fase_1_analisis_documental --> rechazado: Docs incompletos
    
    fase_2_evaluacion_tecnica --> fase_3_autoevaluacion: Eval técnica OK
    fase_2_evaluacion_tecnica --> fase_1_analisis_documental: Requiere más docs
    
    fase_3_autoevaluacion --> fase_4_auditoria_in_situ: Auto-eval completa
    
    fase_4_auditoria_in_situ --> fase_5_emision_informe: Auditoría OK
    fase_4_auditoria_in_situ --> rechazado: No conformidades mayores
    
    fase_5_emision_informe --> fase_6_programacion_nfc: Informe aprobado
    
    fase_6_programacion_nfc --> fase_7_validacion_retc: Tags programados
    
    fase_7_validacion_retc --> fase_8_emision_certificado: RETC validado
    
    fase_8_emision_certificado --> fase_9_publicacion: Certificado emitido
    
    fase_9_publicacion --> fase_10_seguimiento: Publicado
    
    fase_10_seguimiento --> expirado: Vencimiento
    fase_10_seguimiento --> [*]: Renovación
    
    rechazado --> [*]
    expirado --> [*]
```

### 5.2 Detalle de Fases

| # | Fase | Descripción | Roles Autorizados | SLA |
|---|------|-------------|-------------------|-----|
| 1 | `fase_1_analisis_documental` | Revisión documentación inicial | evaluador, admin | 5 días |
| 2 | `fase_2_evaluacion_tecnica` | Evaluación técnica preliminar | evaluador, admin | 10 días |
| 3 | `fase_3_autoevaluacion` | Proveedor completa autoevaluación | proveedor | 15 días |
| 4 | `fase_4_auditoria_in_situ` | Visita de campo y auditoría | auditor, inspector | 5 días |
| 5 | `fase_5_emision_informe` | Generación informe técnico | evaluador, admin | 5 días |
| 6 | `fase_6_programacion_nfc` | Programación tags NFC | programador_nfc | 3 días |
| 7 | `fase_7_validacion_retc` | Validación con RETC | admin | 2 días |
| 8 | `fase_8_emision_certificado` | Emisión certificado oficial | admin, comite | 1 día |
| 9 | `fase_9_publicacion` | Publicación pasaporte digital | admin | 1 día |
| 10 | `fase_10_seguimiento` | Monitoreo y seguimiento | evaluador, auditor | Continuo |

### 5.3 Lógica de Transición

```typescript
// server/services/certificationWorkflow.ts

const PHASE_TRANSITIONS = {
  'draft': ['fase_1_analisis_documental'],
  'fase_1_analisis_documental': ['fase_2_evaluacion_tecnica', 'rechazado'],
  'fase_2_evaluacion_tecnica': ['fase_3_autoevaluacion', 'fase_1_analisis_documental'],
  'fase_3_autoevaluacion': ['fase_4_auditoria_in_situ'],
  'fase_4_auditoria_in_situ': ['fase_5_emision_informe', 'rechazado'],
  'fase_5_emision_informe': ['fase_6_programacion_nfc'],
  'fase_6_programacion_nfc': ['fase_7_validacion_retc'],
  'fase_7_validacion_retc': ['fase_8_emision_certificado'],
  'fase_8_emision_certificado': ['fase_9_publicacion'],
  'fase_9_publicacion': ['fase_10_seguimiento'],
  'fase_10_seguimiento': ['expirado'],
};

const PHASE_ROLES = {
  'fase_1_analisis_documental': ['evaluador', 'admin'],
  'fase_2_evaluacion_tecnica': ['evaluador', 'admin'],
  'fase_3_autoevaluacion': ['proveedor'],
  'fase_4_auditoria_in_situ': ['auditor', 'inspector', 'admin'],
  'fase_5_emision_informe': ['evaluador', 'admin'],
  'fase_6_programacion_nfc': ['programador_nfc', 'admin'],
  'fase_7_validacion_retc': ['admin'],
  'fase_8_emision_certificado': ['admin', 'comite'],
  'fase_9_publicacion': ['admin'],
  'fase_10_seguimiento': ['evaluador', 'auditor', 'admin'],
};

export function canTransition(
  currentPhase: string, 
  targetPhase: string, 
  userRole: string
): boolean {
  const allowedTransitions = PHASE_TRANSITIONS[currentPhase] || [];
  const allowedRoles = PHASE_ROLES[targetPhase] || [];
  
  return allowedTransitions.includes(targetPhase) && 
         (allowedRoles.includes(userRole) || userRole === 'admin');
}
```

---

## 6. Sistema NFC y Trazabilidad

### 6.1 Arquitectura NFC

```mermaid
flowchart TB
    subgraph "Dispositivos"
        ANDROID[Android<br/>Web NFC API]
        IOS[iOS<br/>NDEF URL Records]
        DESKTOP[Desktop<br/>QR Fallback]
    end
    
    subgraph "PWA"
        NFC_SERVICE[NFC Service]
        OFFLINE_QUEUE[Offline Queue<br/>IndexedDB]
        BG_SYNC[Background Sync]
    end
    
    subgraph "Backend"
        NFC_API[NFC API Endpoints]
        VALIDATION[Validation Service]
        BLOCKCHAIN[Blockchain Service]
    end
    
    subgraph "Storage"
        DB[(PostgreSQL)]
        POLYGON[Polygon Mumbai]
    end
    
    ANDROID --> NFC_SERVICE
    IOS --> NFC_SERVICE
    DESKTOP --> NFC_SERVICE
    
    NFC_SERVICE --> OFFLINE_QUEUE
    OFFLINE_QUEUE --> BG_SYNC
    BG_SYNC --> NFC_API
    NFC_SERVICE --> NFC_API
    
    NFC_API --> VALIDATION
    VALIDATION --> DB
    VALIDATION --> BLOCKCHAIN
    BLOCKCHAIN --> POLYGON
```

### 6.2 Flujo de Programación NFC

```mermaid
sequenceDiagram
    participant P as Programador
    participant PWA as PWA App
    participant API as API Server
    participant DB as PostgreSQL
    participant BC as Blockchain

    P->>PWA: Inicia workflow programación
    PWA->>API: POST /api/nfc-programming/workflows
    API->>DB: Crear workflow
    DB-->>API: Workflow ID
    API-->>PWA: Workflow creado
    
    loop Por cada tag
        P->>PWA: Escanea tag NFC
        PWA->>PWA: Lee UID del tag
        PWA->>API: POST /api/nfc-programming/program
        API->>API: Genera datos tag
        API->>API: Genera firma digital
        API->>BC: Registrar hash
        BC-->>API: Transaction hash
        API->>DB: Guardar tag programado
        DB-->>API: Tag ID
        API-->>PWA: Tag programado OK
    end
    
    P->>PWA: Finalizar workflow
    PWA->>API: PATCH /api/nfc-programming/workflows/:id
    API->>DB: Actualizar estado "completado"
    API-->>PWA: Workflow completado
```

### 6.3 Estructura Datos Tag NFC

```typescript
// Datos escritos en tag NFC
interface NFCTagData {
  tagId: string;              // ID único SICREP
  uid: string;                // UID físico del tag
  type: "NTAG215";           // Tipo de tag
  entityType: "certification" | "shipment" | "batch";
  entityId: string;           // ID de la entidad
  certificationCode: string;  // CERT-CL-2025-000001
  providerRut: string;        // RUT proveedor
  issuedAt: string;          // ISO timestamp
  expiresAt: string;         // ISO timestamp
  validationUrl: string;     // URL pasaporte digital
  signature: string;         // Firma HMAC-SHA256
  blockchainHash: string;    // Hash en Polygon
}
```

### 6.4 Detección de Plataforma

```typescript
// client/src/lib/nfc-service.ts

export function detectNFCCapability(): NFCCapability {
  // Android - Web NFC API
  if ('NDEFReader' in window) {
    return { platform: 'android', method: 'web-nfc-api', supported: true };
  }
  
  // iOS - NDEF URL Records (fallback via deep links)
  if (/iPad|iPhone|iPod/.test(navigator.userAgent)) {
    return { platform: 'ios', method: 'ndef-url-records', supported: true };
  }
  
  // Desktop - QR Code fallback
  return { platform: 'desktop', method: 'qr-fallback', supported: false };
}

export async function readNFCTag(): Promise<NFCTagData> {
  const capability = detectNFCCapability();
  
  if (capability.method === 'web-nfc-api') {
    const reader = new NDEFReader();
    await reader.scan();
    
    return new Promise((resolve, reject) => {
      reader.onreading = (event) => {
        const record = event.message.records[0];
        const data = JSON.parse(new TextDecoder().decode(record.data));
        resolve(data);
      };
      reader.onerror = reject;
    });
  }
  
  throw new Error('NFC not supported on this device');
}
```

---

## 7. Motor ESG

### 7.1 Arquitectura de Cálculo

```mermaid
flowchart LR
    subgraph "Inputs"
        CERT[Certificación]
        MAT[Materiales]
        WEIGHT[Pesos kg]
    end
    
    subgraph "ESG Calculator"
        FACTORS[Material Factors<br/>DB Table]
        CALC[calculateESGMetrics()]
        AGG[calculateAggregatedESG()]
    end
    
    subgraph "Outputs"
        CO2[CO2 Avoided]
        WATER[Water Saved]
        ENERGY[Energy Saved]
        SCORE[CopperMark Score]
    end
    
    CERT --> CALC
    MAT --> CALC
    WEIGHT --> CALC
    FACTORS --> CALC
    
    CALC --> CO2
    CALC --> WATER
    CALC --> ENERGY
    CALC --> SCORE
    
    CO2 --> AGG
    WATER --> AGG
    ENERGY --> AGG
    SCORE --> AGG
```

### 7.2 Factores de Emisión

```typescript
// server/esg-calculator.ts

const MATERIAL_FACTORS = {
  plasticos: {
    virginCO2: 3.5,      // kg CO2e per kg
    recycledCO2: 1.2,
    virginWater: 180,    // liters per kg
    recycledWater: 45,
    virginEnergy: 2.8,   // kWh per kg
    recycledEnergy: 1.1,
  },
  papel_carton: {
    virginCO2: 1.8,
    recycledCO2: 0.8,
    virginWater: 50,
    recycledWater: 15,
    virginEnergy: 1.2,
    recycledEnergy: 0.5,
  },
  vidrio: {
    virginCO2: 0.85,
    recycledCO2: 0.35,
    virginWater: 25,
    recycledWater: 8,
    virginEnergy: 1.5,
    recycledEnergy: 0.6,
  },
  metales: {
    virginCO2: 8.1,
    recycledCO2: 2.4,
    virginWater: 200,
    recycledWater: 40,
    virginEnergy: 15,
    recycledEnergy: 3.5,
  },
  // ... más materiales
};

export function calculateESGMetrics(
  material: string,
  weightKg: number,
  recyclabilityRate: number
): ESGMetrics {
  const factors = MATERIAL_FACTORS[material];
  
  const co2Avoided = weightKg * (factors.virginCO2 - factors.recycledCO2) * (recyclabilityRate / 100);
  const waterSaved = weightKg * (factors.virginWater - factors.recycledWater) * (recyclabilityRate / 100);
  const energySaved = weightKg * (factors.virginEnergy - factors.recycledEnergy) * (recyclabilityRate / 100);
  
  return {
    co2Avoided: Math.round(co2Avoided * 100) / 100,
    waterSaved: Math.round(waterSaved * 100) / 100,
    energySaved: Math.round(energySaved * 100) / 100,
    recyclabilityRate,
    carbonReductionPercent: ((factors.virginCO2 - factors.recycledCO2) / factors.virginCO2) * 100,
  };
}
```

### 7.3 Generación de Reportes ESG

```typescript
// server/esg-pdf-generator.ts

export async function generateESGReport(
  certification: Certification,
  metrics: ESGMetric[],
  period: { startDate: Date; endDate: Date }
): Promise<Buffer> {
  const doc = new jsPDF();
  
  // Header con logo
  doc.setFontSize(20);
  doc.text('Reporte ESG - SICREP', 105, 20, { align: 'center' });
  
  // Datos certificación
  doc.setFontSize(12);
  doc.text(`Certificación: ${certification.code}`, 20, 40);
  doc.text(`Período: ${format(period.startDate, 'dd/MM/yyyy')} - ${format(period.endDate, 'dd/MM/yyyy')}`, 20, 50);
  
  // Tabla de métricas
  const aggregated = calculateAggregatedESG(metrics);
  
  doc.autoTable({
    startY: 70,
    head: [['Métrica', 'Valor', 'Unidad']],
    body: [
      ['CO2 Evitado', aggregated.totalCO2Avoided.toFixed(2), 'kg CO2e'],
      ['Agua Conservada', aggregated.totalWaterSaved.toFixed(2), 'litros'],
      ['Energía Ahorrada', aggregated.totalEnergySaved.toFixed(2), 'kWh'],
      ['Tasa Reciclabilidad', `${aggregated.avgRecyclabilityRate.toFixed(1)}%`, ''],
      ['Score CopperMark', aggregated.copperMarkScore.toFixed(1), '/100'],
    ],
  });
  
  // Gráficos (canvas to image)
  // ...
  
  return doc.output('arraybuffer');
}
```

---

## 8. Integraciones Externas

### 8.1 Object Storage (Replit/GCS)

```typescript
// server/objectStorage.ts

export class ObjectStorageService {
  private bucket: Bucket;
  
  constructor() {
    const storage = new Storage({
      credentials: JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON || '{}'),
    });
    this.bucket = storage.bucket(process.env.OBJECT_STORAGE_BUCKET || '');
  }
  
  async getObjectEntityUploadURL(): Promise<string> {
    const fileName = `uploads/${Date.now()}-${randomUUID()}`;
    const file = this.bucket.file(fileName);
    
    const [url] = await file.getSignedUrl({
      version: 'v4',
      action: 'write',
      expires: Date.now() + 15 * 60 * 1000, // 15 minutos
      contentType: 'application/octet-stream',
    });
    
    return url;
  }
  
  async downloadObject(file: File, res: Response): Promise<void> {
    const [metadata] = await file.getMetadata();
    
    res.set({
      'Content-Type': metadata.contentType || 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${file.name.split('/').pop()}"`,
    });
    
    file.createReadStream().pipe(res);
  }
}
```

### 8.2 Email Service (Nodemailer)

```typescript
// server/services/email.ts

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Circuit Breaker pattern
let consecutiveFailures = 0;
const MAX_FAILURES = 3;
const CIRCUIT_RESET_TIME = 60000; // 1 minuto

export async function sendEmail(options: EmailOptions): Promise<boolean> {
  if (consecutiveFailures >= MAX_FAILURES) {
    console.warn('Email circuit breaker OPEN - skipping send');
    return false;
  }
  
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'noreply@sicrep.cl',
      to: options.to,
      subject: options.subject,
      html: options.html,
    });
    
    consecutiveFailures = 0; // Reset on success
    return true;
  } catch (error) {
    consecutiveFailures++;
    console.error('Email send failed:', error);
    
    if (consecutiveFailures >= MAX_FAILURES) {
      setTimeout(() => { consecutiveFailures = 0; }, CIRCUIT_RESET_TIME);
    }
    
    return false;
  }
}

export const emailTemplates = {
  certificationApproved: (data: { code: string; providerName: string }) => ({
    subject: `Certificación ${data.code} Aprobada`,
    html: `
      <h1>Certificación Aprobada</h1>
      <p>Estimado ${data.providerName},</p>
      <p>Su certificación con código <strong>${data.code}</strong> ha sido aprobada.</p>
      <p>Puede acceder al pasaporte digital en: 
         <a href="https://sicrep.app/pasaporte-digital/${data.code}">Ver Certificación</a>
      </p>
    `,
  }),
  // ... más templates
};
```

### 8.3 Blockchain (Polygon Mumbai)

```typescript
// server/blockchain.ts

import { ethers } from 'ethers';

const provider = new ethers.JsonRpcProvider(process.env.POLYGON_RPC_URL);
const wallet = new ethers.Wallet(process.env.POLYGON_PRIVATE_KEY || '', provider);

export async function registerHashOnBlockchain(data: {
  certificationId: string;
  dataHash: string;
}): Promise<string> {
  const message = JSON.stringify({
    certificationId: data.certificationId,
    dataHash: data.dataHash,
    timestamp: Date.now(),
    platform: 'SICREP',
  });
  
  // Crear transacción con datos en calldata
  const tx = await wallet.sendTransaction({
    to: wallet.address, // Self-transaction
    value: 0,
    data: ethers.hexlify(ethers.toUtf8Bytes(message)),
  });
  
  await tx.wait();
  
  return tx.hash;
}

export function generateDataHash(data: object): string {
  return ethers.keccak256(ethers.toUtf8Bytes(JSON.stringify(data)));
}
```

---

## 9. Patrones de Consumo Frontend

### 9.1 TanStack Query - Queries

```typescript
// client/src/pages/Certifications.tsx

import { useQuery } from '@tanstack/react-query';

// Query simple
const { data, isLoading, error } = useQuery({
  queryKey: ['/api/certifications'],
});

// Query con parámetros
const { data: certification } = useQuery({
  queryKey: ['/api/certifications', id],
  enabled: !!id, // Solo ejecutar si hay ID
});

// Query con filtros
const { data: certifications } = useQuery({
  queryKey: ['/api/certifications', { page, status, search }],
});
```

### 9.2 TanStack Query - Mutations

```typescript
// client/src/pages/Certifications.tsx

import { useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';

// Crear certificación
const createMutation = useMutation({
  mutationFn: async (data: InsertCertification) => {
    return apiRequest('/api/certifications', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  onSuccess: () => {
    // Invalidar cache para refrescar lista
    queryClient.invalidateQueries({ queryKey: ['/api/certifications'] });
    toast({ title: 'Certificación creada exitosamente' });
  },
  onError: (error) => {
    toast({ title: 'Error', description: error.message, variant: 'destructive' });
  },
});

// Uso
createMutation.mutate({ providerId: '...', cpsId: '...', ... });
```

### 9.3 Formularios con React Hook Form

```typescript
// client/src/pages/CertificationForm.tsx

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { insertCertificationSchema } from '@shared/schema';

const form = useForm({
  resolver: zodResolver(insertCertificationSchema),
  defaultValues: {
    code: '',
    providerId: '',
    cpsId: '',
    status: 'draft',
  },
});

const onSubmit = (data: z.infer<typeof insertCertificationSchema>) => {
  createMutation.mutate(data);
};

return (
  <Form {...form}>
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <FormField
        control={form.control}
        name="providerId"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Proveedor</FormLabel>
            <Select onValueChange={field.onChange} value={field.value}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccione proveedor" />
              </SelectTrigger>
              <SelectContent>
                {providers.map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
      <Button type="submit" disabled={createMutation.isPending}>
        {createMutation.isPending ? 'Creando...' : 'Crear Certificación'}
      </Button>
    </form>
  </Form>
);
```

### 9.4 Patrón de Carga

```typescript
// Skeleton mientras carga
if (isLoading) {
  return (
    <div className="space-y-4">
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  );
}

// Error state
if (error) {
  return (
    <Alert variant="destructive">
      <AlertTitle>Error</AlertTitle>
      <AlertDescription>{error.message}</AlertDescription>
    </Alert>
  );
}

// Render data
return <DataTable data={certifications} columns={columns} />;
```

---

## 10. Seguridad

### 10.1 Rate Limiting

```typescript
// server/middleware/production.ts

import rateLimit from 'express-rate-limit';

// Rate limiter general API
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // 100 requests por ventana
  message: { message: 'Demasiadas solicitudes, intente más tarde' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiter login (más estricto)
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // Solo 5 intentos de login
  message: { message: 'Demasiados intentos de login, espere 15 minutos' },
});

// Rate limiter estricto (operaciones sensibles)
export const strictLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 10,
  message: { message: 'Límite de operaciones alcanzado' },
});

// Rate limiter uploads
export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: { message: 'Límite de uploads alcanzado' },
});
```

### 10.2 Validación de Archivos

```typescript
// server/routes.ts

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB máximo
    files: 5, // Máximo 5 archivos
  },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Tipo de archivo no permitido. Solo PDF, JPG y PNG'));
    }
  },
});
```

### 10.3 Headers de Seguridad

```typescript
// server/middleware/production.ts

export function registerSecurityMiddleware(app: Express): void {
  // Helmet para headers de seguridad
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "blob:"],
      },
    },
  }));
  
  // CORS
  app.use(cors({
    origin: process.env.NODE_ENV === 'production' 
      ? ['https://sicrep.app', 'https://passport.sicrep.app']
      : true,
    credentials: true,
  }));
  
  // Compression
  app.use(compression());
}
```

### 10.4 Validación de Sesiones

```typescript
// Prevención de timing attacks en ACL
app.get("/objects/:objectPath(*)", async (req, res) => {
  try {
    const canAccess = await objectStorageService.canAccessObjectEntity({
      objectFile,
      userId: req.session.user?.id,
      requestedPermission: ObjectPermission.READ,
    });
    
    if (!canAccess) {
      // Delay consistente para prevenir timing attacks
      await new Promise(resolve => setTimeout(resolve, 100));
      return res.status(404).json({ error: "Not found" });
    }
    
    objectStorageService.downloadObject(objectFile, res);
  } catch (error) {
    // Mismo delay en caso de error
    await new Promise(resolve => setTimeout(resolve, 100));
    return res.status(404).json({ error: "Not found" });
  }
});
```

### 10.5 Permisos por Panel

```typescript
// shared/panel-permissions.ts

export const AVAILABLE_PANELS = [
  { id: 'dashboard', name: 'Dashboard', icon: 'LayoutDashboard' },
  { id: 'certifications', name: 'Certificaciones', icon: 'Award' },
  { id: 'providers', name: 'Proveedores', icon: 'Building2' },
  { id: 'nfc-tracking', name: 'Trazabilidad NFC', icon: 'Cpu' },
  { id: 'esg', name: 'Métricas ESG', icon: 'Leaf' },
  { id: 'reports', name: 'Reportes', icon: 'FileText' },
  { id: 'users', name: 'Usuarios', icon: 'Users' },
  // ... 25 paneles en total
];

export const ROLE_DEFAULT_PANELS: Record<string, string[]> = {
  admin: AVAILABLE_PANELS.map(p => p.id), // Todos los paneles
  evaluador: ['dashboard', 'certifications', 'providers', 'field-evaluations'],
  auditor: ['dashboard', 'certifications', 'field-evaluations', 'reports'],
  proveedor: ['dashboard', 'certifications', 'shipments', 'nfc-tracking'],
  // ...
};

export function getUserPanels(user: User): string[] {
  if (user.customPanels && user.customPanels.length > 0) {
    return user.customPanels;
  }
  return ROLE_DEFAULT_PANELS[user.role] || ['dashboard'];
}
```

---

## Apéndice A: Códigos de Estado HTTP

| Código | Significado | Uso en SICREP |
|--------|-------------|---------------|
| 200 | OK | Operación exitosa |
| 201 | Created | Recurso creado |
| 400 | Bad Request | Datos inválidos (validación Zod) |
| 401 | Unauthorized | No autenticado |
| 403 | Forbidden | Sin permisos para la acción |
| 404 | Not Found | Recurso no existe |
| 422 | Unprocessable Entity | Error de negocio |
| 429 | Too Many Requests | Rate limit excedido |
| 500 | Internal Server Error | Error del servidor |
| 503 | Service Unavailable | Servicio no disponible |

---

## Apéndice B: Variables de Entorno

| Variable | Descripción | Requerida |
|----------|-------------|-----------|
| `DATABASE_URL` | URL conexión PostgreSQL | Sí |
| `SESSION_SECRET` | Secreto para sesiones | Sí |
| `SMTP_HOST` | Servidor SMTP | No |
| `SMTP_PORT` | Puerto SMTP | No |
| `SMTP_USER` | Usuario SMTP | No |
| `SMTP_PASS` | Contraseña SMTP | No |
| `OBJECT_STORAGE_BUCKET` | Nombre bucket GCS | No |
| `GOOGLE_APPLICATION_CREDENTIALS_JSON` | Credenciales GCS | No |
| `POLYGON_RPC_URL` | URL RPC Polygon | No |
| `POLYGON_PRIVATE_KEY` | Llave privada wallet | No |

---

## Apéndice C: Comandos Útiles

```bash
# Desarrollo
npm run dev                    # Iniciar servidor desarrollo

# Base de datos
npm run db:push               # Sincronizar esquema
npm run db:push --force       # Forzar sincronización
npm run db:studio             # Abrir Drizzle Studio

# Build
npm run build                 # Build producción

# Tests
npm run test                  # Ejecutar tests
```

---

**Documento generado por SICREP v2.0**  
**© 2025 - Sistema Integral de Certificación REP**

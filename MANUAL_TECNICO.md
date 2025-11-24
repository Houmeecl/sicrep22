# MANUAL TÉCNICO - SICREP

## Índice
1. [Descripción General](#descripción-general)
2. [Arquitectura del Sistema](#arquitectura-del-sistema)
3. [Stack Tecnológico](#stack-tecnológico)
4. [Instalación y Configuración](#instalación-y-configuración)
5. [Estructura de Directorios](#estructura-de-directorios)
6. [Base de Datos](#base-de-datos)
7. [API REST](#api-rest)
8. [Frontend](#frontend)
9. [Seguridad](#seguridad)
10. [Deployment](#deployment)

---

## Descripción General

SICREP es una plataforma SaaS integral para certificación de Responsabilidad Extendida del Productor (REP) según Ley 20.920 de Chile. La plataforma facilita:

- Certificación de embalajes y productos
- Trazabilidad mediante NFC/QR
- Gestión de proveedores
- Reportes de cumplimiento
- Integración con RETC
- Análisis ESG

**Usuarios: 17 roles con permisos granulares**
**Lenguajes: TypeScript (Frontend + Backend)**
**Base de Datos: PostgreSQL (Neon)**

---

## Arquitectura del Sistema

### Modelo de Arquitectura

```
┌─────────────────────────────────────────────────────────┐
│                     CLIENTE (React 18)                   │
│  - Vite + TypeScript                                    │
│  - TanStack Query para state management                 │
│  - Wouter para routing                                  │
│  - shadcn/ui + Tailwind CSS                             │
└─────────────────────────────────────────────────────────┘
                            ↓
                    Express.js Middleware
              (Session, Auth, Rate Limiting)
                            ↓
┌─────────────────────────────────────────────────────────┐
│                 SERVIDOR (Node.js/Express)              │
│  - TypeScript + Drizzle ORM                             │
│  - API REST con validación Zod                          │
│  - Services (Email, NFC, RFID, ESG)                     │
│  - Middleware de seguridad y monitoreo                  │
└─────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────┐
│              BASE DE DATOS (PostgreSQL)                 │
│  - 20+ tablas con relaciones                            │
│  - Enums para type safety                               │
│  - Índices para optimización                            │
└─────────────────────────────────────────────────────────┘
```

### Flujo de Datos

1. **Cliente**: Envia solicitud HTTP (GET/POST/PATCH/DELETE)
2. **Middleware**: Valida sesión, rate limiting, headers de seguridad
3. **Rutas (Routes)**: Direcciona a endpoint específico
4. **Validación**: Zod valida payload del request
5. **Storage**: Accede a datos via DatabaseStorage interface
6. **ORM**: Drizzle traduce a SQL PostgreSQL
7. **Respuesta**: JSON tipado regresa al cliente

---

## Stack Tecnológico

### Frontend
```
React 18 TypeScript
├── Vite (Build tool)
├── Wouter (Routing)
├── TanStack Query v5 (API state)
├── React Hook Form (Forms)
├── shadcn/ui + Radix (Components)
├── Tailwind CSS (Styling)
├── Lucide React (Icons)
└── Recharts (Charts)
```

### Backend
```
Node.js + Express.js
├── TypeScript
├── Drizzle ORM
├── PostgreSQL (Neon)
├── Bcrypt (Password hashing)
├── Nodemailer (Email)
├── Express Session (Auth)
├── Express Rate Limit (Throttling)
├── QRCode (QR generation)
└── jsPDF (PDF reports)
```

### Infraestructura
```
Database: Neon (PostgreSQL serverless)
Hosting: Replit
Environment: Node.js 20+
Package Manager: npm
```

---

## Instalación y Configuración

### Requisitos Previos
- Node.js 18+
- npm 9+
- Acceso a base de datos PostgreSQL
- (Opcional) Credenciales SMTP para email

### Pasos de Instalación

#### 1. Clonar Repositorio
```bash
git clone <repository-url>
cd sicrep
```

#### 2. Instalar Dependencias
```bash
npm install
```

#### 3. Configurar Variables de Entorno
```bash
cp .env.example .env
```

Editar `.env` con:
```env
# Base de Datos
DATABASE_URL=postgresql://user:password@neon.host/sicrep

# Ambiente
NODE_ENV=development
PORT=5000

# Sesión (production)
SESSION_SECRET=your-secret-key

# Email (opcional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
FROM_EMAIL=noreply@sicrep.cl

# CORS (production)
ALLOWED_ORIGINS=https://yourdomain.com,https://api.yourdomain.com
```

#### 4. Sincronizar Base de Datos
```bash
npm run db:push
```

#### 5. Seed de Datos Iniciales
```bash
npm run seed
```

Esto crea:
- 17 usuarios de prueba (todas las roles)
- Datos base para proveedores, CPS, etc.

#### 6. Iniciar Servidor
```bash
# Desarrollo
npm run dev

# Producción
npm run build
npm run start
```

Servidor disponible en: `http://localhost:5000`

---

## Estructura de Directorios

```
sicrep/
├── client/                          # Frontend React
│   └── src/
│       ├── App.tsx                 # Router principal
│       ├── pages/                  # 44 páginas componentes
│       │   ├── Dashboard.tsx
│       │   ├── Certifications.tsx
│       │   ├── dashboards/         # Dashboards por rol
│       │   └── ...
│       ├── components/             # Componentes reutilizables
│       │   ├── AppSidebar.tsx
│       │   ├── ProtectedRoute.tsx
│       │   └── ui/                 # shadcn components
│       ├── lib/
│       │   ├── auth.tsx            # AuthProvider + Context
│       │   └── queryClient.ts      # React Query config
│       └── hooks/                  # Custom hooks
│
├── server/                          # Backend Express
│   ├── index.ts                    # Entry point
│   ├── routes.ts                   # API routes (1821 líneas)
│   ├── storage.ts                  # Database interface
│   ├── db.ts                       # Drizzle connection
│   ├── middleware/
│   │   └── production.ts           # Security headers, logging
│   ├── services/
│   │   ├── email.ts               # Nodemailer templates
│   │   ├── certificationRequests.ts
│   │   └── nfcProgrammingService.ts
│   ├── routes/
│   │   ├── rfidDevices.ts         # RFID endpoints (7)
│   │   ├── dashboards.ts          # Dashboard endpoints
│   │   └── nfcProgramming.ts
│   ├── core/nfc/
│   │   ├── generator.ts           # NFC UID generation
│   │   ├── validators.ts          # Validation logic
│   │   ├── workflowMachine.ts     # State machine
│   │   └── strategies.ts          # Programming strategies
│   ├── utils/
│   │   ├── rut.ts                # Chilean RUT validation
│   │   └── password.ts
│   ├── packaging-calculator.ts    # Metrics calculation
│   ├── pdf-generator.ts           # Certificate PDFs
│   ├── esg-calculator.ts          # ESG metrics
│   └── esg-pdf-generator.ts
│
├── shared/                         # Código compartido
│   ├── schema.ts                  # Drizzle + Zod schemas
│   ├── panel-permissions.ts       # Control de acceso
│   └── (tipos TypeScript)
│
├── vite.config.ts                 # Vite configuration
├── tailwind.config.ts             # Tailwind config
├── tsconfig.json                  # TypeScript config
├── package.json
└── drizzle.config.ts              # Drizzle ORM config
```

---

## Base de Datos

### Tablas Principales

#### 1. Users (Usuarios)
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  username VARCHAR UNIQUE NOT NULL,
  password VARCHAR NOT NULL,
  email VARCHAR UNIQUE NOT NULL,
  fullName VARCHAR,
  rut VARCHAR,
  role user_role NOT NULL,
  active BOOLEAN DEFAULT true,
  customPanels TEXT[],  -- Paneles personalizados por usuario
  createdAt TIMESTAMP DEFAULT NOW()
);
```

**Roles (17 totales)**:
- admin
- gerente_general
- manager_operaciones
- cps
- evaluador
- auditor
- comite
- proveedor
- cliente_mineria
- viewer
- analista
- coordinador
- tecnico
- tecnico_rfid
- inspector
- supervisor
- programador_nfc

#### 2. Certifications (Certificaciones)
```sql
CREATE TABLE certifications (
  id VARCHAR PRIMARY KEY,
  providerId VARCHAR REFERENCES providers(id),
  code VARCHAR UNIQUE,
  status TEXT,  -- "draft", "solicitud_inicial", ..., "monitoreo_continuo"
  currentPhase INTEGER,
  certificationDate TIMESTAMP,
  expirationDate TIMESTAMP,
  updatedAt TIMESTAMP,
  createdAt TIMESTAMP DEFAULT NOW()
);
```

**Fases del Workflow (10)**:
1. Solicitud Inicial
2. Revisión Documental
3. Evaluación Preliminar
4. Visita Terreno
5. Análisis de Cumplimiento
6. Dictamen Técnico
7. Aprobación Comité
8. Emisión de Certificado
9. Publicación
10. Monitoreo Continuo

#### 3. Providers (Proveedores)
```sql
CREATE TABLE providers (
  id VARCHAR PRIMARY KEY,
  name VARCHAR NOT NULL,
  rut VARCHAR UNIQUE NOT NULL,
  email VARCHAR,
  phone VARCHAR,
  address TEXT,
  currentCapacity DECIMAL(10,2),    -- kg/año
  maxCapacity DECIMAL(10,2),         -- 300kg para pequeños
  status provider_status DEFAULT 'normal'
);
```

#### 4. NFCTags (Tags NFC)
```sql
CREATE TABLE nfcTags (
  id VARCHAR PRIMARY KEY,
  tagId VARCHAR UNIQUE NOT NULL,
  entityType VARCHAR,  -- "shipment", "certification"
  entityId VARCHAR,
  scanCount INTEGER DEFAULT 0,
  lastScanned TIMESTAMP,
  status nfc_tag_status DEFAULT 'disponible',
  createdAt TIMESTAMP DEFAULT NOW()
);
```

#### 5. NFCValidations (Auditoría de Escaneos)
```sql
CREATE TABLE nfcValidations (
  id VARCHAR PRIMARY KEY,
  tagId VARCHAR REFERENCES nfcTags(tagId),
  validationType validation_type,
  location TEXT,
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  scannedBy VARCHAR REFERENCES users(id),
  scannerName VARCHAR NOT NULL,
  isValid BOOLEAN DEFAULT true,
  createdAt TIMESTAMP DEFAULT NOW()
);
```

#### 6. RFIDDevices (Dispositivos RFID)
```sql
CREATE TABLE rfidDevices (
  id VARCHAR PRIMARY KEY,
  serialNumber VARCHAR UNIQUE NOT NULL,
  deviceType VARCHAR,  -- "reader", "writer", "handheld", "fixed", "mobile"
  operationalStatus VARCHAR,  -- "active", "inactive", "maintenance", "testing", "archived"
  assignedTo VARCHAR REFERENCES users(id),
  companyId VARCHAR,
  lastCalibration TIMESTAMP,
  createdAt TIMESTAMP DEFAULT NOW()
);
```

#### 7. Shipments (Despachos)
```sql
CREATE TABLE shipments (
  id VARCHAR PRIMARY KEY,
  code VARCHAR UNIQUE,
  providerId VARCHAR REFERENCES providers(id),
  qrCode VARCHAR,
  status shipment_status,
  totalWeight DECIMAL(10,2),
  certifiedAt TIMESTAMP,
  deliveredAt TIMESTAMP,
  createdAt TIMESTAMP DEFAULT NOW()
);
```

### Enums Críticos

| Enum | Valores |
|------|---------|
| user_role | 17 roles como se lista arriba |
| provider_status | normal, warning, critical, suspended |
| shipment_status | draft, certified, in_transit, delivered, cancelled |
| certification_request_status | pending, reviewing, approved, rejected |
| validation_type | scan, verification, delivery, quality_check |
| nfc_tag_status | disponible, en_uso, completado, inactivo |

### Relaciones Principales

```
users (1) ──→ (M) certifications
users (1) ──→ (M) rfidDevices
users (1) ──→ (M) nfcValidations

providers (1) ──→ (M) certifications
providers (1) ──→ (M) shipments
providers (1) ──→ (M) productCatalog

shipments (1) ──→ (M) packagingComponents
shipments (1) ──→ (M) nfcValidations

certifications (1) ──→ (M) nfcTags
certifications (1) ──→ (M) workflowHistory
```

---

## API REST

### Endpoints Principales

#### Autenticación
```
POST   /api/auth/login              # Login
POST   /api/auth/logout             # Logout
GET    /api/auth/me                 # Usuario actual
```

#### Usuarios (Admin)
```
GET    /api/users                   # Lista usuarios
POST   /api/users                   # Crear usuario
PATCH  /api/users/:id               # Actualizar usuario
DELETE /api/users/:id               # Eliminar usuario
```

#### Certificaciones
```
GET    /api/certifications          # Listar
POST   /api/certifications          # Crear
GET    /api/certifications/:id      # Detalle
PATCH  /api/certifications/:id      # Actualizar
POST   /api/certifications/:id/advance # Avanzar fase
```

#### Proveedores
```
GET    /api/providers               # Listar
POST   /api/providers               # Crear
GET    /api/providers/:id           # Detalle
PATCH  /api/providers/:id           # Actualizar
```

#### NFC
```
GET    /api/nfc-tags                # Listar tags
POST   /api/nfc-tags                # Crear tag
POST   /api/nfc/register-scan       # Registrar escaneo
GET    /api/nfc/validations         # Historial escaneos
```

#### RFID Devices
```
GET    /api/rfid/devices            # Listar dispositivos
POST   /api/rfid/devices            # Crear dispositivo
GET    /api/rfid/devices/:id        # Detalle
PATCH  /api/rfid/devices/:id        # Actualizar
DELETE /api/rfid/devices/:id        # Eliminar
GET    /api/rfid/devices/:id/logs   # Historial
```

#### Shipments (Despachos)
```
GET    /api/shipments               # Listar
POST   /api/shipments               # Crear
GET    /api/shipments/:id           # Detalle
PATCH  /api/shipments/:id           # Actualizar
GET    /api/shipments/qr/:qrCode    # Por QR
```

#### Dashboards
```
GET    /api/dashboard/admin         # Stats admin
GET    /api/dashboard/gerente       # Stats gerente
GET    /api/dashboard/auditor       # Stats auditor
... (15 dashboards específicos)
```

#### Email
```
POST   /api/email/send-test         # Test email
POST   /api/email/certificate-approved
POST   /api/email/certificate-rejected
```

#### Sistema
```
GET    /health                      # Status del sistema
GET    /api/login-config            # Configuración login
```

### Estructura de Respuesta

#### Success (200)
```json
{
  "id": "uuid",
  "code": "CPS-CL-2025-000001",
  "status": "active",
  "data": {...}
}
```

#### Error (4xx/5xx)
```json
{
  "message": "Descripción del error"
}
```

### Validación con Zod

Todos los endpoints validan con Zod schemas desde `@shared/schema.ts`:

```typescript
// Ejemplo
const insertUserSchema = createInsertSchema(users)
  .omit({ id: true, createdAt: true })
  .extend({
    password: z.string().min(6),
    email: z.string().email(),
    customPanels: z.array(z.string()).optional().nullable(),
  });

// En endpoint
const validatedData = insertUserSchema.parse(req.body);
```

---

## Frontend

### Arquitectura React

#### 1. Routing (Wouter)
```typescript
// client/src/App.tsx
<Switch>
  <Route path="/dashboard" component={Dashboard} />
  <Route path="/certifications/:id" component={CertificationDetail} />
  ...
</Switch>
```

#### 2. State Management

**Autenticación (Context API)**:
```typescript
// client/src/lib/auth.tsx
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const login = async (username, password) => { ... }
  return <AuthContext.Provider value={{ user, login }} />
}
```

**Server State (TanStack Query)**:
```typescript
const { data: users } = useQuery({
  queryKey: ['/api/users'],
  queryFn: () => apiRequest('GET', '/api/users')
});

const mutation = useMutation({
  mutationFn: (data) => apiRequest('POST', '/api/users', data),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/users'] })
});
```

#### 3. Componentes Principales

**ProtectedRoute**: Control de acceso por rol
```typescript
<Route path="/admin">
  <ProtectedRoute allowedRoles={['admin']}>
    <AdminPanel />
  </ProtectedRoute>
</Route>
```

**AppSidebar**: Navegación basada en paneles
```typescript
// Según rol del usuario, muestra diferentes opciones
// Admin ve todos los paneles (21)
// Evaluador ve solo: dashboard, certifications, cps, procedimientos
```

**Dashboards (15 específicos por rol)**:
- AdminDashboard
- GerenteGeneralDashboard
- ManagerOperacionesDashboard
- CPSDashboard
- EvaluadorDashboard
- AuditorDashboard
- ... (10 más)

#### 4. Páginas Principales

```
client/src/pages/
├── Home.tsx                    # Landing page
├── Login.tsx                   # Login form
├── Dashboard.tsx               # Dashboard genérico
├── Certifications.tsx          # Listado certificaciones
├── CertificationDetail.tsx     # Detalle + workflow
├── CPSPage.tsx                # Catálogo de materiales
├── Providers.tsx               # Gestión proveedores
├── ProvidersDirectory.tsx      # Directorio público
├── Traceability.tsx            # Sistema blockchain
├── ESG.tsx                     # Métricas ambientales
├── Shipments.tsx               # Despachos certificados
├── PackagingCertification.tsx  # Embalajes
├── ValidateQR.tsx              # Validar códigos QR
├── ValidateNFC.tsx             # Validar tags NFC
├── NFCTrack.tsx                # Tracking de escaneos
├── Roles.tsx                   # Gestión de roles
├── UserManagement.tsx          # Gestión usuarios
├── LoginSettings.tsx           # Personalizar login
├── Reports.tsx                 # Reportes y gráficos
├── Manual.tsx                  # Manual de usuario
├── Procedimientos.tsx          # Procedimientos REP
├── SolicitarCertificacion.tsx  # Solicitud pública
├── AutoEvaluacion.tsx          # Auto-evaluación
└── Solicitudes.tsx             # Admin: gestionar solicitudes
```

#### 5. Sistema de Paneles

Cada usuario tiene acceso a paneles configurables:

```typescript
// shared/panel-permissions.ts
export const AVAILABLE_PANELS = [
  { id: 'dashboard', name: 'Dashboard', ... },
  { id: 'certifications', name: 'Certificaciones', ... },
  { id: 'cps', name: 'Sistemas CPS', ... },
  ... (21 paneles totales)
];

export const DEFAULT_PANELS_BY_ROLE = {
  admin: [todos los 21 paneles],
  gerente_general: [dashboard, certifications, providers, ...],
  evaluador: [dashboard, certifications, cps, procedimientos],
  ... (14 roles más)
};
```

---

## Seguridad

### 1. Autenticación

**Session-based (Express Session)**:
```javascript
app.use(session({
  secret: process.env.SESSION_SECRET,
  cookie: { 
    secure: NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000  // 24 horas
  }
}));
```

**Password Hashing (Bcrypt)**:
```javascript
const hashedPassword = await bcrypt.hash(password, 10);
const isValid = await bcrypt.compare(inputPassword, hashedPassword);
```

### 2. Autorización

**Middleware de Roles**:
```javascript
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.session.user) return res.status(401).json({...});
    if (!allowedRoles.includes(req.session.user.role)) 
      return res.status(403).json({...});
    next();
  }
}

// Uso
app.patch("/api/users/:id", requireRole('admin'), (req, res) => {...});
```

### 3. Rate Limiting

**Login (5 intentos / 15 minutos)**:
```javascript
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: "Demasiados intentos de login"
});
```

**API General (100 req / minuto)**:
```javascript
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100
});
```

### 4. Security Headers

**Production Middleware**:
```javascript
app.use((req, res, next) => {
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});
```

### 5. CORS

```javascript
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
```

### 6. Validación de Datos

Todos los inputs validados con Zod antes de guardar:

```javascript
try {
  const validatedData = insertUserSchema.parse(req.body);
  // Solo procede si datos son válidos
} catch (error) {
  res.status(400).json({ message: error.message });
}
```

### 7. Logging de Auditoría

```javascript
// Cada API call se registra
[2025-11-24] POST /api/users 201 in 145ms :: {"id":"uuid","email":"user@sicrep.cl"}
```

---

## Deployment

### Ambiente de Desarrollo

```bash
npm run dev
```

Inicia:
- Vite dev server (puerto 5000)
- Express backend (puerto 5000)
- Acceso: http://localhost:5000

### Compilar para Producción

```bash
npm run build
```

Genera:
- `dist/public/` - Archivos estáticos frontend
- `dist/index.js` - Bundle backend

### Ejecutar en Producción

```bash
NODE_ENV=production npm run start
```

Requiere:
- `DATABASE_URL` configurada
- `SESSION_SECRET` configurada
- `NODE_ENV=production`
- `ALLOWED_ORIGINS` configurada

### Verificar Salud del Sistema

```bash
curl http://localhost:5000/health
```

Respuesta:
```json
{
  "status": "ok",
  "uptime": "2h 34m",
  "memory": { "used": "124MB", "total": "512MB" },
  "database": "connected",
  "env": "production"
}
```

### Variables de Entorno (Checklist)

**Desarrollo**:
- [ ] `DATABASE_URL` - PostgreSQL connection
- [ ] `NODE_ENV=development`

**Producción**:
- [ ] `DATABASE_URL` - PostgreSQL connection
- [ ] `NODE_ENV=production`
- [ ] `SESSION_SECRET` - Random string (32+ chars)
- [ ] `ALLOWED_ORIGINS` - Frontend URL
- [ ] `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` - Email (opcional)

### Monitoreo

**Logs de API**:
```bash
# Streaming en tiempo real
tail -f logs/api.log

# Búsqueda de errores
grep "ERROR\|500\|404" logs/api.log
```

**Health Check**:
```bash
# Cada 5 minutos
*/5 * * * * curl -f http://localhost:5000/health || alert
```

---

## Troubleshooting

### 1. "Database connection refused"
```
Solución: Verificar DATABASE_URL
- ping al host: ping neon.host
- psql test: psql $DATABASE_URL -c "SELECT 1"
```

### 2. "Session secret not set"
```
Solución en desarrollo: 
  - Automático, usa default (inseguro)
Solución en producción:
  - Generar: openssl rand -hex 32
  - Guardar en SESSION_SECRET
```

### 3. "CORS error"
```
Solución: Configurar ALLOWED_ORIGINS
  ALLOWED_ORIGINS=https://yourdomain.com,https://api.yourdomain.com
```

### 4. "Rate limit exceeded"
```
Solución:
  - Esperar 15 minutos (login)
  - Esperar 1 minuto (API general)
  - O aumentar límites en production.ts
```

### 5. "Build fails with ESBuild"
```
Solución:
  npm run build 2>&1 | grep -i error
  rm -rf dist/
  npm run build
```

---

## Contribución

### Workflow de Desarrollo

1. Crear rama: `git checkout -b feature/nombre`
2. Hacer cambios
3. Test: `npm run build`
4. Commit: `git commit -m "feat: descripción"`
5. Push: `git push origin feature/nombre`
6. Pull Request

### Code Style

- TypeScript strict mode
- Prettier formatting
- Eslint rules
- Naming: camelCase variables, PascalCase components

### Testing

```bash
# Build check
npm run build

# Type check
npx tsc --noEmit

# Lint (si está configurado)
npm run lint
```

---

## Contacto y Soporte

- **GitHub Issues**: Report bugs
- **Documentación**: `/replit.md`
- **Email**: support@sicrep.cl

---

**Última actualización**: 2025-11-24
**Versión**: 1.0.0

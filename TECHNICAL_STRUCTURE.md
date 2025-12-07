# SICREP - Estructura Técnica Completa

## 📁 Estructura de Directorios

```
SICREP/
├── client/                          # Frontend React/TypeScript
│   ├── src/
│   │   ├── pages/                   # Páginas principales
│   │   │   ├── CountrySelector.tsx  # Selector País (Chile/Perú)
│   │   │   ├── Home.tsx             # Landing page
│   │   │   ├── Login.tsx            # Autenticación
│   │   │   ├── Dashboard.tsx        # Dashboard principal
│   │   │   ├── admin/               # Panel administrativo
│   │   │   │   └── CalendarManagement.tsx
│   │   │   ├── provider/            # Portal proveedor
│   │   │   ├── evaluator/           # Panel evaluador
│   │   │   └── [otros]
│   │   ├── components/              # Componentes reutilizables
│   │   │   ├── ui/                  # Componentes shadcn
│   │   │   ├── AppSidebar.tsx       # Sidebar navegación
│   │   │   ├── AppBreadcrumbs.tsx   # Migas de pan
│   │   │   ├── LandingHero.tsx      # Hero section
│   │   │   ├── ProtectedRoute.tsx   # Rutas protegidas
│   │   │   └── [componentes]
│   │   ├── lib/
│   │   │   ├── auth.tsx             # Lógica autenticación
│   │   │   ├── queryClient.ts       # TanStack Query setup
│   │   │   ├── countryContext.ts    # Contexto país
│   │   │   ├── translations.ts      # Traducciones
│   │   │   ├── pdf-generator.ts     # Generación PDF
│   │   │   ├── nfc-rfid-manager.ts  # Gestión NFC/RFID
│   │   │   ├── blockchain-client.ts # Cliente blockchain
│   │   │   ├── offline-cache.ts     # Cache offline
│   │   │   └── [utilities]
│   │   ├── hooks/
│   │   │   ├── use-toast.ts
│   │   │   └── [custom hooks]
│   │   ├── index.css                # Estilos globales + variables CSS
│   │   ├── App.tsx                  # Componente raíz
│   │   └── main.tsx                 # Entry point
│   └── vite.config.ts
│
├── server/                          # Backend Node.js/Express
│   ├── routes.ts                    # Rutas API principales
│   ├── storage.ts                   # Interfaz de almacenamiento
│   ├── db.ts                        # Conexión base de datos
│   ├── permissions.ts               # Sistema de permisos RBAC
│   ├── certification-workflow.ts    # Lógica flujo 10 fases
│   ├── utils/
│   │   ├── code-generator.ts        # Generador códigos SICREP
│   │   ├── rut.ts                   # Validación RUT
│   │   ├── password.ts              # Hash contraseñas
│   │   └── [utilities]
│   ├── services/
│   │   ├── emailService.ts          # Resend email integration
│   │   ├── calendarService.ts       # Google Calendar integration
│   │   ├── notificationService.ts   # Notificaciones
│   │   ├── blockchainService.ts     # Blockchain (Polygon)
│   │   ├── hubspotService.ts        # HubSpot CRM
│   │   ├── notionService.ts         # Notion integration
│   │   └── [servicios]
│   ├── seed.ts                      # Seeding base de datos
│   ├── seed-codes.ts                # Seeding códigos
│   ├── vite.ts                      # Vite setup para dev
│   └── logger.ts                    # Logging centralizado
│
├── shared/                          # Código compartido frontend/backend
│   ├── schema.ts                    # Drizzle ORM + Zod schemas
│   ├── code-generator.ts            # Generador códigos (universal)
│   ├── packaging-codes.ts           # Códigos empaque Ley 20.920
│   ├── nfc-generator.ts             # Generador códigos NFC
│   ├── blockchain-utils.ts          # Utilidades blockchain
│   ├── validators.ts                # Validadores Zod
│   ├── panel-permissions.ts         # Definición de paneles/permisos
│   └── [shared]
│
├── attached_assets/                 # Assets estáticos
│   ├── ChatGPT Image [...].png      # Logo SICREP
│   └── generated_images/            # Imágenes generadas
│
├── .env.example                     # Variables de entorno
├── package.json                     # Dependencias npm
├── tsconfig.json                    # TypeScript config
├── tailwind.config.ts               # Tailwind CSS config
├── drizzle.config.ts                # Drizzle ORM config
├── vite.config.ts                   # Vite config
├── LICENSE                          # Licencia MIT
├── TERMS_OF_SERVICE.md              # Términos de servicio
├── PRIVACY_POLICY.md                # Política privacidad
├── COPYRIGHT.md                     # Derechos de autor
└── README.md                        # Documentación
```

---

## 🔑 Códigos SICREP

### Tipos de Códigos Generados

#### 1. **Código de Certificación**
```
Formato: SICREP-CERT-YYYY-XXXXX
Ejemplo: SICREP-CERT-2025-00142

Uso: Identificador único de certificación REP
Generación: Backend en aprovación final
```

#### 2. **Código de Verificación**
```
Formato: SICREP-VER-XXXXXXXXXXXX
Ejemplo: SICREP-VER-A7K2M9P5Q8X1

Uso: Escaneo QR/NFC por terceros
Generación: Al crear certificación
Seguridad: Alphanumericohash de 12 caracteres
```

#### 3. **Etiqueta NFC**
```
Formato: SICREP-NFC-XXXXXXXXXXXXXXXX
Ejemplo: SICREP-NFC-A1B2C3D4E5F6G7H8

Uso: Identificador único para tags NFC físicos
Generación: Al generar certificado
Tecnología: Datos hexadecimales para tecnología NFC
```

#### 4. **Código de Lote**
```
Formato: SICREP-BATCH-YYYYMMDD-XXXXX
Ejemplo: SICREP-BATCH-20250207-00015

Uso: Agrupar múltiples certificaciones por fecha
Generación: Al procesar lotes de acreditaciones
Análisis: Facilita reportes por período
```

#### 5. **Código RETC**
```
Formato: RETC-SICREP-YYYYMMDD-XXXXX
Ejemplo: RETC-SICREP-20250207-00023

Uso: Reporte oficial ante SERNAP/RETC
Generación: Al aprobar certificación
Compliance: Vinculación con registros oficiales
```

#### 6. **Código de Rastreo**
```
Formato: SICREP-TRACK-XXXXXXXXXXXXXXXX
Ejemplo: SICREP-TRACK-7A3F9C2D1E5B6K4M

Uso: Trazabilidad de envíos de empaque
Generación: Por cada despacho
Logística: Seguimiento de productos certificados
```

#### 7. **Código de Auditoría**
```
Formato: SICREP-AUDIT-YYYYMMDD-XXXXXX
Ejemplo: SICREP-AUDIT-20250207-123456

Uso: Pista de auditoría para compliance
Generación: En cada acción importante
Cumplimiento: Registro inmutable de eventos
```

#### 8. **Código de Sello**
```
Formato: SICREP-SEAL-YYYY-XXXXXXXXXXXXXXXX
Ejemplo: SICREP-SEAL-2025-A1B2C3D4E5F6G7H8

Uso: Marca de agua en certificados PDF
Generación: Automático en generación de PDF
Seguridad: Verifica autenticidad del documento
```

---

## 📊 Base de Datos (Drizzle ORM)

### Tablas Principales

```typescript
// Usuarios
users
  ├── id: string (PK)
  ├── email: string
  ├── passwordHash: string
  ├── role: 'admin' | 'evaluator' | 'provider'
  ├── status: 'active' | 'inactive'
  └── [timestamps]

// Proveedores
providers
  ├── id: string (PK)
  ├── name: string
  ├── rut: string (unique)
  ├── country: 'CHILE' | 'PERU'
  ├── annualKg: number
  ├── email: string
  ├── status: 'acreditado' | 'en_proceso' | 'rechazado'
  └── [contact info]

// Certificaciones
certifications
  ├── id: string (PK)
  ├── providerId: string (FK)
  ├── certificationCode: string (SICREP-CERT-XXXX)
  ├── verificationCode: string (SICREP-VER-XXXX)
  ├── batchCode: string (SICREP-BATCH-XXXX)
  ├── retcCode: string (RETC-SICREP-XXXX)
  ├── currentPhase: number (1-10)
  ├── status: 'in_progress' | 'approved' | 'rejected'
  ├── expiresAt: Date
  └── [workflow info]

// Historial de Flujo
workflowHistory
  ├── id: string (PK)
  ├── certificationId: string (FK)
  ├── phase: number
  ├── status: 'completed' | 'pending'
  ├── nfcTagId: string
  ├── auditCode: string (SICREP-AUDIT-XXXX)
  └── [tracking info]

// Eventos NFC
nfcEvents
  ├── id: string (PK)
  ├── certificationId: string (FK)
  ├── nfcTagId: string (FK)
  ├── eventType: 'scanned' | 'verified'
  ├── location: string
  ├── timestamp: Date
  └── verificationResult: 'verified' | 'failed'
```

---

## 🔄 Flujo de 10 Fases

```
1. Solicitud Inicial
   └─ Formulario completado, datos validados

2. Revisión de Documentos
   └─ Verificación de RUT, registros comerciales

3. Evaluación Preliminar
   └─ Análisis de cumplimiento inicial

4. Inspección In-Situ
   └─ Visita a instalaciones (si aplica)

5. Análisis de Empaque
   └─ Clasificación según códigos Ley 20.920

6. Plan de Cumplimiento
   └─ Definición de metas de reciclaje

7. Validación de Sistemas
   └─ Prueba de integración RETC

8. Aprobación Preliminar
   └─ Documento de aprobación pendiente

9. Emisión de Certificado
   └─ Generación PDF con código SICREP-CERT-XXXX

10. Activación REP
    └─ Proveedor acreditado, reportes habilitados
```

---

## 🔐 Sistema de Códigos de Empaque

Basado en Ley 20.920:

```typescript
PKG-PC-001  → Papel/Cartón - Contacto directo
PKG-PC-002  → Papel/Cartón - Empaque exterior
PKG-PL-001  → Plástico (PET) - Botellas
PKG-GL-001  → Vidrio - Botellas/frascos
PKG-MT-001  → Metal (Aluminio) - Latas
PKG-WD-001  → Madera - Pallets
```

---

## 🔗 Integraciones Externas

### Email (Resend)
```typescript
De: acreditacion@sicrep.com
Templates:
  - Bienvenida
  - Aprobación
  - Rechazo
  - Recordatorio de expiración
```

### Calendario (Google Calendar)
```typescript
Eventos:
  - Evaluaciones iniciales
  - Seguimientos
  - Recertificaciones
  - Recordatorios de expiración
```

### CRM (HubSpot)
```typescript
Contactos: Provedores
Deals: Acreditaciones en progreso
Tasks: Evaluaciones pendientes
```

### Blockchain (Polygon Mumbai)
```typescript
Contratos:
  - Registro inmutable de certificados
  - Trazabilidad de transacciones
  - Timestamp blockchain
```

---

## 🛠️ Herramientas de Desarrollo

```bash
# Instalar dependencias
npm install

# Desarrollo
npm run dev        # Frontend + Backend

# Build
npm run build      # Producción

# Database
npx drizzle-kit push    # Migrations
npm run seed            # Datos iniciales
npm run seed-codes      # Códigos de ejemplo

# Testing
npm run test

# Lint
npm run lint
```

---

## 📝 Variables de Entorno

```bash
# Base de datos
DATABASE_URL=postgresql://...

# Autenticación
JWT_SECRET=...

# Resend Email
RESEND_API_KEY=...
RESEND_FROM_EMAIL=acreditacion@sicrep.com

# Google Calendar
GOOGLE_CALENDAR_API_KEY=...
GOOGLE_CALENDAR_ID=...

# HubSpot
HUBSPOT_API_KEY=...

# Notion
NOTION_API_KEY=...
NOTION_DATABASE_ID=...

# Blockchain
POLYGON_RPC_URL=...
CONTRACT_ADDRESS=...

# Ambiente
NODE_ENV=production
VITE_API_URL=https://sicrep.com
```

---

## 🎯 Próximos Pasos

1. ✅ Estructura completada
2. ✅ Códigos propios implementados
3. ⏳ Deploy en sicrep.com
4. ⏳ Integración blockchain productiva
5. ⏳ Certificaciones en PDF descargables
6. ⏳ Reportes RETC automáticos

---

**Última actualización:** Diciembre 2025
**Versión:** 1.0.0
**Estado:** Production Ready

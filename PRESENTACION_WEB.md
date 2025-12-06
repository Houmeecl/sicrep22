# SICREP - Sistema Integral de Certificación REP
## Presentación de la Plataforma Web

---

## Índice

1. [Resumen Ejecutivo](#resumen-ejecutivo)
2. [Páginas Públicas](#páginas-públicas)
3. [Área Privada (Requiere Autenticación)](#área-privada)
4. [Características Técnicas](#características-técnicas)
5. [Tecnologías Utilizadas](#tecnologías-utilizadas)

---

## Resumen Ejecutivo

**SICREP** es una plataforma SaaS profesional de certificación de cumplimiento REP (Responsabilidad Extendida del Productor) bajo la Ley 20.920 de Chile, diseñada específicamente para las industrias de minería y energías renovables.

### Propósito Principal

- ✅ Certificación legal REP para empresas y proveedores chilenos
- ✅ Trazabilidad completa de materiales de empaque
- ✅ Generación de reportes ESG con 32 indicadores
- ✅ Blockchain y NFC para registros inmutables
- ✅ Gestión de workflows de certificación (10 fases)
- ✅ Cumplimiento RETC y preparación para The Copper Mark 2026

### Tecnologías Clave

- **Frontend:** React 18.3 + TypeScript + TailwindCSS + Radix UI
- **Backend:** Express.js + Node.js + PostgreSQL (Neon)
- **ORM:** Drizzle ORM + Zod validation
- **Búsqueda:** Elasticsearch
- **Blockchain:** Ethers.js
- **PDF/Documentos:** jsPDF, PDFKit
- **Trazabilidad:** QR Codes + NFC Tags
- **Integraciones:** HubSpot, Notion, Anthropic Claude AI

---

## Páginas Públicas

### 1. Landing Page (Página Principal)

**Ruta:** `/`

La página principal de SICREP presenta la plataforma y sus principales características.

![Landing Page](screenshots/01-landing.png)

**Características:**
- Hero section con llamado a la acción
- Resumen de servicios y características
- Información sobre certificación REP
- Diseño responsive y moderno

---

### 2. Login (Autenticación)

**Ruta:** `/login`

Sistema de autenticación seguro para acceder a la plataforma.

![Login Page](screenshots/02-login.png)

**Características:**
- Autenticación con Passport.js
- Sesiones seguras con PostgreSQL
- Soporte para OAuth (configurable)
- Validación de formularios con Zod

---

### 3. Presentación de la Plataforma

**Ruta:** `/presentacion`

Página informativa detallada sobre SICREP y sus capacidades.

![Presentation Page](screenshots/03-presentacion.png)

**Contenido:**
- Información detallada de la plataforma
- Casos de uso y beneficios
- Proceso de certificación
- Información de contacto

---

### 4. Auto-evaluación REP

**Ruta:** `/auto-evaluacion`

Herramienta de auto-evaluación para que las empresas determinen su nivel de cumplimiento REP.

![Auto-evaluación](screenshots/04-autoevaluacion.png)

**Funcionalidad:**
- Cuestionario interactivo
- Evaluación de cumplimiento REP
- Recomendaciones personalizadas
- Exportación de resultados

---

### 5. Solicitar Certificación (Formulario Público)

**Ruta:** `/solicitar-certificacion`

Formulario público para solicitar certificación REP sin necesidad de tener cuenta.

![Solicitar Certificación](screenshots/05-solicitar-certificacion.png)

**Características:**
- Formulario completo de solicitud
- Validación en tiempo real
- Upload de documentos requeridos
- Notificaciones automáticas
- Proceso de aprobación administrativo

---

### 6. Validación QR/NFC

**Ruta:** `/verify`

Landing page para validación de certificados mediante códigos QR o tags NFC.

![QR/NFC Validation](screenshots/06-validate-qr.png)

**Funcionalidad:**
- Escaneo de códigos QR
- Validación de tags NFC
- Verificación de autenticidad
- Historial de trazabilidad
- Blockchain verification

---

### 7. NFC Scanner (PWA)

**Ruta:** `/nfc-scanner`

Escáner NFC progresivo para validación de productos en campo.

![NFC Scanner](screenshots/12-nfc-scanner.png)

**Características:**
- Progressive Web App (PWA)
- Lectura NFC en dispositivos móviles
- Registro de eventos de escaneo
- Modo offline
- Sincronización automática

---

## Área Privada

*Las siguientes páginas requieren autenticación y permisos específicos.*

### 8. Dashboard Principal

**Ruta:** `/dashboard`

Dashboard dinámico que se adapta según el rol del usuario (15 roles diferentes).

*Requiere autenticación para captura*

**Roles soportados:**
1. Admin - Super administrador
2. Gerente General
3. Manager de Operaciones
4. Coordinador CPS
5. Evaluador
6. Auditor
7. Miembro del Comité
8. Proveedor/Supplier
9. Gerente de Sustentabilidad
10. Viewer (solo lectura)
11. Analista
12. Coordinador
13. Técnico
14. Inspector
15. Supervisor

**Funcionalidad:**
- KPIs personalizados por rol
- Gráficos y métricas en tiempo real
- Notificaciones contextuales
- Accesos directos a tareas pendientes

---

### 9. Certificaciones REP

**Ruta:** `/certifications`

Gestión completa del ciclo de vida de certificaciones REP.

*Requiere autenticación para captura*

**Características:**
- Lista de certificaciones con filtros avanzados
- Workflow de 10 fases
- Gestión de documentos
- Generación de certificados PDF oficiales
- Trazabilidad completa
- SLAs y control de tiempos
- Historial de cambios
- Notificaciones automáticas

**Fases del Workflow:**
1. Solicitud Inicial
2. Revisión Documental
3. Evaluación Técnica
4. Auditoría en Sitio
5. Revisión del Comité
6. Aprobación
7. Emisión de Certificado
8. Seguimiento
9. Renovación
10. Cierre

---

### 10. Gestión de Proveedores

**Ruta:** `/providers`

Administración de proveedores certificados y candidatos.

*Requiere autenticación para captura*

**Funcionalidad:**
- Registro de proveedores
- Evaluación de cumplimiento
- Historial de certificaciones
- Métricas ESG por proveedor
- Directorio público de proveedores certificados
- Integración con HubSpot CRM
- Green Bond qualification

---

### 11. Trazabilidad

**Ruta:** `/traceability`

Sistema completo de trazabilidad de materiales y productos.

*Requiere autenticación para captura*

**Características:**
- Tracking de envíos
- Trazabilidad de lote a lote
- Registro en blockchain
- QR codes únicos por envío
- Tags NFC para productos
- Historial completo de eventos
- Verificación de autenticidad
- Exportación de reportes

---

### 12. Métricas ESG

**Ruta:** `/esg`

Dashboard de métricas de sostenibilidad (Environmental, Social, Governance).

*Requiere autenticación para captura*

**Indicadores (32 métricas):**

**Environmental:**
- Emisiones de CO2
- Consumo de agua
- Consumo energético
- Energía renovable
- Generación de residuos
- Tasa de reciclaje
- Economía circular

**Social:**
- Seguridad laboral
- Capacitación de empleados
- Diversidad e inclusión
- Salarios justos
- Comunidad local

**Governance:**
- Transparencia
- Cumplimiento regulatorio
- Gestión de riesgos
- Auditorías externas

**Reportes:**
- Reportes ESG agregados
- Comparativas por industria
- Evolución temporal
- Exportación a PDF/Excel
- Integración con Notion

---

## Características Técnicas

### Arquitectura

```
┌─────────────────────────────────────────┐
│         React Frontend (Vite)          │
│  - React 18.3 + TypeScript              │
│  - TailwindCSS + Radix UI               │
│  - React Query + Wouter                 │
│  - 75+ Components, 55+ Pages            │
└─────────────────────────────────────────┘
                    │
                    │ HTTP/WebSocket
                    ▼
┌─────────────────────────────────────────┐
│      Express.js Backend (Node.js)       │
│  - RESTful API (60+ endpoints)          │
│  - WebSocket for real-time updates      │
│  - Session management (PostgreSQL)      │
│  - Passport.js authentication           │
└─────────────────────────────────────────┘
                    │
        ┌───────────┼───────────┐
        ▼           ▼           ▼
    ┌────────┐ ┌─────────┐ ┌────────────┐
    │PostgreSQL│ │Elasticsearch│ │Blockchain │
    │  (Neon) │ │  Search  │ │  (Ethers) │
    └────────┘ └─────────┘ └────────────┘
```

### Base de Datos (PostgreSQL)

**22+ Tablas principales:**
- users, companies, providers, cps
- certifications, workflowHistory
- shipments, products, batches
- nfcTags, nfcEvents, nfcValidations
- esgMetrics, notifications, activityLog
- certificationRequests, loginConfig
- session (express-session)

**ORM:** Drizzle ORM con validación Zod

### APIs y Integraciones

1. **Anthropic Claude AI** - Asistente inteligente
2. **HubSpot CRM** - Gestión de leads y clientes
3. **Notion API** - Gestión de conocimiento
4. **Firma Gob** - Firma digital Chile
5. **Resend** - Email transaccional
6. **Ethereum** - Smart contracts para inmutabilidad

### Seguridad

- ✅ Autenticación basada en sesiones (PostgreSQL)
- ✅ Rate limiting en API endpoints
- ✅ Validación de datos con Zod
- ✅ Hashing de passwords con bcrypt
- ✅ CORS configurado
- ✅ Protección contra XSS y SQL injection
- ✅ Permisos basados en roles (RBAC)

### Búsqueda Avanzada

- Elasticsearch 9.2 para búsqueda full-text
- Indexación automática de:
  - Certificaciones
  - Proveedores
  - Productos
  - Envíos
- Sugerencias en tiempo real
- Búsqueda fuzzy y filtros avanzados

### Trazabilidad y Blockchain

**QR Codes:**
- Generación automática por envío
- Validación pública
- Historial de escaneos

**NFC Tags:**
- Tags únicos por producto
- Lectura con smartphones (PWA)
- Registro de eventos
- Anti-falsificación

**Blockchain:**
- Smart contracts en Ethereum
- Registro inmutable de certificaciones
- Verificación pública de autenticidad
- Green Bond certificates

---

## Tecnologías Utilizadas

### Frontend Stack

```json
{
  "runtime": "React 18.3.1",
  "language": "TypeScript 5.6.3",
  "bundler": "Vite 5.4.20",
  "styling": "TailwindCSS 3.4.17",
  "ui-library": "Radix UI (30+ components)",
  "routing": "Wouter 3.3.5",
  "state": "React Query (TanStack)",
  "forms": "React Hook Form + Zod",
  "icons": "Lucide React",
  "animations": "Framer Motion"
}
```

### Backend Stack

```json
{
  "runtime": "Node.js (ES Modules)",
  "framework": "Express.js 4.21.2",
  "language": "TypeScript 5.6.3",
  "database": "PostgreSQL (Neon Serverless)",
  "orm": "Drizzle ORM 0.39.1",
  "validation": "Zod 3.24.2",
  "auth": "Passport.js",
  "session": "express-session + PostgreSQL",
  "search": "Elasticsearch 9.2.0",
  "email": "Resend",
  "pdf": "jsPDF + PDFKit",
  "blockchain": "Ethers.js 6.13.1"
}
```

### DevOps & Deployment

- **Build:** esbuild + Vite
- **Container:** Docker + docker-compose
- **Database Migrations:** Drizzle Kit
- **Type Checking:** TypeScript strict mode
- **Package Manager:** npm

---

## Estadísticas del Proyecto

| Métrica | Valor |
|---------|-------|
| **Páginas/Rutas** | 55+ |
| **Componentes React** | 75+ |
| **API Endpoints** | 60+ |
| **Tablas DB** | 22+ |
| **Roles de Usuario** | 15 |
| **Fases Workflow** | 10 |
| **Métricas ESG** | 32 |
| **Dependencias** | 97 prod + 23 dev |
| **Líneas de código** | ~15,000+ |

---

## Capturas Disponibles



---

## Próximos Pasos

Para explorar la plataforma:

1. **Iniciar el servidor:** `npm run dev`
2. **Acceder:** `http://localhost:5000`
3. **Login con credenciales de prueba** (si disponibles)
4. **Explorar dashboards** según rol
5. **Probar certificación** completa
6. **Validar QR/NFC** desde móvil

---

## Contacto y Soporte

Para más información sobre SICREP:

- **Email:** contacto@sicrep.cl
- **Documentación:** `/docs/PRESENTACION_SICREP.md`
- **Manual de Usuario:** `/manual` (desde la app)

---

*Presentación generada automáticamente por Screenshot Agent*
*Fecha: 06-12-2025*
*Plataforma: SICREP - Sistema Integral de Certificación REP*

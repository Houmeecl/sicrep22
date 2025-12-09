# Implementación: Certificación Detallada con Documentos y Renovación Mensual

## 📋 Resumen de Cambios

Se ha implementado un sistema completo para:
1. **Solicitud de documentos detallada** por fase y módulo
2. **Certificación mensual de embalajes** con proceso simplificado
3. **Trazabilidad NFC** integrada en certificaciones mensuales

---

## 🗄️ Cambios en Base de Datos (Schema)

### Nuevos Enums

```typescript
// Tipo de certificación
certificationTypeEnum:
  - "initial"           → Certificación inicial completa
  - "monthly_renewal"   → Renovación mensual simplificada

// Estado de documentos solicitados
documentRequestStatusEnum:
  - "pending"           → Esperando subida
  - "uploaded"          → Subido por proveedor
  - "under_review"      → En revisión
  - "approved"          → Aprobado
  - "rejected"          → Rechazado, requiere re-subida
  - "not_required"      → Ya no requerido
```

### Nuevos Campos en Tabla `certifications`

```typescript
{
  module: text,                            // 'rep', 'packaging', 'cps', 'esg', etc.
  certificationType: certificationTypeEnum, // 'initial' o 'monthly_renewal'
  parentCertificationId: varchar,          // FK a certificación inicial (para mensuales)
}
```

### Nueva Tabla `documentRequests`

```typescript
{
  id: UUID,
  certificationId: FK → certifications,
  documentType: string,           // 'rut', 'factura', 'ficha_tecnica', etc.
  documentName: string,           // Nombre descriptivo
  description: string,            // Qué se requiere exactamente
  phase: string,                  // En qué fase se solicita
  isRequired: boolean,            // Obligatorio u opcional
  status: documentRequestStatusEnum,
  fileUrl: string,                // URL del archivo subido
  fileName: string,
  fileSize: integer,
  uploadedBy: FK → users,
  uploadedAt: timestamp,
  reviewedBy: FK → users,
  reviewedAt: timestamp,
  reviewNotes: text,              // Razón de aprobación/rechazo
  dueDate: timestamp,             // Fecha límite
  requestedBy: FK → users,
  requestedAt: timestamp,
  createdAt: timestamp,
  updatedAt: timestamp,
}
```

---

## 📦 Módulos Nuevos Creados

### 1. `server/document-requirements.ts`

Define qué documentos se solicitan en cada fase por módulo.

**Módulos configurados:**
- ✅ **REP**: 13 documentos en 5 fases
- ✅ **Packaging (Initial)**: 8 documentos en 3 fases
- ✅ **Packaging (Monthly)**: 3 documentos en 1 fase
- ✅ **CPS**: 5 documentos en 2 fases
- ✅ **ESG**: 5 documentos en 3 fases

**Funciones principales:**
```typescript
getDocumentRequirements(module, certificationType)
getDocumentRequirementsForPhase(module, phase, certificationType)
calculateDueDate(daysToComplete)
supportsMonthlyRenewal(module)
```

**Ejemplo - Documentos REP Fase Solicitud Inicial:**
```typescript
[
  {
    documentType: "rut",
    documentName: "Certificado de RUT vigente",
    description: "Certificado RUT del SII con fecha no mayor a 3 meses",
    phase: "solicitud_inicial",
    isRequired: true,
    daysToComplete: 7
  },
  {
    documentType: "constitucion_empresa",
    documentName: "Escritura de constitución de empresa",
    description: "Documento legal que acredita la constitución",
    phase: "solicitud_inicial",
    isRequired: true,
    daysToComplete: 7
  },
  // ... más documentos
]
```

### 2. `server/certification-flows.ts`

Define los flujos de certificación (fases) por módulo y tipo.

**Flujos configurados:**
- **REP Initial**: 10 fases (15-20 días)
- **Packaging Initial**: 8 fases (8-12 días)
- **Packaging Monthly Renewal**: 3 fases (3-5 días) ⭐
- **CPS Initial**: 5 fases (10-15 días)
- **ESG Initial**: 6 fases (15-20 días)

**Funciones principales:**
```typescript
getCertificationFlow(module, certificationType)
getNextPhase(module, currentPhase, certificationType)
calculateProgress(module, currentPhase, certificationType)
canCreateMonthlyRenewal(module, parentStatus, parentType)
```

**Ejemplo - Flujo Mensual Packaging:**
```typescript
{
  flowType: "monthly_renewal",
  module: "packaging",
  totalPhases: 3,
  estimatedDuration: "3-5 días",
  phases: [
    {
      phase: "renovacion_mensual",
      phaseName: "Renovación Mensual",
      description: "Proveedor envía reporte uso mes anterior",
      estimatedDays: 2,
      requiresDocuments: true,
    },
    {
      phase: "revision_rapida",
      phaseName: "Revisión Rápida",
      description: "Verificación de volúmenes y materiales",
      estimatedDays: 2,
      requiresEvaluation: true,
    },
    {
      phase: "renovacion_aprobada",
      phaseName: "Renovación Aprobada",
      description: "Certificado renovado por 1 mes",
      estimatedDays: 1,
    },
  ],
}
```

### 3. `server/services/documentService.ts`

Servicios para manejo de documentos.

**Funciones:**
```typescript
// Crear solicitudes automáticamente al avanzar de fase
createDocumentRequestsForPhase(certificationId, phase, module, certificationType, requestedBy)

// Obtener documentos de certificación
getDocumentRequestsByCertification(certificationId)

// Subir documento
uploadDocument(documentRequestId, fileUrl, fileName, fileSize, uploadedBy)

// Revisar documento (aprobar/rechazar)
reviewDocument(documentRequestId, status, reviewedBy, reviewNotes)

// Verificar si documentos de fase están completos
arePhaseDocumentsComplete(certificationId, phase)

// Estadísticas de documentos
getDocumentStatistics(certificationId)
```

### 4. `server/services/monthlyCertificationService.ts`

Servicios para certificaciones mensuales.

**Funciones:**
```typescript
// Crear renovación mensual
createMonthlyCertification(parentCertificationId, createdBy)

// Obtener renovaciones de certificación inicial
getMonthlyRenewals(parentCertificationId)

// Verificar si proveedor tiene certificación inicial aprobada
hasApprovedPackagingCertification(providerId)

// Verificar si puede crear renovación este mes
canCreateRenewalThisMonth(providerId)

// Aprobar renovación mensual
approveMonthlyRenewal(certificationId, approvedBy)

// Estadísticas de renovaciones
getMonthlyRenewalStats(providerId)
```

---

## 🔄 Flujo de Trabajo

### Flujo 1: Certificación Inicial de Embalajes

```
1. Proveedor solicita certificación inicial packaging
   ↓
2. Sistema crea certificación con type='initial'
   ↓
3. Al avanzar a fase "solicitud_inicial":
   → Sistema solicita automáticamente:
     - Certificado RUT
     - Acreditación REP vigente
   ↓
4. Proveedor sube documentos → status='uploaded'
   ↓
5. Evaluador revisa → status='approved' o 'rejected'
   ↓
6. Si rechazado → Proveedor re-sube
   ↓
7. Cuando todos los docs requeridos están aprobados:
   → Sistema permite avanzar a siguiente fase
   ↓
8. Fase "revision_documental":
   → Sistema solicita:
     - Ficha técnica embalaje
     - Análisis composición material
     - Certificado reciclabilidad
   ↓
9. ... proceso continúa por 8 fases ...
   ↓
10. Certificación APROBADA → status='activacion'
    → NFC tag asignado
    → Certificado generado
    → Válido por 12 meses
```

### Flujo 2: Renovación Mensual de Embalajes

```
REQUISITO: Tener certificación inicial aprobada

1. Proveedor solicita renovación mensual
   ↓
2. Sistema verifica:
   ✓ Módulo = packaging
   ✓ Tiene certificación inicial aprobada
   ✓ No ha creado renovación este mes
   ↓
3. Sistema crea certificación con:
   - type='monthly_renewal'
   - parentCertificationId → inicial
   - Copia NFC tag del padre
   ↓
4. Fase "renovacion_mensual":
   → Sistema solicita:
     - Reporte uso mensual (3 días)
     - Registro despachos del mes (3 días)
     - Novedades materiales (opcional)
   ↓
5. Proveedor sube documentos
   ↓
6. Fase "revision_rapida":
   → Evaluador verifica:
     - Volumen mensual < límite
     - Sin cambios en materiales
     - Cumplimiento metas reciclaje
   ↓
7. Fase "renovacion_aprobada":
   → status='renovacion_aprobada'
   → expiresAt = +1 mes
   → NFC tag activo
   → Certificado mensual generado
```

---

## 📊 Documentos por Módulo

### Módulo REP (Acreditación)

**Fase 1 - Solicitud Inicial** (3 docs):
- ✅ Certificado RUT vigente (requerido, 7 días)
- ✅ Escritura constitución empresa (requerido, 7 días)
- ✅ Poderes representante legal (requerido, 7 días)

**Fase 2 - Revisión Documental** (4 docs):
- ✅ Factura de pago (requerido, 3 días)
- ✅ Guía despacho tipo (requerido, 5 días)
- ✅ Catálogo productos (requerido, 5 días)
- ✅ Declaración peso anual (requerido, 3 días)

**Fase 3 - Evaluación Preliminar** (2 docs):
- ✅ Ficha técnica embalajes (requerido, 7 días)
- ⚪ Listado proveedores embalajes (opcional, 5 días)

**Fase 4 - Visita Terreno** (2 docs):
- ⚪ Plano instalaciones (opcional, 5 días)
- ⚪ Protocolo seguridad (opcional, 5 días)

**Fase 5 - Análisis Cumplimiento** (2 docs):
- ⚪ Certificado ISO 14001 (opcional, 3 días)
- ⚪ Reporte sustentabilidad (opcional, 5 días)

**Total REP: 13 documentos (8 requeridos, 5 opcionales)**

### Módulo Packaging - Inicial

**Fase 1 - Solicitud Inicial** (2 docs):
- ✅ Certificado RUT vigente (requerido, 5 días)
- ✅ Acreditación REP vigente (requerido, 1 día)

**Fase 2 - Revisión Documental** (3 docs):
- ✅ Ficha técnica embalaje (requerido, 5 días)
- ✅ Análisis composición material (requerido, 7 días)
- ✅ Certificado reciclabilidad (requerido, 7 días)

**Fase 3 - Evaluación Preliminar** (2 docs):
- ✅ Plano/esquema empaque (requerido, 5 días)
- ✅ Volumen mensual estimado (requerido, 3 días)

**Total Packaging Initial: 7 documentos (todos requeridos)**

### Módulo Packaging - Renovación Mensual ⭐

**Fase 1 - Renovación Mensual** (3 docs):
- ✅ Reporte uso mensual (requerido, 3 días)
- ✅ Registro despachos mes (requerido, 3 días)
- ⚪ Novedades materiales (opcional, 2 días)

**Total Packaging Monthly: 3 documentos (2 requeridos, 1 opcional)**

---

## 🔗 Integración con NFC

### Certificación Inicial Packaging

Al aprobar certificación inicial:
```typescript
1. Sistema genera NFC tag único:
   tagId: "SICREP-NFC-XXXXXXXXXXXXXXXX"

2. Asocia tag a certificación:
   certification.nfcTag = tagId

3. Crea registro en tabla nfcTags:
   {
     tagId,
     uid: UID físico del chip,
     entityType: 'certification',
     entityId: certification.id,
     data: encrypted payload,
     signature: crypto sign,
     active: true
   }
```

### Renovación Mensual Packaging

Al crear renovación mensual:
```typescript
1. Sistema copia NFC tag del padre:
   monthlyCert.nfcTag = parentCert.nfcTag

2. Mismo tag físico, nueva certificación

3. Al escanear NFC:
   → Sistema muestra certificación MÁS RECIENTE vigente
   → Si mensual expiró → muestra inicial
   → Si inicial expiró → muestra advertencia
```

---

## 📱 API Endpoints Necesarios

### Documentos

```typescript
// POST /api/certifications/:id/phase/advance
// Avanza a siguiente fase y crea solicitudes de documentos
{
  currentPhase: "solicitud_inicial",
  nextPhase: "revision_documental"
}

// GET /api/certifications/:id/documents
// Lista documentos solicitados
Response: DocumentRequest[]

// POST /api/documents/:id/upload
// Sube archivo
{
  fileUrl: "https://...",
  fileName: "rut.pdf",
  fileSize: 245678
}

// POST /api/documents/:id/review
// Revisa documento
{
  status: "approved" | "rejected",
  reviewNotes: "Documento correcto"
}

// GET /api/certifications/:id/documents/stats
// Estadísticas de documentos
Response: {
  total: 13,
  required: 8,
  approved: 5,
  pending: 3,
  completionPercentage: 62
}
```

### Certificaciones Mensuales

```typescript
// POST /api/certifications/monthly/create
// Crea renovación mensual
{
  parentCertificationId: "uuid-inicial"
}

// GET /api/certifications/:id/renewals
// Lista renovaciones mensuales
Response: Certification[]

// POST /api/certifications/:id/monthly/approve
// Aprueba renovación mensual
{}

// GET /api/providers/:id/monthly-stats
// Estadísticas renovaciones
Response: {
  total: 6,
  approved: 5,
  pending: 1,
  currentStreak: 5  // Meses consecutivos
}

// GET /api/providers/:id/can-renew
// Verifica si puede renovar este mes
Response: {
  canRenew: true,
  hasInitialApproved: true,
  alreadyRenewedThisMonth: false
}
```

---

## ✅ Checklist de Implementación Faltante

### Backend
- [ ] Agregar endpoints en `server/routes.ts`
- [ ] Middleware de upload de archivos (multer o S3)
- [ ] Notificaciones email cuando se solicita documento
- [ ] Recordatorios email de documentos vencidos
- [ ] Webhook para actualizar HubSpot

### Frontend
- [ ] Página "Mis Documentos" para proveedor
- [ ] Uploader de archivos con drag & drop
- [ ] Panel evaluador para revisar documentos
- [ ] Timeline visual de solicitud de documentos
- [ ] Botón "Crear Renovación Mensual" (solo packaging)
- [ ] Dashboard de renovaciones mensuales
- [ ] Badge mostrando racha de meses consecutivos

### Database
- [ ] Ejecutar migración: `npx drizzle-kit push`
- [ ] Verificar índices en tabla documentRequests
- [ ] Backfill: agregar module a certifications existentes

---

## 🎯 Casos de Uso

### Caso 1: Proveedor Nuevo - Certificación Inicial Packaging

```
Usuario: Proveedor
Objetivo: Obtener certificación de embalaje de cartón reciclado

1. Login → Dashboard
2. Click "Nueva Certificación"
3. Selecciona módulo: "Certificación de Embalajes"
4. Formulario básico + Submit
5. Sistema crea certificación type='initial'
6. Sistema solicita automáticamente 2 documentos:
   - RUT vigente
   - Acreditación REP
7. Proveedor ve lista "Documentos Pendientes"
8. Sube RUT.pdf → status='uploaded'
9. Sube Acreditacion_REP.pdf → status='uploaded'
10. Evaluador revisa ambos → status='approved'
11. Sistema avanza a fase 2 automáticamente
12. Sistema solicita 3 documentos más...
13. ... proceso continúa ...
14. Certificación APROBADA
15. NFC tag generado: SICREP-NFC-A1B2C3D4E5F6G7H8
16. Certificado PDF descargable
```

### Caso 2: Proveedor con Cert. Inicial - Renovación Mensual

```
Usuario: Proveedor (ya tiene inicial aprobada)
Objetivo: Renovar certificación para el mes actual

1. Dashboard → Sección "Mis Certificaciones"
2. Ve certificado inicial: "Vence en 8 meses"
3. Click "Crear Renovación Mensual"
4. Sistema verifica:
   ✓ Tiene inicial aprobada
   ✓ No renovó este mes
5. Sistema crea renovación type='monthly_renewal'
6. Sistema solicita 2 documentos:
   - Reporte uso mensual
   - Registro despachos
7. Proveedor sube Excel con reporte
8. Proveedor sube PDF con despachos
9. Evaluador revisa en 2 días → APRUEBA
10. Sistema aprueba renovación
11. expiresAt = +1 mes
12. NFC tag sigue activo (mismo del padre)
13. Certificado mensual PDF generado
14. Dashboard muestra: "Racha: 3 meses ✓"
```

---

## 📚 Próximos Pasos

1. **Migración de BD**: Ejecutar `npx drizzle-kit push`
2. **Crear Endpoints**: Implementar APIs en routes.ts
3. **Frontend**: Páginas de documentos y renovaciones
4. **Testing**: Tests unitarios de servicios
5. **Documentación**: Actualizar README con flujos

---

**Implementado por:** Claude Sonnet 4.5
**Fecha:** 09 Diciembre 2024
**Versión:** 1.0.0

# MANUAL DE FLUJOS Y PROCESOS - SICREP

## Índice
1. [Descripción General](#descripción-general)
2. [Flujo de Certificación REP](#flujo-de-certificación-rep)
3. [Flujo de Usuarios y Roles](#flujo-de-usuarios-y-roles)
4. [Flujo de NFC/QR](#flujo-de-nfcqr)
5. [Flujo de Despachos](#flujo-de-despachos)
6. [Flujo de ESG](#flujo-de-esg)
7. [Flujo de RFID](#flujo-de-rfid)
8. [Procesos de Email](#procesos-de-email)
9. [Casos de Uso Principales](#casos-de-uso-principales)

---

## Descripción General

Este manual documenta los flujos operacionales principales de SICREP. Cada flujo describe:
- **Actores**: Roles involucrados
- **Pasos**: Secuencia de acciones
- **Estados**: Cambios de estado en el sistema
- **Datos**: Información registrada
- **Validaciones**: Reglas de negocio

---

## Flujo de Certificación REP

### Resumen
Proceso de 10 fases desde solicitud inicial hasta certificación y monitoreo continuo.

### Fase 1: Solicitud Inicial

**Actores**: Proveedor, Admin

**Pasos**:
1. Proveedor completa formulario de solicitud en web pública
2. Sistema genera código único: `CPS-CL-2025-XXXXXX`
3. Registra en tabla `certificationRequests`
4. Admin recibe notificación por email

**Datos Registrados**:
```javascript
{
  id: UUID,
  code: "CPS-CL-2025-000001",
  providerId: UUID,
  status: "pending",
  certificationData: {
    materials: ["HDPE", "Cartón"],
    totalWeight: 245.50,
    descriptions: "Embalajes para minería"
  },
  documentsRequired: [
    "registro_comercial",
    "autorizacion_medioambiental",
    "certificado_empresa"
  ]
}
```

**Estado Base de Datos**:
- Tabla `certificationRequests`: estado = `pending`
- Tabla `requestDocuments`: registra documentos anexados
- Tabla `activityLog`: "Nueva solicitud recibida"

### Fase 2: Revisión Documental

**Actores**: Evaluador

**Pasos**:
1. Evaluador accede a `Solicitudes` (ruta: `/admin/solicitudes`)
2. Revisa documentos anexados
3. Valida completitud según checklist:
   - Registro comercial válido
   - Autorización ambiental
   - Certificado de empresa
4. Si completo: avanza a Evaluación Preliminar
5. Si incompleto: solicita correcciones

**Validaciones**:
```javascript
const documentChecklist = {
  registro_comercial: { required: true, status: "pending" },
  autorizacion_medioambiental: { required: true, status: "pending" },
  certificado_empresa: { required: true, status: "pending" },
  plan_manejo: { required: false, status: "pending" }
};

// Solo avanza si todos required = "approved"
canAdvance = documentChecklist
  .filter(d => d.required)
  .every(d => d.status === "approved");
```

**Email Generado**:
- Si incompleto: "Documentación Incompleta - Requiere Ajustes"
- Si aprobado: "Certificación Aprobada - Fase 2"

**Estado BD**:
- Tabla `certifications`: phase = 2, status = "revision_documental"
- Tabla `workflowHistory`: evento = "doccheck_complete"

### Fase 3: Evaluación Preliminar

**Actores**: Evaluador, Auditor

**Pasos**:
1. Evaluador realiza evaluación técnica inicial
2. Revisa: materiales, pesos, procesos
3. Calcula capacidad según Ley 20.920
   - Si < 300kg: "proveedor pequeño"
   - Si ≥ 300kg: derivar a comité
4. Crea reporte de evaluación (PDF)
5. Auditor revisa y aprueba o rechaza

**Cálculos**:
```javascript
// Capacidad anual en kg
const capacity = {
  papel_carton: 85.5,
  plasticos: 95.2,
  vidrio: 0,
  metales: 64.8,
  madera: 0
};

const totalCapacity = Object.values(capacity).reduce((a, b) => a + b, 0);
// 245.5 kg < 300kg → PEQUEÑO PROVEEDOR

const recyclabilityScore = (85.5 * 95 + 95.2 * 88 + 64.8 * 90) / totalCapacity;
// = 91.2% (promedio ponderado)
```

**Documento Generado**:
- PDF: "Evaluación Preliminar - Proveedor XYZ"
- Contiene: análisis técnico, recomendaciones, firma digital

**Estado BD**:
- Tabla `certifications`: phase = 3, status = "evaluacion_preliminar"
- Tabla `esgMetrics`: registra datos ambientales iniciales

### Fase 4: Visita Terreno

**Actores**: Inspector, Supervisor

**Pasos**:
1. Inspector agenda visita con proveedor
2. Realiza inspección in-situ
3. Fotografía instalaciones
4. Registra GPS de ubicación
5. Descarga documento de visita: `RUT-FECHA-inspeccion.pdf`
6. Supervisor valida reporte

**Datos Capturados**:
```javascript
{
  visitDate: "2025-11-24",
  inspector: "inspector1",
  supervisor: "supervisor1",
  location: { latitude: -23.645235, longitude: -70.399992 },
  findings: {
    installationsCompliant: true,
    storageAdequate: true,
    safetyEquipment: true,
    issues: []
  },
  photos: [ "photo1.jpg", "photo2.jpg", "photo3.jpg" ],
  estimatedCapacity: 245.5,
  notes: "Instalaciones en buen estado, proceso optimizado"
}
```

**Validaciones**:
```javascript
const isCompliant = 
  findings.installationsCompliant &&
  findings.storageAdequate &&
  findings.safetyEquipment &&
  findings.issues.length === 0;
  
if (!isCompliant) {
  status = "rejected";
  reason = "No cumple requisitos mínimos";
}
```

**Estado BD**:
- Tabla `certifications`: phase = 4, status = "visita_terreno"
- Tabla `nfcValidations`: registra coordenadas de visita
- Tabla `activityLog`: "Visita terreno completada"

### Fase 5: Análisis de Cumplimiento

**Actores**: Auditor, Técnico

**Pasos**:
1. Auditor revisa todos datos capturados
2. Compara contra Ley 20.920
3. Valida:
   - Materiales permitidos
   - Pesos y totales
   - Procesos de manejo
   - Trazabilidad NFC/QR
4. Genera checklist de cumplimiento
5. Calcula score de cumplimiento (0-100%)

**Checklist de Cumplimiento**:
```javascript
const complianceChecklist = {
  materiales_permitidos: { weight: 20, status: "compliant" },      // 20%
  trazabilidad_nfc: { weight: 25, status: "compliant" },           // 25%
  embalaje_adecuado: { weight: 20, status: "compliant" },          // 20%
  documentacion_completa: { weight: 15, status: "compliant" },     // 15%
  estabilidad_ambiental: { weight: 20, status: "non_compliant" }   // 20%
};

const score = Object.values(complianceChecklist)
  .filter(c => c.status === "compliant")
  .reduce((sum, c) => sum + c.weight, 0);
// score = 80/100

const status = score >= 80 ? "approved" : "rejected";
```

**Estado BD**:
- Tabla `certifications`: phase = 5, status = "analisis_cumplimiento"
- Tabla `esgMetrics`: actualiza puntuación ambiental

### Fase 6: Dictamen Técnico

**Actores**: Técnico especialista

**Pasos**:
1. Técnico revisa análisis de cumplimiento
2. Emite dictamen técnico independiente
3. Puede:
   - Aprobar (recomenda certificación)
   - Rechazar (falta subsanar)
   - Condicional (aprueba con condiciones)
4. Genera documento técnico (PDF)

**Opciones de Dictamen**:
```javascript
const dictamen = {
  decision: "aprobado", // "aprobado", "rechazado", "condicional"
  razon: "Cumple con todos los requisitos de Ley 20.920",
  condiciones: [],
  firma: "digital",
  fecha: "2025-11-24"
};

// Si condicional:
dictamen.condiciones = [
  "Instalar sistema de pesaje electrónico dentro de 30 días",
  "Capacitación al personal en manejo NFC/QR",
  "Auditoria de seguimiento en 60 días"
];
```

**Estado BD**:
- Tabla `certifications`: 
  - phase = 6, status = "dictamen_tecnico"
  - decision = "condicional"
  - conditions = [...array de condiciones]

### Fase 7: Aprobación Comité

**Actores**: Comité (3-5 miembros), Coordinador

**Pasos**:
1. Coordinador presenta caso ante Comité
2. Cada miembro revisa y vota:
   - Sí (aprueba)
   - No (rechaza)
   - Abstención
3. Requiere mayoría simple (>50%) para pasar
4. Si rechazado: notifica a proveedor con razones
5. Si aprobado: genera acta de comité

**Votación**:
```javascript
const voto = {
  comite_member_1: "si",      // 33%
  comite_member_2: "si",      // 33%
  comite_member_3: "abstain"  // 33%
};

const votos_si = Object.values(voto).filter(v => v === "si").length; // 2
const quorum_ok = votos_si >= Math.ceil(voto.length / 2);           // true

status = quorum_ok ? "approved_by_comite" : "rejected_by_comite";
```

**Email Generado**:
```
Asunto: Resolución Comité - Certificación CPS-CL-2025-000001
Cuerpo:
  El Comité ha APROBADO la certificación.
  Acta adjunta: acta_comite_20251124.pdf
  Próximo paso: Emisión de certificado
```

**Estado BD**:
- Tabla `certifications`: 
  - phase = 7, status = "aprobacion_comite"
  - comiteApprovedAt = NOW()
  - comiteNotes = "Acta de votación"

### Fase 8: Emisión de Certificado

**Actores**: Admin, Sistema

**Pasos**:
1. Sistema genera certificado oficial (PDF)
2. Incluye datos:
   - Código: `CERT-CL-2025-XXXXXX`
   - RUT del proveedor
   - Materiales certificados
   - Rango de capacidad
   - Vigencia: 3 años
   - QR para verificación
   - Firma digital
3. Almacena en BD
4. Crea registro de emisión

**Certificado PDF**:
```
═══════════════════════════════════════════════════════════════
    CERTIFICADO DE RESPONSABILIDAD EXTENDIDA DEL PRODUCTOR
    Ley Nº 20.920, que Regula la Gestión de Residuos
═══════════════════════════════════════════════════════════════

CÓDIGO: CERT-CL-2025-000001
PROVEEDOR: Envases del Norte S.A.
RUT: 76.543.210-K

MATERIALES AUTORIZADOS:
  • Papel y Cartón (85.5 kg/año)
  • Plásticos (95.2 kg/año)
  • Metales (64.8 kg/año)
CAPACIDAD TOTAL: 245.5 kg/año (< 300kg - PEQUEÑO PROVEEDOR)

VIGENCIA:
  Válido desde: 2025-11-24
  Vence el: 2028-11-24

QR VERIFICACIÓN: [QR_CODE]

Firmado digitalmente por el Sistema SICREP
═══════════════════════════════════════════════════════════════
```

**Estado BD**:
- Tabla `certifications`:
  - phase = 8, status = "emision_certificado"
  - certificateCode = "CERT-CL-2025-000001"
  - certificateDate = NOW()
  - expirationDate = NOW() + 3 años
- Tabla `nfcTags`: genera tag para certificado

### Fase 9: Publicación

**Actores**: Admin, Directorio Público

**Pasos**:
1. Admin publica certificación en directorio público
2. Aparece en: `/providers-directory`
3. Público puede consultar:
   - Nombre proveedor
   - Materiales autorizados
   - Capacidad
   - Código de verificación
4. Generar registro de publicación

**Datos Publicados**:
```javascript
{
  providerName: "Envases del Norte S.A.",
  rut: "76.543.210-K",
  materials: ["Papel y Cartón", "Plásticos", "Metales"],
  capacity: 245.5,
  certificateCode: "CERT-CL-2025-000001",
  validFrom: "2025-11-24",
  validUntil: "2028-11-24",
  verificationQR: "qr_code_url",
  published: true
}
```

**Estado BD**:
- Tabla `certifications`: 
  - phase = 9, status = "publicacion"
  - publishedAt = NOW()

### Fase 10: Monitoreo Continuo

**Actores**: Inspector, Auditor

**Pasos**:
1. Sistema agenda auditorías periódicas (anual)
2. Inspector realiza seguimiento
3. Registra:
   - Cumplimiento de condiciones
   - Cambios en procesos
   - Nuevos materiales
   - Variación de capacidad
4. Auditor revisa reporte
5. Si todo OK: mantiene certificación
6. Si hay problemas: activa proceso de corrección

**Auditoría de Seguimiento**:
```javascript
const auditoriaSeguimiento = {
  fecha: "2026-11-24",
  tipo: "annual_monitoring",
  inspector: "inspector1",
  findings: {
    conditionsMet: ["condición 1", "condición 2"],
    conditionsNotMet: [],
    newIssues: [],
    improvements: "Sistema NFC totalmente operativo"
  },
  recommendation: "mantener_certificacion",
  nextAudit: "2027-11-24"
};
```

**Estado BD**:
- Tabla `certifications`: phase = 10, status = "monitoreo_continuo"
- Tabla `workflowHistory`: registra cada auditoría

### Transiciones de Estado

```
draft 
  ↓ (Enviar solicitud)
solicitud_inicial 
  ↓ (Admin aprueba)
revision_documental 
  ↓ (Docs completas)
evaluacion_preliminar 
  ↓ (Evaluación OK)
visita_terreno 
  ↓ (Inspección OK)
analisis_cumplimiento 
  ↓ (Cumple)
dictamen_tecnico 
  ↓ (Dictamen positivo)
aprobacion_comite 
  ↓ (Comité aprueba)
emision_certificado 
  ↓ (Cert generado)
publicacion 
  ↓ (Publicado)
monitoreo_continuo ← [ESTADO FINAL, bucle anual]
```

**Estados Alternativos (Rechazo)**:

En cualquier fase, puede rejecharse → `status = "rechazado"`

```javascript
function rechazarCertificacion(certificacionId, razonRechazo) {
  const cert = await storage.updateCertification(certificacionId, {
    status: "rechazado",
    phaseRejected: cert.currentPhase,
    rejectionReason: razonRechazo,
    rejectionDate: new Date()
  });
  
  // Email a proveedor
  await sendEmail({
    to: cert.provider.email,
    subject: `Certificación Rechazada - ${cert.code}`,
    template: "certification_rejected",
    data: { razonRechazo, contacto: "support@sicrep.cl" }
  });
}
```

---

## Flujo de Usuarios y Roles

### Crear Usuario (Admin)

**Ruta**: `/user-management` → "Crear Usuario"

**Pasos**:
1. Admin accede a gestión de usuarios
2. Completa formulario:
   - Nombre completo
   - Email
   - RUT
   - Nombre usuario
   - Contraseña (mín 6 caracteres)
   - Rol
   - Empresa (opcional)
3. Sistema valida:
   - Email único
   - Username único
   - Email válido
   - Contraseña segura
4. Hasha contraseña con bcrypt
5. Asigna paneles según rol:
   - Si admin: TODOS los 21 paneles
   - Si otro rol: según DEFAULT_PANELS_BY_ROLE
6. Crea registro en BD

**Datos Guardados**:
```javascript
{
  id: UUID,
  username: "evaluador1",
  email: "evaluador@sicrep.cl",
  password: "$2b$10$...", // hashed
  fullName: "María Evaluadora",
  rut: "18.123.456-7",
  role: "evaluador",
  active: true,
  customPanels: ['dashboard', 'certifications', 'cps', 'procedimientos'],
  createdAt: NOW()
}
```

**Email de Bienvenida**:
```
Asunto: Tu cuenta SICREP ha sido creada
Cuerpo:
  Bienvenido a SICREP
  Tu usuario: evaluador1
  Contraseña: [temporal]
  Acceso: https://sicrep.cl/login
  
  IMPORTANTE: Cambia tu contraseña en tu primer acceso
```

### Login

**Ruta**: `/login`

**Pasos**:
1. Usuario ingresa username y password
2. Sistema valida credenciales:
   ```javascript
   const user = await storage.getUserByUsername(username);
   const passwordValid = await bcrypt.compare(password, user.password);
   ```
3. Si inválidas: error "Usuario o contraseña incorrectos"
4. Si válidas:
   - Crea sesión
   - Guarda en req.session.user
   - Redirige a dashboard específico de rol
5. Si 5 intentos fallidos en 15 min: cuenta bloqueada temporalmente

**Validaciones**:
```javascript
// Rate limiting
const attempts = await redis.get(`login:${username}`);
if (attempts >= 5) {
  return res.status(429).json({ 
    message: "Cuenta bloqueada temporalmente" 
  });
}

// Password check
if (!passwordValid) {
  await redis.incr(`login:${username}`);
  await redis.expire(`login:${username}`, 15 * 60);
  return res.status(401).json({ message: "Credenciales inválidas" });
}

// Success
req.session.user = {
  id: user.id,
  username: user.username,
  email: user.email,
  role: user.role,
  customPanels: user.customPanels
};
```

### Acceso a Paneles

**Lógica**:
```javascript
// client/src/lib/auth.tsx
function getUserPanels(user) {
  // Si tiene paneles personalizados, usa esos
  if (user.customPanels && user.customPanels.length > 0) {
    return user.customPanels;
  }
  // Si no, usa los paneles por defecto del rol
  return DEFAULT_PANELS_BY_ROLE[user.role] || ['dashboard'];
}

// En componente
const visiblePanels = getUserPanels(authUser);
const canAccessPanel = visiblePanels.includes(panelId);
```

### Dashboard Específico por Rol

**Mapeo**:
| Rol | Dashboard | URL |
|-----|-----------|-----|
| admin | AdminDashboard | /dashboard/admin |
| gerente_general | GerenteGeneralDashboard | /dashboard/gerente-general |
| evaluador | EvaluadorDashboard | /dashboard/evaluador |
| auditor | AuditorDashboard | /dashboard/auditor |
| inspector | InspectorDashboard | /dashboard/inspector |
| ... | ... | ... |

Cada dashboard muestra datos relevantes al rol.

---

## Flujo de NFC/QR

### Generar NFC Tag

**Cuándo**: Al crear certificación

**Proceso**:
```javascript
// server/core/nfc/generator.ts
const generateNFCTag = (entityId, entityType) => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 9);
  const uid = `NFC-${entityType}-${entityId}-${timestamp}`;
  
  return {
    tagId: uid,
    entityType: entityType,  // "certification", "shipment"
    entityId: entityId,
    scanCount: 0,
    lastScanned: null,
    status: "disponible"
  };
};

// Crear tag
const nfcTag = await storage.createNFCTag(generateNFCTag(certId, "certification"));

// Registrar en BD
await storage.createNFCTag(nfcTag);
```

**Datos Guardados**:
```javascript
{
  id: UUID,
  tagId: "NFC-certification-cert-abc123-1a2b3c4d",
  entityType: "certification",
  entityId: "cert-id-123",
  scanCount: 0,
  lastScanned: null,
  status: "disponible",
  createdAt: NOW()
}
```

### Generar Código QR

**Para**: Certificado, Despacho, Pasaporte Digital

**Proceso**:
```javascript
// server/routes.ts - Endpoint GET /api/certificates/:id/qr
const generateQRCode = async (certificateCode) => {
  const data = `https://sicrep.cl/verify/${certificateCode}`;
  const qrImage = await QRCode.toBuffer(data, {
    errorCorrectionLevel: 'H',
    width: 200
  });
  return qrImage;
};

// Retorna imagen PNG
res.set('Content-Type', 'image/png');
res.send(qrImage);
```

### Validar NFC/QR (Público)

**Ruta**: `/validate-nfc` y `/validate/:qrCode`

**Pasos**:
1. Usuario ingresa código NFC o escanea QR
2. Sistema busca tag en BD
3. Si encontrado:
   - Muestra datos del certificado
   - Captura GPS si permite
   - Registra escaneo en nfcValidations
   - Incrementa scanCount
   - Actualiza lastScanned
4. Si no encontrado: "Código no válido"

**Registro de Escaneo**:
```javascript
const validateAndRegisterScan = async (tagId, metadata) => {
  // Buscar tag
  const tag = await storage.getNFCTagByTagId(tagId);
  if (!tag) throw new Error("Tag no válido");
  
  // Registrar escaneo
  const validation = {
    id: UUID,
    tagId: tag.tagId,
    validationType: "scan",
    location: metadata.location,
    latitude: metadata.latitude,
    longitude: metadata.longitude,
    scannedBy: currentUser?.id || null,
    scannerName: metadata.scannerName || "Anónimo",
    isValid: true,
    metadata: JSON.stringify(metadata),
    createdAt: NOW()
  };
  
  await storage.createNFCValidation(validation);
  
  // Actualizar tag
  await storage.updateNFCTag(tag.id, {
    scanCount: tag.scanCount + 1,
    lastScanned: NOW()
  });
  
  return validation;
};
```

### Tracking de Escaneos

**Ruta**: `/nfc-track` (Usuarios autenticados)

**Pasos**:
1. Usuario accede a historial de escaneos
2. Filtros disponibles:
   - Por fecha
   - Por ubicación
   - Por código
3. Lista muestra:
   - Código del tag
   - Certificado asociado
   - Ubicación (GPS)
   - Usuario que escaneó
   - Hora del escaneo
   - Validez

**Query**:
```javascript
const getEscaneos = async (filters) => {
  let query = db.select().from(nfcValidations);
  
  if (filters.tagId) {
    query = query.where(eq(nfcValidations.tagId, filters.tagId));
  }
  if (filters.startDate) {
    query = query.where(gte(nfcValidations.createdAt, filters.startDate));
  }
  if (filters.endDate) {
    query = query.where(lte(nfcValidations.createdAt, filters.endDate));
  }
  
  return await query.orderBy(desc(nfcValidations.createdAt));
};
```

---

## Flujo de Despachos

### Crear Despacho

**Actores**: Proveedor

**Ruta**: `/shipments` → "Nuevo Despacho"

**Pasos**:
1. Proveedor selecciona certificación válida
2. Completa datos:
   - Descripción de carga
   - Peso total (kg)
   - Fecha de despacho
   - Destino
3. Sistema genera código: `SHIP-CL-2025-XXXXXX`
4. Genera QR del despacho
5. Crea tabla packagingComponents (detalles de embalajes)
6. Estado: `draft`

**Datos**:
```javascript
{
  id: UUID,
  code: "SHIP-CL-2025-000042",
  providerId: UUID,
  certificationId: UUID,
  qrCode: "data:image/png;base64,...",
  totalWeight: 125.5,
  destination: "Minería Las Tres - Atacama",
  status: "draft",
  notes: "Embalajes para material refractario",
  createdAt: NOW()
}
```

### Validar Despacho

**Pasos**:
1. Proveedor completa detalles de componentes
2. Para cada embalaje: tipo, cantidad, peso
3. Sistema suma pesos y compara con capacidad:
   ```javascript
   const totalComponentsWeight = components
     .reduce((sum, comp) => sum + (comp.weight * comp.quantity), 0);
   
   const provider = await storage.getProvider(providerId);
   const isValid = totalComponentsWeight <= provider.maxCapacity;
   
   if (!isValid) {
     throw new Error("Excede capacidad certificada");
   }
   ```
4. Si válido: estado = `certified`

### Despachar

**Pasos**:
1. Proveedor confirma despacho
2. Estado: `in_transit`
3. Email a cliente minería con:
   - Código de despacho
   - QR
   - Detalles de carga
4. Genera tag NFC para despacho

**Email a Cliente**:
```
Asunto: Despacho Certificado - SHIP-CL-2025-000042

Cuerpo:
  Despacho Confirmado
  Código: SHIP-CL-2025-000042
  Proveedor: Envases del Norte S.A.
  Peso: 125.5 kg
  
  Puede validar el despacho en:
  https://sicrep.cl/validate/SHIP-CL-2025-000042
  
  QR adjunto: [QR_IMAGE]
```

### Validar Despacho (Cliente)

**Ruta**: `/validate/:qrCode`

**Pasos**:
1. Cliente escanea QR del despacho
2. Sistema valida:
   - Código válido
   - Proveedor certificado
   - Componentes dentro de capacidad
3. Muestra:
   - Proveedor
   - Certificación vigente
   - Componentes
   - Fecha de emisión
   - Ubicación de despacho

**Respuesta**:
```json
{
  "shipmentCode": "SHIP-CL-2025-000042",
  "provider": {
    "name": "Envases del Norte S.A.",
    "rut": "76.543.210-K",
    "certificationType": "CERT-CL-2025-000001"
  },
  "components": [
    { "material": "HDPE", "quantity": 50, "weight": 42.5 },
    { "material": "Cartón", "quantity": 120, "weight": 83.0 }
  ],
  "totalWeight": 125.5,
  "validFrom": "2025-11-24",
  "validUntil": "2028-11-24",
  "isValid": true
}
```

### Entregar Despacho

**Pasos**:
1. Cliente confirma entrega
2. Estado: `delivered`
3. Registra fecha de entrega
4. Email de confirmación a proveedor

---

## Flujo de ESG

### Capturar Datos ESG

**Cuándo**: Durante evaluación preliminar y auditoría

**Datos Capturados**:
```javascript
{
  certificacionId: UUID,
  carbonFootprint: {
    manufacturing: 120.5,  // kg CO2
    transportation: 45.2,
    total: 165.7
  },
  waterUsage: 450.3,        // litros
  wasteManagement: {
    hazardous: 0,
    recyclable: 98.5,       // %
    landFill: 1.5
  },
  materialOrigin: {
    recycled: 45,           // %
    virgin: 55
  },
  copperMark: {
    score: 8.5,             // 0-10
    category: "Muy Responsable"
  }
}
```

### Calcular Métricas ESG

**Fórmula**:
```javascript
const calculateESGMetrics = (data) => {
  // 1. Huella de Carbono (normalizado)
  const carbonScore = 100 - (data.carbonFootprint.total / 500) * 100;  // 0-100
  
  // 2. Gestión de Agua
  const waterScore = 100 - (data.waterUsage / 1000) * 100;             // 0-100
  
  // 3. Gestión de Residuos
  const wasteScore = data.wasteManagement.recyclable * 2;              // 0-100
  
  // 4. Materiales Reciclados
  const materialScore = data.materialOrigin.recycled * 2;              // 0-100
  
  // 5. Copper Mark
  const copperScore = data.copperMark.score * 10;                      // 0-100
  
  // Promedio ponderado
  const ESGScore = (
    carbonScore * 0.2 +
    waterScore * 0.15 +
    wasteScore * 0.25 +
    materialScore * 0.20 +
    copperScore * 0.20
  );
  
  return {
    totalScore: Math.round(ESGScore),
    category: ESGScore >= 80 ? "Excelente" : 
              ESGScore >= 60 ? "Bueno" : 
              ESGScore >= 40 ? "Aceptable" : "Requiere Mejora"
  };
};
```

### Dashboard ESG

**Ruta**: `/esg`

**Muestra**:
- Score ESG total (0-100)
- Categoría
- Comparación con industria
- Recomendaciones de mejora
- Historial de evolución (gráfico)

---

## Flujo de RFID

### Crear Dispositivo RFID

**Actores**: Técnico RFID, Admin

**Ruta**: `/rfid-devices` → "Nuevo Dispositivo"

**Pasos**:
1. Ingresa datos:
   - Número de serie
   - Tipo (reader, writer, handheld, fixed, mobile)
   - Ubicación/Empresa
   - Calibración
2. Asigna a técnico responsable
3. Sistema registra dispositivo

**Tipos Disponibles**:
```javascript
{
  "reader": "Lector NFC/RFID",
  "writer": "Escritor NFC/RFID",
  "handheld": "Dispositivo portátil",
  "fixed": "Estación fija",
  "mobile": "Móvil de seguimiento"
}
```

**Estados Operacionales**:
```javascript
{
  "active": "Operativo",
  "inactive": "No operativo",
  "maintenance": "En mantenimiento",
  "testing": "En prueba",
  "archived": "Archivado"
}
```

### Registrar Uso de Dispositivo

**Pasos**:
1. Técnico escanea con dispositivo RFID
2. Sistema crea log:
   ```javascript
   {
     deviceId: UUID,
     timestamp: NOW(),
     action: "scan",      // scan, read, write, calibrate
     success: true,
     metadata: {
       tagId: "NFC-...",
       readValue: "cert-data",
       duration: 250      // ms
     }
   }
   ```
3. Almacena en tabla rfidDeviceLogs

### Dashboard RFID

**Ruta**: `/rfid-devices`

**Métricas Mostradas**:
- Total dispositivos: 12
- Activos: 10
- En mantenimiento: 1
- Archivados: 1
- Último uso: [timestamp]
- Escaneos hoy: 256
- Tasa de éxito: 99.8%

---

## Procesos de Email

### Plantillas de Email

#### 1. Bienvenida
```
Para: Usuario nuevo
Asunto: Bienvenido a SICREP

Contenido:
- Usuario/contraseña
- Link de login
- Instrucciones iniciales
```

#### 2. Solicitud de Certificación Recibida
```
Para: Admin
Asunto: Nueva Solicitud de Certificación - {PROVEEDOR}

Contenido:
- Datos del proveedor
- Código de solicitud
- Link para revisar
```

#### 3. Estado de Solicitud
```
Para: Proveedor
Asunto: Estado de tu Solicitud - {CÓDIGO}

Contenido:
- Fase actual
- Próximo paso
- Documentos requeridos (si aplica)
- Link para seguimiento
```

#### 4. Certificación Aprobada
```
Para: Proveedor
Asunto: ¡Certificación Aprobada! - {CÓDIGO}

Contenido:
- Felicitación
- Código de certificado
- Materiales autorizados
- Vigencia
- Link a directorio público
- Certificado adjunto (PDF)
```

#### 5. Certificación Rechazada
```
Para: Proveedor
Asunto: Certificación Rechazada - {CÓDIGO}

Contenido:
- Motivo del rechazo
- Punto de contacto
- Opciones de re-aplicación
- Link para mas información
```

#### 6. Despacho Confirmado
```
Para: Cliente Minería
Asunto: Despacho Certificado - {CÓDIGO}

Contenido:
- Datos del despacho
- QR para validación
- Link de verificación
- Contacto del proveedor
- QR adjunto
```

### Configuración SMTP

**Opciones**:
1. **Gmail** (recomendado)
2. **Ethereal** (prueba)
3. **Resend** (producción)

**Activar Email**:
```bash
# Guardar en .env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=tu-email@gmail.com
SMTP_PASS=tu-app-password
FROM_EMAIL=noreply@sicrep.cl
```

---

## Casos de Uso Principales

### UC1: Proveedor Solicita Certificación

**Actor Principal**: Proveedor

**Precondiciones**:
- Proveedor registrado en BD
- Maneja < 300kg/año

**Pasos**:
1. Accede a `/solicitar-certificacion`
2. Completa formulario multipasos
3. Adjunta documentos requeridos
4. Envía solicitud
5. Recibe email de confirmación
6. Admin recibe notificación

**Resultado**: Solicitud en BD, fase 1 iniciada

---

### UC2: Evaluador Revisa Certificación

**Actor Principal**: Evaluador

**Precondiciones**:
- Solicitud pendiente en fase de revisión
- Evaluador autenticado

**Pasos**:
1. Accede a `/admin/solicitudes`
2. Abre solicitud
3. Revisa documentos
4. Valida checklist
5. Si incompleto: solicita ajustes
6. Si completo: aprueba y avanza fase

**Resultado**: Fase avanzada, próxima revisión iniciada

---

### UC3: Cliente Valida Despacho

**Actor Principal**: Cliente Minería

**Precondiciones**:
- Despacho emitido con código QR
- Cliente accede a web pública

**Pasos**:
1. Accede a `/validate/:qrCode`
2. Sistema decodifica QR
3. Muestra datos de certificación y despacho
4. Valida que proveedor esté certificado
5. Verifica que materiales estén dentro de capacidad
6. Muestra resultado (válido/inválido)

**Resultado**: Registro de validación, auditoría completa

---

### UC4: Inspector Realiza Visita Terreno

**Actor Principal**: Inspector

**Precondiciones**:
- Certificación en fase 4
- Inspector autenticado

**Pasos**:
1. Accede a `/certifications`
2. Abre certificación asignada
3. Completa formulario de visita
4. Captura fotografías
5. Registra GPS de ubicación
6. Crea reporte PDF
7. Envía para validación a supervisor

**Resultado**: Visita terreno documentada, supervisor notificado

---

### UC5: Técnico RFID Escanea Tags

**Actor Principal**: Técnico RFID

**Precondiciones**:
- Dispositivo RFID configurado
- Tags NFC presentes en instalación
- Técnico autenticado

**Pasos**:
1. Accede a `/rfid-devices`
2. Selecciona dispositivo
3. Escanea tags con dispositivo físico
4. Sistema registra automáticamente:
   - Tag ID
   - Timestamp
   - Ubicación (GPS si aplica)
   - Dispositivo usado
5. Genera reporte de escaneo

**Resultado**: Log de escaneos, métricas actualizadas

---

**Última actualización**: 2025-11-24
**Versión**: 1.0.0

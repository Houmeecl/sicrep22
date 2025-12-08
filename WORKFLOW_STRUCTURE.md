# SICREP - Flujos de Trabajo y Estructura

## Sistema de Flujos

```
┌─────────────────────────────────────────────────────────────────────┐
│                        SICREP PLATFORM                               │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────┐   ┌──────────────┐   ┌──────────────┐            │
│  │ ACREDITACION │   │SOSTENIBILIDAD│   │  MONITOREO   │            │
│  │     REP      │   │     ESG      │   │   SISTEMA    │            │
│  └──────┬───────┘   └──────┬───────┘   └──────┬───────┘            │
│         │                  │                  │                     │
│         ▼                  ▼                  ▼                     │
│  ┌──────────────────────────────────────────────────────┐          │
│  │              MOTOR DE CERTIFICACION                   │          │
│  │         (certification-workflow.ts)                   │          │
│  └──────────────────────────────────────────────────────┘          │
│                            │                                        │
│         ┌──────────────────┼──────────────────┐                    │
│         ▼                  ▼                  ▼                    │
│  ┌────────────┐    ┌────────────┐    ┌────────────┐               │
│  │   PDFs     │    │ BLOCKCHAIN │    │INTEGRACIONES│               │
│  │ (8 tipos)  │    │  (Polygon) │    │  (HubSpot)  │               │
│  └────────────┘    └────────────┘    └────────────┘               │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 1. FLUJO DE ACREDITACION REP (10 Fases)

```
┌─────────────────────────────────────────────────────────────────────┐
│                    WORKFLOW DE 10 FASES                              │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  FASE 1: SOLICITUD INICIAL                                          │
│  ├─ Proveedor completa formulario                                   │
│  ├─ Validacion RUT/DNI automatica                                   │
│  ├─ Generacion codigo: SICREP-CERT-YYYY-XXXXX                       │
│  └─ Estado: "solicitud_recibida"                                    │
│                         │                                            │
│                         ▼                                            │
│  FASE 2: PAGO PENDIENTE                                             │
│  ├─ Generacion factura                                              │
│  ├─ Notificacion email (Resend)                                     │
│  ├─ Registro en HubSpot (Deal)                                      │
│  └─ Estado: "pago_pendiente"                                        │
│                         │                                            │
│                         ▼                                            │
│  FASE 3: REVISION DOCUMENTAL                                        │
│  ├─ Evaluador asignado automaticamente                              │
│  ├─ Checklist de documentos Ley 20.920                              │
│  ├─ Validacion de empaque (<300kg)                                  │
│  └─ Estado: "revision_documental"                                   │
│                         │                                            │
│                         ▼                                            │
│  FASE 4: EVALUACION PRELIMINAR                                      │
│  ├─ Analisis de riesgos                                             │
│  ├─ Verificacion codigos empaque (13 tipos)                         │
│  ├─ Score preliminar ESG                                            │
│  └─ Estado: "evaluacion_preliminar"                                 │
│                         │                                            │
│                         ▼                                            │
│  FASE 5: VISITA TERRENO                                             │
│  ├─ Agendamiento Google Calendar                                    │
│  ├─ Inspeccion in-situ                                              │
│  ├─ Fotos y evidencia                                               │
│  └─ Estado: "visita_terreno"                                        │
│                         │                                            │
│                         ▼                                            │
│  FASE 6: ANALISIS CUMPLIMIENTO                                      │
│  ├─ Verificacion normativa Ley 20.920                               │
│  ├─ Calculo huella de carbono                                       │
│  ├─ Evaluacion ESG completa                                         │
│  └─ Estado: "analisis_cumplimiento"                                 │
│                         │                                            │
│                         ▼                                            │
│  FASE 7: DICTAMEN TECNICO                                           │
│  ├─ Generacion reporte tecnico                                      │
│  ├─ Recomendaciones                                                 │
│  ├─ Score final                                                     │
│  └─ Estado: "dictamen_tecnico"                                      │
│                         │                                            │
│                         ▼                                            │
│  FASE 8: APROBACION COMITE                                          │
│  ├─ Revision por comite tecnico                                     │
│  ├─ Votacion                                                        │
│  ├─ Registro blockchain (hash)                                      │
│  └─ Estado: "aprobacion_comite"                                     │
│                         │                                            │
│                         ▼                                            │
│  FASE 9: EMISION CERTIFICADO                                        │
│  ├─ Generacion PDF oficial                                          │
│  ├─ Firma digital (FirmaGob pendiente)                              │
│  ├─ QR verificacion                                                 │
│  ├─ Hash blockchain                                                 │
│  └─ Estado: "certificado_emitido"                                   │
│                         │                                            │
│                         ▼                                            │
│  FASE 10: PUBLICACION/SEGUIMIENTO                                   │
│  ├─ Publicacion en directorio                                       │
│  ├─ Etiqueta NFC habilitada                                         │
│  ├─ Monitoreo continuo                                              │
│  └─ Estado: "acreditado_activo"                                     │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

**Archivo principal:** `server/certification-workflow.ts`

---

## 2. FLUJO DE GENERACION DE PDFs

```
┌─────────────────────────────────────────────────────────────────────┐
│                    SISTEMA DE PDFs (8 TIPOS)                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ENTRADA: Datos del proveedor + Certificacion                       │
│                         │                                            │
│         ┌───────────────┼───────────────┐                           │
│         ▼               ▼               ▼                           │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐                    │
│  │ Certificado│  │ Certificado│  │  Informe   │                    │
│  │ REP Oficial│  │ Bono Verde │  │    ESG     │                    │
│  │    (1)     │  │    (2)     │  │    (3)     │                    │
│  └────────────┘  └────────────┘  └────────────┘                    │
│         │               │               │                           │
│         ▼               ▼               ▼                           │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐                    │
│  │ Certificado│  │ Certificado│  │   Sello    │                    │
│  │ISO Auditor.│  │  Embalaje  │  │  SICREP    │                    │
│  │    (4)     │  │    (5)     │  │   (6)      │                    │
│  └────────────┘  └────────────┘  └────────────┘                    │
│         │               │               │                           │
│         ▼               ▼               │                           │
│  ┌────────────┐  ┌────────────┐         │                           │
│  │  Reporte   │  │  Presenta- │         │                           │
│  │ Evaluacion │  │   cion     │         │                           │
│  │    (7)     │  │    (8)     │         │                           │
│  └────────────┘  └────────────┘         │                           │
│         │               │               │                           │
│         └───────────────┼───────────────┘                           │
│                         ▼                                            │
│  ┌──────────────────────────────────────────────────────┐          │
│  │                    SALIDA                             │          │
│  │  ├─ Archivo PDF generado                             │          │
│  │  ├─ Codigo QR verificacion                           │          │
│  │  ├─ Hash blockchain                                  │          │
│  │  └─ Almacenamiento en /generated-pdfs                │          │
│  └──────────────────────────────────────────────────────┘          │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

**Archivos:**
- `server/pdf-generator.ts` (principal)
- `server/esg-pdf-generator.ts`
- `server/green-bond-certificate-generator.ts`
- `server/iso-certificate-generator.ts`
- `server/packaging-certificate-generator.ts`
- `server/sicrep-seal-generator.ts`

---

## 3. FLUJO DE INTEGRACIONES

```
┌─────────────────────────────────────────────────────────────────────┐
│                    INTEGRACIONES EXTERNAS                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  EVENTO EN SICREP                                                   │
│         │                                                            │
│         ├────────────────────────────────────────────────────┐      │
│         │                                                    │      │
│         ▼                                                    ▼      │
│  ┌─────────────────┐                              ┌─────────────────┐
│  │     HUBSPOT     │                              │  GOOGLE CALENDAR│
│  │   (CRM Sync)    │                              │  (Evaluaciones) │
│  ├─────────────────┤                              ├─────────────────┤
│  │ Nuevo Proveedor │──▶ Crear Company            │ Nueva Visita    │
│  │ Nueva Solicitud │──▶ Crear Deal               │ Terreno         │──▶ Crear Evento
│  │ Cambio Estado   │──▶ Update Deal Stage        │ Reunión Comité  │──▶ Invitaciones
│  └─────────────────┘                              └─────────────────┘
│         │                                                    │      │
│         ├────────────────────────────────────────────────────┤      │
│         │                                                    │      │
│         ▼                                                    ▼      │
│  ┌─────────────────┐                              ┌─────────────────┐
│  │     RESEND      │                              │     OPENAI      │
│  │    (Email)      │                              │  (AI Features)  │
│  ├─────────────────┤                              ├─────────────────┤
│  │ Bienvenida      │                              │ Analisis docs   │
│  │ Aprobacion      │                              │ Recomendaciones │
│  │ Recordatorios   │                              │ Auto-evaluacion │
│  │ Certificado     │                              │ Generacion texto│
│  └─────────────────┘                              └─────────────────┘
│         │                                                            │
│         └────────────────────────┬───────────────────────────────────┘
│                                  │                                   │
│                                  ▼                                   │
│  ┌─────────────────────────────────────────────────────────────────┐│
│  │                    BLOCKCHAIN (POLYGON)                          ││
│  │                    Estado: Pendiente MATIC                       ││
│  ├─────────────────────────────────────────────────────────────────┤│
│  │ Registro hash certificado ──▶ Inmutabilidad                     ││
│  │ Verificacion NFC/QR ──▶ Consulta blockchain                     ││
│  │ Trazabilidad empaques ──▶ Historial completo                    ││
│  └─────────────────────────────────────────────────────────────────┘│
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

**Archivos:**
- `server/services/hubspotService.ts`
- `server/services/calendarService.ts`
- `server/services/emailService.ts`
- `server/services/blockchainService.ts`

---

## 4. FLUJO DE VERIFICACION NFC/QR

```
┌─────────────────────────────────────────────────────────────────────┐
│                    VERIFICACION NFC/QR                               │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  PUNTO DE RECEPCION (BHP, Codelco, etc.)                            │
│                         │                                            │
│         ┌───────────────┴───────────────┐                           │
│         ▼                               ▼                           │
│  ┌────────────┐                  ┌────────────┐                     │
│  │  Escaneo   │                  │  Escaneo   │                     │
│  │    NFC     │                  │    QR      │                     │
│  └─────┬──────┘                  └─────┬──────┘                     │
│        │                               │                            │
│        └───────────────┬───────────────┘                            │
│                        ▼                                            │
│  ┌──────────────────────────────────────────────────────┐          │
│  │              SERVIDOR SICREP                          │          │
│  │  ├─ Decodificar codigo SICREP-VER-XXXX               │          │
│  │  ├─ Buscar en base de datos                          │          │
│  │  ├─ Verificar hash blockchain                        │          │
│  │  └─ Validar vigencia certificado                     │          │
│  └──────────────────────────────────────────────────────┘          │
│                        │                                            │
│         ┌──────────────┴──────────────┐                            │
│         ▼                             ▼                            │
│  ┌────────────┐                ┌────────────┐                      │
│  │   VALIDO   │                │  INVALIDO  │                      │
│  │     ✓      │                │     ✗      │                      │
│  ├────────────┤                ├────────────┤                      │
│  │ Mostrar:   │                │ Mostrar:   │                      │
│  │ - Proveedor│                │ - Error    │                      │
│  │ - Estado   │                │ - Razon    │                      │
│  │ - Vigencia │                │ - Contacto │                      │
│  │ - ESG Score│                │            │                      │
│  └────────────┘                └────────────┘                      │
│         │                             │                            │
│         ▼                             ▼                            │
│  ┌──────────────────────────────────────────────────────┐          │
│  │              REGISTRO DE EVENTO                       │          │
│  │  ├─ Guardar en nfcEvents (BD)                        │          │
│  │  ├─ Notificar al proveedor (opcional)                │          │
│  │  └─ Actualizar estadisticas                          │          │
│  └──────────────────────────────────────────────────────┘          │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

**Archivos:**
- `client/src/pages/ValidateNFC.tsx`
- `client/src/pages/ValidateQR.tsx`
- `client/src/pages/NFCScanner.tsx`
- `shared/nfc-generator.ts`

---

## 5. FLUJO DE MONITOREO

```
┌─────────────────────────────────────────────────────────────────────┐
│                    SISTEMA DE MONITOREO (/monitor)                   │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌─────────────────────────────────────────────────────────────────┐│
│  │                    CENTRO DE CONTROL                             ││
│  │                     /monitor                                     ││
│  └─────────────────────────────────────────────────────────────────┘│
│                              │                                       │
│    ┌─────────────┬───────────┼───────────┬─────────────┐            │
│    ▼             ▼           ▼           ▼             ▼            │
│ ┌───────┐  ┌───────┐   ┌───────┐   ┌───────┐   ┌───────────┐       │
│ │ SOLAR │  │CAMARAS│   │  ESG  │   │CARBONO│   │TRAZABILIDAD│       │
│ │/solar │  │/cameras│  │ /esg  │   │/carbon│   │/traceability│      │
│ └───┬───┘  └───┬───┘   └───┬───┘   └───┬───┘   └─────┬─────┘       │
│     │          │           │           │             │              │
│     ▼          ▼           ▼           ▼             ▼              │
│ ┌───────┐  ┌───────┐   ┌───────┐   ┌───────┐   ┌───────────┐       │
│ │Energia│  │  CCTV │   │Scores │   │Emisiones│  │Blockchain │       │
│ │kWh    │  │  Feeds│   │A/S/G  │   │tCO2e   │   │Registros  │       │
│ │Eficien│  │  Zonas│   │Metas  │   │Offset  │   │Eventos    │       │
│ └───────┘  └───────┘   └───────┘   └───────┘   └───────────┘       │
│                                                                      │
│  ┌─────────────────────────────────────────────────────────────────┐│
│  │                    BLOCKCHAIN MONITOR                            ││
│  │                     /monitor/blockchain                          ││
│  │  ├─ Estado red Polygon                                          ││
│  │  ├─ Transacciones recientes                                     ││
│  │  ├─ Balance MATIC                                               ││
│  │  └─ Certificados registrados                                    ││
│  └─────────────────────────────────────────────────────────────────┘│
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

**Archivos:**
- `client/src/pages/monitor/` (directorio completo)
- `client/src/pages/standalone/` (ventanas independientes)

---

## 6. ESTRUCTURA DE ROLES (RBAC)

```
┌─────────────────────────────────────────────────────────────────────┐
│                    SISTEMA DE ROLES                                  │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  SUPER_ADMIN / ADMIN                                                │
│  ├─ Dashboard administrativo                                        │
│  ├─ Gestion de usuarios                                             │
│  ├─ Calendario de evaluaciones                                      │
│  ├─ Reportes RETC                                                   │
│  ├─ Analytics                                                       │
│  └─ Acceso a Monitor completo                                       │
│                                                                      │
│  GERENTE_GENERAL / MANAGER_OPERACIONES                              │
│  ├─ Dashboard ejecutivo                                             │
│  ├─ Reportes consolidados                                           │
│  ├─ Metricas ESG                                                    │
│  └─ Acceso a Monitor                                                │
│                                                                      │
│  EVALUADOR / ANALISTA / AUDITOR                                     │
│  ├─ Mis evaluaciones                                                │
│  ├─ Formularios de evaluacion                                       │
│  ├─ Calendario personal                                             │
│  └─ Generacion de reportes                                          │
│                                                                      │
│  PROVEEDOR                                                          │
│  ├─ Mi acreditacion (estado)                                        │
│  ├─ Descargar certificado                                           │
│  ├─ Metricas de sostenibilidad                                      │
│  └─ Contactar evaluador                                             │
│                                                                      │
│  VIEWER                                                             │
│  ├─ Directorio publico                                              │
│  └─ Estadisticas generales                                          │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

**Archivos:**
- `server/permissions.ts`
- `shared/panel-permissions.ts`

---

## 7. ESTRUCTURA DE DIRECTORIOS (ACTUAL)

```
SICREP/
├── client/                          
│   └── src/
│       ├── pages/
│       │   ├── admin/              # Panel administrativo
│       │   ├── dashboards/         # Dashboards por rol (19 tipos)
│       │   ├── monitor/            # Sistema de monitoreo
│       │   ├── standalone/         # Ventanas independientes
│       │   ├── esg/                # Modulo sostenibilidad
│       │   └── [paginas sueltas]   # Certificacion, NFC, etc.
│       ├── components/
│       │   ├── ui/                 # shadcn/ui
│       │   └── [componentes]       # AppSidebar, Breadcrumbs, etc.
│       └── lib/                    # Utilidades y contextos
│
├── server/
│   ├── services/                   # Integraciones externas
│   │   ├── hubspotService.ts
│   │   ├── calendarService.ts
│   │   ├── emailService.ts
│   │   ├── blockchainService.ts
│   │   └── [otros servicios]
│   ├── utils/                      # Utilidades
│   │   ├── code-generator.ts
│   │   ├── password.ts
│   │   └── rut.ts
│   ├── contracts/                  # Smart contracts
│   ├── routes.ts                   # API principal
│   ├── storage.ts                  # Abstraccion BD
│   ├── certification-workflow.ts   # Motor 10 fases
│   ├── pdf-generator.ts            # Generador PDFs principal
│   └── [otros generadores PDF]
│
├── shared/                         
│   ├── schema.ts                   # Drizzle + Zod
│   ├── code-generator.ts           # Codigos SICREP
│   ├── packaging-codes.ts          # Codigos empaque
│   ├── panel-permissions.ts        # Permisos por rol
│   └── validators.ts               # Validadores
│
├── generated-pdfs/                 # PDFs generados
├── public/prueba/                  # PDFs de ejemplo
└── attached_assets/                # Assets estaticos
```

---

## 8. CODIGOS DEL SISTEMA

| Tipo | Formato | Uso |
|------|---------|-----|
| Certificacion | `SICREP-CERT-YYYY-XXXXX` | ID oficial acreditacion |
| Verificacion | `SICREP-VER-XXXXXXXXXXXX` | QR/NFC escaneo |
| NFC Tag | `SICREP-NFC-XXXXXXXXXXXXXXXX` | Etiqueta fisica |
| Lote | `SICREP-BATCH-YYYYMMDD-XXXXX` | Produccion |
| RETC | `RETC-SICREP-YYYYMMDD-XXXXX` | Reporte oficial |
| Tracking | `SICREP-TRACK-XXXX` | Rastreo |
| Auditoria | `SICREP-AUDIT-XXXX` | Registro accion |
| Sello | `SICREP-SEAL-YYYY-XXXX` | PDF sello |

---

## 9. ESTADOS DE CERTIFICACION

```
solicitud_recibida ──▶ pago_pendiente ──▶ revision_documental
         │                    │                    │
         ▼                    ▼                    ▼
evaluacion_preliminar ──▶ visita_terreno ──▶ analisis_cumplimiento
         │                    │                    │
         ▼                    ▼                    ▼
dictamen_tecnico ──▶ aprobacion_comite ──▶ certificado_emitido
         │                                         │
         ▼                                         ▼
                      acreditado_activo
                            │
                            ├──▶ renovacion_pendiente
                            ├──▶ suspendido
                            └──▶ revocado
```

---

**Ultima actualizacion:** 07 Diciembre 2025  
**Version:** 1.1.0

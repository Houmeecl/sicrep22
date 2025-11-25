# Validation Queue Service - Sistema de Cola de Procesamiento Async

## Descripción General

El **ValidationQueueService** es un sistema de cola persistente basado en PostgreSQL que permite el procesamiento asíncrono de validaciones de documentos. Está diseñado para desacoplar la solicitud de validación del procesamiento real, mejorando la escalabilidad y resiliencia del sistema.

## Características

- ✅ **Procesamiento Asíncrono**: Validaciones de documentos ejecutadas en background
- ✅ **Retry Automático**: Reintentos con backoff exponencial (5, 10, 20 minutos)
- ✅ **Priorización**: Sistema de prioridades para procesar trabajos urgentes primero
- ✅ **Monitoreo**: Estadísticas en tiempo real del estado de la cola
- ✅ **Persistencia**: Basado en PostgreSQL (tabla `jobs_queue`)
- ✅ **Cancelación**: Capacidad de cancelar trabajos pendientes
- ✅ **Cleanup**: Limpieza automática de trabajos completados antiguos

## Arquitectura

```
┌─────────────────┐
│   API Request   │
│  (HTTP POST)    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│    Enqueue      │◄────── Agrega trabajo a jobs_queue
│  (Instant 201)  │
└─────────────────┘
         │
         ▼
┌─────────────────┐
│  jobs_queue DB  │
│  (PostgreSQL)   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Process Worker  │◄────── Procesa trabajos en background
│  (Manual/Cron)  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Validation    │◄────── Ejecuta DocumentValidationService
│    Complete     │
└─────────────────┘
```

## Tipos de Trabajos

### 1. Certification Document Validation
Valida un documento individual de certificación.

```typescript
{
  jobType: "certification_document_validation",
  payload: {
    documentId: "doc_123",
    certificationId: "cert_456",
    validationType: "ocr_check",
    userId: "user_789"
  }
}
```

### 2. Request Document Validation
Valida un documento individual de solicitud pública.

```typescript
{
  jobType: "request_document_validation",
  payload: {
    requestDocumentId: "req_doc_123",
    requestId: "req_456",
    validationType: "checklistValidation",
    userId: "user_789"
  }
}
```

### 3. Batch Document Validation
Valida múltiples documentos en un solo trabajo.

```typescript
{
  jobType: "batch_document_validation",
  payload: {
    documentIds: ["doc_1", "doc_2", "doc_3"],
    certificationId: "cert_456",
    validationType: "ocr_check",
    userId: "user_789"
  }
}
```

## API Endpoints

### POST /api/validation-queue/enqueue
Encola un nuevo trabajo de validación.

**Autorización**: `admin`, `evaluador`, `auditor`

**Request Body**:
```json
{
  "jobType": "certification_document_validation",
  "payload": {
    "documentId": "doc_123",
    "certificationId": "cert_456",
    "validationType": "ocr_check",
    "userId": "user_789"
  },
  "priority": 10,
  "maxAttempts": 3
}
```

**Response** (201):
```json
{
  "jobId": "job_abc123",
  "message": "Trabajo encolado exitosamente"
}
```

---

### POST /api/validation-queue/process
Procesa trabajos pendientes de la cola (solo admin).

**Autorización**: `admin`

**Request Body**:
```json
{
  "limit": 10
}
```

**Response** (200):
```json
{
  "processedCount": 5,
  "jobIds": ["job_1", "job_2", "job_3", "job_4", "job_5"],
  "message": "Procesados 5 trabajos"
}
```

---

### GET /api/validation-queue/stats
Obtiene estadísticas de la cola.

**Autorización**: Requiere autenticación

**Response** (200):
```json
{
  "queueName": "document_validation",
  "pending": 12,
  "processing": 3,
  "completed": 145,
  "failed": 2,
  "retrying": 1,
  "total": 163
}
```

---

### GET /api/validation-queue/jobs/:jobId
Obtiene el estado de un trabajo específico.

**Autorización**: Requiere autenticación

**Response** (200):
```json
{
  "id": "job_abc123",
  "status": "completed",
  "attempts": 1,
  "maxAttempts": 3,
  "result": {
    "validationId": "val_xyz",
    "success": true,
    "message": "Document validation completed with status: valid",
    "processedAt": "2025-01-15T10:30:00Z"
  },
  "error": null,
  "createdAt": "2025-01-15T10:25:00Z",
  "processingStartedAt": "2025-01-15T10:27:00Z",
  "completedAt": "2025-01-15T10:30:00Z",
  "failedAt": null,
  "nextRetryAt": null
}
```

---

### DELETE /api/validation-queue/jobs/:jobId
Cancela un trabajo pendiente (solo admin).

**Autorización**: `admin`

**Response** (200):
```json
{
  "message": "Trabajo cancelado exitosamente"
}
```

## Flujo de Procesamiento

### 1. Enqueue (Encolar)
```typescript
const queueService = new ValidationQueueService();

const jobId = await queueService.enqueue(
  "certification_document_validation",
  {
    documentId: "doc_123",
    certificationId: "cert_456",
    validationType: "ocr_check",
    userId: "user_789"
  },
  {
    priority: 10,  // Mayor número = mayor prioridad
    maxAttempts: 3
  }
);
```

### 2. Process (Procesar)
El procesamiento puede hacerse de dos formas:

#### Opción A: Manual (para desarrollo/testing)
```bash
curl -X POST http://localhost:5000/api/validation-queue/process \
  -H "Content-Type: application/json" \
  -d '{"limit": 10}' \
  -b cookies.txt
```

#### Opción B: Cron Job (para producción)
```typescript
// server/cron.ts (ejemplo futuro)
import { ValidationQueueService } from "./services/validation-queue";

setInterval(async () => {
  const queueService = new ValidationQueueService();
  await queueService.processJobs(10);
}, 60000); // Cada minuto
```

### 3. Monitor (Monitorear)
```typescript
const stats = await queueService.getQueueStats();
console.log(`Pending: ${stats.pending}, Processing: ${stats.processing}`);
```

## Retry Strategy

El sistema implementa retry automático con **backoff exponencial**:

| Attempt | Delay        |
|---------|--------------|
| 1       | Inmediato    |
| 2       | 5 minutos    |
| 3       | 10 minutos   |
| 4       | 20 minutos   |

Después de alcanzar `maxAttempts`, el trabajo se marca como `failed`.

## Estados de Trabajos

| Estado        | Descripción                                      |
|---------------|--------------------------------------------------|
| `pending`     | Trabajo encolado, esperando procesamiento        |
| `processing`  | Trabajo actualmente siendo procesado             |
| `completed`   | Trabajo completado exitosamente                  |
| `failed`      | Trabajo falló después de max intentos            |
| `retrying`    | Trabajo falló, esperando próximo reintento       |
| `cancelled`   | Trabajo cancelado manualmente                    |

## Prioridades

- **0** (DEFAULT_PRIORITY): Trabajos normales
- **10** (HIGH_PRIORITY): Trabajos urgentes
- **Custom**: Cualquier número (mayor = más prioritario)

Los trabajos se procesan ordenados por:
1. Prioridad (mayor primero)
2. Fecha de creación (más antiguo primero)

## Cleanup de Trabajos Antiguos

Para evitar acumulación de datos, se recomienda limpiar trabajos completados:

```typescript
const queueService = new ValidationQueueService();
const deletedCount = await queueService.cleanupOldJobs();
console.log(`Limpiados ${deletedCount} trabajos completados antiguos`);
```

Esto elimina trabajos `completed` con más de 7 días de antigüedad.

## Casos de Uso

### 1. Validación Inmediata (Sin Cola)
Para documentos pequeños o validaciones críticas, usar directamente `DocumentValidationService`:

```typescript
const validationService = new DocumentValidationService();
const result = await validationService.validateCertificationDocument(...);
```

### 2. Validación Async (Con Cola)
Para documentos grandes, OCR costoso, o procesar múltiples documentos:

```typescript
const queueService = new ValidationQueueService();
const jobId = await queueService.enqueue(...);
// Retornar 201 al cliente inmediatamente
// El procesamiento ocurre en background
```

### 3. Batch Processing
Para procesar múltiples documentos de una certificación:

```typescript
await queueService.enqueue(
  "batch_document_validation",
  {
    documentIds: ["doc_1", "doc_2", "doc_3", "doc_4"],
    certificationId: "cert_456",
    validationType: "ocr_check",
    userId: "user_789"
  },
  { priority: 5 }
);
```

## Limitaciones Actuales (v1.0)

1. ⚠️ **No Auto-Processing**: Requiere llamar manualmente a `/api/validation-queue/process` o configurar cron job
2. ⚠️ **No Concurrency Control**: Procesamiento secuencial (sin workers paralelos)
3. ⚠️ **No Dead Letter Queue**: Trabajos failed permanecen en la tabla principal
4. ⚠️ **No Job Cancellation Mid-Processing**: Solo se pueden cancelar trabajos `pending` o `retrying`

## Mejoras Futuras (v2.0)

- [ ] Worker automático con cron job integrado
- [ ] Procesamiento concurrente con múltiples workers
- [ ] Dead Letter Queue para trabajos permanently failed
- [ ] Webhooks/notifications cuando trabajos completan
- [ ] Dashboard UI para monitoreo visual
- [ ] Cancelación de trabajos en procesamiento (kill signal)
- [ ] Métricas Prometheus para observability

## Seguridad

- ✅ **Autenticación**: Todos los endpoints requieren autenticación
- ✅ **Autorización**: Roles específicos por endpoint (`admin`, `evaluador`, `auditor`)
- ✅ **Audit Trail**: `userId` guardado en payload para rastrear quién solicitó la validación
- ✅ **Validación**: Zod schemas validan todos los request bodies
- ✅ **Error Handling**: Mensajes de error sanitizados, no exponen detalles internos

## Monitoreo Recomendado

Para producción, se recomienda monitorear:

1. **Tasa de crecimiento de pending jobs** → Si crece indefinidamente, aumentar frecuencia de processing
2. **Tasa de failed jobs** → Investigar causas raíz (documentos corruptos, límites de storage, etc.)
3. **Latencia de procesamiento** → Tiempo desde `enqueue` hasta `completed`
4. **Distribución de retry attempts** → Si muchos jobs llegan a attempt 3, revisar lógica de validación

## Troubleshooting

### "Jobs no se están procesando"
- Verificar que `/api/validation-queue/process` se esté llamando periódicamente
- Revisar logs del server para errores durante processing
- Verificar stats con `/api/validation-queue/stats`

### "Jobs stuck en 'processing'"
- Si un job se queda en `processing` por mucho tiempo, puede indicar crash del worker
- Re-ejecutar `/api/validation-queue/process` para retomar

### "Alta tasa de failed jobs"
- Revisar `error` field de jobs failed
- Común: documentos no accesibles en object storage, permisos insuficientes, timeouts

## Conclusión

El **ValidationQueueService** proporciona una base sólida para procesamiento asíncrono de validaciones de documentos. Para v1.0, requiere procesamiento manual/cron, pero la arquitectura está diseñada para evolucionar hacia un sistema totalmente automatizado con workers dedicados.

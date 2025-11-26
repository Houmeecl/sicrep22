# NFC Traceability API - Microservicio Standalone

**Versión:** 2.0.0  
**Base URL:** `/api/v1/nfc-traceability`  
**Autenticación:** API Key o JWT

---

## Resumen

El **NFC Traceability API** es un microservicio standalone diseñado para integrarse en cualquier aplicación web o PWA externa. Proporciona:

- Gestión completa de tags NFC
- Registro de escaneos con geolocalización
- Registro inmutable en blockchain (Polygon)
- Sistema de webhooks para eventos
- SDK JavaScript para PWAs

---

## Autenticación

### Métodos Soportados

| Método | Header | Formato |
|--------|--------|---------|
| API Key | `X-API-Key` | `nfc_xxxxxxxxxxxx...` |
| JWT | `Authorization` | `Bearer eyJhbGciOiJIUzI1...` |

### Crear Cliente API

```bash
curl -X POST /api/v1/nfc-traceability/clients \
  -H "Content-Type: application/json" \
  -H "X-Master-Key: your-master-key" \
  -d '{
    "name": "Mi Aplicación",
    "description": "Integración NFC para mi PWA",
    "permissions": ["tags:read", "tags:write", "scans:write", "blockchain:read"],
    "rateLimit": 1000
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "client": {
      "id": "uuid",
      "name": "Mi Aplicación",
      "permissions": ["tags:read", "tags:write", "scans:write", "blockchain:read"],
      "rateLimit": 1000
    },
    "apiKey": "nfc_abc123...",
    "jwt": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "Store the API key securely - it will not be shown again"
}
```

### Permisos Disponibles

| Permiso | Descripción |
|---------|-------------|
| `tags:read` | Leer tags NFC |
| `tags:write` | Crear y actualizar tags |
| `tags:delete` | Eliminar tags |
| `scans:read` | Leer historial de escaneos |
| `scans:write` | Registrar escaneos |
| `blockchain:read` | Verificar transacciones blockchain |
| `blockchain:write` | Registrar en blockchain |
| `webhooks:manage` | Gestionar webhooks |

---

## Endpoints

### Health Check

```http
GET /api/v1/nfc-traceability/health
```

**Response:**
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "version": "2.0.0",
    "blockchain": {
      "ready": true,
      "network": "Polygon Amoy Testnet"
    },
    "timestamp": "2025-01-01T00:00:00.000Z"
  }
}
```

---

### Tags NFC

#### Crear Tag

```http
POST /api/v1/nfc-traceability/tags
Authorization: Bearer {jwt}
Content-Type: application/json

{
  "uid": "04:A3:B2:C1:D0:E9:F8",
  "entityType": "product",
  "entityId": "prod-12345",
  "metadata": {
    "productName": "Widget Pro",
    "batchNumber": "BATCH-2025-001"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "tagId": "NFC-ABC123-XYZ789",
    "uid": "04:A3:B2:C1:D0:E9:F8",
    "type": "NTAG215",
    "entityType": "product",
    "entityId": "prod-12345",
    "data": "{...}",
    "signature": "abc123...",
    "blockchainHash": "0x...",
    "blockchainTxUrl": "https://amoy.polygonscan.com/tx/0x...",
    "active": true,
    "scanCount": 0,
    "createdAt": "2025-01-01T00:00:00.000Z"
  }
}
```

#### Listar Tags

```http
GET /api/v1/nfc-traceability/tags?page=1&limit=20
Authorization: Bearer {jwt}
```

#### Obtener Tag

```http
GET /api/v1/nfc-traceability/tags/{tagId}
Authorization: Bearer {jwt}
```

---

### Escaneos

#### Registrar Escaneo

```http
POST /api/v1/nfc-traceability/scans
Authorization: Bearer {jwt}
Content-Type: application/json

{
  "tagId": "NFC-ABC123-XYZ789",
  "location": {
    "latitude": -33.4569,
    "longitude": -70.6483,
    "name": "Santiago, Chile"
  },
  "scannerId": "device-001",
  "scannerName": "Juan Pérez",
  "metadata": {
    "purpose": "delivery_verification"
  }
}
```

#### Historial de Escaneos

```http
GET /api/v1/nfc-traceability/tags/{tagId}/scans?page=1&limit=20
Authorization: Bearer {jwt}
```

---

### Validación (Pública)

```http
POST /api/v1/nfc-traceability/validate
Content-Type: application/json

{
  "tagId": "NFC-ABC123-XYZ789",
  "signature": "abc123..."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "valid": true,
    "tag": {
      "id": "uuid",
      "tagId": "NFC-ABC123-XYZ789",
      "entityType": "product",
      "entityId": "prod-12345"
    }
  }
}
```

---

### Blockchain

#### Estado de Blockchain

```http
GET /api/v1/nfc-traceability/blockchain/status
Authorization: Bearer {jwt}
```

#### Verificar Transacción

```http
GET /api/v1/nfc-traceability/blockchain/verify/{txHash}
Authorization: Bearer {jwt}
```

---

### Webhooks

#### Crear Webhook

```http
POST /api/v1/nfc-traceability/webhooks
Authorization: Bearer {jwt}
Content-Type: application/json

{
  "url": "https://my-app.com/webhooks/nfc",
  "events": ["tag.created", "scan.recorded", "blockchain.registered"]
}
```

#### Eventos Disponibles

| Evento | Descripción |
|--------|-------------|
| `tag.created` | Tag NFC creado |
| `tag.updated` | Tag actualizado |
| `tag.deleted` | Tag eliminado |
| `scan.recorded` | Escaneo registrado |
| `blockchain.registered` | Hash registrado en blockchain |
| `validation.success` | Validación exitosa |
| `validation.failed` | Validación fallida |

---

## SDK JavaScript

### Instalación

```typescript
import { createNFCTraceabilityClient, createNFCReader } from '@/lib/nfc-traceability-sdk';
```

### Uso Básico

```typescript
// Crear cliente
const client = createNFCTraceabilityClient({
  baseUrl: 'https://api.sicrep.cl/api/v1/nfc-traceability',
  apiKey: 'nfc_your_api_key_here'
});

// Crear tag
const tagResult = await client.createTag({
  uid: '04:A3:B2:C1:D0:E9:F8',
  entityType: 'product',
  entityId: 'prod-123',
  metadata: { name: 'Mi Producto' }
});

// Registrar escaneo
const scanResult = await client.recordScan({
  tagId: tagResult.data.tagId,
  location: { latitude: -33.45, longitude: -70.65 }
});

// Validar tag
const validation = await client.validateTag({
  tagId: 'NFC-ABC123',
  signature: 'abc123...'
});
```

### Lector NFC (Web NFC API)

```typescript
const reader = createNFCReader(client);

if (reader.supported) {
  reader.startReading(
    (tag, error) => {
      if (error) {
        console.error('Error:', error);
        return;
      }
      console.log('Tag leído:', tag);
    },
    {
      autoRecord: true,
      location: { latitude: -33.45, longitude: -70.65 }
    }
  );
}

// Escribir en tag
await reader.write(
  'NFC-ABC123',
  'signature...',
  'https://sicrep.cl/verify'
);
```

---

## Rate Limiting

| Header | Descripción |
|--------|-------------|
| `X-RateLimit-Remaining` | Requests restantes |
| `X-RateLimit-Reset` | Tiempo hasta reset (ISO 8601) |

**Límites por defecto:**
- API Key: 1000 requests/hora
- Personalizable por cliente

---

## Códigos de Error

| Código | HTTP | Descripción |
|--------|------|-------------|
| `UNAUTHORIZED` | 401 | Sin autenticación |
| `INVALID_API_KEY` | 401 | API key inválida |
| `INVALID_TOKEN` | 401 | JWT inválido |
| `FORBIDDEN` | 403 | Sin permisos |
| `ORIGIN_NOT_ALLOWED` | 403 | Origen no permitido |
| `TAG_NOT_FOUND` | 404 | Tag no encontrado |
| `RATE_LIMIT_EXCEEDED` | 429 | Límite excedido |
| `VALIDATION_ERROR` | 400 | Datos inválidos |

---

## Blockchain - Polygon

### Redes Soportadas

| Red | Chain ID | Uso |
|-----|----------|-----|
| Polygon Mainnet | 137 | Producción |
| Polygon Amoy | 80002 | Testing |

### Configuración

Variables de entorno requeridas:

```env
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
POLYGON_PRIVATE_KEY=0x...
BLOCKCHAIN_NETWORK=polygon-amoy
```

### Estructura de Transacción

```json
{
  "entityType": "nfc_tag",
  "entityId": "NFC-ABC123",
  "action": "NFC_TAG_PROGRAMMED",
  "dataHash": "0x...",
  "metadata": {...},
  "timestamp": 1704067200000,
  "platform": "SICREP",
  "version": "2.0"
}
```

---

## Integración PWA

### Service Worker

```javascript
self.addEventListener('push', event => {
  const data = event.data.json();
  
  if (data.event === 'scan.recorded') {
    self.registration.showNotification('NFC Scan', {
      body: `Tag ${data.data.tagId} escaneado`,
      icon: '/nfc-icon.png'
    });
  }
});
```

### Offline Queue (IndexedDB)

```typescript
// Cola offline para sincronización
const offlineQueue = {
  async addScan(scanData: any) {
    const db = await openDB('nfc-offline', 1);
    await db.add('pendingScans', scanData);
  },
  
  async syncPending(client: NFCTraceabilitySDK) {
    const db = await openDB('nfc-offline', 1);
    const pending = await db.getAll('pendingScans');
    
    for (const scan of pending) {
      await client.recordScan(scan);
      await db.delete('pendingScans', scan.id);
    }
  }
};
```

---

## Variables de Entorno

Para configurar el microservicio correctamente, configure las siguientes variables de entorno:

| Variable | Requerida | Descripción |
|----------|-----------|-------------|
| `NFC_API_MASTER_KEY` | Sí | Clave maestra para crear clientes API |
| `NFC_API_JWT_SECRET` | Sí* | Secreto para firmar tokens JWT |
| `NFC_SIGNING_SECRET` | Sí | Secreto para firmar tags NFC |
| `NFC_API_ALLOWED_ORIGINS` | No | Lista de orígenes CORS permitidos (separados por coma) |
| `BLOCKCHAIN_PRIVATE_KEY` | No | Clave privada para transacciones blockchain |
| `BLOCKCHAIN_NETWORK` | No | Red blockchain (`polygon-amoy`, `polygon-mainnet`, `local`) |

*Se puede usar `SESSION_SECRET` como fallback para JWT.

### Ejemplo de Configuración

```bash
# Variables de producción
NFC_API_MASTER_KEY=tu-clave-maestra-segura-min-32-chars
NFC_API_JWT_SECRET=tu-secreto-jwt-seguro-min-32-chars
NFC_SIGNING_SECRET=tu-secreto-firma-seguro-min-32-chars
NFC_API_ALLOWED_ORIGINS=https://tu-app.com,https://tu-pwa.com

# Blockchain (opcional para trazabilidad inmutable)
BLOCKCHAIN_PRIVATE_KEY=tu-private-key-polygon
BLOCKCHAIN_NETWORK=polygon-amoy
```

### Notas de Seguridad

- **Nunca** exponga las claves en código fuente o repositorios
- Use claves de al menos 32 caracteres para JWT y signing secrets
- La API rechazará operaciones de firma si `NFC_SIGNING_SECRET` no está configurado
- La autenticación JWT está deshabilitada si no hay secreto configurado

---

## Soporte

- **Email:** api@sicrep.cl
- **Documentación OpenAPI:** `/api/v1/nfc-traceability/docs`

---

**© 2025 SICREP - Sistema Integral de Certificación REP**

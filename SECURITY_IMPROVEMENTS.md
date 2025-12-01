# Mejoras de Seguridad y Permisos - SICREP

Este documento detalla todas las mejoras de seguridad, permisos y eliminación de placeholders implementadas.

## 📋 CAMBIOS REALIZADOS

### 1. ✅ Sistema RBAC Centralizado

**Archivo nuevo:** `server/permissions.ts`

- **15 roles** completamente definidos con permisos granulares
- **54 permisos** específicos para diferentes acciones
- Función `requirePermission()` para middleware de autorización
- Matriz de permisos centralizada y auditable

**Uso:**
```typescript
import { requirePermission } from "./permissions";

// En rutas:
app.post("/api/nfc-tags", requirePermission('nfc:create'), async (req, res) => {
  // Solo usuarios con permiso 'nfc:create' pueden acceder
});
```

**Permisos por rol destacados:**
- **Admin**: Acceso completo al sistema
- **Evaluador**: Certificaciones + documentos
- **Auditor**: Aprobación de certificaciones + reportes ESG
- **Proveedor**: Auto-gestión de productos y certificaciones
- **Viewer**: Solo lectura

---

### 2. 🔒 Rutas Protegidas

**Rutas corregidas con autenticación/autorización:**

| Ruta | Antes | Después |
|------|-------|---------|
| `GET /api/nfc-tags/:tagId` | Sin auth | `requirePermission('nfc:read', 'nfc:scan')` |
| `POST /api/nfc-tags/:tagId/scan` | Sin auth | `requirePermission('nfc:scan')` |
| `POST /api/nfc-validations` | Sin auth | `requirePermission('nfc:validate', 'nfc:scan')` |

---

### 3. 🔐 SESSION_SECRET Obligatorio

**Archivo:** `server/config-validator.ts` (nuevo)

**Características:**
- Valida SESSION_SECRET en producción
- Rechaza valores por defecto/inseguros
- Validación de complejidad mínima (32 caracteres)
- Genera errores fatales si falta en producción

**Validaciones implementadas:**
```typescript
✅ DATABASE_URL requerida
✅ SESSION_SECRET obligatorio en producción
⚠️ Warnings para servicios opcionales (Elasticsearch, Email)
```

**Uso:**
```bash
# Generar session secret seguro
openssl rand -hex 32

# Configurar en .env
SESSION_SECRET=tu-secret-seguro-aqui
```

---

### 4. 📝 Archivo .env.example Completo

**Archivo nuevo:** `.env.example`

**Secciones incluidas:**
- ✅ Configuración de aplicación
- ✅ Seguridad (SESSION_SECRET, etc.)
- ✅ Base de datos
- ✅ Elasticsearch
- ✅ Servicio de email (SendGrid/Resend)
- ✅ Almacenamiento de archivos (S3/GCS)
- ✅ Servicios externos (Blockchain, SMS)
- ✅ Feature flags
- ✅ Rate limiting
- ✅ Logging y CORS

**Total: 35+ variables documentadas**

---

### 5. 🛡️ Sistema de Seed Mejorado

**Archivo:** `server/seed.ts`

**Cambios:**

#### Modo Producción (SEED_MODE=production):
```bash
npm run seed
# o
SEED_MODE=production npm run db:seed
```

**Comportamiento:**
- ✅ Solo crea usuario admin
- ✅ Contraseña segura generada automáticamente (24 caracteres)
- ✅ Muestra credenciales UNA SOLA VEZ
- ✅ Salt rounds aumentado a 12 (vs 10 en desarrollo)
- ✅ No crea datos de prueba

**Output:**
```
📦 Seeding PRODUCTION database...

✅ Admin user created

📋 IMPORTANT - Save these credentials securely:
============================================================
Username: admin
Password: xK9mP2nL7qR4tV8wY3zB
Email: admin@sicrep.cl
============================================================

⚠️  This password will not be shown again!
💡 Change it immediately after first login.
```

#### Modo Desarrollo (SEED_MODE=development):
```bash
npm run db:seed
```

**Comportamiento:**
- ✅ Contraseñas simples (admin123, etc.)
- ✅ 5 usuarios demo con diferentes roles
- ✅ Datos de prueba completos (proveedores, certificaciones, etc.)
- ✅ Muestra todas las credenciales al final

---

### 6. 📧 Servicio de Email Real

**Archivo:** `server/services/emailService.ts`

**Proveedores soportados:**
1. **SendGrid** (recomendado para producción)
2. **Resend** (alternativa moderna)
3. **Console** (desarrollo/fallback)

**Configuración:**
```bash
# SendGrid
EMAIL_SERVICE=sendgrid
EMAIL_API_KEY=SG.xxxxx
EMAIL_FROM=noreply@sicrep.cl
EMAIL_FROM_NAME=SICREP

# Resend
EMAIL_SERVICE=resend
EMAIL_API_KEY=re_xxxxx
EMAIL_FROM=noreply@sicrep.cl
```

**Emails implementados:**
- ✅ Credenciales de nuevo usuario (HTML profesional)
- ✅ Notificación de rechazo (con motivo detallado)
- ✅ Templates responsive con botones de acción
- ✅ Fallback a console en desarrollo

**Ejemplo de uso:**
```typescript
await emailService.sendCredentials(
  'user@example.com',
  'username',
  'tempPassword123',
  'Empresa Demo'
);
```

---

### 7. 🚦 Rate Limiting

**Archivo:** `server/index.ts`

**Características:**
- ✅ Límite configurable (default: 100 req/15 min)
- ✅ Headers estándar de rate limit
- ✅ Mensajes en español
- ✅ Deshabilitablecon en desarrollo

**Endpoints protegidos:**
- `/api/auth/login`
- `/api/auth/register`
- `/api/public/*`
- `/api/validate/*`

**Configuración:**
```bash
ENABLE_RATE_LIMIT=true
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW_MINUTES=15
```

**Response cuando se excede:**
```json
{
  "message": "Demasiadas solicitudes desde esta IP, por favor intente nuevamente más tarde.",
  "retryAfter": "15 minutes"
}
```

Headers incluidos:
```
RateLimit-Limit: 100
RateLimit-Remaining: 0
RateLimit-Reset: 1234567890
```

---

## 🔄 GUÍA DE MIGRACIÓN

### Para Desarrollo:

1. **Copiar variables de entorno:**
```bash
cp .env.example .env
```

2. **Configurar mínimo:**
```bash
DATABASE_URL=postgresql://user:pass@localhost:5432/sicrep
SESSION_SECRET=cualquier-cosa-en-desarrollo
```

3. **Seed con datos de prueba:**
```bash
npm run db:seed
```

### Para Producción:

1. **Copiar y configurar:**
```bash
cp .env.example .env
```

2. **Configurar variables críticas:**
```bash
NODE_ENV=production
SESSION_SECRET=$(openssl rand -hex 32)
DATABASE_URL=postgresql://...
APP_URL=https://tu-dominio.com
```

3. **Configurar email (SendGrid recomendado):**
```bash
EMAIL_SERVICE=sendgrid
EMAIL_API_KEY=tu-api-key
EMAIL_FROM=noreply@tu-dominio.com
```

4. **Seed solo admin:**
```bash
SEED_MODE=production npm run db:seed
```

5. **Guardar las credenciales mostradas**

---

## 📊 ESTADÍSTICAS

### Archivos Modificados:
- ✅ `server/routes.ts` - Agregado requirePermission a rutas
- ✅ `server/index.ts` - Rate limiting + validación config
- ✅ `server/seed.ts` - Modos producción/desarrollo
- ✅ `server/services/emailService.ts` - Proveedores reales

### Archivos Nuevos:
- ✅ `server/permissions.ts` - Sistema RBAC
- ✅ `server/config-validator.ts` - Validación de configuración
- ✅ `.env.example` - Template de variables

### Paquetes Agregados:
- ✅ `express-rate-limit` - Rate limiting

---

## 🔒 CHECKLIST DE SEGURIDAD

- [x] SESSION_SECRET obligatorio en producción
- [x] Rate limiting en endpoints públicos
- [x] Contraseñas seguras en producción
- [x] Sistema RBAC completo
- [x] Validación de configuración al inicio
- [x] Email service con proveedores reales
- [x] Rutas NFC protegidas
- [x] Archivo .env.example documentado
- [x] Seed separado por ambiente
- [x] Validación de permisos centralizada

---

## 🚀 PRÓXIMOS PASOS RECOMENDADOS

1. **HTTPS obligatorio en producción**
   - Configurar certificados SSL/TLS
   - Forzar redirección HTTPS

2. **Logging de seguridad**
   - Registrar intentos de login fallidos
   - Alertas de acceso no autorizado

3. **2FA para admin**
   - Autenticación de dos factores
   - Códigos TOTP

4. **Auditoría de permisos**
   - Log de cambios de permisos
   - Revisión periódica de roles

5. **Backup automatizado**
   - Respaldos diarios de BD
   - Cifrado de backups

---

## 📞 SOPORTE

Si encuentras problemas con la configuración:

1. Revisa `.env.example` para variables requeridas
2. Ejecuta `npm run dev` y observa los warnings
3. Consulta los logs de validación de configuración

**Errores comunes:**

❌ `SESSION_SECRET must be set`
→ Generar con `openssl rand -hex 32` y configurar en .env

❌ `Email service configured but no API key`
→ Configurar EMAIL_API_KEY o cambiar EMAIL_SERVICE=console

❌ `Rate limit exceeded`
→ Esperar el tiempo indicado o deshabilitar con ENABLE_RATE_LIMIT=false

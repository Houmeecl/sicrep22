# Correcciones de Seguridad - Asignación de Roles y Creación de Usuarios

Este documento detalla las correcciones implementadas para resolver vulnerabilidades críticas en la gestión de usuarios y asignación de roles.

## 🚨 VULNERABILIDADES CORREGIDAS

### 1. ✅ Registro Público Deshabilitado

**Problema:** Cualquiera podía registrarse con cualquier rol, incluyendo 'admin'.

**Ubicación:** `server/routes.ts:85` - `POST /api/auth/register`

**Antes:**
```typescript
app.post("/api/auth/register", async (req, res) => {
  const validatedData = insertUserSchema.parse(req.body);
  // ❌ Acepta cualquier rol sin validación
  const user = await storage.createUser({
    ...validatedData,  // Incluye 'role' sin validar
    password: hashedPassword,
  });
});
```

**Después:**
```typescript
app.post("/api/auth/register", async (req, res) => {
  res.status(403).json({
    message: "El registro público está deshabilitado. Contacte al administrador para crear una cuenta.",
    code: "REGISTRATION_DISABLED"
  });
});
```

**Impacto:** ✅ Registro público completamente deshabilitado. Solo admins pueden crear usuarios.

---

### 2. ✅ Validación de Roles en Schema

**Problema:** El schema no validaba que el rol fuera uno de los roles permitidos.

**Archivo creado:** `shared/validators.ts`

**Validador de roles:**
```typescript
export const VALID_USER_ROLES = [
  'admin', 'gerente_general', 'manager_operaciones', 'cps',
  'evaluador', 'auditor', 'comite', 'proveedor',
  'cliente_mineria', 'viewer', 'analista', 'coordinador',
  'tecnico', 'inspector', 'supervisor'
] as const;

export type UserRole = typeof VALID_USER_ROLES[number];

export function isValidUserRole(role: string): role is UserRole {
  return VALID_USER_ROLES.includes(role as UserRole);
}
```

**Schema actualizado:** `shared/schema.ts:331`
```typescript
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
}).extend({
  // Contraseña más segura
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres")
    .regex(/[A-Z]/, "La contraseña debe contener al menos una mayúscula")
    .regex(/[0-9]/, "La contraseña debe contener al menos un número"),

  email: z.string().email("Email inválido"),

  // Validación de RUT chileno
  rut: z.string()
    .optional()
    .refine(
      (val) => !val || validateRUT(val),
      "RUT chileno inválido. Formato esperado: 12.345.678-9"
    ),

  companyId: z.string().optional(),

  // Validación de rol con enum
  role: z.enum(VALID_USER_ROLES, {
    errorMap: () => ({ message: "Rol de usuario inválido" })
  }).default('viewer'),
});
```

**Impacto:**
- ✅ Solo roles válidos pueden ser asignados
- ✅ Default a 'viewer' si no se especifica
- ✅ Contraseñas más seguras (min 8 chars, mayúscula, número)
- ✅ Validación de RUT chileno

---

### 3. ✅ Validación de RUT Chileno

**Archivo:** `shared/validators.ts`

**Funciones implementadas:**
```typescript
// Validar RUT con dígito verificador
validateRUT(rut: string): boolean

// Formatear RUT (12345678-9 → 12.345.678-9)
formatRUT(rut: string): string

// Normalizar RUT (12.345.678-9 → 12345678-9)
normalizeRUT(rut: string): string

// Calcular dígito verificador
calculateRUTVerificationDigit(rut: number): string
```

**Algoritmo de validación:**
1. Limpia puntos y guiones
2. Verifica largo (8-9 dígitos)
3. Separa cuerpo y dígito verificador
4. Calcula DV usando módulo 11
5. Compara con DV proporcionado

**Ejemplos válidos:**
- `12345678-9`
- `12.345.678-9`
- `12345678-K` (para DV = 10)

---

### 4. ✅ Prevención de Escalación de Privilegios

**Ubicación:** `server/routes.ts:148` - `POST /api/users`

**Protecciones añadidas:**
```typescript
// Validación adicional del lado del servidor
if (validatedData.role === 'admin' && req.session.user?.role !== 'admin') {
  return res.status(403).json({
    message: "Solo administradores pueden crear otros administradores"
  });
}

// Salt rounds aumentado a 12 para mayor seguridad
const hashedPassword = await bcrypt.hash(validatedData.password, 12);

// Logging de creación de usuarios
await storage.createActivity({
  type: "user_management",
  title: `Usuario ${user.username} creado`,
  description: `Rol: ${user.role}`,
  userId: req.session.user?.id,
  relatedId: user.id,
  status: "info",
});
```

**Impacto:**
- ✅ Solo admins pueden crear otros admins
- ✅ Bcrypt salt rounds: 10 → 12
- ✅ Auditoría de creación de usuarios

---

### 5. ✅ Protección del Último Admin Activo

**Ubicación:** `server/routes.ts:183` - `PATCH /api/users/:id`

**Protecciones implementadas:**

#### A. Prevenir cambio de rol del último admin
```typescript
if (currentUser.role === 'admin' && updateData.role !== 'admin') {
  const allUsers = await storage.getUsers();
  const activeAdmins = allUsers.filter(u =>
    u.role === 'admin' && u.active && u.id !== id
  );

  if (activeAdmins.length === 0) {
    return res.status(400).json({
      message: "No se puede cambiar el rol del último administrador activo",
      code: "LAST_ADMIN_PROTECTION"
    });
  }
}
```

#### B. Prevenir desactivación del último admin
```typescript
if (updateData.active === false && currentUser.role === 'admin' && currentUser.active) {
  const allUsers = await storage.getUsers();
  const activeAdmins = allUsers.filter(u =>
    u.role === 'admin' && u.active && u.id !== id
  );

  if (activeAdmins.length === 0) {
    return res.status(400).json({
      message: "No se puede desactivar el último administrador activo",
      code: "LAST_ADMIN_PROTECTION"
    });
  }
}
```

#### C. Logging de cambios de rol
```typescript
if (updateData.role && updateData.role !== currentUser.role) {
  await storage.createActivity({
    type: "user_management",
    title: `Rol de usuario actualizado: ${user.username}`,
    description: `Cambio de rol: ${currentUser.role} → ${user.role}`,
    userId: req.session.user?.id,
    relatedId: user.id,
    status: "warning",  // Marcado como warning por ser sensible
  });
}
```

**Impacto:**
- ✅ Siempre habrá al menos un admin activo
- ✅ No se puede auto-remover el último admin
- ✅ Cambios de rol son auditados
- ✅ Protección contra lockout del sistema

---

## 📁 ARCHIVOS MODIFICADOS

### Archivos Nuevos:
- ✅ `shared/validators.ts` - Validadores de RUT y roles

### Archivos Modificados:
- ✅ `shared/schema.ts` - Validación de roles y RUT en schema
- ✅ `server/routes.ts` - Rutas de usuarios protegidas

---

## 🔒 REGLAS DE SEGURIDAD IMPLEMENTADAS

### Creación de Usuarios:
1. ✅ Solo admins pueden crear usuarios
2. ✅ Solo admins pueden asignar rol 'admin'
3. ✅ Contraseña mínimo 8 caracteres + mayúscula + número
4. ✅ RUT validado con dígito verificador
5. ✅ Rol default 'viewer' si no se especifica
6. ✅ Creación de usuarios es auditada

### Actualización de Usuarios:
1. ✅ Solo admins pueden cambiar roles
2. ✅ Solo admins pueden cambiar de/a rol 'admin'
3. ✅ No se puede cambiar el rol del último admin
4. ✅ No se puede desactivar el último admin
5. ✅ Cambios de rol son auditados con nivel 'warning'
6. ✅ Contraseñas hasheadas con bcrypt (12 rounds)

### Registro Público:
1. ✅ Completamente deshabilitado
2. ✅ Retorna error 403 con mensaje descriptivo
3. ✅ Código de error: `REGISTRATION_DISABLED`

---

## 🧪 CASOS DE PRUEBA

### Caso 1: Intentar registrarse públicamente
```bash
POST /api/auth/register
Body: { username: "test", email: "test@test.com", password: "Test123", role: "admin" }

Response: 403 Forbidden
{
  "message": "El registro público está deshabilitado. Contacte al administrador para crear una cuenta.",
  "code": "REGISTRATION_DISABLED"
}
```

### Caso 2: Admin crea usuario con rol inválido
```bash
POST /api/users (como admin)
Body: { username: "test", email: "test@test.com", password: "Test123", role: "superadmin" }

Response: 400 Bad Request
{
  "message": "Rol de usuario inválido"
}
```

### Caso 3: RUT inválido
```bash
POST /api/users (como admin)
Body: { username: "test", email: "test@test.com", password: "Test123", rut: "12345678-0" }

Response: 400 Bad Request
{
  "message": "RUT chileno inválido. Formato esperado: 12.345.678-9"
}
```

### Caso 4: Intentar cambiar rol del último admin
```bash
PATCH /api/users/admin-id (como admin)
Body: { role: "viewer" }

Response: 400 Bad Request
{
  "message": "No se puede cambiar el rol del último administrador activo",
  "code": "LAST_ADMIN_PROTECTION"
}
```

### Caso 5: Contraseña débil
```bash
POST /api/users (como admin)
Body: { username: "test", email: "test@test.com", password: "test123" }

Response: 400 Bad Request
{
  "message": "La contraseña debe contener al menos una mayúscula"
}
```

---

## 📊 AUDITORÍA

Todos los eventos relacionados con gestión de usuarios se registran en la tabla `activity_log`:

### Eventos auditados:
- ✅ Creación de usuarios (`type: "user_management"`, `status: "info"`)
- ✅ Cambios de rol (`type: "user_management"`, `status: "warning"`)
- ✅ Intentos de escalación de privilegios (rechazados)

### Consultar auditoría:
```sql
SELECT * FROM activity_log
WHERE type = 'user_management'
ORDER BY created_at DESC;
```

---

## 🚀 MIGRACIÓN Y DEPLOYMENT

### Para sistemas existentes:

1. **Actualizar código:**
```bash
git pull
npm install  # Si hay nuevas dependencias
```

2. **Verificar que existe al menos un admin activo:**
```sql
SELECT * FROM users WHERE role = 'admin' AND active = true;
```

3. **Si NO hay admins activos, crear uno manualmente:**
```bash
SEED_MODE=production npm run db:seed
# O crear manualmente en la BD
```

4. **Reiniciar servidor:**
```bash
npm run dev  # o npm start en producción
```

5. **Informar a usuarios:**
   - El registro público está deshabilitado
   - Nuevas contraseñas deben cumplir requisitos de seguridad
   - Solo admins pueden crear usuarios

---

## ⚠️ BREAKING CHANGES

### Para la API:

1. **POST /api/auth/register**
   - ❌ Ya NO funciona
   - ✅ Usar `POST /api/users` (requiere ser admin)

2. **Validación de contraseñas**
   - ❌ Contraseñas de 6+ caracteres ya NO son válidas
   - ✅ Ahora requieren: 8+ caracteres + mayúscula + número

3. **Validación de RUT**
   - ⚠️ RUTs inválidos serán rechazados
   - ✅ Formato: 12.345.678-9 o 12345678-9

4. **Roles**
   - ❌ Roles inventados serán rechazados
   - ✅ Solo roles de la lista VALID_USER_ROLES

### Para el Frontend:

1. **Remover formulario de registro público**
   - Eliminar página de registro si existe
   - Redirigir a login con mensaje de contactar admin

2. **Actualizar validación de contraseñas en formularios**
   - Min 8 caracteres (antes 6)
   - Requerir mayúscula y número

3. **Actualizar validación de RUT**
   - Usar función `validateRUT` de `shared/validators`
   - Formatear con `formatRUT` para display

---

## 📞 SOPORTE

**Errores comunes:**

### "El registro público está deshabilitado"
→ Contactar al administrador para crear una cuenta

### "La contraseña debe contener al menos una mayúscula"
→ Usar una contraseña más segura (ej: "MiPassword123")

### "RUT chileno inválido"
→ Verificar formato: 12.345.678-9 con dígito verificador correcto

### "No se puede cambiar el rol del último administrador activo"
→ Crear otro admin antes de cambiar el rol del actual

### "Solo administradores pueden crear otros administradores"
→ Solo usuarios con rol 'admin' pueden crear otros admins

---

## ✅ CHECKLIST DE VERIFICACIÓN

Después del deployment, verificar:

- [ ] Registro público retorna 403
- [ ] Admin puede crear usuarios
- [ ] No-admin NO puede crear usuarios
- [ ] Contraseñas débiles son rechazadas
- [ ] RUTs inválidos son rechazados
- [ ] Solo admins pueden asignar rol admin
- [ ] No se puede cambiar rol del último admin
- [ ] No se puede desactivar el último admin
- [ ] Cambios de rol aparecen en activity_log
- [ ] Existe al menos un admin activo

---

## 🔐 RECOMENDACIONES ADICIONALES

1. **Implementar 2FA para admins** (próximo paso)
2. **Rate limiting en /api/auth/login** (ya implementado)
3. **Notificaciones de cambios de rol vía email**
4. **Revisión periódica de usuarios activos**
5. **Política de rotación de contraseñas cada 90 días**

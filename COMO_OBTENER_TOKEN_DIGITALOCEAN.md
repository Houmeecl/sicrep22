# 🔑 Cómo Obtener tu Token de DigitalOcean API

## Paso a Paso

### 1. Inicia Sesión en DigitalOcean
Ve a: **https://cloud.digitalocean.com**

### 2. Ve a API Settings
1. Click en tu avatar (esquina superior derecha)
2. Click en **"API"**
3. O ve directamente a: **https://cloud.digitalocean.com/account/api/tokens**

### 3. Genera un Nuevo Token
1. Click en **"Generate New Token"**
2. Configura:
   ```
   Token Name: SICREP API
   Scopes:
   ✅ Read  (leer información)
   ✅ Write (crear/modificar recursos)
   ```
3. Click **"Generate Token"**

### 4. Copia el Token

⚠️ **IMPORTANTE:** El token se muestra **UNA SOLA VEZ**

```
Ejemplo:
dop_v1_a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6
```

**Cópialo y guárdalo en un lugar seguro**

---

## 🔒 Seguridad del Token

### ✅ Buenas Prácticas:
- Guárdalo en un gestor de contraseñas
- No lo compartas públicamente
- No lo subas a Git
- Revócalo si crees que fue comprometido

### ❌ Nunca hagas:
- ❌ Subirlo a GitHub/GitLab
- ❌ Compartirlo en Slack/Discord
- ❌ Dejarlo en archivos de texto sin cifrar
- ❌ Enviarlo por email

---

## 📝 Usando el Token

### Opción 1: Variable de Entorno (Recomendado)

```bash
# Guardar en tu .bashrc o .zshrc
echo 'export DIGITALOCEAN_TOKEN="tu_token_aqui"' >> ~/.bashrc
source ~/.bashrc

# Usar el script
./create-digitalocean-droplet.sh
```

### Opción 2: Directamente en el Script

```bash
# El script te preguntará por el token
./create-digitalocean-droplet.sh

# Ingresa tu token cuando se solicite
```

### Opción 3: Variable Temporal

```bash
# Solo para esta sesión
export DIGITALOCEAN_TOKEN="tu_token_aqui"
./create-digitalocean-droplet.sh
```

---

## 🧪 Verificar que el Token Funciona

```bash
# Probar con curl
curl -X GET \
  -H "Authorization: Bearer TU_TOKEN_AQUI" \
  "https://api.digitalocean.com/v2/account" | jq .

# Si funciona, verás información de tu cuenta
```

---

## 🔄 Revocar un Token

Si necesitas revocar el token:

1. Ve a: **https://cloud.digitalocean.com/account/api/tokens**
2. Encuentra tu token
3. Click en el ícono de **"Delete"** (🗑️)
4. Confirma

---

## 💡 Tokens de Solo Lectura vs Read/Write

### Read Only (Solo Lectura)
- ✅ Ver droplets
- ✅ Ver volúmenes
- ✅ Ver backups
- ❌ Crear recursos
- ❌ Modificar recursos
- ❌ Eliminar recursos

### Read & Write (Lectura y Escritura)
- ✅ Todo lo de Read Only
- ✅ Crear droplets
- ✅ Crear volúmenes
- ✅ Modificar configuración
- ✅ Eliminar recursos

**Para este script necesitas:** Read & Write ✅

---

## 📚 Documentación Oficial

- **API Docs:** https://docs.digitalocean.com/reference/api/
- **Getting Started:** https://docs.digitalocean.com/reference/api/create-personal-access-token/
- **API Examples:** https://docs.digitalocean.com/reference/api/examples/

---

## 🆘 Problemas Comunes

### "Unauthorized" o "401"
- ✗ Token inválido o revocado
- ✓ Genera un nuevo token

### "Forbidden" o "403"
- ✗ Token sin permisos de Write
- ✓ Crea token con Read & Write

### "Rate Limited" o "429"
- ✗ Demasiadas peticiones
- ✓ Espera un minuto y reintenta

---

## ✅ Checklist

- [ ] Cuenta de DigitalOcean creada
- [ ] Método de pago agregado
- [ ] Token generado con Read & Write
- [ ] Token copiado y guardado
- [ ] Token probado (curl de prueba)
- [ ] Token guardado en variable de entorno

---

¡Listo! Ahora puedes usar el script de creación automática 🚀

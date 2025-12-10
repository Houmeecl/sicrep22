# 🚀 SICREP en DigitalOcean - Guía SÚPER FÁCIL

## ⏱️ Tiempo Total: 20 minutos

---

## 📱 PARTE 1: Crear Servidor (5 minutos)

### Paso 1: Ir a DigitalOcean

Abre tu navegador y ve a:
```
https://www.digitalocean.com
```

Click en **"Sign Up"** (esquina superior derecha)

### Paso 2: Crear Cuenta

Opciones más fáciles:
- 🔵 **Sign up with Google** (recomendado)
- 🐙 **Sign up with GitHub**
- 📧 Email y contraseña

**¡BONUS!** Obtienes **$200 de crédito gratis** por 60 días 🎁

### Paso 3: Verificar Email

Revisa tu email y click en el link de verificación.

### Paso 4: Agregar Método de Pago

Necesitas una tarjeta para verificar (no te cobran hasta usar recursos):
- Tarjeta de crédito/débito
- PayPal

Click en **"Add Payment Method"**

---

## 💻 PARTE 2: Crear Droplet (10 segundos)

### Paso 5: Crear Droplet

1. Click en el botón verde **"Create"** (arriba a la derecha)
2. Click en **"Droplets"**

### Paso 6: Elegir Sistema Operativo

En **"Choose an image"**:

Busca y click en:
```
✅ Ubuntu 24.04 LTS
```

### Paso 7: Elegir Tamaño (EL MÁS IMPORTANTE)

Baja hasta **"Choose Size"**

**Para empezar (Recomendado):**
```
┌─────────────────────────────┐
│  💰 $12/mes                 │
│  📊 2 GB RAM                │
│  💾 50 GB SSD               │
│  🚀 1 vCPU                  │
│  📶 2 TB Transfer           │
└─────────────────────────────┘
```

Click en esa opción ✅

**Opciones:**
- $6/mes (1GB) - Solo para pruebas
- **$12/mes (2GB) - PERFECTO PARA EMPEZAR** ⭐
- $24/mes (4GB) - Si quieres ir en serio
- $48/mes (8GB) - Para escalar

### Paso 8: Elegir Región

En **"Choose a datacenter region"**

**Recomendado para Chile:**
```
✅ Toronto (Canadá)
```

También buenas opciones:
- São Paulo (Brasil)
- New York (USA)

Click en la que prefieras.

### Paso 9: Opciones Adicionales

En **"Select additional options"**:

Marca estas casillas:
```
✅ Monitoring (gratis)
✅ IPv6 (gratis)
✅ Backups (opcional, +$2.40/mes) - RECOMENDADO para producción
```

### Paso 10: Autenticación

En **"Authentication"**:

**Opción más fácil:**
```
🔐 Password
```

Elige una contraseña segura. Anótala bien.

**Opcional (más seguro pero requiere setup):**
- SSH Key (puedes configurarlo después)

### Paso 11: Nombre del Servidor

En **"Choose a hostname"**:

Ponle un nombre, ejemplo:
```
sicrep-produccion
```

### Paso 12: ¡CREAR!

Click en el botón verde **"Create Droplet"** (abajo)

⏱️ **Espera 60 segundos...**

---

## 🎉 ¡LISTO! Ya tienes tu servidor

Verás algo así:

```
┌────────────────────────────────────┐
│  ✅ sicrep-produccion              │
│  🌍 157.230.45.123                 │
│  📍 Toronto                        │
│  💰 $12/month                      │
└────────────────────────────────────┘
```

**COPIA LA IP** (los números como 157.230.45.123)

---

## 🔧 PARTE 3: Conectar al Servidor (2 minutos)

### Paso 13: Abrir Terminal

**En Mac:**
- Presiona `Cmd + Espacio`
- Escribe "Terminal"
- Enter

**En Windows:**
1. Descarga e instala **PuTTY**: https://www.putty.org
2. Ábrelo
3. En "Host Name" pega tu IP
4. Click "Open"
5. Salta al paso 14

**En Linux:**
- Presiona `Ctrl + Alt + T`

### Paso 14: Conectar

Escribe esto (reemplaza con TU IP):

```bash
ssh root@157.230.45.123
```

Te preguntará:
```
Are you sure you want to continue connecting? (yes/no)
```

Escribe: **yes** y presiona Enter

Te pedirá la contraseña que pusiste en el Paso 10.
*Nota: Al escribir la contraseña no se verá nada (es normal)*

Presiona Enter.

### 🎊 ¡Estás dentro!

Deberías ver algo como:
```
root@sicrep-produccion:~#
```

---

## 🛠️ PARTE 4: Instalar Todo Automáticamente (5 minutos)

### Paso 15: Un Solo Comando Mágico ✨

Copia y pega este comando en la terminal:

```bash
curl -o /root/setup.sh https://raw.githubusercontent.com/TU_USUARIO/TU_REPO/main/digitalocean-setup.sh && bash /root/setup.sh
```

O si tienes el archivo localmente, desde tu computadora:

```bash
# Primero, salir del servidor
exit

# Subir el script
scp digitalocean-setup.sh root@TU_IP:/root/setup.sh

# Volver a conectar
ssh root@TU_IP

# Ejecutar
bash /root/setup.sh
```

**¿Qué hace este comando?**
- ✅ Instala Docker
- ✅ Instala Nginx
- ✅ Configura firewall
- ✅ Crea backups automáticos
- ✅ Todo listo en 3-5 minutos

Presiona Enter y espera 3-5 minutos.

---

## 📦 PARTE 5: Subir Tu Aplicación (3 minutos)

### Paso 16: Salir del Servidor

En la terminal, escribe:
```bash
exit
```

### Paso 17: Subir Tu Proyecto

Desde tu computadora, en el directorio de tu proyecto:

```bash
# Ve al directorio de tu proyecto
cd /ruta/a/tu/proyecto/sicrep

# Subir todo al servidor
scp -r . root@TU_IP:/opt/sicrep
```

Reemplaza `TU_IP` con tu IP real.

Espera 1-2 minutos (depende del tamaño del proyecto).

---

## ⚙️ PARTE 6: Configurar y Levantar (2 minutos)

### Paso 18: Volver a Conectar

```bash
ssh root@TU_IP
```

### Paso 19: Ir al Directorio

```bash
cd /opt/sicrep
```

### Paso 20: Configurar Variables

```bash
# Copiar ejemplo
cp .env.example .env

# Editar
nano .env
```

**Cambiar estas líneas:**

```env
# Generar password seguro
POSTGRES_PASSWORD=cambiar_por_esto_abc123456789

# Copiar el mismo password aquí
DATABASE_URL=postgresql://sicrep_user:cambiar_por_esto_abc123456789@postgres:5432/sicrep

# Generar secret aleatorio
SESSION_SECRET=cambiar_por_secret_muy_largo_123456789
```

**Para guardar:**
1. Presiona `Ctrl + O`
2. Presiona `Enter`
3. Presiona `Ctrl + X`

### Paso 21: Levantar la Aplicación

```bash
# Construir
docker-compose build

# Levantar en producción
docker-compose --profile production up -d
```

Espera 2-3 minutos.

### Paso 22: Ver que Todo Funciona

```bash
docker-compose ps
```

Deberías ver:
```
sicrep-db    Up
sicrep-app   Up
```

---

## 🌐 PARTE 7: ¡PROBAR! (1 minuto)

### Paso 23: Abrir en el Navegador

Abre tu navegador y ve a:

```
http://TU_IP:5000
```

Ejemplo: `http://157.230.45.123:5000`

### 🎉 ¡DEBERÍAS VER TU APLICACIÓN!

---

## 🔐 BONUS: Agregar Dominio y HTTPS (Opcional, 10 minutos)

### Si tienes un dominio (ej: miempresa.com):

**1. Configurar DNS:**

En tu proveedor de dominio (GoDaddy, Namecheap, etc.):

```
Tipo: A
Host: @
Valor: TU_IP
TTL: Automatic
```

```
Tipo: A
Host: www
Valor: TU_IP
TTL: Automatic
```

Espera 5-30 minutos.

**2. En el servidor, instalar SSL:**

```bash
# Instalar Certbot (si no lo hizo el script)
apt install -y certbot python3-certbot-nginx

# Obtener certificado
certbot --nginx -d tudominio.com -d www.tudominio.com
```

Sigue las instrucciones:
1. Ingresa tu email
2. Acepta términos (Y)
3. Elige opción 2 (Redirect)

**¡Listo!** Tu app estará en: `https://tudominio.com`

---

## 📊 Resumen de Costos

```
Droplet 2GB:     $12.00/mes
Backups (20%):   +$2.40/mes (opcional)
────────────────────────────
TOTAL:           $12-14/mes
```

**Puedes cancelar cuando quieras** (solo pagas por días usados)

---

## 🆘 Ayuda Rápida

### "No puedo conectar por SSH"

**En DigitalOcean:**
1. Ve a tu droplet
2. Click en "Access" (menú izquierdo)
3. Click en "Launch Console"
4. Úsalo desde el navegador

### "Olvidé mi contraseña"

**En DigitalOcean:**
1. Ve a tu droplet
2. Click en "Access"
3. Click en "Reset Root Password"
4. Te llegará por email

### "Docker no funciona"

```bash
# Ver logs
docker-compose logs app-prod

# Reiniciar
docker-compose restart
```

### "La app no carga"

```bash
# Ver estado
docker-compose ps

# Ver que usa el puerto correcto
curl http://localhost:5000
```

---

## ✅ Checklist Final

Asegúrate de tener:

- [ ] Cuenta de DigitalOcean creada
- [ ] Droplet creado ($12/mes recomendado)
- [ ] Conectado por SSH
- [ ] Script de setup ejecutado
- [ ] Proyecto subido
- [ ] Variables configuradas (.env)
- [ ] Aplicación corriendo
- [ ] Probado en navegador (http://IP:5000)
- [ ] (Opcional) Dominio configurado
- [ ] (Opcional) HTTPS activo

---

## 🎊 ¡FELICITACIONES!

Tu aplicación SICREP está corriendo en producción:

```
✅ Servidor profesional en la nube
✅ 99.99% uptime
✅ Backups automáticos
✅ Escalable cuando necesites
✅ $12/mes solamente
```

---

## 📞 Próximos Pasos

1. **Probar todas las funcionalidades**
2. **Invitar a tus primeros usuarios**
3. **Monitorear en el dashboard de DigitalOcean**
4. **Escalar cuando necesites más capacidad**

---

## 💬 ¿Necesitas Ayuda?

Si algo no funciona o tienes dudas, avísame y te ayudo paso a paso 🚀

Dashboard de tu droplet:
```
https://cloud.digitalocean.com/droplets
```

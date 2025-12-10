# 🚀 Guía Completa de Migración a Servidor

## Tu proyecto YA ESTÁ LISTO para deployment con Docker! ✅

---

## 📋 Opciones de Deployment

### 1. **DigitalOcean** (Recomendado) 💎
**Precio:** Desde $6 USD/mes
**Dificultad:** ⭐⭐ Fácil
**Tiempo:** 15-30 minutos

### 2. **AWS EC2**
**Precio:** Desde $5 USD/mes (t3.micro)
**Dificultad:** ⭐⭐⭐ Media
**Tiempo:** 30-45 minutos

### 3. **Google Cloud Platform**
**Precio:** Desde $5 USD/mes
**Dificultad:** ⭐⭐⭐ Media
**Tiempo:** 30-45 minutos

### 4. **Render.com** (Muy Fácil)
**Precio:** Gratis (con límites) / $7 USD/mes
**Dificultad:** ⭐ Muy Fácil
**Tiempo:** 10-15 minutos

### 5. **Railway** (Más Simple)
**Precio:** Gratis (con límites) / $5 USD/mes
**Dificultad:** ⭐ Muy Fácil
**Tiempo:** 5-10 minutos

### 6. **VPS Propio** (Contabo, OVH, etc.)
**Precio:** Desde $4 USD/mes
**Dificultad:** ⭐⭐⭐⭐ Avanzada
**Tiempo:** 1-2 horas

---

# 🎯 OPCIÓN RECOMENDADA: DigitalOcean

## Por qué DigitalOcean:
✅ Fácil de usar
✅ Precio competitivo
✅ Buena documentación
✅ Docker pre-instalado
✅ Backups automáticos disponibles
✅ Red rápida en LATAM

---

## 🚢 Deployment con DigitalOcean (Paso a Paso)

### Paso 1: Crear cuenta en DigitalOcean

1. Ve a [DigitalOcean.com](https://www.digitalocean.com)
2. Regístrate (tienen $200 de crédito para nuevos usuarios por 60 días)
3. Verifica tu cuenta con tarjeta de crédito o PayPal

### Paso 2: Crear un Droplet (Servidor)

1. Click en **"Create" → "Droplets"**
2. **Configuración recomendada:**
   ```
   Imagen: Ubuntu 24.04 LTS
   Plan: Basic
   CPU: Regular
   RAM: 2 GB ($18/mes) o 1 GB ($6/mes)
   Región: New York, Toronto o São Paulo (más cerca de Chile)
   ```

3. **Opciones adicionales:**
   - ✅ Monitoring (gratis)
   - ✅ Backups (opcional, $1.20/mes)
   - ❌ IPv6 (no necesario por ahora)

4. **Autenticación:**
   - SSH Key (recomendado) o Password

5. Click **"Create Droplet"**

### Paso 3: Conectar al servidor

```bash
# Obtén la IP de tu droplet (aparece en el dashboard)
ssh root@TU_IP_DEL_DROPLET

# Ejemplo:
ssh root@157.230.123.456
```

### Paso 4: Instalar Docker en el servidor

```bash
# Actualizar sistema
apt update && apt upgrade -y

# Instalar Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Instalar Docker Compose
apt install docker-compose -y

# Verificar instalación
docker --version
docker-compose --version
```

### Paso 5: Instalar Git y clonar tu proyecto

```bash
# Instalar Git
apt install git -y

# Clonar tu repositorio (reemplaza con tu URL)
cd /opt
git clone https://github.com/TU_USUARIO/TU_REPO.git sicrep
cd sicrep

# O subir archivos con SCP (desde tu computadora):
scp -r /ruta/local/del/proyecto root@TU_IP:/opt/sicrep
```

### Paso 6: Configurar variables de entorno

```bash
# Crear archivo .env
nano .env
```

Agrega:
```env
# Base de datos
POSTGRES_PASSWORD=TU_PASSWORD_SEGURA_AQUI_2024
DATABASE_URL=postgresql://sicrep_user:TU_PASSWORD_SEGURA_AQUI_2024@postgres:5432/sicrep

# Sesiones
SESSION_SECRET=TU_SECRET_MUY_LARGO_Y_ALEATORIO_123456789

# Puerto (no cambiar si usas docker-compose)
PORT=5000

# Ambiente
NODE_ENV=production
```

Guarda: `Ctrl + O`, `Enter`, `Ctrl + X`

### Paso 7: Construir y levantar con Docker

```bash
# Construir imágenes
docker-compose build

# Levantar en producción
docker-compose --profile production up -d

# Ver logs
docker-compose logs -f app-prod

# Verificar que todo está corriendo
docker-compose ps
```

### Paso 8: Configurar Firewall

```bash
# Permitir puertos necesarios
ufw allow 22/tcp    # SSH
ufw allow 80/tcp    # HTTP
ufw allow 443/tcp   # HTTPS
ufw allow 5000/tcp  # App (temporal)
ufw enable
```

### Paso 9: Configurar Nginx como Proxy Reverso

```bash
# Instalar Nginx
apt install nginx -y

# Crear configuración
nano /etc/nginx/sites-available/sicrep
```

Contenido:
```nginx
server {
    listen 80;
    server_name tu-dominio.com www.tu-dominio.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Activar sitio
ln -s /etc/nginx/sites-available/sicrep /etc/nginx/sites-enabled/
rm /etc/nginx/sites-enabled/default

# Verificar configuración
nginx -t

# Reiniciar Nginx
systemctl restart nginx
```

### Paso 10: Configurar SSL con Let's Encrypt (HTTPS)

```bash
# Instalar Certbot
apt install certbot python3-certbot-nginx -y

# Obtener certificado SSL (reemplaza tu-dominio.com)
certbot --nginx -d tu-dominio.com -d www.tu-dominio.com

# Seguir las instrucciones (ingresar email, aceptar términos)
# Elegir: Redirect HTTP to HTTPS (opción 2)

# Certificado se renovará automáticamente
```

### Paso 11: Configurar dominio

En tu proveedor de dominio (Namecheap, GoDaddy, etc.):

1. Ve a DNS Settings
2. Agrega registro tipo **A**:
   ```
   Host: @
   Value: TU_IP_DEL_DROPLET
   TTL: Automatic
   ```
3. Agrega registro tipo **A** para www:
   ```
   Host: www
   Value: TU_IP_DEL_DROPLET
   TTL: Automatic
   ```

Espera 5-30 minutos para propagación DNS.

---

## 🔄 Actualizar la aplicación

```bash
# SSH al servidor
ssh root@TU_IP

# Ir al directorio
cd /opt/sicrep

# Detener contenedores
docker-compose --profile production down

# Obtener últimos cambios
git pull

# Reconstruir y levantar
docker-compose --profile production up -d --build

# Ver logs
docker-compose logs -f app-prod
```

---

## 📊 Monitoreo y Logs

```bash
# Ver logs en tiempo real
docker-compose logs -f app-prod

# Ver logs de base de datos
docker-compose logs -f postgres

# Ver estado de contenedores
docker-compose ps

# Ver uso de recursos
docker stats

# Acceder al contenedor
docker-compose exec app-prod sh
```

---

# ⚡ OPCIÓN MÁS RÁPIDA: Railway

## Deployment en Railway (5 minutos)

### Paso 1: Crear cuenta
1. Ve a [railway.app](https://railway.app)
2. Regístrate con GitHub

### Paso 2: Crear proyecto
1. Click **"New Project"**
2. Selecciona **"Deploy from GitHub repo"**
3. Autoriza Railway para acceder a tu repo
4. Selecciona tu repositorio

### Paso 3: Configurar variables de entorno
1. En el dashboard, click en tu servicio
2. Ve a **"Variables"**
3. Agrega:
   ```
   POSTGRES_PASSWORD=tu_password_segura
   SESSION_SECRET=tu_secret_aleatorio
   NODE_ENV=production
   PORT=5000
   ```

### Paso 4: Agregar base de datos
1. Click **"New" → "Database" → "PostgreSQL"**
2. Railway creará automáticamente la variable `DATABASE_URL`

### Paso 5: Deploy
¡Listo! Railway detectará automáticamente tu Dockerfile y desplegará.

URL: `https://tu-proyecto.railway.app`

---

# 🐳 Comandos Docker Útiles

```bash
# Ver contenedores activos
docker ps

# Ver todos los contenedores
docker ps -a

# Detener todos los contenedores
docker-compose down

# Limpiar imágenes no usadas
docker system prune -a

# Ver logs de un contenedor específico
docker logs sicrep-app

# Entrar a un contenedor
docker exec -it sicrep-app sh

# Backup de base de datos
docker exec sicrep-db pg_dump -U sicrep_user sicrep > backup.sql

# Restaurar base de datos
cat backup.sql | docker exec -i sicrep-db psql -U sicrep_user sicrep
```

---

# 🔒 Seguridad Importante

## 1. Cambiar contraseñas por defecto
```bash
# Generar password segura
openssl rand -base64 32
```

## 2. Configurar fail2ban (prevenir ataques SSH)
```bash
apt install fail2ban -y
systemctl enable fail2ban
systemctl start fail2ban
```

## 3. Actualizar regularmente
```bash
apt update && apt upgrade -y
docker-compose pull
docker-compose --profile production up -d
```

## 4. Backups automáticos
```bash
# Crear script de backup
nano /root/backup.sh
```

Contenido:
```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
docker exec sicrep-db pg_dump -U sicrep_user sicrep | gzip > /backups/backup_$DATE.sql.gz
# Mantener solo últimos 7 días
find /backups -type f -mtime +7 -delete
```

```bash
chmod +x /root/backup.sh

# Agregar a crontab (diario a las 2am)
crontab -e
# Agregar línea:
0 2 * * * /root/backup.sh
```

---

# 📈 Recomendaciones de Hardware

## Para desarrollo/testing:
- **RAM:** 1 GB
- **CPU:** 1 core
- **Disco:** 25 GB
- **Precio:** ~$6/mes

## Para producción pequeña (< 100 usuarios):
- **RAM:** 2 GB
- **CPU:** 1-2 cores
- **Disco:** 50 GB
- **Precio:** ~$12-18/mes

## Para producción media (100-1000 usuarios):
- **RAM:** 4 GB
- **CPU:** 2 cores
- **Disco:** 80 GB
- **Precio:** ~$24-36/mes

## Para producción grande (> 1000 usuarios):
- **RAM:** 8 GB+
- **CPU:** 4+ cores
- **Disco:** 160 GB+
- **Precio:** ~$48+/mes

---

# 🆘 Troubleshooting

## Problema: Contenedor no inicia
```bash
docker-compose logs app-prod
# Revisar errores en los logs
```

## Problema: No se conecta a la base de datos
```bash
# Verificar que postgres esté corriendo
docker-compose ps

# Verificar variables de entorno
docker-compose exec app-prod env | grep DATABASE
```

## Problema: "Out of memory"
```bash
# Ver uso de memoria
free -h

# Agregar swap
fallocate -l 2G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
```

## Problema: Puerto ya en uso
```bash
# Ver qué está usando el puerto 5000
lsof -i :5000

# Matar proceso si es necesario
kill -9 PID_DEL_PROCESO
```

---

# 📞 Soporte

- **DigitalOcean Docs:** https://docs.digitalocean.com
- **Docker Docs:** https://docs.docker.com
- **Railway Docs:** https://docs.railway.app

---

# ✅ Checklist Final

- [ ] Servidor creado y accesible por SSH
- [ ] Docker y Docker Compose instalados
- [ ] Proyecto clonado/subido al servidor
- [ ] Variables de entorno configuradas
- [ ] Contenedores corriendo exitosamente
- [ ] Nginx configurado
- [ ] SSL/HTTPS habilitado
- [ ] Dominio apuntando al servidor
- [ ] Firewall configurado
- [ ] Backups automáticos configurados
- [ ] Monitoreo activo

---

¿Prefieres que te ayude con alguna opción específica? 🚀

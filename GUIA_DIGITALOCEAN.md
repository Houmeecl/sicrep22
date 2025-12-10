# 🌊 Guía Completa: SICREP en DigitalOcean

## ✅ Por qué es una buena elección

- ✨ Interface super intuitiva
- 💰 Precios claros y predecibles
- 🚀 Deploy en 15-30 minutos
- 📈 Escalar es fácil (sin downtime)
- 🔒 Seguridad robusta
- 🌎 Datacenters cerca de Chile (Toronto, São Paulo)
- 💬 Buen soporte y documentación

---

## 🎁 BONO: Crédito Gratis

Usa este link para obtener **$200 de crédito gratis por 60 días**:
https://m.do.co/c/YOUR_REFERRAL_CODE

(O busca "DigitalOcean referral" en Google)

---

# 🚀 PARTE 1: Configuración Inicial

## Paso 1: Crear Cuenta en DigitalOcean

1. Ve a **https://www.digitalocean.com**
2. Click en **"Sign Up"**
3. Regístrate con:
   - Email
   - O GitHub (recomendado)
   - O Google

4. Verifica tu email

5. **Agregar método de pago:**
   - Tarjeta de crédito/débito
   - PayPal

   💡 No te cobrarán hasta que uses los recursos

---

## Paso 2: Crear SSH Key (Recomendado)

**En tu computadora (Mac/Linux):**
```bash
# Generar SSH key
ssh-keygen -t ed25519 -C "tu-email@ejemplo.com"

# Presiona Enter 3 veces (sin passphrase para facilidad)

# Ver tu clave pública
cat ~/.ssh/id_ed25519.pub
```

**En Windows (PowerShell):**
```powershell
# Generar SSH key
ssh-keygen -t ed25519 -C "tu-email@ejemplo.com"

# Ver tu clave pública
type $env:USERPROFILE\.ssh\id_ed25519.pub
```

**Copiar la salida completa** (empieza con `ssh-ed25519 AAAA...`)

### Agregar SSH Key a DigitalOcean:

1. En DigitalOcean, ve a **Settings → Security → SSH Keys**
2. Click **"Add SSH Key"**
3. Pega tu clave pública
4. Nombre: "Mi Laptop" o "Trabajo"
5. Click **"Add SSH Key"**

---

## Paso 3: Crear Droplet (Servidor)

### 3.1 Click en **"Create" → "Droplets"**

### 3.2 Elegir Imagen
```
✅ Ubuntu 24.04 LTS x64
```

### 3.3 Elegir Plan - RECOMENDACIONES:

#### 🧪 Para Testing/MVP ($6/mes):
```
Plan: Basic
CPU: Regular
RAM: 1 GB
Disco: 25 GB SSD
Transferencia: 1 TB
```
**Capacidad:** 5-20 empresas, demos

#### ⭐ Para Producción Inicial ($12/mes):
```
Plan: Basic
CPU: Regular
RAM: 2 GB
Disco: 50 GB SSD
Transferencia: 2 TB
```
**Capacidad:** 20-50 empresas

#### 🚀 Para Producción Seria ($24/mes) - RECOMENDADO:
```
Plan: Premium Intel
CPU: Regular (Dedicated)
RAM: 4 GB
Disco: 80 GB SSD
Transferencia: 4 TB
```
**Capacidad:** 50-200 empresas

### 3.4 Elegir Datacenter

**Recomendado para Chile:**
```
1. Toronto (Canadá) - 180-220ms latencia
2. São Paulo (Brasil) - 180-250ms latencia
3. New York - 200-240ms latencia
```

💡 Elige el más cercano a tus clientes principales

### 3.5 Opciones Adicionales

**Habilitar:**
- ✅ **Monitoring** (gratis) - IMPORTANTE
- ✅ **IPv6** (opcional)
- ✅ **Backups** (20% adicional) - RECOMENDADO para producción
- ❌ Managed Databases (caro, no necesario)
- ❌ Load Balancers (no necesario aún)

### 3.6 Autenticación

**Seleccionar:**
- ✅ **SSH Key** (la que creaste) - RECOMENDADO
- O Password (menos seguro)

### 3.7 Nombre del Droplet

```
sicrep-production
# o
sicrep-prod-toronto
```

### 3.8 Click **"Create Droplet"**

⏱️ Toma 30-60 segundos en crear

---

## Paso 4: Conectar al Servidor

### Obtener IP del Droplet

1. En el dashboard verás tu droplet
2. Copia la **IP Address** (ej: 157.230.123.45)

### Conectar por SSH

```bash
# Conectar como root
ssh root@TU_IP_AQUI

# Ejemplo:
ssh root@157.230.123.45
```

La primera vez preguntará:
```
Are you sure you want to continue connecting? (yes/no)
```
Escribe: **yes**

🎉 ¡Estás dentro del servidor!

---

# 🛠️ PARTE 2: Configurar el Servidor

## Paso 5: Actualizar Sistema

```bash
# Actualizar paquetes
apt update && apt upgrade -y

# Instalar herramientas básicas
apt install -y curl wget git nano htop
```

---

## Paso 6: Instalar Docker

```bash
# Instalar Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Instalar Docker Compose
apt install -y docker-compose

# Verificar instalación
docker --version
docker-compose --version

# Habilitar Docker en inicio
systemctl enable docker
systemctl start docker
```

**Salida esperada:**
```
Docker version 24.0.x
docker-compose version 1.29.x
```

---

## Paso 7: Configurar Firewall

```bash
# Instalar UFW (viene instalado pero lo habilitamos)
ufw allow OpenSSH
ufw allow 80/tcp     # HTTP
ufw allow 443/tcp    # HTTPS
ufw allow 5000/tcp   # App (temporal)

# Habilitar firewall
ufw --force enable

# Ver estado
ufw status
```

**Salida esperada:**
```
Status: active

To                         Action      From
--                         ------      ----
OpenSSH                    ALLOW       Anywhere
80/tcp                     ALLOW       Anywhere
443/tcp                    ALLOW       Anywhere
5000/tcp                   ALLOW       Anywhere
```

---

## Paso 8: Subir tu Proyecto

### Opción A: Desde GitHub (Recomendado)

```bash
# Ir al directorio /opt
cd /opt

# Clonar repositorio
git clone https://github.com/TU_USUARIO/TU_REPO.git sicrep

# Entrar al directorio
cd sicrep

# Ver archivos
ls -la
```

### Opción B: Subir desde tu computadora

**En tu computadora (no en el servidor):**

```bash
# Desde el directorio de tu proyecto
scp -r . root@TU_IP:/opt/sicrep
```

---

## Paso 9: Configurar Variables de Entorno

```bash
# Crear archivo .env
cd /opt/sicrep
nano .env
```

**Contenido del .env:**
```env
# Base de datos
POSTGRES_PASSWORD=TU_PASSWORD_SEGURA_AQUI_2024_CAMBIAR
DATABASE_URL=postgresql://sicrep_user:TU_PASSWORD_SEGURA_AQUI_2024_CAMBIAR@postgres:5432/sicrep

# Sesión (genera una clave aleatoria)
SESSION_SECRET=$(openssl rand -base64 32)

# Ambiente
NODE_ENV=production
PORT=5000

# Dominio (opcional, agregar después)
# DOMAIN=sicrep.com
# ALLOWED_ORIGINS=https://sicrep.com,https://www.sicrep.com
```

**Para generar un password seguro:**
```bash
# Generar password de 32 caracteres
openssl rand -base64 32
```

**Copiar y pegar** el resultado en `POSTGRES_PASSWORD` y `DATABASE_URL`

**Guardar archivo:**
- `Ctrl + O` (guardar)
- `Enter` (confirmar)
- `Ctrl + X` (salir)

---

## Paso 10: Levantar la Aplicación

```bash
# Asegúrate de estar en el directorio del proyecto
cd /opt/sicrep

# Construir imágenes
docker-compose build

# Levantar en modo producción
docker-compose --profile production up -d

# Ver logs
docker-compose logs -f app-prod
```

**Salida esperada:**
```
Creating sicrep-db ... done
Creating sicrep-app ... done
```

**Para salir de los logs:** `Ctrl + C`

---

## Paso 11: Verificar que Funciona

```bash
# Ver estado de contenedores
docker-compose ps

# Debería mostrar:
# sicrep-db    Up
# sicrep-app   Up

# Probar la aplicación localmente
curl http://localhost:5000

# Si ves HTML, ¡funciona! 🎉
```

**Probar desde tu navegador:**
```
http://TU_IP:5000
```

Ejemplo: `http://157.230.123.45:5000`

---

# 🌐 PARTE 3: Configurar Dominio y SSL

## Paso 12: Configurar Dominio

### Opción A: Ya tienes un dominio

**En tu proveedor de dominio (GoDaddy, Namecheap, etc.):**

1. Ve a **DNS Settings**
2. Agrega registro tipo **A**:
   ```
   Type: A
   Host: @
   Value: TU_IP_DEL_DROPLET
   TTL: Automatic (o 3600)
   ```

3. Agrega registro tipo **A** para www:
   ```
   Type: A
   Host: www
   Value: TU_IP_DEL_DROPLET
   TTL: Automatic
   ```

4. Guarda cambios

⏱️ La propagación DNS toma 5-30 minutos

### Opción B: Comprar dominio en DigitalOcean

1. En DigitalOcean: **Networking → Domains**
2. Click **"Add Domain"**
3. Busca y compra tu dominio
4. Se configurará automáticamente

---

## Paso 13: Instalar Nginx

```bash
# Instalar Nginx
apt install -y nginx

# Verificar que está corriendo
systemctl status nginx

# Debería decir "active (running)"
```

---

## Paso 14: Configurar Nginx como Proxy

```bash
# Crear configuración
nano /etc/nginx/sites-available/sicrep
```

**Contenido (reemplaza tu-dominio.com):**

```nginx
server {
    listen 80;
    server_name tu-dominio.com www.tu-dominio.com;

    # Logs
    access_log /var/log/nginx/sicrep-access.log;
    error_log /var/log/nginx/sicrep-error.log;

    # Proxy a la aplicación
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

        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Tamaño máximo de archivos
    client_max_body_size 50M;
}
```

**Guardar:** `Ctrl + O`, `Enter`, `Ctrl + X`

```bash
# Activar sitio
ln -s /etc/nginx/sites-available/sicrep /etc/nginx/sites-enabled/

# Eliminar sitio por defecto
rm /etc/nginx/sites-enabled/default

# Verificar configuración
nginx -t

# Debe decir "syntax is ok" y "test is successful"

# Reiniciar Nginx
systemctl restart nginx
```

---

## Paso 15: Instalar SSL (HTTPS)

```bash
# Instalar Certbot
apt install -y certbot python3-certbot-nginx

# Obtener certificado SSL
certbot --nginx -d tu-dominio.com -d www.tu-dominio.com

# Seguir las instrucciones:
# 1. Ingresa tu email
# 2. Acepta términos (Y)
# 3. Opción redirect: Elige 2 (Redirect HTTP a HTTPS)
```

**Certbot configurará automáticamente:**
- ✅ Certificado SSL
- ✅ Renovación automática
- ✅ Redirect HTTP → HTTPS

**Verificar:**
```
https://tu-dominio.com
```

🎉 ¡Deberías ver tu aplicación con HTTPS!

---

# 🔧 PARTE 4: Mantenimiento y Comandos Útiles

## Comandos Docker

```bash
# Ver contenedores activos
docker-compose ps

# Ver logs en tiempo real
docker-compose logs -f app-prod

# Detener aplicación
docker-compose --profile production down

# Reiniciar aplicación
docker-compose --profile production restart

# Reconstruir y levantar
docker-compose --profile production up -d --build

# Ver uso de recursos
docker stats
```

## Comandos Nginx

```bash
# Ver estado
systemctl status nginx

# Reiniciar
systemctl restart nginx

# Ver logs de error
tail -f /var/log/nginx/sicrep-error.log

# Ver logs de acceso
tail -f /var/log/nginx/sicrep-access.log
```

## Monitoreo del Servidor

```bash
# Ver uso de recursos
htop

# Ver uso de disco
df -h

# Ver uso de RAM
free -h

# Ver procesos que más consumen CPU
ps aux --sort=-%cpu | head -10

# Ver procesos que más consumen RAM
ps aux --sort=-%mem | head -10
```

## Actualizar la Aplicación

```bash
# SSH al servidor
ssh root@TU_IP

# Ir al directorio
cd /opt/sicrep

# Detener aplicación
docker-compose --profile production down

# Obtener cambios (si usas Git)
git pull

# O subir archivos nuevos con scp desde tu computadora:
# scp -r . root@TU_IP:/opt/sicrep

# Reconstruir y levantar
docker-compose --profile production up -d --build

# Ver logs
docker-compose logs -f app-prod
```

---

# 💾 PARTE 5: Backups

## Configurar Backups Automáticos de Base de Datos

```bash
# Crear directorio de backups
mkdir -p /backups/sicrep

# Crear script de backup
nano /root/backup-sicrep.sh
```

**Contenido:**
```bash
#!/bin/bash

# Fecha actual
DATE=$(date +%Y%m%d_%H%M%S)

# Directorio de backups
BACKUP_DIR="/backups/sicrep"

# Hacer backup
docker exec sicrep-db pg_dump -U sicrep_user sicrep | gzip > "$BACKUP_DIR/backup_$DATE.sql.gz"

# Mantener solo últimos 7 días
find "$BACKUP_DIR" -type f -mtime +7 -delete

# Log
echo "$(date): Backup completado - backup_$DATE.sql.gz" >> /var/log/sicrep-backups.log
```

**Hacer ejecutable:**
```bash
chmod +x /root/backup-sicrep.sh

# Probar
/root/backup-sicrep.sh

# Verificar que se creó
ls -lh /backups/sicrep/
```

## Programar Backups Diarios

```bash
# Editar crontab
crontab -e

# Agregar al final (backup diario a las 2am):
0 2 * * * /root/backup-sicrep.sh
```

## Restaurar un Backup

```bash
# Listar backups
ls -lh /backups/sicrep/

# Restaurar (reemplaza FECHA con tu archivo)
gunzip < /backups/sicrep/backup_FECHA.sql.gz | docker exec -i sicrep-db psql -U sicrep_user sicrep
```

---

# 🔒 PARTE 6: Seguridad Avanzada

## Cambiar Puerto SSH (Opcional)

```bash
# Editar configuración SSH
nano /etc/ssh/sshd_config

# Cambiar línea:
# Port 22
# Por:
# Port 2222

# Reiniciar SSH
systemctl restart sshd

# Agregar nuevo puerto al firewall
ufw allow 2222/tcp
ufw delete allow OpenSSH

# Probar nueva conexión ANTES de cerrar la actual:
ssh -p 2222 root@TU_IP
```

## Instalar Fail2Ban (Prevenir ataques)

```bash
# Instalar
apt install -y fail2ban

# Habilitar e iniciar
systemctl enable fail2ban
systemctl start fail2ban

# Ver estado
fail2ban-client status
```

## Deshabilitar Login Root (Opcional)

```bash
# Primero crear usuario regular
adduser sicrep

# Agregar a sudo
usermod -aG sudo sicrep

# Copiar SSH key
mkdir -p /home/sicrep/.ssh
cp ~/.ssh/authorized_keys /home/sicrep/.ssh/
chown -R sicrep:sicrep /home/sicrep/.ssh

# Probar login con nuevo usuario
# En otra terminal:
ssh sicrep@TU_IP

# Si funciona, deshabilitar root:
nano /etc/ssh/sshd_config
# Cambiar: PermitRootLogin yes
# Por:     PermitRootLogin no

systemctl restart sshd
```

---

# 📊 PARTE 7: Monitoreo y Alertas

## Habilitar Monitoreo de DigitalOcean

1. En el droplet: **Monitoring**
2. Ver gráficas de:
   - CPU
   - RAM
   - Disco
   - Bandwidth

## Configurar Alertas

1. En DigitalOcean: **Monitoring → Alert Policies**
2. Click **"Create Alert Policy"**
3. Configurar alertas:

**CPU Alto:**
```
Metric: CPU Usage
Condition: Above 80%
Duration: 5 minutes
Email: tu-email@ejemplo.com
```

**Disco Lleno:**
```
Metric: Disk Usage
Condition: Above 80%
Duration: 5 minutes
Email: tu-email@ejemplo.com
```

**RAM Alta:**
```
Metric: Memory Usage
Condition: Above 85%
Duration: 5 minutes
Email: tu-email@ejemplo.com
```

---

# 🎯 PARTE 8: Optimizaciones

## Agregar Swap (Memoria Virtual)

```bash
# Crear archivo swap de 2GB
fallocate -l 2G /swapfile

# Configurar permisos
chmod 600 /swapfile

# Formatear como swap
mkswap /swapfile

# Activar
swapon /swapfile

# Hacer permanente
echo '/swapfile none swap sw 0 0' >> /etc/fstab

# Verificar
free -h
```

## Configurar Límites de Recursos

```bash
# Editar límites del sistema
nano /etc/security/limits.conf

# Agregar al final:
* soft nofile 65535
* hard nofile 65535
```

---

# ✅ Checklist Final

Asegúrate de haber completado:

- [ ] Droplet creado y accesible
- [ ] Docker instalado
- [ ] Firewall configurado
- [ ] Proyecto subido al servidor
- [ ] Variables de entorno configuradas
- [ ] Aplicación corriendo (docker-compose up)
- [ ] Nginx instalado y configurado
- [ ] Dominio apuntando al servidor
- [ ] SSL/HTTPS funcionando
- [ ] Backups automáticos configurados
- [ ] Monitoreo habilitado
- [ ] Alertas configuradas

---

# 🆘 Troubleshooting

## Problema: No puedo conectar por SSH

```bash
# Verificar IP correcta
# Verificar firewall local
# Usar consola web de DigitalOcean: Droplet → Access → Launch Console
```

## Problema: Aplicación no responde

```bash
# Ver logs
docker-compose logs app-prod

# Ver estado
docker-compose ps

# Reiniciar
docker-compose --profile production restart
```

## Problema: Dominio no resuelve

```bash
# Verificar DNS (desde tu computadora)
dig tu-dominio.com
nslookup tu-dominio.com

# Debe mostrar tu IP
```

## Problema: SSL no funciona

```bash
# Verificar Nginx
nginx -t

# Ver logs de Certbot
tail -f /var/log/letsencrypt/letsencrypt.log

# Renovar manualmente
certbot renew --force-renewal
```

---

# 📞 Soporte

- **DigitalOcean Docs:** https://docs.digitalocean.com
- **DigitalOcean Support:** tickets@digitalocean.com
- **Community:** https://www.digitalocean.com/community

---

# 🎉 ¡Listo!

Tu aplicación SICREP está corriendo en producción con:
- ✅ HTTPS seguro
- ✅ Dominio personalizado
- ✅ Backups automáticos
- ✅ Monitoreo activo
- ✅ Alertas configuradas

**URL de tu app:** https://tu-dominio.com

¡Felicitaciones! 🚀

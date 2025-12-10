# ☁️ SICREP en Google Cloud Platform (GCP)

## ✨ Por qué Google Cloud

- 💰 **$300 de crédito gratis** por 90 días
- 🌎 Datacenter en **São Paulo, Brasil** (baja latencia a Chile)
- 🚀 Infraestructura de Google
- 📈 Muy escalable
- 🔒 Seguridad enterprise
- 💪 Mejor rendimiento precio/valor

---

## 💎 Ventajas vs DigitalOcean

| Característica | Google Cloud | DigitalOcean |
|----------------|--------------|--------------|
| **Crédito Gratis** | $300/90 días | $200/60 días |
| **Facturación** | Por minuto | Por hora |
| **Latencia Chile** | ~100ms (São Paulo) | ~180ms (Toronto) |
| **UI** | Compleja | Simple |
| **Precio/mes** | Similar | Similar |
| **Escalabilidad** | Excelente | Buena |

---

# 🚀 PARTE 1: Configuración Inicial

## Paso 1: Crear Cuenta en Google Cloud

1. Ve a: **https://cloud.google.com**
2. Click en **"Get started for free"** o **"Comenzar gratis"**
3. Inicia sesión con tu cuenta de Google

### Verificación:
- Tarjeta de crédito/débito (no te cobran durante trial)
- Información personal
- Click **"Acepto"**

🎁 **Recibes $300 USD de crédito gratis por 90 días**

---

## Paso 2: Crear Proyecto

1. En el dashboard, click en **"Select a project"** (arriba)
2. Click **"New Project"**
3. Nombre del proyecto:
   ```
   sicrep-production
   ```
4. Click **"Create"**

⏱️ Toma 10-20 segundos

---

## Paso 3: Habilitar Compute Engine API

1. En el menú lateral (☰), busca **"Compute Engine"**
2. Click en **"VM instances"**
3. Click **"Enable"** (habilitar API)

⏱️ Toma 1-2 minutos

---

# 💻 PARTE 2: Crear VM Instance (Servidor)

## Paso 4: Crear Nueva VM

1. En **Compute Engine → VM instances**
2. Click **"Create Instance"**

### Configuración Recomendada:

#### **Nombre:**
```
sicrep-vm-production
```

#### **Región:** ⭐ IMPORTANTE
```
Region: southamerica-east1 (São Paulo)
Zone: southamerica-east1-a
```

💡 **Razón:** Es la región más cercana a Chile (~100-150ms latencia)

#### **Machine Configuration:**

##### Para Testing/MVP ($15/mes):
```
Series: E2
Machine type: e2-small
  • 2 vCPUs
  • 2 GB RAM
```

##### Para Producción Inicial ($30/mes): ⭐ RECOMENDADO
```
Series: E2
Machine type: e2-medium
  • 2 vCPUs
  • 4 GB RAM
```

##### Para Producción Seria ($60/mes):
```
Series: E2
Machine type: e2-standard-2
  • 2 vCPUs
  • 8 GB RAM
```

#### **Boot Disk:**

1. Click **"Change"**
2. Seleccionar:
   ```
   Operating System: Ubuntu
   Version: Ubuntu 24.04 LTS
   Boot disk type: Balanced persistent disk
   Size: 50 GB (o más si necesitas)
   ```
3. Click **"Select"**

#### **Firewall:**

Marcar ambas casillas:
```
✅ Allow HTTP traffic
✅ Allow HTTPS traffic
```

### Click **"Create"**

⏱️ Toma 30-60 segundos

---

## Paso 5: Configurar Reglas de Firewall

### Permitir puerto 5000 (temporal):

1. En el menú, ve a **"VPC Network" → "Firewall"**
2. Click **"Create Firewall Rule"**
3. Configurar:
   ```
   Name: allow-sicrep-5000
   Direction: Ingress
   Targets: All instances in the network
   Source IP ranges: 0.0.0.0/0
   Protocols and ports:
     ✅ TCP: 5000
   ```
4. Click **"Create"**

---

## Paso 6: Conectar por SSH

### Opción 1: SSH desde el Navegador (Más Fácil)

1. En **VM instances**, encuentra tu VM
2. En la columna **"Connect"**, click en **"SSH"**
3. Se abre una terminal en el navegador

¡Listo! Ya estás dentro.

### Opción 2: SSH desde tu Terminal

#### Obtener IP Externa:
```
Copia la "External IP" de tu VM
Ejemplo: 34.95.123.45
```

#### Configurar SSH Key:

En Google Cloud Shell o tu terminal local:

```bash
# Generar SSH key (si no tienes)
ssh-keygen -t rsa -f ~/.ssh/google_cloud_key -C "tu-usuario"

# Ver clave pública
cat ~/.ssh/google_cloud_key.pub
```

#### Agregar SSH Key a GCP:

1. Ve a **Compute Engine → Metadata**
2. Tab **"SSH Keys"**
3. Click **"Add SSH Key"**
4. Pega tu clave pública
5. Click **"Save"**

#### Conectar:

```bash
ssh -i ~/.ssh/google_cloud_key tu-usuario@IP_EXTERNA

# Ejemplo:
ssh -i ~/.ssh/google_cloud_key usuario@34.95.123.45
```

---

# 🛠️ PARTE 3: Configurar el Servidor

## Paso 7: Actualizar Sistema

```bash
# Actualizar paquetes
sudo apt update && sudo apt upgrade -y

# Instalar herramientas básicas
sudo apt install -y curl wget git nano htop ufw
```

---

## Paso 8: Instalar Docker

```bash
# Instalar Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Agregar usuario al grupo docker
sudo usermod -aG docker $USER

# Instalar Docker Compose
sudo apt install -y docker-compose

# Verificar
docker --version
docker-compose --version
```

**Salir y volver a conectar** para que los cambios de grupo surtan efecto:
```bash
exit
# Volver a conectar por SSH
```

---

## Paso 9: Configurar Firewall

```bash
# Configurar UFW
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 5000/tcp

# Habilitar
sudo ufw --force enable

# Verificar
sudo ufw status
```

---

## Paso 10: Crear Directorio del Proyecto

```bash
# Crear directorio
sudo mkdir -p /opt/sicrep
sudo chown $USER:$USER /opt/sicrep

# Crear directorio de backups
sudo mkdir -p /backups/sicrep
sudo chown $USER:$USER /backups/sicrep
```

---

## Paso 11: Subir Proyecto

### Opción A: Desde GitHub

```bash
cd /opt/sicrep
git clone https://github.com/TU_USUARIO/TU_REPO.git .
```

### Opción B: Subir desde tu Computadora

```bash
# En tu computadora (no en el servidor)
scp -r . usuario@IP_EXTERNA:/opt/sicrep
```

---

## Paso 12: Configurar Variables de Entorno

```bash
cd /opt/sicrep
cp .env.example .env
nano .env
```

**Configurar:**
```env
# Base de datos
POSTGRES_PASSWORD=$(openssl rand -base64 32)
DATABASE_URL=postgresql://sicrep_user:TU_PASSWORD@postgres:5432/sicrep

# Sesión
SESSION_SECRET=$(openssl rand -base64 32)

# Ambiente
NODE_ENV=production
PORT=5000
```

**Guardar:** `Ctrl + O`, `Enter`, `Ctrl + X`

---

## Paso 13: Levantar Aplicación

```bash
cd /opt/sicrep

# Construir imágenes
docker-compose build

# Levantar en producción
docker-compose --profile production up -d

# Ver logs
docker-compose logs -f app-prod
```

---

## Paso 14: Verificar

```bash
# Ver estado
docker-compose ps

# Probar localmente
curl http://localhost:5000
```

**Desde tu navegador:**
```
http://IP_EXTERNA:5000
```

Ejemplo: `http://34.95.123.45:5000`

🎉 **¡Deberías ver tu aplicación!**

---

# 🌐 PARTE 4: Configurar Dominio y SSL

## Paso 15: Instalar Nginx

```bash
sudo apt install -y nginx

# Verificar
sudo systemctl status nginx
```

---

## Paso 16: Configurar Nginx

```bash
sudo nano /etc/nginx/sites-available/sicrep
```

**Contenido (reemplaza tu-dominio.com):**

```nginx
server {
    listen 80;
    server_name tu-dominio.com www.tu-dominio.com;

    access_log /var/log/nginx/sicrep-access.log;
    error_log /var/log/nginx/sicrep-error.log;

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

        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    client_max_body_size 50M;
}
```

**Activar:**
```bash
sudo ln -s /etc/nginx/sites-available/sicrep /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
```

---

## Paso 17: Configurar DNS

En tu proveedor de dominio:

```
Tipo: A
Host: @
Valor: IP_EXTERNA_DE_TU_VM
TTL: Automatic
```

```
Tipo: A
Host: www
Valor: IP_EXTERNA_DE_TU_VM
TTL: Automatic
```

⏱️ Espera 5-30 minutos para propagación

---

## Paso 18: Instalar SSL (Certbot)

```bash
# Instalar Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtener certificado
sudo certbot --nginx -d tu-dominio.com -d www.tu-dominio.com

# Seguir instrucciones:
# 1. Email
# 2. Acepta términos (Y)
# 3. Opción 2 (Redirect)
```

**Probar:**
```
https://tu-dominio.com
```

🎉 **¡Deberías ver tu app con HTTPS!**

---

# 💾 PARTE 5: Backups Automáticos

## Paso 19: Crear Script de Backup

```bash
nano /home/$USER/backup-sicrep.sh
```

**Contenido:**
```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/sicrep"
docker exec sicrep-db pg_dump -U sicrep_user sicrep | gzip > "$BACKUP_DIR/backup_$DATE.sql.gz"
find "$BACKUP_DIR" -type f -mtime +7 -delete
echo "$(date): Backup completado" >> /var/log/sicrep-backups.log
```

**Hacer ejecutable:**
```bash
chmod +x /home/$USER/backup-sicrep.sh
```

---

## Paso 20: Programar Backups

```bash
crontab -e

# Agregar (backup diario a las 2am):
0 2 * * * /home/$USER/backup-sicrep.sh
```

---

# 📊 PARTE 6: Monitoreo

## Configurar Cloud Monitoring

1. En GCP Console, ve a **"Monitoring"**
2. Click **"Dashboards"**
3. Se crea automáticamente un dashboard para tu VM

### Configurar Alertas:

1. En Monitoring, ve a **"Alerting"**
2. Click **"Create Policy"**
3. Configurar alertas para:
   - CPU > 80%
   - Disco > 80%
   - RAM > 85%

---

# 💰 PARTE 7: Costos y Presupuesto

## Configurar Alertas de Presupuesto

1. En el menú, ve a **"Billing"**
2. Click en tu cuenta de facturación
3. Click **"Budgets & alerts"**
4. Click **"Create Budget"**
5. Configurar:
   ```
   Name: SICREP Monthly Budget
   Amount: $50 (o lo que prefieras)
   Alert at: 50%, 90%, 100%
   Email: tu-email@ejemplo.com
   ```

---

## Estimación de Costos

### e2-small (2GB RAM):
```
Costo base:    ~$15/mes
Disco 50GB:    ~$2/mes
IP externa:    ~$3/mes (si está activa siempre)
───────────────────────
TOTAL:         ~$20/mes
```

### e2-medium (4GB RAM): ⭐ RECOMENDADO
```
Costo base:    ~$30/mes
Disco 50GB:    ~$2/mes
IP externa:    ~$3/mes
───────────────────────
TOTAL:         ~$35/mes
```

### e2-standard-2 (8GB RAM):
```
Costo base:    ~$60/mes
Disco 80GB:    ~$3/mes
IP externa:    ~$3/mes
───────────────────────
TOTAL:         ~$66/mes
```

**Con $300 de crédito:**
- e2-medium: ~8-9 meses gratis
- e2-small: ~15 meses gratis

---

# 🔧 PARTE 8: Comandos Útiles

## Gestión de VM

```bash
# Ver instancias (desde Cloud Shell o gcloud CLI)
gcloud compute instances list

# Detener VM (para ahorrar)
gcloud compute instances stop sicrep-vm-production

# Iniciar VM
gcloud compute instances start sicrep-vm-production

# Ver info
gcloud compute instances describe sicrep-vm-production
```

## Gestión de Aplicación

```bash
# Ver logs
docker-compose logs -f app-prod

# Reiniciar
docker-compose restart

# Actualizar
cd /opt/sicrep
git pull
docker-compose --profile production up -d --build

# Ver estado
docker-compose ps
```

---

# 🎯 PARTE 9: Optimizaciones

## Usar Disco Persistente Separado (Opcional)

Para bases de datos grandes:

1. Crear disco:
   ```bash
   gcloud compute disks create sicrep-data \
       --size=100GB \
       --type=pd-balanced \
       --zone=southamerica-east1-a
   ```

2. Adjuntar a VM
3. Montar y configurar

## Usar Cloud SQL (Opcional, más caro)

Para BD manejada por Google:

1. Crear instancia de Cloud SQL PostgreSQL
2. Conectar desde tu VM
3. Backups automáticos incluidos

---

# 📈 PARTE 10: Escalar

## Aumentar Recursos de VM

1. Detener VM:
   ```bash
   gcloud compute instances stop sicrep-vm-production
   ```

2. Cambiar tipo de máquina:
   ```bash
   gcloud compute instances set-machine-type sicrep-vm-production \
       --machine-type=e2-standard-2 \
       --zone=southamerica-east1-a
   ```

3. Iniciar VM:
   ```bash
   gcloud compute instances start sicrep-vm-production
   ```

## Load Balancer (Para múltiples VMs)

Cuando necesites más capacidad:
1. Crear Managed Instance Group
2. Configurar Load Balancer
3. Autoescalado

---

# 🆘 PARTE 11: Troubleshooting

## No puedo conectar por SSH

**Solución 1:** Usar SSH desde navegador
- En VM instances → SSH

**Solución 2:** Verificar firewall
```bash
gcloud compute firewall-rules list
```

## VM no arranca

```bash
# Ver logs
gcloud compute instances get-serial-port-output sicrep-vm-production
```

## Aplicación no responde

```bash
# SSH a la VM
# Ver logs
docker-compose logs app-prod

# Reiniciar
docker-compose restart
```

## Quedarse sin espacio

```bash
# Ver uso de disco
df -h

# Limpiar Docker
docker system prune -a

# Limpiar backups antiguos
find /backups/sicrep -mtime +7 -delete
```

---

# 📞 PARTE 12: Recursos y Soporte

## Documentación Oficial

- **GCP Docs:** https://cloud.google.com/docs
- **Compute Engine:** https://cloud.google.com/compute/docs
- **Free Tier:** https://cloud.google.com/free

## Soporte

- **Community:** https://www.googlecloudcommunity.com
- **Stack Overflow:** Tag `google-cloud-platform`

---

# ✅ Checklist Final

- [ ] Cuenta de Google Cloud creada
- [ ] Proyecto creado
- [ ] Compute Engine habilitado
- [ ] VM creada (e2-medium recomendado)
- [ ] Firewall configurado
- [ ] SSH funcionando
- [ ] Docker instalado
- [ ] Proyecto subido
- [ ] Variables configuradas
- [ ] Aplicación corriendo
- [ ] Nginx configurado (si tienes dominio)
- [ ] SSL activo (si tienes dominio)
- [ ] Backups programados
- [ ] Monitoreo activo
- [ ] Alertas de presupuesto configuradas

---

# 🎊 ¡Felicitaciones!

Tu aplicación SICREP está corriendo en Google Cloud:

```
✅ Infraestructura de Google
✅ Datacenter en São Paulo (baja latencia)
✅ $300 de crédito gratis
✅ Escalable fácilmente
✅ Monitoreo enterprise
```

**URL:** `https://tu-dominio.com` o `http://IP_EXTERNA:5000`

---

**Dashboard:** https://console.cloud.google.com

¡Listo para producción! 🚀

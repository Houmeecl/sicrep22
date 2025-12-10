# 🚀 Guía Completa de Deployment - SICREP

## 📋 Tabla de Contenidos

1. [Decisión Rápida](#decisión-rápida)
2. [Opción 1: Google Cloud Platform](#opción-1-google-cloud-platform)
3. [Opción 2: DigitalOcean](#opción-2-digitalocean)
4. [Comparación Detallada](#comparación-detallada)
5. [Post-Deployment](#post-deployment)

---

## 🎯 Decisión Rápida

### ¿Qué proveedor usar?

```
┌─────────────────────────────────────┐
│  ¿Dónde están tus usuarios?         │
└─────────────────────────────────────┘
           │
    ┌──────┴──────┐
    │             │
    ↓             ↓
LATAM          Global/USA
(Chile,
 Perú, etc)
    │             │
    ↓             ↓
🏆 Google       Ambos están
   Cloud        bien
   (São Paulo
    ~100ms)

┌─────────────────────────────────────┐
│  ¿Cuál es tu nivel de experiencia?  │
└─────────────────────────────────────┘
           │
    ┌──────┴──────┐
    │             │
    ↓             ↓
Principiante   Experimentado
    │             │
    ↓             ↓
🏆 Digital     🏆 Google
   Ocean          Cloud
   (más           (mejor
    simple)        rendimiento)
```

---

## 🔵 Opción 1: Google Cloud Platform

### ¿Por qué Google Cloud?

✅ **MEJOR para:**
- Usuarios en LATAM (latencia ~100ms desde São Paulo)
- Mayor crédito gratis ($300 vs $200)
- Mejor rendimiento y escalabilidad
- Infraestructura enterprise

❌ **NO ideal para:**
- Principiantes (curva de aprendizaje más pronunciada)
- Si prefieres UI simple
- Si necesitas deployment ultra-rápido (hoy mismo)

### 🚀 Método 1: Automatizado con Script (RECOMENDADO)

**Tiempo:** ~15 minutos
**Dificultad:** ⭐⭐

#### Paso 1: Instalar gcloud CLI

```bash
# macOS
brew install --cask google-cloud-sdk

# Linux
curl https://sdk.cloud.google.com | bash
exec -l $SHELL
gcloud init
```

#### Paso 2: Autenticar

```bash
gcloud auth login
gcloud config set project TU_PROJECT_ID
```

#### Paso 3: Crear VM automáticamente

```bash
./create-google-cloud-vm.sh
```

El script te preguntará:
- Tipo de máquina (recomendado: e2-medium)
- Región (recomendado: São Paulo)
- Tamaño de disco (recomendado: 50GB)

#### Paso 4: Subir script de setup

```bash
# El script anterior te dará estos comandos
gcloud compute scp google-cloud-setup.sh NOMBRE_VM:/tmp/ --zone=ZONA
```

#### Paso 5: Ejecutar setup

```bash
gcloud compute ssh NOMBRE_VM --zone=ZONA --command="sudo bash /tmp/google-cloud-setup.sh"
```

#### Paso 6: Subir proyecto

```bash
gcloud compute scp --recurse . NOMBRE_VM:/opt/sicrep --zone=ZONA
```

#### Paso 7: Configurar y levantar

```bash
gcloud compute ssh NOMBRE_VM --zone=ZONA
cd /opt/sicrep
cp .env.example .env
nano .env  # Editar variables
docker compose build
docker compose --profile production up -d
```

### 🖱️ Método 2: Manual con Web Console

**Tiempo:** ~30 minutos
**Dificultad:** ⭐⭐⭐

👉 Sigue la guía completa: **`GUIA_GOOGLE_CLOUD.md`**

Pasos resumidos:
1. Ir a https://console.cloud.google.com
2. Crear proyecto
3. Compute Engine → Create Instance
4. Configurar VM
5. SSH desde navegador
6. Copiar/pegar comandos de setup

---

## 🟦 Opción 2: DigitalOcean

### ¿Por qué DigitalOcean?

✅ **MEJOR para:**
- Principiantes en cloud
- Deployment rápido (15 minutos)
- UI super intuitiva
- Precios más predecibles

❌ **NO ideal para:**
- Si necesitas baja latencia en LATAM (~180ms vs ~100ms)
- Si planeas escalar a gran escala
- Si necesitas servicios avanzados (ML, BigQuery, etc)

### 🚀 Método 1: Automatizado con Script (RECOMENDADO)

**Tiempo:** ~10 minutos
**Dificultad:** ⭐

#### Paso 1: Obtener token API

1. Ve a: https://cloud.digitalocean.com/account/api/tokens
2. Click "Generate New Token"
3. Nombre: "SICREP"
4. Scopes: Read y Write
5. Copia el token

#### Paso 2: Crear droplet

```bash
export DIGITALOCEAN_TOKEN="tu_token_aqui"
./create-digitalocean-droplet.sh
```

El script te preguntará:
- Tamaño del droplet (recomendado: 2GB)
- Región (recomendado: Toronto)
- Backups automáticos (recomendado: Sí)

#### Paso 3: Conectar y configurar

```bash
# El script te dará la IP
ssh root@TU_IP

# Ejecutar setup
curl -o setup.sh https://raw.githubusercontent.com/TU_REPO/main/digitalocean-setup.sh
bash setup.sh
```

#### Paso 4: Subir proyecto

```bash
# Desde tu máquina local
scp -r . root@TU_IP:/opt/sicrep
```

#### Paso 5: Configurar y levantar

```bash
ssh root@TU_IP
cd /opt/sicrep
cp .env.example .env
nano .env  # Editar variables
docker-compose build
docker-compose --profile production up -d
```

### 🖱️ Método 2: Manual con Web UI (MÁS FÁCIL)

**Tiempo:** ~15 minutos
**Dificultad:** ⭐ (El más fácil)

👉 Sigue la guía completa: **`GUIA_SUPER_FACIL.md`**

Pasos resumidos:
1. Ir a https://cloud.digitalocean.com
2. Create → Droplets
3. Seleccionar Ubuntu 24.04, 2GB, Toronto
4. Add SSH key o usar password
5. Create Droplet
6. SSH y ejecutar comandos

---

## 📊 Comparación Detallada

Para una comparación exhaustiva, lee: **`COMPARACION_CLOUD.md`**

### Comparación Rápida

| Factor | Google Cloud | DigitalOcean | Ganador |
|--------|-------------|--------------|---------|
| **Facilidad** | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | 🏆 DO |
| **Latencia LATAM** | ~100ms | ~180ms | 🏆 GCP |
| **Precio Mensual** | $15-66 | $12-48 | 🏆 DO |
| **Crédito Gratis** | $300 | $200 | 🏆 GCP |
| **Rendimiento** | Excelente | Muy bueno | 🏆 GCP |
| **Escalabilidad** | Excelente | Buena | 🏆 GCP |
| **Tiempo Setup** | 25 min | 15 min | 🏆 DO |

### Costo 12 Meses (4GB RAM)

**Google Cloud (e2-medium):**
```
Meses 1-8:  Gratis (crédito $300)
Meses 9-12: $35 × 4 = $140
────────────────────────────
TOTAL AÑO:  $140
```

**DigitalOcean (4GB):**
```
Meses 1-2:  Gratis (crédito $200)
Meses 3-12: $24 × 10 = $240
────────────────────────────
TOTAL AÑO:  $240
```

**Diferencia:** Google Cloud es $100 más barato el primer año

---

## 🎯 Recomendación por Perfil

### 👨‍💻 Perfil 1: Desarrollador Principiante

```
🏆 RECOMENDADO: DigitalOcean (Manual Web UI)

Guía: GUIA_SUPER_FACIL.md
Tiempo: 15 minutos
Costo: $12/mes (2GB)

Por qué:
✅ UI super intuitiva
✅ Setup rapidísimo
✅ Documentación clara
✅ Menos opciones = menos confusión
```

### 👨‍💼 Perfil 2: Startup LATAM

```
🏆 RECOMENDADO: Google Cloud (Script automatizado)

Guía: create-google-cloud-vm.sh
Tiempo: 20 minutos
Costo: $30/mes (4GB)

Por qué:
✅ Baja latencia (~100ms)
✅ Mejor rendimiento
✅ $300 crédito gratis
✅ Escalabilidad para crecer
```

### 🚀 Perfil 3: Startup Global

```
🏆 RECOMENDADO: Google Cloud (Script automatizado)

Guía: create-google-cloud-vm.sh
Tiempo: 20 minutos
Costo: $30-66/mes (4-8GB)

Por qué:
✅ Red global superior
✅ Infraestructura enterprise
✅ Servicios avanzados disponibles
✅ Mejor para escalar internacionalmente
```

### 🏃 Perfil 4: "Necesito algo funcionando HOY"

```
🏆 RECOMENDADO: DigitalOcean (Manual Web UI)

Guía: GUIA_SUPER_FACIL.md
Tiempo: 15 minutos
Costo: $12/mes (2GB)

Por qué:
✅ El método más rápido
✅ Menos pasos
✅ Menos configuración
✅ Deployment en 15 minutos
```

---

## 📁 Archivos de Referencia

### Guías Principales

1. **`GUIA_GOOGLE_CLOUD.md`**
   - Guía completa para Google Cloud
   - Paso a paso con capturas de pantalla
   - Configuración manual detallada

2. **`GUIA_SUPER_FACIL.md`**
   - Guía super simple para DigitalOcean
   - Perfecta para principiantes
   - Web UI, sin terminal

3. **`COMPARACION_CLOUD.md`**
   - Comparación exhaustiva DO vs GCP
   - Tablas de precios
   - Análisis de latencia

### Scripts de Automatización

#### Google Cloud:
- **`create-google-cloud-vm.sh`** - Crea VM automáticamente
- **`google-cloud-setup.sh`** - Configura servidor (Docker, Nginx, etc)

#### DigitalOcean:
- **`create-digitalocean-droplet.sh`** - Crea droplet automáticamente
- **`digitalocean-setup.sh`** - Configura servidor (Docker, Nginx, etc)

#### Universal:
- **`deploy.sh`** - Script de deployment (dev/prod)
  - Funciona en cualquier servidor con Docker

### Referencias Rápidas

- **`CHEATSHEET_RAPIDO.md`** - Comandos más usados
- **`CAPACIDADES_SERVIDOR.md`** - Cálculo de recursos necesarios

---

## 🔧 Post-Deployment

### Verificar que todo funciona

```bash
# Verificar contenedores
docker ps

# Ver logs
docker compose logs -f app-prod

# Verificar base de datos
docker exec -it sicrep-db psql -U sicrep_user -d sicrep -c "SELECT COUNT(*) FROM companies;"

# Verificar Nginx (si aplica)
sudo systemctl status nginx
sudo nginx -t
```

### Configurar Dominio (Opcional)

#### 1. Configurar DNS

En tu proveedor de dominios (Namecheap, GoDaddy, etc):

```
Tipo A: @ → IP_DE_TU_SERVIDOR
Tipo A: www → IP_DE_TU_SERVIDOR
```

#### 2. Obtener SSL

```bash
# Una vez que el DNS esté propagado (espera 5-30 minutos)
sudo certbot --nginx -d tudominio.com -d www.tudominio.com \
  --email tu-email@ejemplo.com \
  --agree-tos \
  --no-eff-email
```

### Configurar Backups

#### Automático (Ya configurado por scripts)

Los scripts ya configuraron backups diarios a las 2am:

```bash
# Ver logs de backups
tail -f /var/log/sicrep-backups.log

# Verificar que existen backups
ls -lh /backups/sicrep/

# Restaurar un backup
gunzip < /backups/sicrep/backup_FECHA.sql.gz | \
  docker exec -i sicrep-db psql -U sicrep_user sicrep
```

#### Manual cuando lo necesites

```bash
./deploy.sh
# Selecciona opción 5: Backup de base de datos
```

### Monitoreo

#### Google Cloud

```bash
# Ver métricas
gcloud compute instances list
gcloud compute instances describe NOMBRE_VM --zone=ZONA

# Console web
https://console.cloud.google.com/monitoring
```

#### DigitalOcean

```bash
# Web UI
https://cloud.digitalocean.com/droplets

# Ver uso de recursos
htop
df -h
free -h
```

### Comandos Útiles

```bash
# Ver uso de recursos
docker stats

# Reiniciar aplicación
cd /opt/sicrep
docker compose restart app-prod

# Actualizar código (desde Git)
cd /opt/sicrep
git pull
docker compose build app-prod
docker compose up -d app-prod

# Ver todos los logs
docker compose logs -f

# Limpiar espacio
docker system prune -a
```

---

## 🆘 Troubleshooting

### Problema: No puedo conectar por SSH

**Google Cloud:**
```bash
# Usar el SSH integrado de Google Cloud
gcloud compute ssh NOMBRE_VM --zone=ZONA

# O agregar tu SSH key
gcloud compute config-ssh
```

**DigitalOcean:**
```bash
# Usar la consola web
# Droplet → Access → Launch Console

# O resetear password
# Droplet → Access → Reset Root Password
```

### Problema: La aplicación no responde

```bash
# Ver logs
docker compose logs -f app-prod

# Verificar que está corriendo
docker ps

# Reiniciar
docker compose restart app-prod

# Si nada funciona, rebuild
docker compose build app-prod
docker compose up -d app-prod
```

### Problema: Error de base de datos

```bash
# Verificar que PostgreSQL está corriendo
docker ps | grep postgres

# Ver logs de PostgreSQL
docker compose logs -f postgres

# Conectar manualmente
docker exec -it sicrep-db psql -U sicrep_user sicrep

# Verificar conexión desde app
docker exec -it sicrep-app ping postgres
```

### Problema: Puerto 5000 no accesible

**Google Cloud:**
```bash
# Verificar regla de firewall
gcloud compute firewall-rules list | grep 5000

# Crear regla si no existe
gcloud compute firewall-rules create sicrep-app-5000 \
  --allow tcp:5000 \
  --source-ranges 0.0.0.0/0 \
  --target-tags sicrep
```

**DigitalOcean:**
```bash
# Verificar UFW
sudo ufw status

# Abrir puerto si es necesario
sudo ufw allow 5000/tcp
```

---

## 📞 Soporte y Recursos

### Documentación Oficial

- **Google Cloud:** https://cloud.google.com/docs
- **DigitalOcean:** https://docs.digitalocean.com
- **Docker:** https://docs.docker.com
- **Nginx:** https://nginx.org/en/docs

### Comunidad

- **Google Cloud Community:** https://cloud.google.com/community
- **DigitalOcean Community:** https://www.digitalocean.com/community
- **Stack Overflow:** https://stackoverflow.com

---

## ✅ Checklist Final

### Antes de Deployment

- [ ] Elegiste tu proveedor (GCP o DO)
- [ ] Elegiste tu método (automatizado o manual)
- [ ] Tienes acceso a una tarjeta de crédito (para activar cuentas)
- [ ] Tienes tu código listo en Git o localmente
- [ ] Generaste passwords seguros para .env

### Durante Deployment

- [ ] VM/Droplet creado
- [ ] Docker instalado
- [ ] Nginx configurado (si aplica)
- [ ] Proyecto subido al servidor
- [ ] Archivo .env configurado
- [ ] Contenedores corriendo

### Post Deployment

- [ ] Aplicación accesible en puerto 5000
- [ ] Base de datos funcionando
- [ ] Backups configurados
- [ ] Firewall configurado
- [ ] Dominio configurado (opcional)
- [ ] SSL instalado (opcional)
- [ ] Monitoreo configurado

---

## 🎓 Próximos Pasos Recomendados

### Semana 1: Básico

1. Hacer deployment en ambiente de prueba
2. Verificar que todo funciona
3. Configurar dominio y SSL
4. Probar con usuarios de prueba

### Semana 2: Optimización

1. Configurar backups automáticos a cloud storage
2. Configurar alertas de monitoreo
3. Optimizar configuración de Docker
4. Agregar logs estructurados

### Mes 1: Producción

1. Configurar CI/CD (GitHub Actions)
2. Implementar health checks
3. Configurar escalamiento (si es necesario)
4. Documentar procedimientos

---

## 💡 Consejos Finales

### ⚡ Performance

- Usa CDN para assets estáticos (Cloudflare gratis)
- Habilita compresión en Nginx (gzip)
- Implementa caching de database queries
- Considera usar Redis para sesiones

### 🔒 Seguridad

- Cambia passwords regularmente
- Mantén Docker y sistema actualizados
- Usa SSL siempre (Let's Encrypt gratis)
- Limita intentos de login
- Revisa logs de seguridad regularmente

### 💰 Ahorro de Costos

- Apaga ambientes de testing cuando no los uses
- Usa snapshots en vez de backups siempre encendidos
- Monitorea uso real y ajusta recursos
- Aprovecha al máximo los créditos gratuitos

### 📈 Escalabilidad

- Empieza pequeño y escala según necesites
- Monitorea métricas de uso (CPU, RAM, disco)
- Ten plan de escalamiento listo
- Considera load balancer cuando llegues a 100+ usuarios simultáneos

---

## 🎯 Resumen Ejecutivo

### Si tienes 5 minutos para decidir:

```
🏃 Necesito deployment HOY mismo
   → DigitalOcean manual (GUIA_SUPER_FACIL.md)

🌎 Usuarios principalmente en LATAM
   → Google Cloud script (create-google-cloud-vm.sh)

👶 Primera vez con cloud
   → DigitalOcean manual (GUIA_SUPER_FACIL.md)

💪 Experiencia con DevOps
   → Google Cloud script (create-google-cloud-vm.sh)

💰 Presupuesto muy ajustado
   → DigitalOcean 2GB ($12/mes)

🚀 Startup que va a crecer rápido
   → Google Cloud 4GB ($30/mes)
```

---

**¿Listo para empezar? Elige tu camino y sigue la guía correspondiente. ¡Éxito con tu deployment! 🚀**

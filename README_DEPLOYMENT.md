# 🚀 SICREP - Guía de Deployment

Sistema de Certificación y Renovación para Empresas Pesqueras (SICREP)

---

## 📚 Inicio Rápido

### ¿Primera vez deployando en cloud?

👉 **Empieza aquí:** [`GUIA_SUPER_FACIL.md`](GUIA_SUPER_FACIL.md)

- ✅ Paso a paso con capturas
- ✅ 15 minutos de principio a fin
- ✅ Sin comandos complicados
- ✅ Usa la interfaz web de DigitalOcean

### ¿Tienes experiencia con DevOps?

👉 **Usa esto:** Guía completa de deployment

1. Lee la comparación: [`COMPARACION_CLOUD.md`](COMPARACION_CLOUD.md)
2. Elige tu proveedor
3. Ejecuta el script de automatización:
   - Google Cloud: `./create-google-cloud-vm.sh`
   - DigitalOcean: `./create-digitalocean-droplet.sh`

### ¿No estás seguro qué elegir?

👉 **Lee esto:** [`GUIA_COMPLETA_DEPLOYMENT.md`](GUIA_COMPLETA_DEPLOYMENT.md)

Incluye:
- ✅ Árboles de decisión
- ✅ Recomendaciones por perfil
- ✅ Comparaciones detalladas
- ✅ Checklist completos

---

## 📁 Estructura de Archivos

### Guías Principales

| Archivo | Descripción | Quién debe usarlo |
|---------|-------------|-------------------|
| [`GUIA_COMPLETA_DEPLOYMENT.md`](GUIA_COMPLETA_DEPLOYMENT.md) | Guía maestra con todos los métodos | Todos (punto de entrada principal) |
| [`GUIA_CLOUD_RUN.md`](GUIA_CLOUD_RUN.md) 🆕 | Deployment serverless (Cloud Run) | Quieren costo mínimo/deploy rápido |
| [`GUIA_SUPER_FACIL.md`](GUIA_SUPER_FACIL.md) | Deployment súper simple (web UI) | Principiantes |
| [`GUIA_GOOGLE_CLOUD.md`](GUIA_GOOGLE_CLOUD.md) | Deployment manual en GCP VM | Usuarios de Google Cloud |
| [`COMPARACION_CLOUD.md`](COMPARACION_CLOUD.md) | DO vs GCP comparación | Indecisos entre proveedores |
| [`COMPARACION_CLOUD_RUN_VS_VM.md`](COMPARACION_CLOUD_RUN_VS_VM.md) 🆕 | Cloud Run vs VM comparación | Indecisos serverless vs VM |
| [`CAPACIDADES_SERVIDOR.md`](CAPACIDADES_SERVIDOR.md) | Cálculo de recursos necesarios | Planificación de capacidad |
| [`CHEATSHEET_RAPIDO.md`](CHEATSHEET_RAPIDO.md) | Comandos útiles de referencia | Post-deployment |

### Scripts de Automatización

| Script | Proveedor | Descripción |
|--------|-----------|-------------|
| `deploy-cloud-run.sh` 🆕 | Google Cloud | Deploy serverless completo (Cloud Run + Cloud SQL) |
| `create-google-cloud-vm.sh` | Google Cloud | Crea VM automáticamente con gcloud CLI |
| `google-cloud-setup.sh` | Google Cloud | Configura servidor (Docker, Nginx, etc) |
| `create-digitalocean-droplet.sh` | DigitalOcean | Crea droplet automáticamente con API |
| `digitalocean-setup.sh` | DigitalOcean | Configura servidor (Docker, Nginx, etc) |
| `deploy.sh` | Ambos | Script de deployment (dev/prod) |

---

## 🎯 Decisión Rápida

### Elige tu camino en 30 segundos:

```
┌─────────────────────────────────────────────┐
│  ¿Qué describe mejor tu situación?          │
└─────────────────────────────────────────────┘

A) "Nunca he usado cloud antes"
   → GUIA_SUPER_FACIL.md (DigitalOcean)

B) "Quiero el costo MÁS BAJO posible"
   → deploy-cloud-run.sh (Cloud Run serverless) 🆕

C) "Mis usuarios están en Chile/Perú/LATAM"
   → deploy-cloud-run.sh o create-google-cloud-vm.sh

D) "Necesito algo funcionando HOY"
   → deploy-cloud-run.sh (Cloud Run - 15 min) 🆕

E) "Tengo experiencia con AWS/cloud"
   → create-google-cloud-vm.sh (GCP VM)

F) "No estoy seguro, quiero comparar"
   → GUIA_COMPLETA_DEPLOYMENT.md
```

---

## 💰 Costos Aproximados

### Primer Año (con créditos gratis)

#### Google Cloud Run (Serverless) 🆕 MÁS BARATO

```
Cloud Run:    $0-5/mes (free tier generoso)
Cloud SQL:    $7/mes (db-f1-micro)
─────────────────────────────
Meses 1-12:   ~$7-12/mes
─────────────────────────────
TOTAL:        $84-144 primer año ⭐ GANADOR
```

#### Google Cloud Platform (VM)

```
e2-medium (4GB RAM, 2 vCPUs):
─────────────────────────────
Meses 1-8:  $0 (crédito $300)
Meses 9-12: $35/mes × 4 = $140
─────────────────────────────
TOTAL:      $140 primer año
```

#### DigitalOcean

```
Droplet 4GB (2 vCPUs):
─────────────────────────────
Meses 1-2:  $0 (crédito $200)
Meses 3-12: $24/mes × 10 = $240
─────────────────────────────
TOTAL:      $240 primer año
```

**Veredicto:** Cloud Run es el más económico para empezar (~$84-144/año)

---

## 🌍 Latencia desde Chile

| Proveedor | Datacenter | Latencia | Rating |
|-----------|------------|----------|--------|
| Google Cloud Run | São Paulo | ~100ms + cold start* | ⭐⭐⭐⭐⭐ |
| Google Cloud VM | São Paulo | ~100ms | ⭐⭐⭐⭐⭐ |
| DigitalOcean | Toronto | ~180ms | ⭐⭐⭐⭐ |
| DigitalOcean | San Francisco | ~150ms | ⭐⭐⭐⭐ |

*Cold start: +2-3 segundos en primera request (configurable con min-instances)

**Veredicto:** Google Cloud (Run o VM) es significativamente más rápido para LATAM

---

## 🎓 Rutas de Aprendizaje

### Ruta 0: La Más Rápida (Cloud Run) 🆕

**Tiempo estimado:** 30-45 minutos

1. Lee: `GUIA_CLOUD_RUN.md` (5 min)
2. Instala gcloud CLI (5 min)
3. Ejecuta: `./deploy-cloud-run.sh` (15 min)
4. Verifica que funciona (5 min)
5. (Opcional) Configura dominio custom (10 min)

**Resultado:** App serverless en producción, costo mínimo

### Ruta 1: Principiante Absoluto

**Tiempo estimado:** 2-3 horas

1. Lee: `GUIA_SUPER_FACIL.md` (10 min)
2. Crea cuenta en DigitalOcean (5 min)
3. Crea tu primer droplet (5 min)
4. Sigue los pasos de deployment (30 min)
5. Verifica que funciona (10 min)
6. Configura dominio y SSL (30 min - opcional)
7. Lee: `CHEATSHEET_RAPIDO.md` para referencia futura

**Resultado:** Aplicación en producción, funcionando

### Ruta 2: Desarrollador con Experiencia

**Tiempo estimado:** 30-45 minutos

1. Lee: `COMPARACION_CLOUD.md` (5 min)
2. Decide proveedor (1 min)
3. Ejecuta script de creación:
   ```bash
   # Google Cloud
   gcloud auth login
   ./create-google-cloud-vm.sh

   # O DigitalOcean
   export DIGITALOCEAN_TOKEN="tu_token"
   ./create-digitalocean-droplet.sh
   ```
4. Ejecuta script de setup (10 min)
5. Deploy aplicación (10 min)
6. Configura dominio y SSL (opcional)

**Resultado:** Infraestructura automatizada, reproducible

### Ruta 3: DevOps / SRE

**Tiempo estimado:** 1-2 horas

1. Lee: `GUIA_COMPLETA_DEPLOYMENT.md`
2. Lee: `CAPACIDADES_SERVIDOR.md`
3. Revisa y customiza scripts según necesidades
4. Implementa CI/CD (GitHub Actions)
5. Configura monitoreo avanzado
6. Configura backups a cloud storage
7. Documenta procedimientos

**Resultado:** Pipeline completo, producción enterprise-ready

---

## 📋 Checklist Pre-Deployment

Antes de empezar, asegúrate de tener:

### Requisitos Básicos

- [ ] Cuenta de email
- [ ] Tarjeta de crédito/débito (para activar cuenta cloud)
- [ ] Código de SICREP (en Git o local)
- [ ] 30-60 minutos de tiempo disponible

### Requisitos Técnicos (según método)

#### Método Manual (Web UI):
- [ ] Navegador web moderno
- [ ] Capacidad de copiar/pegar comandos en terminal SSH

#### Método Automatizado (Scripts):
- [ ] Terminal/línea de comandos
- [ ] Git instalado
- [ ] Para GCP: `gcloud` CLI instalado
- [ ] Para DO: `curl` y `jq` instalados

### Información que necesitarás

- [ ] Nombre para tu servidor/VM
- [ ] Región/datacenter preferido
- [ ] Password seguro para base de datos
- [ ] (Opcional) Dominio personalizado
- [ ] (Opcional) Email para certificados SSL

---

## 🚀 Quick Start por Proveedor

### Google Cloud Platform

```bash
# 1. Instalar gcloud CLI
brew install --cask google-cloud-sdk  # macOS
# O: curl https://sdk.cloud.google.com | bash  # Linux

# 2. Autenticar
gcloud auth login
gcloud config set project TU_PROJECT_ID

# 3. Crear VM y configurar todo
./create-google-cloud-vm.sh
# Sigue las instrucciones en pantalla

# 4. Resultado: VM lista con IP pública
```

### DigitalOcean

```bash
# 1. Obtener token API
# https://cloud.digitalocean.com/account/api/tokens

# 2. Crear droplet
export DIGITALOCEAN_TOKEN="tu_token_aqui"
./create-digitalocean-droplet.sh
# Sigue las instrucciones en pantalla

# 3. Resultado: Droplet listo con IP pública
```

---

## 🔧 Post-Deployment

### Verificación Básica

```bash
# Conectar al servidor
ssh root@TU_IP  # DigitalOcean
# O
gcloud compute ssh NOMBRE_VM --zone=ZONA  # Google Cloud

# Verificar Docker
docker ps

# Verificar aplicación
curl http://localhost:5000

# Ver logs
cd /opt/sicrep
docker compose logs -f app-prod
```

### Tareas Recomendadas

1. **Configurar dominio** (si tienes uno):
   ```bash
   # Configurar DNS records A
   # Esperar propagación (5-30 min)
   # Obtener SSL con certbot
   sudo certbot --nginx -d tudominio.com
   ```

2. **Verificar backups**:
   ```bash
   # Ver script de backup
   cat /root/backup-sicrep.sh

   # Probar backup manual
   ./deploy.sh  # Opción 5
   ```

3. **Monitorear recursos**:
   ```bash
   # Uso de CPU/RAM
   htop

   # Uso de disco
   df -h

   # Docker stats
   docker stats
   ```

---

## 📞 Obtener Ayuda

### Documentación Detallada

- **Deployment completo:** `GUIA_COMPLETA_DEPLOYMENT.md`
- **Troubleshooting:** Sección en `GUIA_COMPLETA_DEPLOYMENT.md`
- **Comandos útiles:** `CHEATSHEET_RAPIDO.md`

### Proveedores Cloud

- **Google Cloud Support:** https://cloud.google.com/support
- **DigitalOcean Support:** https://www.digitalocean.com/support

### Comunidad

- **Stack Overflow:** Busca "SICREP deployment" o tu error específico
- **GitHub Issues:** Reporta bugs o pide features
- **Docker Community:** https://forums.docker.com

---

## 🎯 Mejores Prácticas

### Seguridad

✅ **HACER:**
- Usar SSH keys (no passwords)
- Habilitar firewall (UFW/firewall-rules)
- Actualizar sistema regularmente
- Usar SSL/HTTPS siempre
- Passwords fuertes en .env
- Backups automáticos diarios

❌ **NO HACER:**
- Commitear .env a Git
- Usar puerto 22 default para SSH (cambiar a otro)
- Dejar puertos abiertos innecesariamente
- Ignorar actualizaciones de seguridad
- Reutilizar passwords

### Performance

✅ **HACER:**
- Elegir datacenter cercano a usuarios
- Usar CDN para assets estáticos
- Habilitar compresión (gzip)
- Monitorear uso de recursos
- Escalar cuando sea necesario

❌ **NO HACER:**
- Sobre-provisionar recursos (desperdiciar dinero)
- Sub-provisionar (aplicación lenta)
- Ignorar métricas de performance
- Dejar logs sin rotar

### Costos

✅ **HACER:**
- Aprovechar créditos gratuitos
- Apagar ambientes de testing cuando no se usen
- Monitorear gastos mensualmente
- Usar snapshots estratégicamente
- Limpiar recursos no usados

❌ **NO HACER:**
- Dejar VMs corriendo sin usar
- Ignorar alertas de facturación
- Sobre-pagar por recursos no necesarios
- Olvidar eliminar recursos de prueba

---

## 📊 Capacidades por Configuración

| Config | RAM | CPU | Empresas | Usuarios Simultáneos | Precio/mes |
|--------|-----|-----|----------|---------------------|-----------|
| **Mínimo** | 1GB | 1 | 5-10 | 5-10 | $6-7 |
| **Inicio** | 2GB | 1-2 | 20-50 | 20-30 | $12-15 |
| **Producción** | 4GB | 2 | 50-200 | 50-80 | $24-30 |
| **Escala** | 8GB | 4 | 200-500 | 100-200 | $48-66 |

**Recomendación SICREP:** Empezar con 2-4GB, escalar según uso real

---

## ✅ Siguiente Paso

### Elige tu guía y comienza:

```bash
# MÁS RÁPIDO Y BARATO → Cloud Run serverless 🆕
./deploy-cloud-run.sh

# Principiante → Guía super fácil
cat GUIA_SUPER_FACIL.md

# Intermedio → Guía completa
cat GUIA_COMPLETA_DEPLOYMENT.md

# Avanzado → Scripts de VM
./create-google-cloud-vm.sh
# o
./create-digitalocean-droplet.sh

# Comparar opciones
cat COMPARACION_CLOUD.md
cat COMPARACION_CLOUD_RUN_VS_VM.md
```

---

## 🎉 ¡Listo para Empezar!

Has completado la lectura del README. Ahora:

1. **Elige tu opción:**
   - 🆕 **Cloud Run** (serverless) - Más rápido y barato
   - **VM Google Cloud** - Control total, LATAM optimizado
   - **DigitalOcean** - Más simple para principiantes

2. **Elige tu método** (automatizado con script o manual con web UI)
3. **Abre la guía correspondiente** (listadas arriba)
4. **Síguelo paso a paso**
5. **En 15-45 minutos tendrás SICREP en producción** 🚀

---

**¿Preguntas? Revisa [`GUIA_COMPLETA_DEPLOYMENT.md`](GUIA_COMPLETA_DEPLOYMENT.md) para troubleshooting y FAQs.**

**¡Éxito con tu deployment! 🎊**

# ☁️ SICREP - Deployment con Google Cloud Run

## 🎯 ¿Qué es Cloud Run?

Cloud Run es una plataforma **serverless** de Google Cloud que:

✅ **Escala automáticamente** (incluso a cero cuando no hay tráfico)
✅ **Pagas solo por uso** (no por tiempo encendido)
✅ **No administras servidores** (sin SSH, sin VMs)
✅ **Deploy en minutos** (solo push de container)
✅ **HTTPS automático** (certificados SSL incluidos)

### Cloud Run vs VM tradicional

| Característica | Cloud Run | VM (Compute Engine) |
|----------------|-----------|---------------------|
| **Costo mínimo** | $0 (escala a cero) | ~$15-30/mes (siempre corriendo) |
| **Setup** | 10 minutos | 30-45 minutos |
| **Escalamiento** | Automático | Manual |
| **Mantenimiento** | Cero | Regular (updates, patches) |
| **HTTPS/SSL** | Automático | Manual (Certbot) |
| **Ideal para** | Tráfico variable | Tráfico constante |

### ¿Cuándo usar Cloud Run?

✅ **USA Cloud Run si:**
- Tráfico variable o impredecible
- Startup/MVP que está empezando
- Quieres costo mínimo
- No quieres administrar servidores
- Necesitas deploy rápido

❌ **USA VM si:**
- Necesitas bases de datos complejas locales
- Tráfico alto y constante 24/7
- Necesitas control total del servidor
- Aplicaciones que requieren mucho estado

---

## 💰 Costos Estimados

### Cloud Run (Serverless)

```
Capa gratuita mensual:
  ✅ 2 millones de requests
  ✅ 360,000 GB-segundos
  ✅ 180,000 vCPU-segundos

Para SICREP (estimado: 10-50 empresas):

  Escenario bajo (10 empresas, 50 requests/día):
    Requests: 15,000/mes
    Costo: $0 (dentro de free tier)

  Escenario medio (30 empresas, 200 requests/día):
    Requests: 180,000/mes
    Costo: ~$2-5/mes

  Escenario alto (100 empresas, 500 requests/día):
    Requests: 1,500,000/mes
    Costo: ~$10-20/mes
```

### Cloud SQL (Base de datos)

```
Instancia db-f1-micro (0.6 GB RAM):
  Costo: ~$7/mes
  Ideal para: 10-20 empresas

Instancia db-g1-small (1.7 GB RAM):
  Costo: ~$25/mes
  Ideal para: 50-100 empresas

Total mensual típico:
  Cloud Run:    $0-5/mes
  Cloud SQL:    $7-25/mes
  ─────────────────────────
  TOTAL:        $7-30/mes
```

**Ventaja:** Con crédito de $300, tienes ~10-40 meses gratis

---

## 🚀 Deployment Rápido (Método Automatizado)

### Requisitos Previos

```bash
# 1. Instalar gcloud CLI
brew install --cask google-cloud-sdk  # macOS
# o
curl https://sdk.cloud.google.com | bash  # Linux

# 2. Autenticar
gcloud auth login

# 3. Crear proyecto (o usar existente)
gcloud projects create sicrep-prod --name="SICREP Production"
gcloud config set project sicrep-prod

# 4. Habilitar APIs necesarias
gcloud services enable \
  run.googleapis.com \
  sqladmin.googleapis.com \
  artifactregistry.googleapis.com \
  cloudresourcemanager.googleapis.com
```

---

## 📝 Paso a Paso Manual

### Paso 1: Crear Cloud SQL Instance

```bash
# Crear instancia PostgreSQL
gcloud sql instances create sicrep-db \
  --database-version=POSTGRES_16 \
  --tier=db-f1-micro \
  --region=southamerica-east1 \
  --storage-type=SSD \
  --storage-size=10GB \
  --backup \
  --backup-start-time=02:00

# Crear base de datos
gcloud sql databases create sicrep \
  --instance=sicrep-db

# Crear usuario
gcloud sql users create sicrep_user \
  --instance=sicrep-db \
  --password=TU_PASSWORD_SEGURO

# Obtener connection name
gcloud sql instances describe sicrep-db \
  --format='value(connectionName)'
# Guarda este valor: PROJECT_ID:REGION:INSTANCE_NAME
```

### Paso 2: Configurar Artifact Registry

```bash
# Crear repositorio de containers
gcloud artifacts repositories create sicrep-repo \
  --repository-format=docker \
  --location=southamerica-east1 \
  --description="SICREP containers"

# Configurar Docker para usar Artifact Registry
gcloud auth configure-docker southamerica-east1-docker.pkg.dev
```

### Paso 3: Build y Push Container

```bash
# Definir variables
PROJECT_ID=$(gcloud config get-value project)
REGION="southamerica-east1"
IMAGE_NAME="sicrep-app"
IMAGE_TAG="latest"

# Build usando Cloud Build (más rápido, usa servers de Google)
gcloud builds submit \
  --tag=${REGION}-docker.pkg.dev/${PROJECT_ID}/sicrep-repo/${IMAGE_NAME}:${IMAGE_TAG}

# O build local y push
docker build -t ${REGION}-docker.pkg.dev/${PROJECT_ID}/sicrep-repo/${IMAGE_NAME}:${IMAGE_TAG} \
  --target production .
docker push ${REGION}-docker.pkg.dev/${PROJECT_ID}/sicrep-repo/${IMAGE_NAME}:${IMAGE_TAG}
```

### Paso 4: Deploy a Cloud Run

```bash
# Obtener connection name de Cloud SQL
CONNECTION_NAME=$(gcloud sql instances describe sicrep-db --format='value(connectionName)')

# Deploy
gcloud run deploy sicrep \
  --image=${REGION}-docker.pkg.dev/${PROJECT_ID}/sicrep-repo/${IMAGE_NAME}:${IMAGE_TAG} \
  --region=${REGION} \
  --platform=managed \
  --allow-unauthenticated \
  --add-cloudsql-instances=${CONNECTION_NAME} \
  --set-env-vars="NODE_ENV=production" \
  --set-env-vars="DATABASE_URL=postgresql://sicrep_user:TU_PASSWORD@/sicrep?host=/cloudsql/${CONNECTION_NAME}" \
  --set-secrets="SESSION_SECRET=session-secret:latest" \
  --memory=512Mi \
  --cpu=1 \
  --min-instances=0 \
  --max-instances=10 \
  --port=5000

# Obtener URL
gcloud run services describe sicrep \
  --region=${REGION} \
  --format='value(status.url)'
```

### Paso 5: Crear Secrets

```bash
# Crear secret para SESSION_SECRET
echo -n "$(openssl rand -base64 32)" | \
  gcloud secrets create session-secret \
    --data-file=- \
    --replication-policy=automatic

# Dar permiso a Cloud Run para leer el secret
PROJECT_NUMBER=$(gcloud projects describe $PROJECT_ID --format='value(projectNumber)')
gcloud secrets add-iam-policy-binding session-secret \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

---

## 🤖 Script Automatizado

He creado un script que hace todo automáticamente:

```bash
./deploy-cloud-run.sh
```

El script te preguntará:
- Nombre del proyecto
- Región (recomendado: southamerica-east1)
- Password para base de datos
- Tamaño de instancia Cloud SQL

---

## 🔧 Configuración Avanzada

### Escalar según demanda

```bash
# Configurar escalamiento
gcloud run services update sicrep \
  --region=southamerica-east1 \
  --min-instances=1 \
  --max-instances=20 \
  --cpu=2 \
  --memory=1Gi
```

### Configurar dominio personalizado

```bash
# Mapear dominio
gcloud run domain-mappings create \
  --service=sicrep \
  --domain=app.tudominio.com \
  --region=southamerica-east1

# Seguir instrucciones para configurar DNS
```

### Ver logs

```bash
# Logs en tiempo real
gcloud run services logs tail sicrep --region=southamerica-east1

# O en la consola web
gcloud run services describe sicrep --region=southamerica-east1 --format='value(status.url)'
# Agregar /logs a la URL
```

### Configurar variables de entorno

```bash
# Actualizar variables
gcloud run services update sicrep \
  --region=southamerica-east1 \
  --update-env-vars="KEY1=value1,KEY2=value2"

# Remover variable
gcloud run services update sicrep \
  --region=southamerica-east1 \
  --remove-env-vars="KEY1"
```

---

## 📊 Monitoreo

### Cloud Console

```
URL: https://console.cloud.google.com/run/detail/southamerica-east1/sicrep
```

Métricas disponibles:
- ✅ Requests por segundo
- ✅ Latencia (p50, p95, p99)
- ✅ Errores (4xx, 5xx)
- ✅ Uso de CPU y memoria
- ✅ Instancias activas

### Alertas

```bash
# Configurar alerta de errores
gcloud alpha monitoring policies create \
  --notification-channels=CHANNEL_ID \
  --display-name="SICREP High Error Rate" \
  --condition-display-name="Error rate > 5%" \
  --condition-threshold-value=5 \
  --condition-threshold-duration=300s
```

---

## 🔐 Seguridad

### Autenticación

```bash
# Requerir autenticación (solo para usuarios internos)
gcloud run services update sicrep \
  --region=southamerica-east1 \
  --no-allow-unauthenticated

# Dar acceso a usuarios específicos
gcloud run services add-iam-policy-binding sicrep \
  --region=southamerica-east1 \
  --member="user:usuario@ejemplo.com" \
  --role="roles/run.invoker"
```

### Secrets Management

```bash
# Usar Secret Manager para variables sensibles
gcloud secrets create db-password --data-file=-

# Referenciar en Cloud Run
gcloud run services update sicrep \
  --region=southamerica-east1 \
  --set-secrets="DATABASE_PASSWORD=db-password:latest"
```

---

## 🔄 CI/CD

### Deployment automático desde GitHub

```yaml
# .github/workflows/deploy-cloud-run.yml
name: Deploy to Cloud Run

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - id: 'auth'
        uses: google-github-actions/auth@v1
        with:
          credentials_json: '${{ secrets.GCP_SA_KEY }}'

      - name: 'Set up Cloud SDK'
        uses: google-github-actions/setup-gcloud@v1

      - name: 'Build and Deploy'
        run: |
          gcloud builds submit \
            --tag=southamerica-east1-docker.pkg.dev/${{ secrets.GCP_PROJECT_ID }}/sicrep-repo/sicrep-app:${{ github.sha }}

          gcloud run deploy sicrep \
            --image=southamerica-east1-docker.pkg.dev/${{ secrets.GCP_PROJECT_ID }}/sicrep-repo/sicrep-app:${{ github.sha }} \
            --region=southamerica-east1 \
            --platform=managed
```

---

## 💾 Backups

### Cloud SQL Backups Automáticos

```bash
# Configurar backups
gcloud sql instances patch sicrep-db \
  --backup-start-time=02:00 \
  --retained-backups-count=7

# Crear backup manual
gcloud sql backups create \
  --instance=sicrep-db

# Listar backups
gcloud sql backups list \
  --instance=sicrep-db

# Restaurar backup
gcloud sql backups restore BACKUP_ID \
  --backup-instance=sicrep-db \
  --backup-id=BACKUP_ID
```

---

## 🐛 Troubleshooting

### Problema: Error de conexión a base de datos

```bash
# Verificar que Cloud SQL Proxy está configurado
gcloud run services describe sicrep \
  --region=southamerica-east1 \
  --format='value(spec.template.spec.containers[0].env)'

# Verificar connection string
# Debe ser: /cloudsql/PROJECT_ID:REGION:INSTANCE_NAME
```

### Problema: Container no inicia

```bash
# Ver logs detallados
gcloud run services logs read sicrep \
  --region=southamerica-east1 \
  --limit=50

# Verificar que el puerto está bien configurado
# Cloud Run necesita que la app escuche en $PORT
```

### Problema: Timeout en requests

```bash
# Aumentar timeout (máx: 3600s = 1 hora)
gcloud run services update sicrep \
  --region=southamerica-east1 \
  --timeout=300s
```

---

## 📈 Optimización de Costos

### Estrategias

1. **Usar min-instances=0** (escala a cero cuando no hay tráfico)
2. **Optimizar tamaño de imagen** (usar alpine, multi-stage builds)
3. **Usar instancia Cloud SQL pequeña** (db-f1-micro para inicio)
4. **Habilitar caching** (reduce requests a DB)
5. **Monitorear uso** (ajustar recursos según métricas reales)

### Calcular costos reales

```bash
# Ver facturación actual
gcloud billing accounts list
gcloud billing projects describe PROJECT_ID

# O en la consola
https://console.cloud.google.com/billing
```

---

## ✅ Checklist de Deployment

### Pre-deployment

- [ ] gcloud CLI instalado y autenticado
- [ ] Proyecto de GCP creado
- [ ] APIs habilitadas (Run, SQL, Artifact Registry)
- [ ] Billing account configurada

### Durante deployment

- [ ] Cloud SQL instance creada
- [ ] Base de datos y usuario creados
- [ ] Artifact Registry repository creado
- [ ] Container image built y pushed
- [ ] Cloud Run service deployed
- [ ] Secrets configurados
- [ ] Variables de entorno configuradas

### Post-deployment

- [ ] Servicio accesible vía URL
- [ ] Base de datos conectada correctamente
- [ ] Backups automáticos configurados
- [ ] Monitoreo configurado
- [ ] (Opcional) Dominio personalizado configurado
- [ ] (Opcional) CI/CD configurado

---

## 🎯 Comparación: Cloud Run vs VM

| Factor | Cloud Run | VM (Compute Engine) |
|--------|-----------|---------------------|
| **Costo inicial** | $0-5/mes | $15-30/mes |
| **Setup time** | 10-15 min | 30-45 min |
| **Mantenimiento** | Cero | Regular |
| **Escalamiento** | Automático | Manual |
| **SSL/HTTPS** | Incluido | Manual (Certbot) |
| **Complejidad** | ⭐⭐ | ⭐⭐⭐⭐ |
| **Control** | Medio | Total |
| **Ideal para** | MVP, Startups | Producción enterprise |

### Recomendación

**Usa Cloud Run si:**
- ✅ Estás empezando (0-100 empresas)
- ✅ Tráfico variable
- ✅ Quieres minimizar costos
- ✅ No quieres administrar servidores

**Usa VM si:**
- ✅ Más de 100 empresas
- ✅ Tráfico constante 24/7
- ✅ Necesitas control total
- ✅ Tienes equipo DevOps

---

## 🚀 Próximos Pasos

1. **Ejecuta el script automatizado:**
   ```bash
   ./deploy-cloud-run.sh
   ```

2. **O sigue los pasos manuales** de esta guía

3. **Configura tu dominio** (opcional)

4. **Configura CI/CD** para deploys automáticos

5. **Monitorea métricas** y ajusta según necesidad

---

**¿Listo para empezar? Ejecuta `./deploy-cloud-run.sh` o sigue los pasos manuales. ¡Tu app estará en producción en 15 minutos! 🎉**

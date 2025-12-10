#!/bin/bash

# ====================================
# SICREP - Deploy Automatizado a Cloud Run
# ====================================

set -e

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# Banner
echo -e "${CYAN}"
cat << "EOF"
   _____ _____ _____ _____  ______ _____
  / ____|_   _/ ____|  __ \|  ____|  __ \
 | (___   | || |    | |__) | |__  | |__) |
  \___ \  | || |    |  _  /|  __| |  ___/
  ____) |_| || |____| | \ \| |____| |
 |_____/|_____\_____|_|  \_\______|_|

 Deploy Automatizado a Google Cloud Run
EOF
echo -e "${NC}"

# Funciones
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ $1${NC}"
}

print_step() {
    echo -e "${CYAN}▶ $1${NC}"
}

# Verificar gcloud
if ! command -v gcloud &> /dev/null; then
    print_error "gcloud CLI no está instalado"
    echo ""
    print_info "Instala gcloud CLI:"
    echo "  macOS: brew install --cask google-cloud-sdk"
    echo "  Linux: curl https://sdk.cloud.google.com | bash"
    exit 1
fi

print_success "gcloud CLI encontrado"

# Verificar autenticación
print_info "Verificando autenticación..."
if ! gcloud auth list --filter=status:ACTIVE --format="value(account)" &> /dev/null; then
    print_warning "No estás autenticado"
    gcloud auth login
fi

ACCOUNT=$(gcloud auth list --filter=status:ACTIVE --format="value(account)" | head -1)
print_success "Autenticado como: $ACCOUNT"

# Configuración del proyecto
echo ""
print_info "=== Configuración del Proyecto ==="
echo ""

CURRENT_PROJECT=$(gcloud config get-value project 2>/dev/null)
if [ ! -z "$CURRENT_PROJECT" ]; then
    print_info "Proyecto actual: $CURRENT_PROJECT"
    read -p "¿Usar este proyecto? [S/n]: " USE_CURRENT
    USE_CURRENT=${USE_CURRENT:-S}

    if [[ "$USE_CURRENT" =~ ^[Ss]$ ]]; then
        PROJECT_ID="$CURRENT_PROJECT"
    else
        read -p "Ingresa el PROJECT_ID: " PROJECT_ID
    fi
else
    read -p "Ingresa el PROJECT_ID: " PROJECT_ID
fi

gcloud config set project "$PROJECT_ID"
print_success "Proyecto configurado: $PROJECT_ID"

# Verificar billing
print_info "Verificando billing..."
BILLING_ENABLED=$(gcloud beta billing projects describe "$PROJECT_ID" --format="value(billingEnabled)" 2>/dev/null || echo "false")

if [ "$BILLING_ENABLED" != "True" ]; then
    print_warning "Billing no está habilitado para este proyecto"
    echo ""
    print_info "Habilita billing en:"
    echo "  https://console.cloud.google.com/billing/linkedaccount?project=$PROJECT_ID"
    echo ""
    read -p "Presiona Enter cuando hayas habilitado billing..."
fi

# Habilitar APIs
print_step "Habilitando APIs necesarias..."
gcloud services enable \
    run.googleapis.com \
    sqladmin.googleapis.com \
    artifactregistry.googleapis.com \
    secretmanager.googleapis.com \
    cloudbuild.googleapis.com \
    --quiet

print_success "APIs habilitadas"

# Seleccionar región
echo ""
print_info "=== Configuración de Región ==="
echo ""
echo "Selecciona la región:"
echo "1) southamerica-east1 (São Paulo) - ~100ms a Chile ⭐ RECOMENDADO"
echo "2) us-west1 (Oregon)"
echo "3) us-east1 (Virginia)"
echo "4) us-central1 (Iowa)"
echo ""
read -p "Opción [1]: " REGION_OPTION
REGION_OPTION=${REGION_OPTION:-1}

case $REGION_OPTION in
    1) REGION="southamerica-east1" ;;
    2) REGION="us-west1" ;;
    3) REGION="us-east1" ;;
    4) REGION="us-central1" ;;
    *) REGION="southamerica-east1" ;;
esac

print_success "Región seleccionada: $REGION"

# Configurar nombres
SERVICE_NAME="sicrep"
DB_INSTANCE_NAME="sicrep-db"
DB_NAME="sicrep"
DB_USER="sicrep_user"
REPO_NAME="sicrep-repo"
IMAGE_NAME="sicrep-app"

# Configuración de Cloud SQL
echo ""
print_info "=== Configuración de Cloud SQL ==="
echo ""

# Verificar si ya existe la instancia
if gcloud sql instances describe "$DB_INSTANCE_NAME" &>/dev/null; then
    print_warning "La instancia Cloud SQL '$DB_INSTANCE_NAME' ya existe"
    read -p "¿Usar instancia existente? [S/n]: " USE_EXISTING_DB
    USE_EXISTING_DB=${USE_EXISTING_DB:-S}

    if [[ ! "$USE_EXISTING_DB" =~ ^[Ss]$ ]]; then
        read -p "Ingresa nuevo nombre para instancia: " DB_INSTANCE_NAME
    fi
fi

if ! gcloud sql instances describe "$DB_INSTANCE_NAME" &>/dev/null; then
    echo "Selecciona el tier de Cloud SQL:"
    echo "1) db-f1-micro (0.6GB RAM) - ~\$7/mes   - 10-20 empresas ⭐"
    echo "2) db-g1-small (1.7GB RAM) - ~\$25/mes  - 50-100 empresas"
    echo "3) db-n1-standard-1 (3.75GB RAM) - ~\$50/mes - 100-500 empresas"
    echo ""
    read -p "Opción [1]: " DB_TIER_OPTION
    DB_TIER_OPTION=${DB_TIER_OPTION:-1}

    case $DB_TIER_OPTION in
        1) DB_TIER="db-f1-micro" ;;
        2) DB_TIER="db-g1-small" ;;
        3) DB_TIER="db-n1-standard-1" ;;
        *) DB_TIER="db-f1-micro" ;;
    esac

    # Password de base de datos
    read -sp "Password para base de datos (presiona Enter para generar uno): " DB_PASSWORD
    echo ""
    if [ -z "$DB_PASSWORD" ]; then
        DB_PASSWORD=$(openssl rand -base64 24)
        print_info "Password generado automáticamente"
    fi

    # Crear instancia Cloud SQL
    print_step "Creando instancia Cloud SQL..."
    print_warning "Esto puede tomar 5-10 minutos..."

    gcloud sql instances create "$DB_INSTANCE_NAME" \
        --database-version=POSTGRES_16 \
        --tier="$DB_TIER" \
        --region="$REGION" \
        --storage-type=SSD \
        --storage-size=10GB \
        --backup \
        --backup-start-time=02:00 \
        --retained-backups-count=7 \
        --quiet

    print_success "Instancia Cloud SQL creada"

    # Crear base de datos
    print_step "Creando base de datos..."
    gcloud sql databases create "$DB_NAME" \
        --instance="$DB_INSTANCE_NAME" \
        --quiet

    # Crear usuario
    print_step "Creando usuario de base de datos..."
    gcloud sql users create "$DB_USER" \
        --instance="$DB_INSTANCE_NAME" \
        --password="$DB_PASSWORD" \
        --quiet

    print_success "Base de datos configurada"
else
    print_info "Usando instancia Cloud SQL existente"
    read -sp "Password del usuario $DB_USER: " DB_PASSWORD
    echo ""
fi

# Obtener connection name
CONNECTION_NAME=$(gcloud sql instances describe "$DB_INSTANCE_NAME" --format='value(connectionName)')
print_info "Connection name: $CONNECTION_NAME"

# Crear Artifact Registry
echo ""
print_step "Configurando Artifact Registry..."

if ! gcloud artifacts repositories describe "$REPO_NAME" --location="$REGION" &>/dev/null; then
    gcloud artifacts repositories create "$REPO_NAME" \
        --repository-format=docker \
        --location="$REGION" \
        --description="SICREP containers" \
        --quiet
    print_success "Artifact Registry creado"
else
    print_info "Artifact Registry ya existe"
fi

# Configurar Docker
gcloud auth configure-docker ${REGION}-docker.pkg.dev --quiet

# Build y Push
echo ""
print_step "Building y pushing container..."
print_warning "Esto puede tomar 3-5 minutos..."

IMAGE_URL="${REGION}-docker.pkg.dev/${PROJECT_ID}/${REPO_NAME}/${IMAGE_NAME}:latest"

# Usar Cloud Build (más rápido)
if gcloud builds submit --tag="$IMAGE_URL" --timeout=10m --quiet; then
    print_success "Container built y pushed"
else
    print_error "Error en build"
    exit 1
fi

# Crear secrets
echo ""
print_step "Configurando secrets..."

# Session secret
SESSION_SECRET=$(openssl rand -base64 32)
if ! gcloud secrets describe session-secret &>/dev/null; then
    echo -n "$SESSION_SECRET" | gcloud secrets create session-secret \
        --data-file=- \
        --replication-policy=automatic \
        --quiet
    print_success "Secret 'session-secret' creado"
else
    print_info "Secret 'session-secret' ya existe"
fi

# DB password secret
if ! gcloud secrets describe db-password &>/dev/null; then
    echo -n "$DB_PASSWORD" | gcloud secrets create db-password \
        --data-file=- \
        --replication-policy=automatic \
        --quiet
    print_success "Secret 'db-password' creado"
else
    print_info "Secret 'db-password' ya existe"
fi

# Dar permisos a Cloud Run
PROJECT_NUMBER=$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')
COMPUTE_SA="${PROJECT_NUMBER}-compute@developer.gserviceaccount.com"

gcloud secrets add-iam-policy-binding session-secret \
    --member="serviceAccount:${COMPUTE_SA}" \
    --role="roles/secretmanager.secretAccessor" \
    --quiet &>/dev/null || true

gcloud secrets add-iam-policy-binding db-password \
    --member="serviceAccount:${COMPUTE_SA}" \
    --role="roles/secretmanager.secretAccessor" \
    --quiet &>/dev/null || true

print_success "Permisos de secrets configurados"

# Deploy a Cloud Run
echo ""
print_step "Deploying a Cloud Run..."
print_warning "Esto puede tomar 2-3 minutos..."

DATABASE_URL="postgresql://${DB_USER}:\$(cat /secrets/db-password)@/${DB_NAME}?host=/cloudsql/${CONNECTION_NAME}"

gcloud run deploy "$SERVICE_NAME" \
    --image="$IMAGE_URL" \
    --region="$REGION" \
    --platform=managed \
    --allow-unauthenticated \
    --add-cloudsql-instances="$CONNECTION_NAME" \
    --set-env-vars="NODE_ENV=production,PORT=8080" \
    --set-secrets="SESSION_SECRET=session-secret:latest,DB_PASSWORD=db-password:latest" \
    --set-env-vars="DB_HOST=/cloudsql/${CONNECTION_NAME},DB_NAME=${DB_NAME},DB_USER=${DB_USER}" \
    --memory=512Mi \
    --cpu=1 \
    --min-instances=0 \
    --max-instances=10 \
    --timeout=300s \
    --quiet

if [ $? -eq 0 ]; then
    print_success "Deploy completado!"
else
    print_error "Error en deploy"
    exit 1
fi

# Obtener URL
SERVICE_URL=$(gcloud run services describe "$SERVICE_NAME" \
    --region="$REGION" \
    --format='value(status.url)')

# Resumen
echo ""
echo -e "${GREEN}╔════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║       DEPLOY COMPLETADO EXITOSAMENTE       ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════╝${NC}"
echo ""
print_info "=== Información del Deployment ==="
echo ""
echo "  🚀 Service URL:     $SERVICE_URL"
echo "  📦 Project ID:      $PROJECT_ID"
echo "  🌍 Región:          $REGION"
echo "  🗄️  Cloud SQL:       $DB_INSTANCE_NAME"
echo "  🔗 Connection:      $CONNECTION_NAME"
echo ""

# Guardar información
cat > cloud-run-info.txt << EOF
SICREP Cloud Run Deployment
============================

Service URL:    $SERVICE_URL
Project ID:     $PROJECT_ID
Region:         $REGION
Service Name:   $SERVICE_NAME

Cloud SQL:
  Instance:     $DB_INSTANCE_NAME
  Connection:   $CONNECTION_NAME
  Database:     $DB_NAME
  User:         $DB_USER

Container:
  Image:        $IMAGE_URL
  Repository:   $REPO_NAME

Deployed:       $(date)

Console URLs:
  Cloud Run:    https://console.cloud.google.com/run/detail/$REGION/$SERVICE_NAME?project=$PROJECT_ID
  Cloud SQL:    https://console.cloud.google.com/sql/instances/$DB_INSTANCE_NAME?project=$PROJECT_ID
  Logs:         https://console.cloud.google.com/logs/query?project=$PROJECT_ID
  Monitoring:   https://console.cloud.google.com/monitoring?project=$PROJECT_ID
EOF

print_success "Información guardada en: cloud-run-info.txt"

# Próximos pasos
echo ""
print_info "=== Próximos Pasos ==="
echo ""
echo "1. Acceder a tu aplicación:"
echo "   ${CYAN}$SERVICE_URL${NC}"
echo ""
echo "2. Ver logs en tiempo real:"
echo "   ${YELLOW}gcloud run services logs tail $SERVICE_NAME --region=$REGION${NC}"
echo ""
echo "3. Configurar dominio personalizado (opcional):"
echo "   ${YELLOW}gcloud run domain-mappings create --service=$SERVICE_NAME --domain=tudominio.com --region=$REGION${NC}"
echo ""
echo "4. Monitorear en la consola:"
echo "   ${YELLOW}https://console.cloud.google.com/run/detail/$REGION/$SERVICE_NAME?project=$PROJECT_ID${NC}"
echo ""
echo "5. Ver métricas y costos:"
echo "   ${YELLOW}https://console.cloud.google.com/billing?project=$PROJECT_ID${NC}"
echo ""

# Costo estimado
case $DB_TIER in
    db-f1-micro) DB_COST=7 ;;
    db-g1-small) DB_COST=25 ;;
    db-n1-standard-1) DB_COST=50 ;;
    *) DB_COST=7 ;;
esac

echo ""
print_info "=== Costo Estimado Mensual ==="
echo ""
echo "  Cloud Run:      ~\$0-5/mes (según uso)"
echo "  Cloud SQL:      ~\$${DB_COST}/mes"
echo "  ─────────────────────────────"
echo "  TOTAL:          ~\$${DB_COST}-$((DB_COST + 5))/mes"
echo ""
echo "  Con \$300 de crédito = ~$((300 / DB_COST)) meses gratis"
echo ""

print_success "¡Tu aplicación está en producción! 🎉"
echo ""

# Preguntar si quiere ver logs
read -p "¿Ver logs en tiempo real? [S/n]: " VIEW_LOGS
VIEW_LOGS=${VIEW_LOGS:-S}

if [[ "$VIEW_LOGS" =~ ^[Ss]$ ]]; then
    echo ""
    print_info "Mostrando logs (Ctrl+C para salir)..."
    echo ""
    gcloud run services logs tail "$SERVICE_NAME" --region="$REGION"
fi

print_success "Deploy completado exitosamente!"

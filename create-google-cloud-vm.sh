#!/bin/bash

# ====================================
# SICREP - Creador Automático de VM
# Google Cloud Platform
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
  ____) |_| || |____| | \  | |____| |
 |_____/|_____\_____|_|  \_\______|_|

 Creador Automático de VM en Google Cloud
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

# Verificar que gcloud está instalado
if ! command -v gcloud &> /dev/null; then
    print_error "gcloud CLI no está instalado"
    echo ""
    print_info "Instala gcloud CLI:"
    echo "  https://cloud.google.com/sdk/docs/install"
    echo ""
    echo "Instalación rápida:"
    echo "  curl https://sdk.cloud.google.com | bash"
    echo "  exec -l \$SHELL"
    echo "  gcloud init"
    exit 1
fi

# Verificar autenticación
print_info "Verificando autenticación..."
if ! gcloud auth list --filter=status:ACTIVE --format="value(account)" &> /dev/null; then
    print_warning "No estás autenticado en gcloud"
    echo ""
    print_info "Ejecuta: gcloud auth login"
    exit 1
fi

ACCOUNT=$(gcloud auth list --filter=status:ACTIVE --format="value(account)" | head -1)
print_success "Autenticado como: $ACCOUNT"

# Verificar/Seleccionar proyecto
print_info "Obteniendo proyectos disponibles..."
PROJECTS=$(gcloud projects list --format="value(projectId,name)" 2>/dev/null)

if [ -z "$PROJECTS" ]; then
    print_error "No se encontraron proyectos"
    echo ""
    print_info "Crea un proyecto en: https://console.cloud.google.com/projectcreate"
    exit 1
fi

echo ""
print_info "Proyectos disponibles:"
echo "$PROJECTS" | nl
echo ""

CURRENT_PROJECT=$(gcloud config get-value project 2>/dev/null)
if [ ! -z "$CURRENT_PROJECT" ]; then
    print_info "Proyecto actual: $CURRENT_PROJECT"
fi

read -p "¿Usar proyecto actual o seleccionar otro? [usar/seleccionar]: " PROJECT_CHOICE

if [ "$PROJECT_CHOICE" = "seleccionar" ]; then
    read -p "Ingresa el PROJECT_ID: " PROJECT_ID
    gcloud config set project "$PROJECT_ID"
    print_success "Proyecto configurado: $PROJECT_ID"
else
    PROJECT_ID="$CURRENT_PROJECT"
fi

# Habilitar APIs necesarias
print_info "Habilitando APIs necesarias..."
gcloud services enable compute.googleapis.com --project="$PROJECT_ID" 2>/dev/null || true
print_success "APIs habilitadas"

# Menú de configuración
echo ""
print_info "=== Configuración de la VM ===="
echo ""

# Seleccionar tipo de máquina
echo "Selecciona el tipo de máquina:"
echo ""
echo "1) e2-micro      - 1 GB RAM  - 0.25-2 vCPUs - ~\$7/mes   (Testing)"
echo "2) e2-small      - 2 GB RAM  - 0.5-2 vCPUs  - ~\$15/mes  (Inicio) ⭐"
echo "3) e2-medium     - 4 GB RAM  - 1-2 vCPUs    - ~\$30/mes  (Producción) 🚀"
echo "4) e2-standard-2 - 8 GB RAM  - 2 vCPUs      - ~\$66/mes  (Escala)"
echo "5) n2-standard-2 - 8 GB RAM  - 2 vCPUs      - ~\$77/mes  (Alto rendimiento)"
echo ""
read -p "Opción (1-5) [2]: " MACHINE_OPTION
MACHINE_OPTION=${MACHINE_OPTION:-2}

case $MACHINE_OPTION in
    1)
        MACHINE_TYPE="e2-micro"
        MACHINE_NAME="e2-micro (1GB)"
        PRICE="~\$7/mes"
        ;;
    2)
        MACHINE_TYPE="e2-small"
        MACHINE_NAME="e2-small (2GB)"
        PRICE="~\$15/mes"
        ;;
    3)
        MACHINE_TYPE="e2-medium"
        MACHINE_NAME="e2-medium (4GB)"
        PRICE="~\$30/mes"
        ;;
    4)
        MACHINE_TYPE="e2-standard-2"
        MACHINE_NAME="e2-standard-2 (8GB)"
        PRICE="~\$66/mes"
        ;;
    5)
        MACHINE_TYPE="n2-standard-2"
        MACHINE_NAME="n2-standard-2 (8GB)"
        PRICE="~\$77/mes"
        ;;
    *)
        print_error "Opción inválida"
        exit 1
        ;;
esac

# Seleccionar región
echo ""
echo "Selecciona la región:"
echo ""
echo "1) southamerica-east1 (São Paulo)    ~100ms a Chile ⭐ RECOMENDADO"
echo "2) us-west1 (Oregon)                 ~130ms a Chile"
echo "3) us-east1 (Virginia)               ~180ms a Chile"
echo "4) us-central1 (Iowa)                ~170ms a Chile"
echo "5) europe-west1 (Bélgica)            ~250ms a Chile"
echo ""
read -p "Opción (1-5) [1]: " REGION_OPTION
REGION_OPTION=${REGION_OPTION:-1}

case $REGION_OPTION in
    1)
        REGION="southamerica-east1"
        ZONE="southamerica-east1-a"
        REGION_NAME="São Paulo"
        ;;
    2)
        REGION="us-west1"
        ZONE="us-west1-a"
        REGION_NAME="Oregon"
        ;;
    3)
        REGION="us-east1"
        ZONE="us-east1-b"
        REGION_NAME="Virginia"
        ;;
    4)
        REGION="us-central1"
        ZONE="us-central1-a"
        REGION_NAME="Iowa"
        ;;
    5)
        REGION="europe-west1"
        ZONE="europe-west1-b"
        REGION_NAME="Bélgica"
        ;;
    *)
        print_error "Opción inválida"
        exit 1
        ;;
esac

# Tamaño del disco
echo ""
read -p "Tamaño del disco en GB [50]: " DISK_SIZE
DISK_SIZE=${DISK_SIZE:-50}

# Nombre de la VM
echo ""
read -p "Nombre de la VM [sicrep-production]: " VM_NAME
VM_NAME=${VM_NAME:-sicrep-production}

# Configuración de red
echo ""
print_info "=== Configuración de Red ===="
echo ""
read -p "¿Permitir tráfico HTTP (puerto 80)? [S/n]: " ALLOW_HTTP
ALLOW_HTTP=${ALLOW_HTTP:-S}

read -p "¿Permitir tráfico HTTPS (puerto 443)? [S/n]: " ALLOW_HTTPS
ALLOW_HTTPS=${ALLOW_HTTPS:-S}

# Tags de red
NETWORK_TAGS=""
if [[ "$ALLOW_HTTP" =~ ^[Ss]$ ]]; then
    NETWORK_TAGS="${NETWORK_TAGS}http-server,"
fi
if [[ "$ALLOW_HTTPS" =~ ^[Ss]$ ]]; then
    NETWORK_TAGS="${NETWORK_TAGS}https-server,"
fi
NETWORK_TAGS="${NETWORK_TAGS}sicrep"

# Startup script
STARTUP_SCRIPT="#!/bin/bash
apt-get update
apt-get install -y curl wget git
"

# Resumen de configuración
echo ""
print_info "=== Resumen de Configuración ==="
echo ""
echo "Proyecto:       $PROJECT_ID"
echo "Nombre VM:      $VM_NAME"
echo "Tipo Máquina:   $MACHINE_NAME ($PRICE)"
echo "Región:         $REGION_NAME ($ZONE)"
echo "Disco:          ${DISK_SIZE}GB SSD"
echo "Imagen:         Ubuntu 24.04 LTS"
echo "HTTP:           $([ "$ALLOW_HTTP" = "S" ] && echo "✅ Sí" || echo "❌ No")"
echo "HTTPS:          $([ "$ALLOW_HTTPS" = "S" ] && echo "✅ Sí" || echo "❌ No")"
echo ""

# Calcular costo estimado
case $MACHINE_TYPE in
    e2-micro) BASE_COST=7 ;;
    e2-small) BASE_COST=15 ;;
    e2-medium) BASE_COST=30 ;;
    e2-standard-2) BASE_COST=66 ;;
    n2-standard-2) BASE_COST=77 ;;
esac

DISK_COST=$((DISK_SIZE * 4 / 100))  # ~$0.04 por GB/mes
IP_COST=3
TOTAL_COST=$((BASE_COST + DISK_COST + IP_COST))

echo "Costo estimado mensual:"
echo "  VM:             ~\$${BASE_COST}"
echo "  Disco ${DISK_SIZE}GB:    ~\$${DISK_COST}"
echo "  IP Externa:     ~\$${IP_COST}"
echo "  ─────────────────────"
echo "  TOTAL:          ~\$${TOTAL_COST}/mes"
echo ""
echo "Con crédito de \$300, tienes ~$((300 / TOTAL_COST)) meses gratis"
echo ""

read -p "¿Crear VM con esta configuración? [S/n]: " CONFIRM
CONFIRM=${CONFIRM:-S}

if [[ ! "$CONFIRM" =~ ^[Ss]$ ]]; then
    print_warning "Operación cancelada"
    exit 0
fi

# Crear VM
echo ""
print_info "Creando VM..."
print_warning "Esto puede tomar 1-2 minutos..."

CREATE_CMD="gcloud compute instances create $VM_NAME \
    --project=$PROJECT_ID \
    --zone=$ZONE \
    --machine-type=$MACHINE_TYPE \
    --network-interface=network-tier=PREMIUM,stack-type=IPV4_ONLY,subnet=default \
    --metadata=startup-script='$STARTUP_SCRIPT' \
    --maintenance-policy=MIGRATE \
    --provisioning-model=STANDARD \
    --tags=$NETWORK_TAGS \
    --create-disk=auto-delete=yes,boot=yes,device-name=$VM_NAME,image=projects/ubuntu-os-cloud/global/images/ubuntu-2404-noble-amd64-v20241219,mode=rw,size=$DISK_SIZE,type=pd-balanced \
    --no-shielded-secure-boot \
    --shielded-vtpm \
    --shielded-integrity-monitoring \
    --labels=app=sicrep,environment=production \
    --reservation-affinity=any"

if eval $CREATE_CMD > /dev/null 2>&1; then
    print_success "VM creada exitosamente"
else
    print_error "Error al crear la VM"
    exit 1
fi

# Esperar a que la VM esté lista
print_info "Esperando a que la VM esté lista..."
sleep 10

# Obtener información de la VM
VM_INFO=$(gcloud compute instances describe $VM_NAME --zone=$ZONE --format=json 2>/dev/null)

if [ -z "$VM_INFO" ]; then
    print_error "No se pudo obtener información de la VM"
    exit 1
fi

# Extraer IP
EXTERNAL_IP=$(echo "$VM_INFO" | grep -A 5 "networkInterfaces" | grep "natIP" | cut -d'"' -f4 | head -1)
INTERNAL_IP=$(echo "$VM_INFO" | grep -A 5 "networkInterfaces" | grep "networkIP" | cut -d'"' -f4 | head -1)

if [ -z "$EXTERNAL_IP" ]; then
    print_warning "Obteniendo IP externa..."
    sleep 5
    EXTERNAL_IP=$(gcloud compute instances describe $VM_NAME --zone=$ZONE --format='get(networkInterfaces[0].accessConfigs[0].natIP)')
fi

print_success "¡VM activa!"
echo ""

# Mostrar información
echo -e "${GREEN}╔════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║          VM CREADA EXITOSAMENTE            ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════╝${NC}"
echo ""
print_info "Detalles de la VM:"
echo ""
echo "  🔹 Nombre:         $VM_NAME"
echo "  🔹 Proyecto:       $PROJECT_ID"
echo "  🔹 Zona:           $ZONE"
echo "  🔹 Tipo:           $MACHINE_NAME"
echo "  🔹 IP Externa:     $EXTERNAL_IP"
echo "  🔹 IP Interna:     $INTERNAL_IP"
echo "  🔹 Disco:          ${DISK_SIZE}GB"
echo "  🔹 Costo:          ~\$${TOTAL_COST}/mes"
echo ""

# Crear regla de firewall personalizada para puerto 5000 (si no existe)
print_info "Configurando regla de firewall para puerto 5000..."
if ! gcloud compute firewall-rules describe sicrep-app-5000 --project="$PROJECT_ID" &>/dev/null; then
    gcloud compute firewall-rules create sicrep-app-5000 \
        --project="$PROJECT_ID" \
        --direction=INGRESS \
        --priority=1000 \
        --network=default \
        --action=ALLOW \
        --rules=tcp:5000 \
        --source-ranges=0.0.0.0/0 \
        --target-tags=sicrep \
        --description="Allow SICREP app on port 5000" > /dev/null 2>&1
    print_success "Regla de firewall creada"
else
    print_warning "Regla de firewall ya existe"
fi

# Guardar información
cat > vm-info.txt << EOF
SICREP VM Information
=====================

Nombre:         $VM_NAME
Proyecto:       $PROJECT_ID
Zona:           $ZONE
Región:         $REGION_NAME
Tipo Máquina:   $MACHINE_NAME
IP Externa:     $EXTERNAL_IP
IP Interna:     $INTERNAL_IP
Disco:          ${DISK_SIZE}GB
Precio:         ~\$${TOTAL_COST}/mes

Creado:         $(date)

Console:        https://console.cloud.google.com/compute/instancesDetail/zones/$ZONE/instances/$VM_NAME?project=$PROJECT_ID
EOF

print_success "Información guardada en: vm-info.txt"
echo ""

# Próximos pasos
print_info "=== Próximos Pasos ==="
echo ""
echo "1. Esperar 1-2 minutos para que la VM termine de inicializar"
echo ""
echo "2. Conectar por SSH:"
echo "   ${YELLOW}gcloud compute ssh $VM_NAME --zone=$ZONE${NC}"
echo ""
echo "   O con SSH estándar:"
echo "   ${YELLOW}ssh -i ~/.ssh/google_compute_engine $USER@$EXTERNAL_IP${NC}"
echo ""
echo "3. Subir el script de setup:"
echo "   ${YELLOW}gcloud compute scp google-cloud-setup.sh $VM_NAME:/tmp/ --zone=$ZONE${NC}"
echo ""
echo "4. Ejecutar el script de setup:"
echo "   ${YELLOW}gcloud compute ssh $VM_NAME --zone=$ZONE --command=\"sudo bash /tmp/google-cloud-setup.sh\"${NC}"
echo ""
echo "5. Subir tu proyecto:"
echo "   ${YELLOW}gcloud compute scp --recurse . $VM_NAME:/opt/sicrep --zone=$ZONE${NC}"
echo ""
echo "   O clonar desde GitHub:"
echo "   ${YELLOW}gcloud compute ssh $VM_NAME --zone=$ZONE --command=\"cd /opt/sicrep && git clone TU_REPO .\"${NC}"
echo ""
echo "6. Configurar y levantar:"
echo "   ${YELLOW}gcloud compute ssh $VM_NAME --zone=$ZONE${NC}"
echo "   ${YELLOW}cd /opt/sicrep${NC}"
echo "   ${YELLOW}cp .env.example .env${NC}"
echo "   ${YELLOW}nano .env${NC}"
echo "   ${YELLOW}docker compose build${NC}"
echo "   ${YELLOW}docker compose --profile production up -d${NC}"
echo ""

if [[ "$ALLOW_HTTP" =~ ^[Ss]$ ]]; then
    echo "7. Acceder a tu aplicación:"
    echo "   ${YELLOW}http://$EXTERNAL_IP:5000${NC}"
    echo ""
fi

print_success "¡Tu VM en Google Cloud está lista! 🚀"
echo ""
print_info "Console: https://console.cloud.google.com/compute/instances?project=$PROJECT_ID"
print_info "Monitoreo: https://console.cloud.google.com/monitoring?project=$PROJECT_ID"
echo ""

# Preguntar si quiere conectar ahora
read -p "¿Conectar a la VM ahora por SSH? [S/n]: " CONNECT_NOW
CONNECT_NOW=${CONNECT_NOW:-S}

if [[ "$CONNECT_NOW" =~ ^[Ss]$ ]]; then
    echo ""
    print_info "Conectando a $VM_NAME..."
    gcloud compute ssh $VM_NAME --zone=$ZONE
fi

print_success "¡Operación completada!"

#!/bin/bash

# ====================================
# SICREP - Creador Automático de Droplet
# DigitalOcean API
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

 Creador Automático de Droplet en DigitalOcean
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

# Verificar que jq está instalado
if ! command -v jq &> /dev/null; then
    print_error "jq no está instalado. Instalando..."
    if [[ "$OSTYPE" == "darwin"* ]]; then
        brew install jq
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        sudo apt-get install -y jq || sudo yum install -y jq
    else
        print_error "Por favor instala jq manualmente: https://stedolan.github.io/jq/"
        exit 1
    fi
fi

# Verificar TOKEN
if [ -z "$DIGITALOCEAN_TOKEN" ]; then
    echo ""
    print_warning "No se encontró el token de DigitalOcean"
    echo ""
    print_info "Para obtener tu token:"
    echo "  1. Ve a: https://cloud.digitalocean.com/account/api/tokens"
    echo "  2. Click en 'Generate New Token'"
    echo "  3. Nombre: 'SICREP API'"
    echo "  4. Scopes: Read y Write"
    echo "  5. Copia el token"
    echo ""
    read -p "Ingresa tu token de DigitalOcean: " TOKEN

    if [ -z "$TOKEN" ]; then
        print_error "Token requerido"
        exit 1
    fi
else
    TOKEN="$DIGITALOCEAN_TOKEN"
fi

# Menú de configuración
echo ""
print_info "=== Configuración del Droplet ==="
echo ""

# Seleccionar tamaño
echo "Selecciona el tamaño del droplet:"
echo ""
echo "1) 1 GB RAM  - 1 vCPU  - 25 GB SSD  - \$6/mes   (Testing/MVP)"
echo "2) 2 GB RAM  - 1 vCPU  - 50 GB SSD  - \$12/mes  (Inicio) ⭐"
echo "3) 4 GB RAM  - 2 vCPUs - 80 GB SSD  - \$24/mes  (Producción) 🚀"
echo "4) 8 GB RAM  - 4 vCPUs - 160 GB SSD - \$48/mes  (Escala)"
echo ""
read -p "Opción (1-4) [2]: " SIZE_OPTION
SIZE_OPTION=${SIZE_OPTION:-2}

case $SIZE_OPTION in
    1)
        SIZE="s-1vcpu-1gb"
        SIZE_NAME="1GB RAM"
        PRICE="\$6/mes"
        ;;
    2)
        SIZE="s-1vcpu-2gb"
        SIZE_NAME="2GB RAM"
        PRICE="\$12/mes"
        ;;
    3)
        SIZE="s-2vcpu-4gb"
        SIZE_NAME="4GB RAM"
        PRICE="\$24/mes"
        ;;
    4)
        SIZE="s-4vcpu-8gb"
        SIZE_NAME="8GB RAM"
        PRICE="\$48/mes"
        ;;
    *)
        print_error "Opción inválida"
        exit 1
        ;;
esac

# Seleccionar región
echo ""
echo "Selecciona la región (datacenter):"
echo ""
echo "1) Toronto (Canadá)      - tor1   ~180ms a Chile ⭐"
echo "2) São Paulo (Brasil)    - sao1   ~180ms a Chile"
echo "3) New York (USA)        - nyc1   ~200ms a Chile"
echo "4) New York 3 (USA)      - nyc3   ~200ms a Chile"
echo "5) San Francisco (USA)   - sfo3   ~150ms a Chile"
echo ""
read -p "Opción (1-5) [1]: " REGION_OPTION
REGION_OPTION=${REGION_OPTION:-1}

case $REGION_OPTION in
    1)
        REGION="tor1"
        REGION_NAME="Toronto"
        ;;
    2)
        REGION="sao1"
        REGION_NAME="São Paulo"
        ;;
    3)
        REGION="nyc1"
        REGION_NAME="New York"
        ;;
    4)
        REGION="nyc3"
        REGION_NAME="New York 3"
        ;;
    5)
        REGION="sfo3"
        REGION_NAME="San Francisco"
        ;;
    *)
        print_error "Opción inválida"
        exit 1
        ;;
esac

# Nombre del droplet
echo ""
read -p "Nombre del droplet [sicrep-production]: " DROPLET_NAME
DROPLET_NAME=${DROPLET_NAME:-sicrep-production}

# SSH Key
echo ""
print_info "=== Configuración SSH ==="
echo ""

# Obtener SSH keys disponibles
print_info "Obteniendo tus SSH keys..."
SSH_KEYS=$(curl -s -X GET \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    "https://api.digitalocean.com/v2/account/keys")

KEY_COUNT=$(echo $SSH_KEYS | jq '.ssh_keys | length')

if [ "$KEY_COUNT" -eq 0 ]; then
    print_warning "No tienes SSH keys en DigitalOcean"
    echo ""
    print_info "Opciones:"
    echo "1) Crear droplet sin SSH key (menos seguro)"
    echo "2) Subir mi SSH key primero"
    read -p "Opción [2]: " SSH_OPTION
    SSH_OPTION=${SSH_OPTION:-2}

    if [ "$SSH_OPTION" -eq 2 ]; then
        # Verificar si existe SSH key local
        if [ -f ~/.ssh/id_ed25519.pub ]; then
            SSH_KEY_CONTENT=$(cat ~/.ssh/id_ed25519.pub)
        elif [ -f ~/.ssh/id_rsa.pub ]; then
            SSH_KEY_CONTENT=$(cat ~/.ssh/id_rsa.pub)
        else
            print_error "No se encontró SSH key local"
            echo ""
            print_info "Genera una con: ssh-keygen -t ed25519 -C 'tu-email@ejemplo.com'"
            exit 1
        fi

        print_info "Subiendo tu SSH key..."
        UPLOAD_RESULT=$(curl -s -X POST \
            -H "Content-Type: application/json" \
            -H "Authorization: Bearer $TOKEN" \
            -d "{\"name\":\"SICREP-key\",\"public_key\":\"$SSH_KEY_CONTENT\"}" \
            "https://api.digitalocean.com/v2/account/keys")

        SSH_KEY_ID=$(echo $UPLOAD_RESULT | jq -r '.ssh_key.id')

        if [ "$SSH_KEY_ID" != "null" ]; then
            print_success "SSH key subida exitosamente"
            SSH_KEYS_PARAM="\"ssh_keys\":[$SSH_KEY_ID],"
        else
            print_error "Error al subir SSH key"
            SSH_KEYS_PARAM=""
        fi
    else
        SSH_KEYS_PARAM=""
    fi
else
    print_success "Encontradas $KEY_COUNT SSH key(s)"
    echo ""
    echo "Selecciona SSH key:"
    echo $SSH_KEYS | jq -r '.ssh_keys[] | "\(.id)) \(.name) - \(.fingerprint)"'
    echo "0) Usar todas"
    echo ""
    read -p "Opción [0]: " KEY_SELECTION
    KEY_SELECTION=${KEY_SELECTION:-0}

    if [ "$KEY_SELECTION" -eq 0 ]; then
        ALL_KEY_IDS=$(echo $SSH_KEYS | jq -r '[.ssh_keys[].id] | join(",")')
        SSH_KEYS_PARAM="\"ssh_keys\":[$ALL_KEY_IDS],"
    else
        SSH_KEYS_PARAM="\"ssh_keys\":[$KEY_SELECTION],"
    fi
fi

# Opciones adicionales
echo ""
print_info "=== Opciones Adicionales ==="
echo ""

read -p "¿Habilitar backups automáticos? (+20%) [S/n]: " ENABLE_BACKUPS
ENABLE_BACKUPS=${ENABLE_BACKUPS:-S}
if [[ "$ENABLE_BACKUPS" =~ ^[Ss]$ ]]; then
    BACKUPS="true"
    BACKUPS_TEXT="✅ Sí"
else
    BACKUPS="false"
    BACKUPS_TEXT="❌ No"
fi

MONITORING="true"  # Siempre habilitado (gratis)
IPV6="true"        # Siempre habilitado (gratis)

# Resumen de configuración
echo ""
print_info "=== Resumen de Configuración ==="
echo ""
echo "Nombre:       $DROPLET_NAME"
echo "Tamaño:       $SIZE_NAME ($PRICE)"
echo "Región:       $REGION_NAME ($REGION)"
echo "Imagen:       Ubuntu 24.04 LTS"
echo "Backups:      $BACKUPS_TEXT"
echo "Monitoring:   ✅ Sí (gratis)"
echo "IPv6:         ✅ Sí (gratis)"
echo ""

read -p "¿Crear droplet con esta configuración? [S/n]: " CONFIRM
CONFIRM=${CONFIRM:-S}

if [[ ! "$CONFIRM" =~ ^[Ss]$ ]]; then
    print_warning "Operación cancelada"
    exit 0
fi

# Crear droplet
echo ""
print_info "Creando droplet..."

# Construir JSON
JSON_DATA=$(cat <<EOF
{
    "name": "$DROPLET_NAME",
    "size": "$SIZE",
    "region": "$REGION",
    "image": "ubuntu-24-04-x64",
    ${SSH_KEYS_PARAM}
    "backups": $BACKUPS,
    "ipv6": $IPV6,
    "monitoring": $MONITORING,
    "tags": ["sicrep", "production"]
}
EOF
)

# Crear droplet
RESPONSE=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "$JSON_DATA" \
    "https://api.digitalocean.com/v2/droplets")

# Verificar si se creó exitosamente
DROPLET_ID=$(echo $RESPONSE | jq -r '.droplet.id')

if [ "$DROPLET_ID" == "null" ] || [ -z "$DROPLET_ID" ]; then
    print_error "Error al crear droplet"
    echo ""
    print_info "Respuesta de la API:"
    echo $RESPONSE | jq .
    exit 1
fi

print_success "Droplet creado con ID: $DROPLET_ID"

# Esperar a que el droplet esté activo
print_info "Esperando a que el droplet esté activo..."

for i in {1..30}; do
    sleep 2
    STATUS=$(curl -s -X GET \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $TOKEN" \
        "https://api.digitalocean.com/v2/droplets/$DROPLET_ID" | jq -r '.droplet.status')

    if [ "$STATUS" == "active" ]; then
        break
    fi

    echo -n "."
done

echo ""

if [ "$STATUS" != "active" ]; then
    print_warning "El droplet está tomando más tiempo de lo esperado"
    print_info "Puedes verificar el estado en: https://cloud.digitalocean.com/droplets/$DROPLET_ID"
    exit 0
fi

# Obtener información del droplet
DROPLET_INFO=$(curl -s -X GET \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    "https://api.digitalocean.com/v2/droplets/$DROPLET_ID")

IP=$(echo $DROPLET_INFO | jq -r '.droplet.networks.v4[0].ip_address')
IPV6_ADDR=$(echo $DROPLET_INFO | jq -r '.droplet.networks.v6[0].ip_address')

print_success "¡Droplet activo!"
echo ""

# Mostrar información
echo -e "${GREEN}╔════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║         DROPLET CREADO EXITOSAMENTE        ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════╝${NC}"
echo ""
print_info "Detalles del Droplet:"
echo ""
echo "  🔹 Nombre:      $DROPLET_NAME"
echo "  🔹 ID:          $DROPLET_ID"
echo "  🔹 IP:          $IP"
if [ "$IPV6_ADDR" != "null" ]; then
    echo "  🔹 IPv6:        $IPV6_ADDR"
fi
echo "  🔹 Región:      $REGION_NAME"
echo "  🔹 Tamaño:      $SIZE_NAME"
echo "  🔹 Costo:       $PRICE"
echo ""

# Guardar información
cat > droplet-info.txt << EOF
SICREP Droplet Information
==========================

Nombre:      $DROPLET_NAME
ID:          $DROPLET_ID
IP Address:  $IP
IPv6:        $IPV6_ADDR
Región:      $REGION_NAME ($REGION)
Tamaño:      $SIZE_NAME ($SIZE)
Precio:      $PRICE

Creado:      $(date)

Dashboard:   https://cloud.digitalocean.com/droplets/$DROPLET_ID
EOF

print_success "Información guardada en: droplet-info.txt"
echo ""

# Próximos pasos
print_info "=== Próximos Pasos ==="
echo ""
echo "1. Esperar 2-3 minutos para que el droplet termine de inicializar"
echo ""
echo "2. Conectar por SSH:"
echo "   ${YELLOW}ssh root@$IP${NC}"
echo ""
echo "3. Ejecutar el script de setup:"
echo "   ${YELLOW}bash <(curl -s https://raw.githubusercontent.com/TU_REPO/main/digitalocean-setup.sh)${NC}"
echo ""
echo "   O subir y ejecutar manualmente:"
echo "   ${YELLOW}scp digitalocean-setup.sh root@$IP:/root/${NC}"
echo "   ${YELLOW}ssh root@$IP${NC}"
echo "   ${YELLOW}bash digitalocean-setup.sh${NC}"
echo ""
echo "4. Subir tu proyecto:"
echo "   ${YELLOW}scp -r . root@$IP:/opt/sicrep${NC}"
echo ""
echo "5. Configurar y levantar:"
echo "   ${YELLOW}cd /opt/sicrep${NC}"
echo "   ${YELLOW}cp .env.example .env${NC}"
echo "   ${YELLOW}nano .env${NC}"
echo "   ${YELLOW}docker-compose --profile production up -d${NC}"
echo ""

print_success "¡Tu servidor está listo! 🚀"
echo ""
print_info "Dashboard: https://cloud.digitalocean.com/droplets/$DROPLET_ID"
echo ""

# Preguntar si quiere guardar el token
echo ""
read -p "¿Guardar token en ~/.bashrc para uso futuro? [S/n]: " SAVE_TOKEN
SAVE_TOKEN=${SAVE_TOKEN:-S}

if [[ "$SAVE_TOKEN" =~ ^[Ss]$ ]]; then
    if ! grep -q "DIGITALOCEAN_TOKEN" ~/.bashrc 2>/dev/null; then
        echo "" >> ~/.bashrc
        echo "# DigitalOcean API Token" >> ~/.bashrc
        echo "export DIGITALOCEAN_TOKEN=\"$TOKEN\"" >> ~/.bashrc
        print_success "Token guardado en ~/.bashrc"
        print_info "Ejecuta: source ~/.bashrc"
    else
        print_warning "Token ya existe en ~/.bashrc"
    fi
fi

echo ""
print_success "¡Operación completada!"

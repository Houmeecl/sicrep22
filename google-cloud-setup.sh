#!/bin/bash

# ====================================
# SICREP - Script de Setup Google Cloud
# ====================================
# Este script automatiza la instalación en una VM nueva de Google Cloud

set -e  # Detener en caso de error

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Banner
echo -e "${BLUE}"
cat << "EOF"
   _____ _____ _____ _____  ______ _____
  / ____|_   _/ ____|  __ \|  ____|  __ \
 | (___   | || |    | |__) | |__  | |__) |
  \___ \  | || |    |  _  /|  __| |  ___/
  ____) |_| || |____| | \ \| |____| |
 |_____/|_____\_____|_|  \_\______|_|

 Setup Automatizado para Google Cloud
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

# Verificar que estamos en Ubuntu/Debian
if [ ! -f /etc/os-release ]; then
    print_error "No se puede determinar el sistema operativo"
    exit 1
fi

source /etc/os-release
if [[ "$ID" != "ubuntu" && "$ID" != "debian" ]]; then
    print_error "Este script solo funciona en Ubuntu/Debian"
    exit 1
fi

print_success "Sistema: $PRETTY_NAME"

# Preguntar configuración
echo ""
print_info "=== Configuración Inicial ==="
echo ""

read -p "¿Nombre de dominio? (dejar vacío si no tienes): " DOMAIN
read -p "¿Email para notificaciones SSL? (si tienes dominio): " EMAIL

echo ""
print_info "=== Iniciando instalación ==="
echo ""

# 1. Actualizar sistema
print_info "Actualizando sistema..."
apt update -qq && apt upgrade -y -qq
print_success "Sistema actualizado"

# 2. Instalar herramientas básicas
print_info "Instalando herramientas básicas..."
apt install -y -qq curl wget git nano htop ufw fail2ban ca-certificates gnupg lsb-release
print_success "Herramientas instaladas"

# 3. Instalar Docker
print_info "Instalando Docker..."
if ! command -v docker &> /dev/null; then
    # Método oficial de Docker
    install -m 0755 -d /etc/apt/keyrings
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
    chmod a+r /etc/apt/keyrings/docker.gpg

    echo \
      "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
      $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
      tee /etc/apt/sources.list.d/docker.list > /dev/null

    apt update -qq
    apt install -y -qq docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

    systemctl enable docker > /dev/null 2>&1
    systemctl start docker > /dev/null 2>&1
    print_success "Docker instalado: $(docker --version)"
else
    print_warning "Docker ya está instalado"
fi

# 4. Verificar Docker Compose
print_info "Verificando Docker Compose..."
if docker compose version &> /dev/null; then
    print_success "Docker Compose instalado: $(docker compose version)"
else
    print_error "Docker Compose no está disponible"
    exit 1
fi

# 5. Configurar Firewall (UFW)
print_info "Configurando firewall..."
ufw --force enable > /dev/null 2>&1
ufw allow OpenSSH > /dev/null 2>&1
ufw allow 80/tcp > /dev/null 2>&1
ufw allow 443/tcp > /dev/null 2>&1
ufw allow 5000/tcp > /dev/null 2>&1
print_success "Firewall configurado"

# 6. Configurar Fail2Ban
print_info "Configurando Fail2Ban..."
systemctl enable fail2ban > /dev/null 2>&1
systemctl start fail2ban > /dev/null 2>&1
print_success "Fail2Ban activo"

# 7. Crear swap si no existe
print_info "Configurando swap..."
if [ ! -f /swapfile ]; then
    fallocate -l 2G /swapfile
    chmod 600 /swapfile
    mkswap /swapfile > /dev/null 2>&1
    swapon /swapfile
    echo '/swapfile none swap sw 0 0' >> /etc/fstab
    print_success "Swap de 2GB creado"
else
    print_warning "Swap ya existe"
fi

# 8. Optimizar parámetros del sistema
print_info "Optimizando parámetros del sistema..."
cat >> /etc/sysctl.conf << 'EOF'

# SICREP - Optimizaciones
vm.swappiness=10
vm.vfs_cache_pressure=50
net.core.somaxconn=1024
net.ipv4.tcp_max_syn_backlog=2048
EOF
sysctl -p > /dev/null 2>&1
print_success "Parámetros optimizados"

# 9. Instalar Nginx si hay dominio
if [ ! -z "$DOMAIN" ]; then
    print_info "Instalando Nginx..."
    apt install -y -qq nginx
    systemctl enable nginx > /dev/null 2>&1
    systemctl start nginx > /dev/null 2>&1
    print_success "Nginx instalado"

    # 10. Configurar Nginx
    print_info "Configurando Nginx para $DOMAIN..."
    cat > /etc/nginx/sites-available/sicrep << EOF
server {
    listen 80;
    server_name $DOMAIN www.$DOMAIN;

    access_log /var/log/nginx/sicrep-access.log;
    error_log /var/log/nginx/sicrep-error.log;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;

        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    client_max_body_size 50M;
}
EOF

    ln -sf /etc/nginx/sites-available/sicrep /etc/nginx/sites-enabled/
    rm -f /etc/nginx/sites-enabled/default
    nginx -t > /dev/null 2>&1 && systemctl reload nginx
    print_success "Nginx configurado"

    # 11. Instalar Certbot si hay email
    if [ ! -z "$EMAIL" ]; then
        print_info "Instalando Certbot..."
        apt install -y -qq certbot python3-certbot-nginx
        print_success "Certbot instalado"

        print_warning "Para obtener SSL, ejecuta después:"
        echo "  certbot --nginx -d $DOMAIN -d www.$DOMAIN --email $EMAIL --agree-tos --no-eff-email"
    fi
fi

# 12. Crear directorio para el proyecto
print_info "Creando directorio del proyecto..."
mkdir -p /opt/sicrep
mkdir -p /backups/sicrep
print_success "Directorios creados"

# 13. Crear script de backup
print_info "Creando script de backup..."
cat > /root/backup-sicrep.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/sicrep"
docker exec sicrep-db pg_dump -U sicrep_user sicrep | gzip > "$BACKUP_DIR/backup_$DATE.sql.gz"

# Backup a Google Cloud Storage (opcional, configurar después)
# gsutil cp "$BACKUP_DIR/backup_$DATE.sql.gz" gs://tu-bucket-sicrep/backups/

find "$BACKUP_DIR" -type f -mtime +7 -delete
echo "$(date): Backup completado - backup_$DATE.sql.gz" >> /var/log/sicrep-backups.log
EOF

chmod +x /root/backup-sicrep.sh
print_success "Script de backup creado"

# 14. Programar backup diario
print_info "Programando backup diario..."
(crontab -l 2>/dev/null; echo "0 2 * * * /root/backup-sicrep.sh") | crontab -
print_success "Backup programado para las 2am diariamente"

# 15. Instalar Google Cloud Ops Agent (opcional pero recomendado)
print_info "¿Deseas instalar Google Cloud Ops Agent para monitoreo?"
read -p "Instalar Ops Agent? [S/n]: " INSTALL_OPS
INSTALL_OPS=${INSTALL_OPS:-S}

if [[ "$INSTALL_OPS" =~ ^[Ss]$ ]]; then
    print_info "Instalando Google Cloud Ops Agent..."
    curl -sSO https://dl.google.com/cloudagents/add-google-cloud-ops-agent-repo.sh
    bash add-google-cloud-ops-agent-repo.sh --also-install
    rm add-google-cloud-ops-agent-repo.sh
    print_success "Ops Agent instalado"
fi

# 16. Crear archivo .env.example
print_info "Creando .env.example..."
cat > /opt/sicrep/.env.example << EOF
# SICREP - Variables de entorno

# Base de datos
POSTGRES_PASSWORD=cambiar_por_password_segura
DATABASE_URL=postgresql://sicrep_user:cambiar_por_password_segura@postgres:5432/sicrep

# Sesión (generar con: openssl rand -base64 32)
SESSION_SECRET=cambiar_por_secret_aleatorio

# Ambiente
NODE_ENV=production
PORT=5000

# Dominio (si aplica)
${DOMAIN:+DOMAIN=$DOMAIN}
${DOMAIN:+ALLOWED_ORIGINS=https://$DOMAIN,https://www.$DOMAIN}
EOF
print_success ".env.example creado"

# Resumen
echo ""
print_success "=== Instalación Completada ==="
echo ""

# Obtener IP externa
IP=$(curl -s -H "Metadata-Flavor: Google" http://metadata.google.internal/computeMetadata/v1/instance/network-interfaces/0/access-configs/0/external-ip)
ZONE=$(curl -s -H "Metadata-Flavor: Google" http://metadata.google.internal/computeMetadata/v1/instance/zone | cut -d/ -f4)
INSTANCE_NAME=$(curl -s -H "Metadata-Flavor: Google" http://metadata.google.internal/computeMetadata/v1/instance/name)

print_info "IP Externa: $IP"
print_info "Zona: $ZONE"
print_info "Instancia: $INSTANCE_NAME"

if [ ! -z "$DOMAIN" ]; then
    print_info "Dominio configurado: $DOMAIN"
    echo ""
    print_warning "IMPORTANTE: Configura tus DNS records:"
    echo "  Tipo A: @ → $IP"
    echo "  Tipo A: www → $IP"
fi

echo ""
print_info "=== Próximos Pasos ==="
echo ""
echo "1. Subir tu proyecto a /opt/sicrep:"
echo "   ${YELLOW}gcloud compute scp --recurse . $INSTANCE_NAME:/opt/sicrep --zone=$ZONE${NC}"
echo ""
echo "   O clonar desde GitHub:"
echo "   ${YELLOW}cd /opt/sicrep && git clone TU_REPO .${NC}"
echo ""
echo "2. Configurar variables de entorno:"
echo "   ${YELLOW}cd /opt/sicrep${NC}"
echo "   ${YELLOW}cp .env.example .env${NC}"
echo "   ${YELLOW}nano .env${NC}"
echo "   (Cambiar passwords y secrets)"
echo ""
echo "3. Levantar aplicación:"
echo "   ${YELLOW}cd /opt/sicrep${NC}"
echo "   ${YELLOW}docker compose build${NC}"
echo "   ${YELLOW}docker compose --profile production up -d${NC}"
echo ""
echo "4. Ver logs:"
echo "   ${YELLOW}docker compose logs -f app-prod${NC}"
echo ""

if [ ! -z "$DOMAIN" ] && [ ! -z "$EMAIL" ]; then
    echo "5. Obtener SSL (después de configurar DNS):"
    echo "   ${YELLOW}certbot --nginx -d $DOMAIN -d www.$DOMAIN --email $EMAIL --agree-tos --no-eff-email${NC}"
    echo ""
fi

print_success "Tu servidor en Google Cloud está listo para SICREP! 🚀"
echo ""

# Mostrar información del sistema
print_info "=== Información del Sistema ==="
echo ""
echo "Sistema Operativo: $PRETTY_NAME"
echo "Docker: $(docker --version)"
echo "Docker Compose: $(docker compose version)"
if command -v nginx &> /dev/null; then
    echo "Nginx: $(nginx -v 2>&1 | cut -d'/' -f2)"
fi
echo ""
free -h | grep Mem
echo ""
df -h / | tail -1
echo ""

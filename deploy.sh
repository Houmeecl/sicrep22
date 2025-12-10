#!/bin/bash

# SICREP - Script de Deployment Rápido
# Este script facilita el deployment del proyecto

set -e  # Detener si hay errores

echo "🚀 SICREP - Script de Deployment"
echo "================================="
echo ""

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Función para imprimir mensajes
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

# Verificar que estamos en el directorio correcto
if [ ! -f "docker-compose.yml" ]; then
    print_error "No se encontró docker-compose.yml. ¿Estás en el directorio correcto?"
    exit 1
fi

# Menú principal
echo "Selecciona el tipo de deployment:"
echo "1) Desarrollo (con hot-reload)"
echo "2) Producción (optimizado)"
echo "3) Detener todos los contenedores"
echo "4) Ver logs"
echo "5) Backup de base de datos"
echo "6) Limpiar y reconstruir todo"
echo ""
read -p "Opción (1-6): " option

case $option in
    1)
        echo ""
        print_warning "Iniciando en modo DESARROLLO..."

        # Verificar archivo .env
        if [ ! -f ".env" ]; then
            print_warning "No se encontró archivo .env. Creando uno básico..."
            cat > .env << EOF
POSTGRES_PASSWORD=sicrep_dev_password_2024
DATABASE_URL=postgresql://sicrep_user:sicrep_dev_password_2024@postgres:5432/sicrep
SESSION_SECRET=$(openssl rand -base64 32)
NODE_ENV=development
PORT=5000
EOF
            print_success "Archivo .env creado"
        fi

        # Levantar servicios
        docker-compose --profile development up -d

        print_success "Servicios iniciados en modo desarrollo"
        echo ""
        echo "📱 Aplicación disponible en: http://localhost:3000"
        echo "🗄️  PostgreSQL disponible en: localhost:5432"
        echo ""
        echo "Ver logs: docker-compose logs -f app-dev"
        ;;

    2)
        echo ""
        print_warning "Iniciando en modo PRODUCCIÓN..."

        # Verificar archivo .env
        if [ ! -f ".env" ]; then
            print_error "Archivo .env no encontrado."
            echo ""
            echo "Crea un archivo .env con:"
            echo "  POSTGRES_PASSWORD=tu_password_segura"
            echo "  DATABASE_URL=postgresql://sicrep_user:tu_password@postgres:5432/sicrep"
            echo "  SESSION_SECRET=$(openssl rand -base64 32)"
            echo "  NODE_ENV=production"
            echo "  PORT=5000"
            exit 1
        fi

        # Construir imágenes
        print_warning "Construyendo imágenes Docker..."
        docker-compose build app-prod

        # Levantar servicios
        print_warning "Levantando servicios..."
        docker-compose --profile production up -d

        # Esperar a que esté listo
        echo ""
        print_warning "Esperando a que la aplicación esté lista..."
        sleep 5

        # Verificar estado
        if docker-compose ps | grep -q "sicrep-app.*Up"; then
            print_success "¡Deployment exitoso!"
            echo ""
            echo "📱 Aplicación disponible en: http://localhost:5000"
            echo "🗄️  PostgreSQL disponible en: localhost:5432"
            echo ""
            echo "Ver logs: docker-compose logs -f app-prod"
            echo "Detener: ./deploy.sh (opción 3)"
        else
            print_error "Error al iniciar la aplicación"
            echo "Ver logs: docker-compose logs app-prod"
            exit 1
        fi
        ;;

    3)
        echo ""
        print_warning "Deteniendo todos los contenedores..."
        docker-compose --profile development --profile production down
        print_success "Contenedores detenidos"
        ;;

    4)
        echo ""
        echo "Selecciona qué logs ver:"
        echo "1) Aplicación (desarrollo)"
        echo "2) Aplicación (producción)"
        echo "3) Base de datos"
        echo "4) Todos"
        read -p "Opción (1-4): " log_option

        case $log_option in
            1) docker-compose logs -f app-dev ;;
            2) docker-compose logs -f app-prod ;;
            3) docker-compose logs -f postgres ;;
            4) docker-compose logs -f ;;
            *) print_error "Opción inválida" ;;
        esac
        ;;

    5)
        echo ""
        print_warning "Creando backup de base de datos..."

        # Crear directorio de backups
        mkdir -p ./backups

        # Nombre del archivo
        BACKUP_FILE="./backups/sicrep_backup_$(date +%Y%m%d_%H%M%S).sql"

        # Crear backup
        docker-compose exec -T postgres pg_dump -U sicrep_user sicrep > "$BACKUP_FILE"

        if [ -f "$BACKUP_FILE" ]; then
            # Comprimir
            gzip "$BACKUP_FILE"
            print_success "Backup creado: ${BACKUP_FILE}.gz"

            # Mostrar tamaño
            SIZE=$(du -h "${BACKUP_FILE}.gz" | cut -f1)
            echo "Tamaño: $SIZE"
        else
            print_error "Error al crear backup"
            exit 1
        fi
        ;;

    6)
        echo ""
        print_warning "⚠️  ADVERTENCIA: Esto eliminará todos los contenedores, volúmenes e imágenes"
        read -p "¿Estás seguro? (yes/no): " confirm

        if [ "$confirm" = "yes" ]; then
            print_warning "Deteniendo contenedores..."
            docker-compose --profile development --profile production down -v

            print_warning "Eliminando imágenes..."
            docker-compose --profile production down --rmi all

            print_warning "Reconstruyendo..."
            docker-compose build

            print_success "Limpieza y reconstrucción completada"
            echo ""
            echo "Ahora puedes ejecutar ./deploy.sh nuevamente"
        else
            print_warning "Operación cancelada"
        fi
        ;;

    *)
        print_error "Opción inválida"
        exit 1
        ;;
esac

echo ""
print_success "Operación completada"

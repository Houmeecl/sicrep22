# SICREP - Guía de Docker

Esta guía explica cómo ejecutar SICREP usando Docker en tu ambiente local o servidor.

## Requisitos Previos

- Docker 20.10 o superior
- Docker Compose 2.0 o superior
- 2GB RAM mínimo
- 5GB espacio en disco

## Inicio Rápido

### 1. Clonar el repositorio

```bash
git clone <tu-repositorio>
cd sicrep
```

### 2. Configurar variables de entorno

```bash
# Copiar archivo de ejemplo
cp docker/.env.example .env

# Editar con tus valores
nano .env
```

**Variables obligatorias:**
- `POSTGRES_PASSWORD`: Contraseña segura para PostgreSQL
- `SESSION_SECRET`: Secreto para sesiones (mínimo 32 caracteres)

### 3. Iniciar en modo desarrollo

```bash
docker-compose --profile development up -d
```

La aplicación estará disponible en: `http://localhost:3000`

> **Nota:** Desarrollo usa puerto 3000, producción usa puerto 5000.

### 4. Iniciar en modo producción

```bash
docker-compose --profile production up -d
```

## Comandos Útiles

### Ver logs
```bash
# Todos los servicios
docker-compose logs -f

# Solo la aplicación
docker-compose logs -f app-dev

# Solo la base de datos
docker-compose logs -f postgres
```

### Detener servicios
```bash
docker-compose down
```

### Detener y eliminar volúmenes (¡cuidado! borra datos)
```bash
docker-compose down -v
```

### Reconstruir imagen
```bash
docker-compose build --no-cache
```

### Acceder a la base de datos
```bash
docker-compose exec postgres psql -U sicrep_user -d sicrep
```

### Ejecutar migraciones
```bash
docker-compose exec app-dev npm run db:push
```

## Estructura de Archivos Docker

```
├── Dockerfile              # Imagen de la aplicación
├── docker-compose.yml      # Orquestación de servicios
├── .dockerignore          # Archivos excluidos del build
└── docker/
    ├── init-db.sql        # Script de inicialización DB
    └── .env.example       # Plantilla de variables
```

## Arquitectura

```
┌─────────────────────────────────────────────────────┐
│                    Red Docker                        │
│  ┌─────────────────┐      ┌─────────────────────┐   │
│  │   PostgreSQL    │◄────►│   SICREP App        │   │
│  │   (sicrep-db)   │      │   (sicrep-app)      │   │
│  │   Puerto: 5432  │      │   Puerto: 5000      │   │
│  └─────────────────┘      └─────────────────────┘   │
│           │                         │               │
│           ▼                         ▼               │
│    [postgres_data]           [Expuesto: 5000]       │
│     (Volumen)                                       │
└─────────────────────────────────────────────────────┘
```

## Usuario por Defecto

Después del primer inicio, puedes acceder con:

- **Usuario:** `admin`
- **Contraseña:** `admin123`

⚠️ **Importante:** Cambia esta contraseña inmediatamente en producción.

## Solución de Problemas

### Error: Puerto 5000 en uso
```bash
# Verificar qué usa el puerto
lsof -i :5000

# Cambiar puerto en docker-compose.yml
ports:
  - "3000:5000"  # Usar puerto 3000 en lugar de 5000
```

### Error: No puede conectar a PostgreSQL
```bash
# Verificar que PostgreSQL está corriendo
docker-compose ps

# Ver logs de PostgreSQL
docker-compose logs postgres

# Esperar a que esté listo
docker-compose exec postgres pg_isready
```

### Error: Permisos de volumen
```bash
# En Linux, puede necesitar ajustar permisos
sudo chown -R 1001:1001 ./data
```

### Limpiar todo y empezar de nuevo
```bash
docker-compose down -v --rmi all
docker system prune -a
docker-compose --profile development up -d --build
```

## Despliegue en Producción

### Con Docker Compose
```bash
# Asegúrate de configurar .env con valores seguros
docker-compose --profile production up -d
```

### Con Docker Swarm
```bash
docker stack deploy -c docker-compose.yml sicrep
```

### Variables de producción recomendadas
```env
NODE_ENV=production
POSTGRES_PASSWORD=<contraseña-muy-segura-32-chars>
SESSION_SECRET=<secreto-muy-largo-64-chars>
```

## Backup de Base de Datos

### Crear backup
```bash
docker-compose exec postgres pg_dump -U sicrep_user sicrep > backup_$(date +%Y%m%d).sql
```

### Restaurar backup
```bash
cat backup_20240101.sql | docker-compose exec -T postgres psql -U sicrep_user -d sicrep
```

## Recursos

- [Documentación de Docker](https://docs.docker.com/)
- [PostgreSQL en Docker](https://hub.docker.com/_/postgres)
- [Node.js en Docker](https://nodejs.org/en/docs/guides/nodejs-docker-webapp)

---

**Nota:** Esta configuración Docker es para uso **fuera de Replit**. En Replit, la aplicación se ejecuta directamente con el ambiente Nix integrado.

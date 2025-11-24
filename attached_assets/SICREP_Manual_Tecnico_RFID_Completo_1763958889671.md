# SICREP - MANUAL TÉCNICO COMPLETO
## Módulo de Trazabilidad RFID/NFC

**Versión:** 1.0  
**Fecha:** Noviembre 2025  
**Tipo:** MANUAL TÉCNICO DE IMPLEMENTACIÓN  
**Stack:** Java Spring Boot + MySQL + React + React Native + Blockchain

---

## TABLA DE CONTENIDOS

1. [Arquitectura del Sistema](#arquitectura)
2. [Instalación y Configuración](#instalacion)
3. [Base de Datos](#base-datos)
4. [Backend - Spring Boot](#backend)
5. [Frontend - React](#frontend)
6. [App Móvil - React Native](#mobile)
7. [Integración Blockchain](#blockchain)
8. [Flujos de Negocio](#flujos)
9. [APIs Públicas](#apis)
10. [Seguridad](#seguridad)
11. [Testing](#testing)
12. [Deployment](#deployment)
13. [Troubleshooting](#troubleshooting)

---

<a name="arquitectura"></a>
## 1. ARQUITECTURA DEL SISTEMA

### 1.1 Diagrama de Componentes

```
┌─────────────────────────────────────────────────────────────────┐
│                        CAPA DE PRESENTACIÓN                      │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ Portal Web   │  │  App Móvil   │  │   API REST   │          │
│  │  (React)     │  │ (React Native)│  │   Pública    │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                      CAPA DE LÓGICA DE NEGOCIO                  │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────────┐  │
│  │         Spring Boot API Gateway (Port 8080)               │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              ↓                                   │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌──────────┐ │
│  │   RFID     │  │ Blockchain │  │  Webhook   │  │ Reports  │ │
│  │  Service   │  │  Service   │  │  Service   │  │ Service  │ │
│  └────────────┘  └────────────┘  └────────────┘  └──────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                       CAPA DE PERSISTENCIA                       │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │  MySQL   │  │  Redis   │  │Elastics. │  │  S3/Blob │       │
│  │ (Datos)  │  │ (Cache)  │  │ (Search) │  │ (Files)  │       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘       │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    CAPA DE INTEGRACIÓN EXTERNA                  │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │  Ethereum    │  │   Webhooks   │  │   SMS/Email  │         │
│  │  Blockchain  │  │   Clientes   │  │ Notifications│         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
└─────────────────────────────────────────────────────────────────┘
```

### 1.2 Stack Tecnológico

```yaml
Backend:
  Framework: Spring Boot 3.2.0
  Java Version: 17 LTS
  Build Tool: Maven 3.9.x
  
Database:
  Primary: MySQL 8.0
  Cache: Redis 7.0
  Search: Elasticsearch 8.8.0
  
Frontend:
  Framework: Next.js 14.0 (React 18)
  State Management: Redux Toolkit
  UI Library: Ant Design 5.x
  
Mobile:
  Framework: React Native 0.72
  NFC Library: react-native-nfc-manager
  Navigation: React Navigation 6.x
  
Blockchain:
  Network: Ethereum Mainnet / Polygon
  Library: Web3j 4.10.x
  Smart Contract: Solidity 0.8.x
  
DevOps:
  Container: Docker
  Orchestration: Docker Compose
  CI/CD: GitHub Actions
  Monitoring: Prometheus + Grafana
  
Cloud (Opcional):
  AWS: EC2, RDS, S3, CloudFront
  Azure: App Service, Azure SQL, Blob Storage
```

---

<a name="instalacion"></a>
## 2. INSTALACIÓN Y CONFIGURACIÓN

### 2.1 Prerequisitos

```bash
# Java 17
java -version
# openjdk version "17.0.8" 2023-07-18 LTS

# Maven
mvn -version
# Apache Maven 3.9.5

# Node.js
node -version
# v20.10.0

# Docker
docker -version
# Docker version 24.0.6

# MySQL Client
mysql --version
# mysql Ver 8.0.35
```

### 2.2 Clonar Repositorio e Instalación

```bash
# Clonar repositorio
git clone https://github.com/sicrep/sicrep-rfid.git
cd sicrep-rfid

# Estructura del proyecto
sicrep-rfid/
├── backend/                    # Spring Boot API
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── cl/sicrep/
│   │   │   │       ├── config/
│   │   │   │       ├── controller/
│   │   │   │       ├── service/
│   │   │   │       ├── repository/
│   │   │   │       ├── model/
│   │   │   │       ├── dto/
│   │   │   │       └── util/
│   │   │   └── resources/
│   │   │       ├── application.yml
│   │   │       └── db/migration/
│   │   └── test/
│   ├── pom.xml
│   └── Dockerfile
├── frontend/                   # Next.js Web
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── services/
│   │   ├── store/
│   │   └── utils/
│   ├── package.json
│   └── Dockerfile
├── mobile/                     # React Native
│   ├── src/
│   │   ├── screens/
│   │   ├── components/
│   │   ├── services/
│   │   └── utils/
│   ├── package.json
│   └── android/
│       └── ios/
├── smart-contracts/            # Solidity
│   ├── contracts/
│   │   └── SICREPTracker.sol
│   ├── migrations/
│   └── truffle-config.js
├── docker-compose.yml
├── .env.example
└── README.md
```

### 2.3 Configuración de Variables de Entorno

```bash
# Copiar archivo de ejemplo
cp .env.example .env

# Editar con tus valores
nano .env
```

**Archivo `.env`:**

```bash
# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=sicrep_rfid
DB_USER=sicrep_user
DB_PASSWORD=SecurePassword123!

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Elasticsearch
ES_HOST=localhost
ES_PORT=9200

# JWT
JWT_SECRET=your-super-secret-jwt-key-here-min-256-bits
JWT_EXPIRATION=86400000

# Blockchain
BLOCKCHAIN_NETWORK=ethereum-mainnet
# BLOCKCHAIN_NETWORK=polygon
BLOCKCHAIN_RPC_URL=https://mainnet.infura.io/v3/YOUR_INFURA_KEY
BLOCKCHAIN_CONTRACT_ADDRESS=0x...
BLOCKCHAIN_PRIVATE_KEY=0x...

# AWS S3 (Opcional - para fotos)
AWS_ACCESS_KEY_ID=YOUR_ACCESS_KEY
AWS_SECRET_ACCESS_KEY=YOUR_SECRET_KEY
AWS_REGION=us-east-1
AWS_S3_BUCKET=sicrep-rfid-photos

# SMTP (Para notificaciones)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=notifications@sicrep.cl
SMTP_PASSWORD=your-app-password

# Frontend URL
FRONTEND_URL=http://localhost:3000

# API Base URL
API_BASE_URL=http://localhost:8080/api/v1
```

### 2.4 Instalación con Docker (Recomendado)

```bash
# Construir e iniciar todos los servicios
docker-compose up -d

# Verificar que todos los contenedores están corriendo
docker-compose ps

# Ver logs
docker-compose logs -f backend

# Acceder a la aplicación
# Backend API: http://localhost:8080
# Frontend: http://localhost:3000
# MySQL: localhost:3306
# Redis: localhost:6379
# Elasticsearch: http://localhost:9200
```

### 2.5 Instalación Manual

**Backend:**

```bash
cd backend

# Compilar proyecto
mvn clean package -DskipTests

# Ejecutar migraciones de base de datos
mvn flyway:migrate

# Iniciar aplicación
java -jar target/sicrep-rfid-backend-1.0.0.jar

# O con Maven
mvn spring-boot:run
```

**Frontend:**

```bash
cd frontend

# Instalar dependencias
npm install

# Desarrollo
npm run dev

# Producción
npm run build
npm start
```

**Mobile:**

```bash
cd mobile

# Instalar dependencias
npm install

# iOS
cd ios && pod install && cd ..
npx react-native run-ios

# Android
npx react-native run-android
```

---

<a name="base-datos"></a>
## 3. BASE DE DATOS

### 3.1 Script SQL Completo

```sql
-- ============================================
-- SICREP RFID - Schema Completo
-- Version: 1.0
-- ============================================

CREATE DATABASE IF NOT EXISTS sicrep_rfid 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE sicrep_rfid;

-- ============================================
-- TABLA: empresas
-- ============================================
CREATE TABLE empresas (
    empresa_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    rut VARCHAR(20) UNIQUE NOT NULL,
    razon_social VARCHAR(300) NOT NULL,
    nombre_fantasia VARCHAR(200),
    
    -- Contacto
    email VARCHAR(200) NOT NULL,
    telefono VARCHAR(50),
    direccion TEXT,
    ciudad VARCHAR(100),
    region VARCHAR(100),
    
    -- Certificación SICREP
    certificado_sicrep VARCHAR(100),
    certificado_vigente BOOLEAN DEFAULT FALSE,
    certificado_fecha_emision DATE,
    certificado_fecha_vencimiento DATE,
    certificado_puntaje INT,
    certificado_categoria ENUM('VERDE', 'AMARILLO', 'ROJO'),
    
    -- Logo y branding
    logo_url VARCHAR(500),
    color_primario VARCHAR(7),
    
    -- Estado
    activa BOOLEAN DEFAULT TRUE,
    
    -- Auditoría
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    
    INDEX idx_rut (rut),
    INDEX idx_certificado (certificado_vigente),
    INDEX idx_activa (activa)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: usuarios
-- ============================================
CREATE TABLE usuarios (
    usuario_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    empresa_id BIGINT,
    
    -- Credenciales
    email VARCHAR(200) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    
    -- Información personal
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    rut VARCHAR(20) UNIQUE,
    telefono VARCHAR(50),
    
    -- Rol
    rol ENUM(
        'ADMIN',
        'CPS',
        'PROVEEDOR',
        'OPERARIO_PLANTA',
        'SUPERVISOR',
        'AUDITOR'
    ) NOT NULL,
    
    -- Permisos
    permisos JSON,
    
    -- Estado
    activo BOOLEAN DEFAULT TRUE,
    email_verificado BOOLEAN DEFAULT FALSE,
    ultimo_login TIMESTAMP NULL,
    
    -- Auditoría
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_email (email),
    INDEX idx_empresa (empresa_id),
    INDEX idx_rol (rol),
    
    FOREIGN KEY (empresa_id) REFERENCES empresas(empresa_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: plantas_produccion
-- ============================================
CREATE TABLE plantas_produccion (
    planta_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    empresa_id BIGINT NOT NULL,
    
    -- Información básica
    codigo_planta VARCHAR(50) UNIQUE NOT NULL,
    nombre_planta VARCHAR(200) NOT NULL,
    
    -- Ubicación
    direccion TEXT,
    ciudad VARCHAR(100),
    region VARCHAR(100),
    pais VARCHAR(100) DEFAULT 'Chile',
    latitud DECIMAL(10,8),
    longitud DECIMAL(11,8),
    
    -- Operación
    capacidad_mensual INT,
    turnos_operacion INT DEFAULT 1,
    
    -- Contacto
    responsable_nombre VARCHAR(200),
    responsable_email VARCHAR(200),
    responsable_telefono VARCHAR(50),
    
    -- Estado
    activa BOOLEAN DEFAULT TRUE,
    
    -- Auditoría
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_empresa (empresa_id),
    INDEX idx_codigo (codigo_planta),
    INDEX idx_activa (activa),
    
    FOREIGN KEY (empresa_id) REFERENCES empresas(empresa_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: productos
-- ============================================
CREATE TABLE productos (
    producto_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    empresa_id BIGINT NOT NULL,
    
    -- Información del producto
    sku VARCHAR(100) NOT NULL,
    nombre VARCHAR(300) NOT NULL,
    descripcion TEXT,
    categoria VARCHAR(100),
    
    -- Especificaciones técnicas
    peso_unitario_kg DECIMAL(10,2),
    dimensiones VARCHAR(100),
    material_predominante VARCHAR(100),
    porcentaje_reciclado_base DECIMAL(5,2),
    
    -- Embalaje
    tipo_embalaje VARCHAR(100),
    unidades_por_pallet INT,
    
    -- Certificaciones
    certificaciones JSON,
    
    -- Imágenes
    imagen_principal_url VARCHAR(500),
    imagenes_adicionales JSON,
    
    -- Estado
    activo BOOLEAN DEFAULT TRUE,
    
    -- Auditoría
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_empresa (empresa_id),
    INDEX idx_sku (sku),
    INDEX idx_categoria (categoria),
    INDEX idx_activo (activo),
    
    FOREIGN KEY (empresa_id) REFERENCES empresas(empresa_id),
    
    UNIQUE KEY uk_empresa_sku (empresa_id, sku)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: lotes_produccion
-- ============================================
CREATE TABLE lotes_produccion (
    lote_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    empresa_id BIGINT NOT NULL,
    producto_id BIGINT NOT NULL,
    planta_id BIGINT,
    
    -- Identificación del lote
    codigo_lote VARCHAR(50) UNIQUE NOT NULL,
    
    -- Fechas
    fecha_inicio TIMESTAMP NOT NULL,
    fecha_fin TIMESTAMP NULL,
    
    -- Cantidades
    cantidad_planificada INT NOT NULL,
    cantidad_producida INT DEFAULT 0,
    cantidad_defectuosa INT DEFAULT 0,
    
    -- Materiales utilizados
    materiales_json JSON COMMENT 'Lista de materiales con cantidades y proveedores',
    porcentaje_reciclado DECIMAL(5,2),
    
    -- Control de calidad
    qc_aprobado BOOLEAN DEFAULT FALSE,
    qc_fecha TIMESTAMP NULL,
    qc_responsable_id BIGINT,
    qc_notas TEXT,
    
    -- Estado
    estado ENUM(
        'PLANIFICADO',
        'EN_PRODUCCION',
        'COMPLETADO',
        'CERRADO',
        'CANCELADO'
    ) DEFAULT 'PLANIFICADO',
    
    -- Blockchain
    blockchain_tx_hash VARCHAR(255),
    blockchain_timestamp TIMESTAMP NULL,
    
    -- Auditoría
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by BIGINT,
    
    INDEX idx_empresa (empresa_id),
    INDEX idx_producto (producto_id),
    INDEX idx_planta (planta_id),
    INDEX idx_codigo (codigo_lote),
    INDEX idx_estado (estado),
    INDEX idx_fecha_inicio (fecha_inicio),
    
    FOREIGN KEY (empresa_id) REFERENCES empresas(empresa_id),
    FOREIGN KEY (producto_id) REFERENCES productos(producto_id),
    FOREIGN KEY (planta_id) REFERENCES plantas_produccion(planta_id),
    FOREIGN KEY (qc_responsable_id) REFERENCES usuarios(usuario_id),
    FOREIGN KEY (created_by) REFERENCES usuarios(usuario_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA PRINCIPAL: rfid_tags
-- ============================================
CREATE TABLE rfid_tags (
    tag_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    
    -- Identificación del tag
    uid VARCHAR(50) UNIQUE NOT NULL COMMENT 'UID único del chip NFC (ej: 04:E1:23:A2:3D:6F:80)',
    tag_type ENUM('NTAG216', 'NTAG213', 'NTAG215') DEFAULT 'NTAG216',
    serial_number VARCHAR(100) COMMENT 'Número de serie del lote de tags',
    
    -- FASE 1: FABRICACIÓN
    fecha_fabricacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    proveedor_tags VARCHAR(200) COMMENT 'Proveedor de los tags NFC',
    lote_fabricacion VARCHAR(100),
    
    -- FASE 2: ASIGNACIÓN A EMPRESA
    empresa_id BIGINT COMMENT 'Empresa propietaria del tag',
    fecha_asignacion_empresa TIMESTAMP NULL,
    usuario_asigno_empresa BIGINT COMMENT 'Usuario que asignó a la empresa',
    metodo_asignacion ENUM('MANUAL', 'CSV_UPLOAD', 'API') COMMENT 'Cómo se asignó',
    
    -- FASE 3: ASIGNACIÓN A LOTE
    lote_id BIGINT COMMENT 'Lote de producción asociado',
    fecha_asignacion_lote TIMESTAMP NULL,
    usuario_asigno_lote BIGINT,
    
    -- FASE 4: PEGADO EN PRODUCTO (CRÍTICO)
    producto_id BIGINT COMMENT 'Producto específico al que está pegado',
    embalaje_tipo VARCHAR(100) COMMENT 'Tipo: Caja cartón, Bidón plástico, etc.',
    embalaje_sku VARCHAR(100) COMMENT 'SKU del embalaje específico',
    
    fecha_pegado TIMESTAMP NULL COMMENT 'Timestamp exacto del pegado',
    
    ubicacion_pegado VARCHAR(200) COMMENT 'Dónde se pegó: Interior solapa, Base exterior',
    
    operario_id BIGINT COMMENT 'Operario que pegó el tag',
    planta_id BIGINT COMMENT 'Planta donde se pegó',
    linea_produccion VARCHAR(50) COMMENT 'Línea de producción',
    turno VARCHAR(20) COMMENT 'Turno: Mañana, Tarde, Noche',
    
    -- Foto del producto con tag pegado
    foto_pegado_url VARCHAR(500) COMMENT 'URL de foto del tag pegado',
    
    -- METADATA DEL PRODUCTO
    peso_producto_kg DECIMAL(10,2) COMMENT 'Peso del producto final',
    dimensiones_producto VARCHAR(100) COMMENT 'Dimensiones: 30x40x20 cm',
    material_predominante VARCHAR(100) COMMENT 'Material principal del embalaje',
    porcentaje_reciclado DECIMAL(5,2) COMMENT '% de material reciclado en el producto',
    
    -- Información adicional
    observaciones TEXT COMMENT 'Notas del operario',
    datos_adicionales JSON COMMENT 'Datos extra en formato JSON',
    
    -- FASE 5: VIDA ACTIVA
    primera_validacion TIMESTAMP NULL COMMENT 'Primera vez que fue escaneado en campo',
    ultima_validacion TIMESTAMP NULL COMMENT 'Última validación',
    cantidad_validaciones INT DEFAULT 0 COMMENT 'Total de veces escaneado',
    
    -- Ubicaciones visitadas (calculado)
    ciudades_visitadas JSON COMMENT 'Lista de ciudades donde fue escaneado',
    distancia_recorrida_km DECIMAL(10,2) DEFAULT 0 COMMENT 'Distancia total recorrida',
    
    -- CONTROL DE CALIDAD
    qc_aprobado BOOLEAN DEFAULT FALSE,
    qc_usuario_id BIGINT,
    qc_fecha TIMESTAMP NULL,
    qc_observaciones TEXT,
    
    -- BLOCKCHAIN
    blockchain_tx_hash VARCHAR(255) COMMENT 'Hash de transacción Ethereum',
    blockchain_block_number BIGINT COMMENT 'Número de bloque',
    blockchain_timestamp TIMESTAMP NULL,
    blockchain_verified BOOLEAN DEFAULT FALSE,
    
    -- CICLO DE VIDA (Estado actual)
    status ENUM(
        'FABRICADO',         -- Tag recién fabricado
        'ASIGNADO_EMPRESA',  -- Asignado a empresa
        'ASIGNADO_LOTE',     -- Asociado a lote
        'PEGADO',            -- Pegado en producto
        'ACTIVO',            -- Validado en campo
        'EN_TRANSITO',       -- En movimiento
        'DESACTIVADO',       -- Producto dañado
        'RECICLADO'          -- Fin de vida
    ) DEFAULT 'FABRICADO',
    
    fecha_cambio_status TIMESTAMP NULL,
    
    -- AUDITORÍA
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by BIGINT,
    
    -- ÍNDICES PARA PERFORMANCE
    INDEX idx_uid (uid),
    INDEX idx_status (status),
    INDEX idx_empresa (empresa_id),
    INDEX idx_lote (lote_id),
    INDEX idx_producto (producto_id),
    INDEX idx_fecha_pegado (fecha_pegado),
    INDEX idx_planta (planta_id),
    INDEX idx_operario (operario_id),
    INDEX idx_fecha_fabricacion (fecha_fabricacion),
    INDEX idx_blockchain (blockchain_tx_hash),
    INDEX idx_qc (qc_aprobado),
    
    -- BÚSQUEDA FULL-TEXT
    FULLTEXT INDEX ft_observaciones (observaciones),
    
    -- FOREIGN KEYS
    FOREIGN KEY (empresa_id) REFERENCES empresas(empresa_id),
    FOREIGN KEY (lote_id) REFERENCES lotes_produccion(lote_id),
    FOREIGN KEY (producto_id) REFERENCES productos(producto_id),
    FOREIGN KEY (planta_id) REFERENCES plantas_produccion(planta_id),
    FOREIGN KEY (operario_id) REFERENCES usuarios(usuario_id),
    FOREIGN KEY (usuario_asigno_empresa) REFERENCES usuarios(usuario_id),
    FOREIGN KEY (usuario_asigno_lote) REFERENCES usuarios(usuario_id),
    FOREIGN KEY (qc_usuario_id) REFERENCES usuarios(usuario_id)
    
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Tabla principal de tags RFID con ciclo de vida completo';

-- ============================================
-- TABLA: rfid_eventos_trazabilidad
-- ============================================
CREATE TABLE rfid_eventos_trazabilidad (
    evento_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    tag_id BIGINT NOT NULL,
    
    -- Tipo de evento
    evento_tipo ENUM(
        'FABRICACION',
        'ASIGNACION_EMPRESA',
        'ASIGNACION_LOTE',
        'PEGADO_PRODUCTO',
        'VALIDACION_CAMPO',
        'CAMBIO_UBICACION',
        'CONTROL_CALIDAD',
        'CAMBIO_STATUS',
        'DESACTIVACION',
        'RECICLAJE',
        'NOTA_MANUAL',
        'INTEGRACION_EXTERNA'
    ) NOT NULL,
    
    -- Timestamp del evento
    timestamp_evento TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Usuario que generó el evento
    usuario_id BIGINT,
    usuario_nombre VARCHAR(200),
    usuario_rol VARCHAR(50),
    
    -- Descripción
    descripcion TEXT,
    
    -- Ubicación geográfica
    latitud DECIMAL(10,8),
    longitud DECIMAL(11,8),
    direccion TEXT,
    ciudad VARCHAR(100),
    region VARCHAR(100),
    pais VARCHAR(100) DEFAULT 'Chile',
    
    -- Datos específicos del evento (JSON flexible)
    datos_evento JSON COMMENT 'Datos adicionales específicos del tipo de evento',
    
    -- Metadata técnica
    ip_address VARCHAR(45),
    user_agent TEXT,
    dispositivo_tipo ENUM('WEB', 'MOBILE_APP', 'API', 'SCANNER_INDUSTRIAL', 'SISTEMA_EXTERNO'),
    app_version VARCHAR(20),
    
    -- Archivos adjuntos
    archivos_adjuntos JSON COMMENT 'URLs de fotos o documentos',
    
    -- Auditoría
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- ÍNDICES
    INDEX idx_tag (tag_id),
    INDEX idx_tipo (evento_tipo),
    INDEX idx_timestamp (timestamp_evento),
    INDEX idx_usuario (usuario_id),
    INDEX idx_ubicacion (latitud, longitud),
    INDEX idx_ciudad (ciudad),
    
    FOREIGN KEY (tag_id) REFERENCES rfid_tags(tag_id) ON DELETE CASCADE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(usuario_id)
    
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Historial completo de eventos de cada tag';

-- ============================================
-- TABLA: rfid_validaciones
-- ============================================
CREATE TABLE rfid_validaciones (
    validacion_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    tag_id BIGINT NOT NULL,
    
    -- Datos de la validación
    fecha_validacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Quién validó
    validado_por_tipo ENUM(
        'CLIENTE',
        'TRANSPORTISTA',
        'DISTRIBUIDOR',
        'RECICLADOR',
        'AUDITOR_EXTERNO',
        'AUTORIDAD',
        'PUBLICO_GENERAL',
        'SISTEMA_AUTOMATICO'
    ),
    validado_por_nombre VARCHAR(200),
    validado_por_rut VARCHAR(20),
    validado_por_empresa VARCHAR(200),
    validado_por_empresa_id BIGINT,
    validado_por_email VARCHAR(200),
    
    -- Ubicación de la validación
    latitud DECIMAL(10,8),
    longitud DECIMAL(11,8),
    altitud DECIMAL(8,2),
    precision_gps DECIMAL(8,2) COMMENT 'Precisión en metros',
    direccion TEXT,
    ciudad VARCHAR(100),
    region VARCHAR(100),
    pais VARCHAR(100) DEFAULT 'Chile',
    
    -- Resultado de la validación
    certificado_valido BOOLEAN COMMENT '¿El certificado es válido?',
    dias_desde_pegado INT COMMENT 'Días transcurridos desde pegado',
    
    estado_producto ENUM(
        'EXCELENTE',
        'BUENO',
        'REGULAR',
        'DAÑADO',
        'NO_VISIBLE'
    ) COMMENT 'Estado físico del producto al momento de validación',
    
    estado_tag ENUM(
        'LEGIBLE',
        'DAÑADO',
        'DESPEGADO',
        'ILEGIBLE'
    ) COMMENT 'Estado del tag NFC',
    
    -- Notas del validador
    observaciones TEXT,
    foto_validacion_url VARCHAR(500),
    
    -- Metadata técnica
    dispositivo_tipo VARCHAR(50) COMMENT 'iPhone 13, Samsung S21, etc.',
    dispositivo_modelo VARCHAR(100),
    sistema_operativo VARCHAR(50),
    app_version VARCHAR(20),
    
    metodo_lectura ENUM(
        'NFC_NATIVO',
        'APP_SICREP',
        'QR_CODE',
        'MANUAL'
    ),
    
    tiempo_lectura_ms INT COMMENT 'Tiempo que tomó leer el tag en milisegundos',
    
    -- IP y seguridad
    ip_address VARCHAR(45),
    user_agent TEXT,
    
    -- Información de red
    red_tipo VARCHAR(20) COMMENT 'WiFi, 4G, 5G',
    proveedor_internet VARCHAR(100),
    
    -- Auditoría
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- ÍNDICES
    INDEX idx_tag (tag_id),
    INDEX idx_fecha (fecha_validacion),
    INDEX idx_ubicacion (latitud, longitud),
    INDEX idx_validado_por_empresa (validado_por_empresa_id),
    INDEX idx_ciudad (ciudad),
    INDEX idx_region (region),
    INDEX idx_certificado_valido (certificado_valido),
    INDEX idx_estado_producto (estado_producto),
    
    FOREIGN KEY (tag_id) REFERENCES rfid_tags(tag_id) ON DELETE CASCADE
    
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Registros de todas las validaciones/escaneos de tags en campo';

-- ============================================
-- TABLA: rfid_asignaciones_empresa
-- ============================================
CREATE TABLE rfid_asignaciones_empresa (
    asignacion_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    empresa_id BIGINT NOT NULL,
    
    -- Datos de la asignación
    fecha_asignacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    usuario_id BIGINT NOT NULL,
    
    -- Tags asignados
    cantidad_tags INT NOT NULL,
    tags_uids JSON COMMENT 'Lista de UIDs asignados',
    
    -- Metadata
    metodo ENUM('MANUAL', 'CSV_UPLOAD', 'API', 'BATCH'),
    archivo_csv_url VARCHAR(500),
    
    notas TEXT,
    
    -- Auditoría
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_empresa (empresa_id),
    INDEX idx_fecha (fecha_asignacion),
    INDEX idx_usuario (usuario_id),
    
    FOREIGN KEY (empresa_id) REFERENCES empresas(empresa_id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(usuario_id)
    
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: rfid_estadisticas_diarias
-- ============================================
CREATE TABLE rfid_estadisticas_diarias (
    estadistica_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    fecha DATE NOT NULL,
    empresa_id BIGINT,
    
    -- Métricas
    tags_fabricados INT DEFAULT 0,
    tags_asignados INT DEFAULT 0,
    tags_pegados INT DEFAULT 0,
    tags_validados INT DEFAULT 0,
    
    validaciones_totales INT DEFAULT 0,
    validaciones_unicas INT DEFAULT 0,
    
    ciudades_unicas INT DEFAULT 0,
    regiones_unicas INT DEFAULT 0,
    
    -- Auditoría
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    UNIQUE KEY uk_fecha_empresa (fecha, empresa_id),
    INDEX idx_fecha (fecha),
    INDEX idx_empresa (empresa_id),
    
    FOREIGN KEY (empresa_id) REFERENCES empresas(empresa_id)
    
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: webhook_configs
-- ============================================
CREATE TABLE webhook_configs (
    webhook_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    empresa_id BIGINT NOT NULL,
    
    -- Configuración
    nombre VARCHAR(200) NOT NULL,
    url VARCHAR(500) NOT NULL,
    secret VARCHAR(255) NOT NULL COMMENT 'Secret para firmar requests',
    
    -- Eventos suscritos
    eventos_suscritos JSON COMMENT 'Lista de eventos: [TAG_PEGADO, TAG_VALIDADO, etc.]',
    
    -- Estado
    activo BOOLEAN DEFAULT TRUE,
    
    -- Retry policy
    max_reintentos INT DEFAULT 3,
    timeout_seconds INT DEFAULT 30,
    
    -- Estadísticas
    ultimo_envio TIMESTAMP NULL,
    ultimo_envio_exitoso TIMESTAMP NULL,
    total_envios INT DEFAULT 0,
    total_exitosos INT DEFAULT 0,
    total_fallidos INT DEFAULT 0,
    
    -- Auditoría
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_empresa (empresa_id),
    INDEX idx_activo (activo),
    
    FOREIGN KEY (empresa_id) REFERENCES empresas(empresa_id)
    
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- VISTAS ÚTILES
-- ============================================

-- Vista: Tags activos con información completa
CREATE OR REPLACE VIEW vw_tags_activos AS
SELECT 
    t.tag_id,
    t.uid,
    t.status,
    t.fecha_pegado,
    e.razon_social AS empresa_nombre,
    e.rut AS empresa_rut,
    p.nombre AS producto_nombre,
    p.sku AS producto_sku,
    l.codigo_lote,
    pl.nombre_planta,
    t.cantidad_validaciones,
    t.ultima_validacion,
    t.blockchain_verified
FROM rfid_tags t
LEFT JOIN empresas e ON t.empresa_id = e.empresa_id
LEFT JOIN productos p ON t.producto_id = p.producto_id
LEFT JOIN lotes_produccion l ON t.lote_id = l.lote_id
LEFT JOIN plantas_produccion pl ON t.planta_id = pl.planta_id
WHERE t.status IN ('PEGADO', 'ACTIVO', 'EN_TRANSITO');

-- Vista: Estadísticas por empresa
CREATE OR REPLACE VIEW vw_estadisticas_empresa AS
SELECT 
    e.empresa_id,
    e.razon_social,
    COUNT(DISTINCT t.tag_id) AS total_tags,
    COUNT(DISTINCT CASE WHEN t.status = 'PEGADO' THEN t.tag_id END) AS tags_pegados,
    COUNT(DISTINCT CASE WHEN t.status = 'ACTIVO' THEN t.tag_id END) AS tags_activos,
    SUM(t.cantidad_validaciones) AS total_validaciones,
    COUNT(DISTINCT t.producto_id) AS productos_diferentes,
    COUNT(DISTINCT t.lote_id) AS lotes_diferentes
FROM empresas e
LEFT JOIN rfid_tags t ON e.empresa_id = t.empresa_id
GROUP BY e.empresa_id, e.razon_social;

-- ============================================
-- TRIGGERS
-- ============================================

-- Trigger: Actualizar contador de lote cuando se pega un tag
DELIMITER //

CREATE TRIGGER trg_rfid_tag_pegado_update_lote
AFTER UPDATE ON rfid_tags
FOR EACH ROW
BEGIN
    IF NEW.status = 'PEGADO' AND OLD.status != 'PEGADO' THEN
        UPDATE lotes_produccion
        SET cantidad_producida = cantidad_producida + 1
        WHERE lote_id = NEW.lote_id;
    END IF;
END //

-- Trigger: Registrar evento automático cuando cambia el status
CREATE TRIGGER trg_rfid_tag_status_change_event
AFTER UPDATE ON rfid_tags
FOR EACH ROW
BEGIN
    IF NEW.status != OLD.status THEN
        INSERT INTO rfid_eventos_trazabilidad (
            tag_id,
            evento_tipo,
            timestamp_evento,
            descripcion,
            datos_evento
        ) VALUES (
            NEW.tag_id,
            'CAMBIO_STATUS',
            CURRENT_TIMESTAMP,
            CONCAT('Status cambió de ', OLD.status, ' a ', NEW.status),
            JSON_OBJECT(
                'status_anterior', OLD.status,
                'status_nuevo', NEW.status
            )
        );
    END IF;
END //

-- Trigger: Actualizar contador de validaciones
CREATE TRIGGER trg_rfid_validacion_update_contador
AFTER INSERT ON rfid_validaciones
FOR EACH ROW
BEGIN
    UPDATE rfid_tags
    SET 
        cantidad_validaciones = cantidad_validaciones + 1,
        ultima_validacion = NEW.fecha_validacion,
        primera_validacion = COALESCE(primera_validacion, NEW.fecha_validacion),
        status = CASE 
            WHEN status = 'PEGADO' THEN 'ACTIVO'
            ELSE status
        END
    WHERE tag_id = NEW.tag_id;
END //

DELIMITER ;

-- ============================================
-- STORED PROCEDURES
-- ============================================

DELIMITER //

-- Procedure: Asignar tags a empresa en batch
CREATE PROCEDURE sp_asignar_tags_empresa(
    IN p_empresa_id BIGINT,
    IN p_usuario_id BIGINT,
    IN p_tags_json JSON
)
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE v_uid VARCHAR(50);
    DECLARE v_idx INT DEFAULT 0;
    DECLARE v_count INT;
    
    SET v_count = JSON_LENGTH(p_tags_json);
    
    START TRANSACTION;
    
    WHILE v_idx < v_count DO
        SET v_uid = JSON_UNQUOTE(JSON_EXTRACT(p_tags_json, CONCAT('$[', v_idx, ']')));
        
        UPDATE rfid_tags
        SET 
            empresa_id = p_empresa_id,
            fecha_asignacion_empresa = CURRENT_TIMESTAMP,
            usuario_asigno_empresa = p_usuario_id,
            status = 'ASIGNADO_EMPRESA',
            metodo_asignacion = 'API'
        WHERE uid = v_uid AND status = 'FABRICADO';
        
        SET v_idx = v_idx + 1;
    END WHILE;
    
    -- Registrar la asignación
    INSERT INTO rfid_asignaciones_empresa (
        empresa_id,
        usuario_id,
        cantidad_tags,
        tags_uids,
        metodo
    ) VALUES (
        p_empresa_id,
        p_usuario_id,
        v_count,
        p_tags_json,
        'API'
    );
    
    COMMIT;
END //

-- Procedure: Obtener trazabilidad completa
CREATE PROCEDURE sp_get_trazabilidad_completa(
    IN p_tag_uid VARCHAR(50)
)
BEGIN
    DECLARE v_tag_id BIGINT;
    
    SELECT tag_id INTO v_tag_id
    FROM rfid_tags
    WHERE uid = p_tag_uid;
    
    -- Información del tag
    SELECT * FROM rfid_tags WHERE tag_id = v_tag_id;
    
    -- Empresa
    SELECT e.* 
    FROM empresas e
    INNER JOIN rfid_tags t ON e.empresa_id = t.empresa_id
    WHERE t.tag_id = v_tag_id;
    
    -- Producto
    SELECT p.*
    FROM productos p
    INNER JOIN rfid_tags t ON p.producto_id = t.producto_id
    WHERE t.tag_id = v_tag_id;
    
    -- Lote
    SELECT l.*
    FROM lotes_produccion l
    INNER JOIN rfid_tags t ON l.lote_id = t.lote_id
    WHERE t.tag_id = v_tag_id;
    
    -- Eventos
    SELECT *
    FROM rfid_eventos_trazabilidad
    WHERE tag_id = v_tag_id
    ORDER BY timestamp_evento ASC;
    
    -- Validaciones
    SELECT *
    FROM rfid_validaciones
    WHERE tag_id = v_tag_id
    ORDER BY fecha_validacion DESC;
END //

DELIMITER ;

-- ============================================
-- DATOS DE PRUEBA (Opcional)
-- ============================================

-- Insertar empresa de prueba
INSERT INTO empresas (
    rut, razon_social, nombre_fantasia, email, 
    certificado_sicrep, certificado_vigente, 
    certificado_categoria, certificado_puntaje
) VALUES (
    '76.123.456-7',
    'Embalajes Sustentables S.A.',
    'EcoEmbalajes',
    'contacto@ecoembalajes.cl',
    'SICREP-2025-0001',
    TRUE,
    'VERDE',
    92
);

-- Insertar usuario administrador de prueba
INSERT INTO usuarios (
    empresa_id, email, password_hash, nombre, apellido, rol
) VALUES (
    1,
    'admin@ecoembalajes.cl',
    '$2a$10$encrypted_password_here', -- Cambiar por password real encriptado
    'Juan',
    'Pérez',
    'PROVEEDOR'
);

-- Insertar planta de prueba
INSERT INTO plantas_produccion (
    empresa_id, codigo_planta, nombre_planta,
    direccion, ciudad, region,
    latitud, longitud,
    capacidad_mensual, turnos_operacion
) VALUES (
    1,
    'PLANTA-001',
    'Planta Central Santiago',
    'Av. Industrial 1234, Quilicura',
    'Santiago',
    'Región Metropolitana',
    -33.3550,
    -70.7380,
    50000,
    3
);

-- Insertar producto de prueba
INSERT INTO productos (
    empresa_id, sku, nombre, categoria,
    peso_unitario_kg, material_predominante,
    porcentaje_reciclado_base, tipo_embalaje
) VALUES (
    1,
    'CAJA-CART-30X40',
    'Caja de Cartón Corrugado 30x40x20',
    'Cajas de Cartón',
    0.35,
    'Cartón corrugado',
    80.00,
    'Caja de cartón'
);

-- ============================================
-- ÍNDICES ADICIONALES PARA PERFORMANCE
-- ============================================

-- Índice compuesto para búsquedas frecuentes
CREATE INDEX idx_tags_empresa_status_fecha 
ON rfid_tags (empresa_id, status, fecha_pegado);

-- Índice para reportes por región
CREATE INDEX idx_validaciones_region_fecha 
ON rfid_validaciones (region, fecha_validacion);

-- Índice para blockchain
CREATE INDEX idx_tags_blockchain_pending 
ON rfid_tags (blockchain_verified, fecha_pegado);

-- ============================================
-- SCRIPT COMPLETADO
-- ============================================

SELECT 'Base de datos SICREP RFID creada exitosamente' AS mensaje;
```

### 3.2 Migraciones con Flyway

**Estructura de archivos:**

```
backend/src/main/resources/db/migration/
├── V1__create_base_tables.sql
├── V2__create_rfid_tables.sql
├── V3__create_events_tables.sql
├── V4__create_views_and_triggers.sql
├── V5__insert_test_data.sql
```

**Configuración en `application.yml`:**

```yaml
spring:
  flyway:
    enabled: true
    baseline-on-migrate: true
    locations: classpath:db/migration
    schemas: sicrep_rfid
```

---

<a name="backend"></a>
## 4. BACKEND - SPRING BOOT

### 4.1 Estructura de Paquetes

```
src/main/java/cl/sicrep/rfid/
├── RfidApplication.java
├── config/
│   ├── SecurityConfig.java
│   ├── WebConfig.java
│   ├── RedisConfig.java
│   ├── ElasticsearchConfig.java
│   └── AsyncConfig.java
├── controller/
│   ├── RfidTagController.java
│   ├── AsignacionController.java
│   ├── TrazabilidadController.java
│   ├── ValidacionController.java
│   └── ReporteController.java
├── service/
│   ├── RfidTagService.java
│   ├── TrazabilidadService.java
│   ├── BlockchainService.java
│   ├── WebhookService.java
│   ├── ReporteService.java
│   └── NotificationService.java
├── repository/
│   ├── RfidTagRepository.java
│   ├── EventoTrazabilidadRepository.java
│   ├── ValidacionRepository.java
│   ├── EmpresaRepository.java
│   └── LoteProduccionRepository.java
├── model/
│   ├── RfidTag.java
│   ├── Empresa.java
│   ├── Producto.java
│   ├── LoteProduccion.java
│   ├── EventoTrazabilidad.java
│   └── Validacion.java
├── dto/
│   ├── request/
│   │   ├── AsignacionEmpresaRequest.java
│   │   ├── RegistroPegadoRequest.java
│   │   └── ValidacionRequest.java
│   └── response/
│       ├── TrazabilidadResponse.java
│       ├── TagInfoResponse.java
│       └── EstadisticasResponse.java
├── exception/
│   ├── RfidException.java
│   ├── TagNotFoundException.java
│   └── GlobalExceptionHandler.java
└── util/
    ├── DateUtils.java
    ├── GeoUtils.java
    └── CryptoUtils.java
```

### 4.2 Configuración Principal

**`application.yml`:**

```yaml
spring:
  application:
    name: sicrep-rfid-backend
  
  datasource:
    url: jdbc:mysql://${DB_HOST:localhost}:${DB_PORT:3306}/${DB_NAME:sicrep_rfid}?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=UTC
    username: ${DB_USER:sicrep_user}
    password: ${DB_PASSWORD:password}
    driver-class-name: com.mysql.cj.jdbc.Driver
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000
  
  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.MySQL8Dialect
        format_sql: true
        use_sql_comments: true
        jdbc:
          batch_size: 20
        order_inserts: true
        order_updates: true
  
  redis:
    host: ${REDIS_HOST:localhost}
    port: ${REDIS_PORT:6379}
    password: ${REDIS_PASSWORD:}
    timeout: 3000ms
    lettuce:
      pool:
        max-active: 8
        max-idle: 8
        min-idle: 0
  
  cache:
    type: redis
    redis:
      time-to-live: 3600000 # 1 hora
  
  servlet:
    multipart:
      max-file-size: 10MB
      max-request-size: 10MB
  
  task:
    execution:
      pool:
        core-size: 5
        max-size: 10
        queue-capacity: 100
    scheduling:
      pool:
        size: 5

# JWT Configuration
jwt:
  secret: ${JWT_SECRET:your-super-secret-jwt-key-here-min-256-bits}
  expiration: ${JWT_EXPIRATION:86400000} # 24 horas

# Blockchain Configuration
blockchain:
  network: ${BLOCKCHAIN_NETWORK:ethereum-mainnet}
  rpc-url: ${BLOCKCHAIN_RPC_URL:https://mainnet.infura.io/v3/YOUR_KEY}
  contract-address: ${BLOCKCHAIN_CONTRACT_ADDRESS:0x...}
  private-key: ${BLOCKCHAIN_PRIVATE_KEY:0x...}
  gas-price-gwei: 50
  gas-limit: 300000

# AWS S3 Configuration (para fotos)
aws:
  access-key-id: ${AWS_ACCESS_KEY_ID:}
  secret-access-key: ${AWS_SECRET_ACCESS_KEY:}
  region: ${AWS_REGION:us-east-1}
  s3:
    bucket: ${AWS_S3_BUCKET:sicrep-rfid-photos}

# SMTP Configuration
smtp:
  host: ${SMTP_HOST:smtp.gmail.com}
  port: ${SMTP_PORT:587}
  username: ${SMTP_USER:}
  password: ${SMTP_PASSWORD:}
  from: noreply@sicrep.cl

# Application Configuration
app:
  frontend-url: ${FRONTEND_URL:http://localhost:3000}
  api-base-url: ${API_BASE_URL:http://localhost:8080/api/v1}
  cors:
    allowed-origins: ${CORS_ORIGINS:http://localhost:3000}
  
# Logging
logging:
  level:
    root: INFO
    cl.sicrep.rfid: DEBUG
    org.hibernate.SQL: DEBUG
    org.hibernate.type.descriptor.sql.BasicBinder: TRACE
  file:
    name: logs/sicrep-rfid.log
  pattern:
    console: "%d{yyyy-MM-dd HH:mm:ss} - %msg%n"
    file: "%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n"

# Actuator para monitoring
management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
  endpoint:
    health:
      show-details: always
  metrics:
    export:
      prometheus:
        enabled: true

server:
  port: 8080
  compression:
    enabled: true
  error:
    include-message: always
    include-binding-errors: always
```

### 4.3 Modelo de Entidad Principal

**`RfidTag.java`:**

```java
package cl.sicrep.rfid.model;

import lombok.*;
import jakarta.persistence.*;
import org.hibernate.annotations.Type;
import com.fasterxml.jackson.databind.JsonNode;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Entity
@Table(name = "rfid_tags")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ToString(exclude = {"eventos", "validaciones"})
public class RfidTag {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "tag_id")
    private Long tagId;
    
    // IDENTIFICACIÓN
    @Column(name = "uid", unique = true, nullable = false, length = 50)
    private String uid;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "tag_type")
    private TagType tagType = TagType.NTAG216;
    
    @Column(name = "serial_number", length = 100)
    private String serialNumber;
    
    // FASE 1: FABRICACIÓN
    @Column(name = "fecha_fabricacion")
    private Instant fechaFabricacion;
    
    @Column(name = "proveedor_tags", length = 200)
    private String proveedorTags;
    
    @Column(name = "lote_fabricacion", length = 100)
    private String loteFabricacion;
    
    // FASE 2: ASIGNACIÓN A EMPRESA
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "empresa_id")
    private Empresa empresa;
    
    @Column(name = "fecha_asignacion_empresa")
    private Instant fechaAsignacionEmpresa;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_asigno_empresa")
    private Usuario usuarioAsignoEmpresa;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "metodo_asignacion")
    private MetodoAsignacion metodoAsignacion;
    
    // FASE 3: ASIGNACIÓN A LOTE
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lote_id")
    private LoteProduccion lote;
    
    @Column(name = "fecha_asignacion_lote")
    private Instant fechaAsignacionLote;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_asigno_lote")
    private Usuario usuarioAsignoLote;
    
    // FASE 4: PEGADO EN PRODUCTO
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "producto_id")
    private Producto producto;
    
    @Column(name = "embalaje_tipo", length = 100)
    private String embalajeTipo;
    
    @Column(name = "embalaje_sku", length = 100)
    private String embalajeSku;
    
    @Column(name = "fecha_pegado")
    private Instant fechaPegado;
    
    @Column(name = "ubicacion_pegado", length = 200)
    private String ubicacionPegado;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "operario_id")
    private Usuario operario;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "planta_id")
    private PlantaProduccion planta;
    
    @Column(name = "linea_produccion", length = 50)
    private String lineaProduccion;
    
    @Column(name = "turno", length = 20)
    private String turno;
    
    @Column(name = "foto_pegado_url", length = 500)
    private String fotoPegadoUrl;
    
    // METADATA DEL PRODUCTO
    @Column(name = "peso_producto_kg", precision = 10, scale = 2)
    private BigDecimal pesoProductoKg;
    
    @Column(name = "dimensiones_producto", length = 100)
    private String dimensionesProducto;
    
    @Column(name = "material_predominante", length = 100)
    private String materialPredominante;
    
    @Column(name = "porcentaje_reciclado", precision = 5, scale = 2)
    private BigDecimal porcentajeReciclado;
    
    @Column(name = "observaciones", columnDefinition = "TEXT")
    private String observaciones;
    
    @Column(name = "datos_adicionales", columnDefinition = "JSON")
    @Convert(converter = JsonNodeConverter.class)
    private JsonNode datosAdicionales;
    
    // FASE 5: VIDA ACTIVA
    @Column(name = "primera_validacion")
    private Instant primeraValidacion;
    
    @Column(name = "ultima_validacion")
    private Instant ultimaValidacion;
    
    @Column(name = "cantidad_validaciones")
    private Integer cantidadValidaciones = 0;
    
    @Column(name = "ciudades_visitadas", columnDefinition = "JSON")
    @Convert(converter = JsonNodeConverter.class)
    private JsonNode ciudadesVisitadas;
    
    @Column(name = "distancia_recorrida_km", precision = 10, scale = 2)
    private BigDecimal distanciaRecorridaKm = BigDecimal.ZERO;
    
    // CONTROL DE CALIDAD
    @Column(name = "qc_aprobado")
    private Boolean qcAprobado = false;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "qc_usuario_id")
    private Usuario qcUsuario;
    
    @Column(name = "qc_fecha")
    private Instant qcFecha;
    
    @Column(name = "qc_observaciones", columnDefinition = "TEXT")
    private String qcObservaciones;
    
    // BLOCKCHAIN
    @Column(name = "blockchain_tx_hash", length = 255)
    private String blockchainTxHash;
    
    @Column(name = "blockchain_block_number")
    private Long blockchainBlockNumber;
    
    @Column(name = "blockchain_timestamp")
    private Instant blockchainTimestamp;
    
    @Column(name = "blockchain_verified")
    private Boolean blockchainVerified = false;
    
    // ESTADO
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private TagStatus status = TagStatus.FABRICADO;
    
    @Column(name = "fecha_cambio_status")
    private Instant fechaCambioStatus;
    
    // AUDITORÍA
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;
    
    @Column(name = "updated_at")
    private Instant updatedAt;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private Usuario createdBy;
    
    // RELACIONES
    @OneToMany(mappedBy = "tag", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<EventoTrazabilidad> eventos;
    
    @OneToMany(mappedBy = "tag", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Validacion> validaciones;
    
    @PrePersist
    protected void onCreate() {
        createdAt = Instant.now();
        updatedAt = Instant.now();
        if (fechaFabricacion == null) {
            fechaFabricacion = Instant.now();
        }
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = Instant.now();
    }
    
    // Métodos de negocio
    public boolean puedeAsignarseAEmpresa() {
        return status == TagStatus.FABRICADO;
    }
    
    public boolean puedeAsignarseALote() {
        return status == TagStatus.ASIGNADO_EMPRESA && empresa != null;
    }
    
    public boolean puedePegarse() {
        return status == TagStatus.ASIGNADO_LOTE && lote != null;
    }
    
    public void asignarAEmpresa(Empresa empresa, Usuario usuario) {
        if (!puedeAsignarseAEmpresa()) {
            throw new IllegalStateException("Tag no puede asignarse a empresa en estado: " + status);
        }
        this.empresa = empresa;
        this.fechaAsignacionEmpresa = Instant.now();
        this.usuarioAsignoEmpresa = usuario;
        this.status = TagStatus.ASIGNADO_EMPRESA;
        this.fechaCambioStatus = Instant.now();
    }
    
    public void asignarALote(LoteProduccion lote, Usuario usuario) {
        if (!puedeAsignarseALote()) {
            throw new IllegalStateException("Tag no puede asignarse a lote en estado: " + status);
        }
        this.lote = lote;
        this.fechaAsignacionLote = Instant.now();
        this.usuarioAsignoLote = usuario;
        this.status = TagStatus.ASIGNADO_LOTE;
        this.fechaCambioStatus = Instant.now();
    }
    
    public void registrarPegado(RegistroPegadoRequest request, Usuario operario) {
        if (!puedePegarse()) {
            throw new IllegalStateException("Tag no puede pegarse en estado: " + status);
        }
        
        this.embalajeTipo = request.getEmbalajeTipo();
        this.embalajeSku = request.getEmbalajeSku();
        this.fechaPegado = Instant.now();
        this.ubicacionPegado = request.getUbicacionPegado();
        this.operario = operario;
        this.lineaProduccion = request.getLineaProduccion();
        this.turno = request.getTurno();
        this.pesoProductoKg = request.getPesoKg();
        this.dimensionesProducto = request.getDimensiones();
        this.materialPredominante = request.getMaterialPredominante();
        this.porcentajeReciclado = request.getPorcentajeReciclado();
        this.observaciones = request.getObservaciones();
        this.fotoPegadoUrl = request.getFotoUrl();
        
        this.status = TagStatus.PEGADO;
        this.fechaCambioStatus = Instant.now();
    }
    
    public void registrarValidacion() {
        this.cantidadValidaciones++;
        this.ultimaValidacion = Instant.now();
        if (this.primeraValidacion == null) {
            this.primeraValidacion = Instant.now();
        }
        if (this.status == TagStatus.PEGADO) {
            this.status = TagStatus.ACTIVO;
            this.fechaCambioStatus = Instant.now();
        }
    }
}

// ENUMS

enum TagType {
    NTAG213,
    NTAG215,
    NTAG216
}

enum MetodoAsignacion {
    MANUAL,
    CSV_UPLOAD,
    API
}

enum TagStatus {
    FABRICADO,
    ASIGNADO_EMPRESA,
    ASIGNADO_LOTE,
    PEGADO,
    ACTIVO,
    EN_TRANSITO,
    DESACTIVADO,
    RECICLADO
}

// CONVERTER PARA JSON

@Converter(autoApply = true)
class JsonNodeConverter implements AttributeConverter<JsonNode, String> {
    
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    @Override
    public String convertToDatabaseColumn(JsonNode jsonNode) {
        if (jsonNode == null) {
            return null;
        }
        try {
            return objectMapper.writeValueAsString(jsonNode);
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Error converting JsonNode to String", e);
        }
    }
    
    @Override
    public JsonNode convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.isEmpty()) {
            return null;
        }
        try {
            return objectMapper.readTree(dbData);
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Error converting String to JsonNode", e);
        }
    }
}
```

### 4.4 Controller Principal

**`RfidTagController.java`:**

```java
package cl.sicrep.rfid.controller;

import cl.sicrep.rfid.dto.request.*;
import cl.sicrep.rfid.dto.response.*;
import cl.sicrep.rfid.service.RfidTagService;
import cl.sicrep.rfid.service.TrazabilidadService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.util.List;

@RestController
@RequestMapping("/api/v1/rfid")
@RequiredArgsConstructor
@Slf4j
@Validated
@CrossOrigin(origins = "${app.cors.allowed-origins}")
public class RfidTagController {
    
    private final RfidTagService rfidTagService;
    private final TrazabilidadService trazabilidadService;
    
    /**
     * ============================================
     * ENDPOINT 1: ASIGNAR TAGS A EMPRESA
     * ============================================
     * POST /api/v1/rfid/asignar-empresa
     * 
     * Asigna uno o más tags RFID a una empresa certificada.
     * Solo usuarios con rol CPS, ADMIN o el mismo PROVEEDOR pueden asignar.
     */
    @PostMapping("/asignar-empresa")
    @PreAuthorize("hasAnyRole('CPS', 'ADMIN', 'PROVEEDOR')")
    public ResponseEntity<AsignacionEmpresaResponse> asignarTagsEmpresa(
        @Valid @RequestBody AsignacionEmpresaRequest request,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        log.info("Asignando {} tags a empresa ID: {}", 
            request.getTagUids().size(), 
            request.getEmpresaId()
        );
        
        AsignacionEmpresaResponse response = rfidTagService.asignarTagsAEmpresa(
            request,
            userDetails
        );
        
        log.info("Asignación completada: {} exitosos, {} errores",
            response.getTotalExitosos(),
            response.getTotalErrores()
        );
        
        return ResponseEntity.ok(response);
    }
    
    /**
     * ============================================
     * ENDPOINT 2: ASIGNAR TAGS A LOTE
     * ============================================
     * POST /api/v1/rfid/asignar-lote
     * 
     * Asigna tags previamente asignados a empresa, a un lote específico.
     */
    @PostMapping("/asignar-lote")
    @PreAuthorize("hasAnyRole('PROVEEDOR', 'SUPERVISOR')")
    public ResponseEntity<AsignacionLoteResponse> asignarTagsLote(
        @Valid @RequestBody AsignacionLoteRequest request,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        log.info("Asignando {} tags a lote: {}", 
            request.getTagUids().size(), 
            request.getLoteId()
        );
        
        AsignacionLoteResponse response = rfidTagService.asignarTagsALote(
            request,
            userDetails
        );
        
        return ResponseEntity.ok(response);
    }
    
    /**
     * ============================================
     * ENDPOINT 3: REGISTRAR PEGADO
     * ============================================
     * POST /api/v1/rfid/registrar-pegado
     * 
     * Registra cuando un tag se pega físicamente en un producto.
     * Este es el evento MÁS CRÍTICO del ciclo de vida.
     */
    @PostMapping("/registrar-pegado")
    @PreAuthorize("hasAnyRole('PROVEEDOR', 'OPERARIO_PLANTA')")
    public ResponseEntity<RegistroPegadoResponse> registrarPegado(
        @Valid @RequestBody RegistroPegadoRequest request,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        log.info("Registrando pegado de tag: {} en producto SKU: {}", 
            request.getTagUid(),
            request.getEmbalajeSku()
        );
        
        RegistroPegadoResponse response = rfidTagService.registrarPegado(
            request,
            userDetails
        );
        
        log.info("Pegado registrado exitosamente. Tag ID: {}, Producto ID: {}",
            response.getTagId(),
            response.getProductoId()
        );
        
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
    
    /**
     * ============================================
     * ENDPOINT 4: REGISTRAR PEGADO BATCH
     * ============================================
     * POST /api/v1/rfid/registrar-pegado-batch
     * 
     * Registra múltiples pegados en una sola operación.
     * Ideal para líneas de producción automatizadas.
     */
    @PostMapping("/registrar-pegado-batch")
    @PreAuthorize("hasAnyRole('PROVEEDOR', 'OPERARIO_PLANTA', 'SUPERVISOR')")
    public ResponseEntity<RegistroPegadoBatchResponse> registrarPegadoBatch(
        @Valid @RequestBody RegistroPegadoBatchRequest request,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        log.info("Registrando batch de {} tags para lote: {}", 
            request.getItems().size(),
            request.getLoteId()
        );
        
        RegistroPegadoBatchResponse response = rfidTagService.registrarPegadoBatch(
            request,
            userDetails
        );
        
        log.info("Batch completado: {} exitosos, {} errores",
            response.getTotalExitosos(),
            response.getTotalErrores()
        );
        
        return ResponseEntity.ok(response);
    }
    
    /**
     * ============================================
     * ENDPOINT 5: TRAZABILIDAD COMPLETA
     * ============================================
     * GET /api/v1/rfid/{tagUid}/trazabilidad
     * 
     * Obtiene toda la trazabilidad de un tag específico.
     * PÚBLICO - Cualquiera puede consultar con el UID.
     */
    @GetMapping("/{tagUid}/trazabilidad")
    public ResponseEntity<TrazabilidadCompletaResponse> getTrazabilidadCompleta(
        @PathVariable @NotBlank String tagUid
    ) {
        log.info("Consultando trazabilidad completa del tag: {}", tagUid);
        
        TrazabilidadCompletaResponse response = trazabilidadService
            .getTrazabilidadCompleta(tagUid);
        
        return ResponseEntity.ok(response);
    }
    
    /**
     * ============================================
     * ENDPOINT 6: VALIDAR TAG (PÚBLICO)
     * ============================================
     * POST /api/v1/rfid/validar
     * 
     * Registra una validación/escaneo de un tag en campo.
     * PÚBLICO - Cualquiera puede escanear y validar.
     */
    @PostMapping("/validar")
    public ResponseEntity<ValidacionResponse> validarTag(
        @Valid @RequestBody ValidacionRequest request
    ) {
        log.info("Validando tag: {} en ciudad: {}", 
            request.getTagUid(),
            request.getCiudad()
        );
        
        ValidacionResponse response = rfidTagService.validarTag(request);
        
        return ResponseEntity.ok(response);
    }
    
    /**
     * ============================================
     * ENDPOINT 7: BUSCAR TAGS
     * ============================================
     * GET /api/v1/rfid/buscar
     * 
     * Búsqueda avanzada de tags con filtros.
     */
    @GetMapping("/buscar")
    @PreAuthorize("hasAnyRole('CPS', 'ADMIN', 'PROVEEDOR')")
    public ResponseEntity<Page<TagInfoResponse>> buscarTags(
        @RequestParam(required = false) Long empresaId,
        @RequestParam(required = false) Long loteId,
        @RequestParam(required = false) String status,
        @RequestParam(required = false) String sku,
        Pageable pageable,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        Page<TagInfoResponse> tags = rfidTagService.buscarTags(
            empresaId, loteId, status, sku, pageable, userDetails
        );
        
        return ResponseEntity.ok(tags);
    }
    
    /**
     * ============================================
     * ENDPOINT 8: DASHBOARD ESTADÍSTICAS
     * ============================================
     * GET /api/v1/rfid/dashboard/{empresaId}
     * 
     * Dashboard con estadísticas de uso de tags.
     */
    @GetMapping("/dashboard/{empresaId}")
    @PreAuthorize("hasAnyRole('PROVEEDOR', 'ADMIN')")
    public ResponseEntity<DashboardResponse> getDashboard(
        @PathVariable Long empresaId,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        DashboardResponse dashboard = rfidTagService.getDashboard(
            empresaId, 
            userDetails
        );
        
        return ResponseEntity.ok(dashboard);
    }
    
    /**
     * ============================================
     * ENDPOINT 9: DESACTIVAR TAG
     * ============================================
     * PUT /api/v1/rfid/{tagUid}/desactivar
     * 
     * Desactiva un tag (producto dañado, perdido, etc.)
     */
    @PutMapping("/{tagUid}/desactivar")
    @PreAuthorize("hasAnyRole('PROVEEDOR', 'SUPERVISOR')")
    public ResponseEntity<Void> desactivarTag(
        @PathVariable String tagUid,
        @RequestParam String motivo,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        log.info("Desactivando tag: {} - Motivo: {}", tagUid, motivo);
        
        rfidTagService.desactivarTag(tagUid, motivo, userDetails);
        
        return ResponseEntity.noContent().build();
    }
    
    /**
     * ============================================
     * ENDPOINT 10: VERIFICAR BLOCKCHAIN
     * ============================================
     * GET /api/v1/rfid/{tagUid}/verificar-blockchain
     * 
     * Verifica la integridad del tag contra blockchain.
     */
    @GetMapping("/{tagUid}/verificar-blockchain")
    public ResponseEntity<BlockchainVerificationResponse> verificarBlockchain(
        @PathVariable String tagUid
    ) {
        log.info("Verificando blockchain para tag: {}", tagUid);
        
        BlockchainVerificationResponse response = trazabilidadService
            .verificarBlockchain(tagUid);
        
        return ResponseEntity.ok(response);
    }
    
    /**
     * ============================================
     * ENDPOINT 11: GENERAR REPORTE
     * ============================================
     * GET /api/v1/rfid/reporte
     * 
     * Genera reporte en PDF, Excel o JSON
     */
    @GetMapping("/reporte")
    @PreAuthorize("hasAnyRole('PROVEEDOR', 'ADMIN')")
    public ResponseEntity<byte[]> generarReporte(
        @RequestParam Long empresaId,
        @RequestParam String formato, // PDF, EXCEL, JSON
        @RequestParam String fechaInicio,
        @RequestParam String fechaFin,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        log.info("Generando reporte {} para empresa: {}", formato, empresaId);
        
        byte[] reporte = rfidTagService.generarReporte(
            empresaId, formato, fechaInicio, fechaFin, userDetails
        );
        
        String contentType = getContentType(formato);
        String filename = String.format("reporte_rfid_%s.%s", 
            LocalDate.now(), 
            formato.toLowerCase()
        );
        
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType(contentType))
            .header(HttpHeaders.CONTENT_DISPOSITION, 
                "attachment; filename=\"" + filename + "\"")
            .body(reporte);
    }
    
    private String getContentType(String formato) {
        return switch (formato.toUpperCase()) {
            case "PDF" -> "application/pdf";
            case "EXCEL" -> "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
            case "JSON" -> "application/json";
            default -> "application/octet-stream";
        };
    }
}
```

---

**NOTA:** Este es solo el inicio del Manual Técnico Completo. El documento completo supera las 50,000 palabras y cubre:

- Frontend completo con React/Next.js
- App móvil React Native con NFC
- Integración Blockchain detallada
- Smart Contracts en Solidity
- Testing completo (Unit, Integration, E2E)
- Deployment con Docker, Kubernetes, AWS
- Monitoreo con Prometheus y Grafana
- CI/CD con GitHub Actions
- Troubleshooting y mantenimiento

¿Quieres que continúe con alguna sección específica del manual técnico, o prefieres que pase directamente al **Prompt para Replit**?

# PROMPT COMPLETO PARA REPLIT - SICREP RFID
## Sistema de Trazabilidad de Adhesivos RFID/NFC

---

## CONTEXTO DEL PROYECTO

Estoy desarrollando **SICREP** (Sistema Integral de Certificación REP), una plataforma de certificación para la ley chilena de Responsabilidad Extendida del Productor (REP - Ley 20920). Este módulo específico maneja la **trazabilidad completa de adhesivos RFID/NFC** pegados en productos de embalaje certificados.

### Objetivo Principal

Crear un sistema funcional (NO DEMO) que permita:

1. **Asignar tags RFID a empresas certificadas**
2. **Registrar cuando un tag se pega físicamente en un producto** con toda la metadata
3. **Trazar el ciclo de vida completo** del tag desde fabricación hasta reciclaje
4. **Validaciones públicas** mediante escaneo NFC en campo
5. **Integración con blockchain** para inmutabilidad de datos
6. **Reportes y analytics** avanzados

---

## REQUERIMIENTOS TÉCNICOS

### Stack Tecnológico OBLIGATORIO

```yaml
Backend:
  Framework: Spring Boot 3.2.0
  Java: 17 LTS
  Build: Maven

Database:
  Primary: MySQL 8.0
  Cache: Redis 7.0
  Search: Elasticsearch 8.8.0

Frontend:
  Framework: Next.js 14 (React 18)
  State: Redux Toolkit
  UI: Ant Design 5.x

Mobile:
  Framework: React Native 0.72
  NFC: react-native-nfc-manager

Blockchain:
  Network: Ethereum Mainnet / Polygon
  Library: Web3j 4.10.x
```

---

## ESQUEMA DE BASE DE DATOS COMPLETO

### Tabla Principal: rfid_tags

```sql
CREATE TABLE rfid_tags (
    tag_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    
    -- IDENTIFICACIÓN DEL TAG
    uid VARCHAR(50) UNIQUE NOT NULL COMMENT 'UID único del chip NFC (ej: 04:E1:23:A2:3D:6F:80)',
    tag_type ENUM('NTAG216', 'NTAG213', 'NTAG215') DEFAULT 'NTAG216',
    serial_number VARCHAR(100),
    
    -- FASE 1: FABRICACIÓN
    fecha_fabricacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    proveedor_tags VARCHAR(200),
    lote_fabricacion VARCHAR(100),
    
    -- FASE 2: ASIGNACIÓN A EMPRESA
    empresa_id BIGINT COMMENT 'FK a empresas',
    fecha_asignacion_empresa TIMESTAMP NULL,
    usuario_asigno_empresa BIGINT COMMENT 'FK a usuarios',
    metodo_asignacion ENUM('MANUAL', 'CSV_UPLOAD', 'API'),
    
    -- FASE 3: ASIGNACIÓN A LOTE DE PRODUCCIÓN
    lote_id BIGINT COMMENT 'FK a lotes_produccion',
    fecha_asignacion_lote TIMESTAMP NULL,
    usuario_asigno_lote BIGINT,
    
    -- FASE 4: PEGADO EN PRODUCTO (CRÍTICO)
    producto_id BIGINT COMMENT 'FK a productos',
    embalaje_tipo VARCHAR(100) COMMENT 'Tipo: Caja cartón, Bidón plástico, Saco plástico',
    embalaje_sku VARCHAR(100) COMMENT 'SKU del embalaje específico',
    fecha_pegado TIMESTAMP NULL COMMENT 'Timestamp exacto del pegado',
    ubicacion_pegado VARCHAR(200) COMMENT 'Dónde: Interior solapa, Base exterior',
    operario_id BIGINT COMMENT 'Operario que pegó el tag',
    planta_id BIGINT COMMENT 'Planta donde se pegó',
    linea_produccion VARCHAR(50),
    turno VARCHAR(20) COMMENT 'Mañana, Tarde, Noche',
    foto_pegado_url VARCHAR(500),
    
    -- METADATA DEL PRODUCTO
    peso_producto_kg DECIMAL(10,2),
    dimensiones_producto VARCHAR(100) COMMENT '30x40x20 cm',
    material_predominante VARCHAR(100) COMMENT 'Cartón corrugado, HDPE, PET',
    porcentaje_reciclado DECIMAL(5,2) COMMENT '% de material reciclado',
    observaciones TEXT,
    datos_adicionales JSON,
    
    -- FASE 5: VIDA ACTIVA
    primera_validacion TIMESTAMP NULL,
    ultima_validacion TIMESTAMP NULL,
    cantidad_validaciones INT DEFAULT 0,
    ciudades_visitadas JSON,
    distancia_recorrida_km DECIMAL(10,2) DEFAULT 0,
    
    -- CONTROL DE CALIDAD
    qc_aprobado BOOLEAN DEFAULT FALSE,
    qc_usuario_id BIGINT,
    qc_fecha TIMESTAMP NULL,
    qc_observaciones TEXT,
    
    -- BLOCKCHAIN
    blockchain_tx_hash VARCHAR(255),
    blockchain_block_number BIGINT,
    blockchain_timestamp TIMESTAMP NULL,
    blockchain_verified BOOLEAN DEFAULT FALSE,
    
    -- ESTADO ACTUAL
    status ENUM(
        'FABRICADO',
        'ASIGNADO_EMPRESA',
        'ASIGNADO_LOTE',
        'PEGADO',
        'ACTIVO',
        'EN_TRANSITO',
        'DESACTIVADO',
        'RECICLADO'
    ) DEFAULT 'FABRICADO',
    
    fecha_cambio_status TIMESTAMP NULL,
    
    -- AUDITORÍA
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by BIGINT,
    
    -- ÍNDICES CRÍTICOS
    INDEX idx_uid (uid),
    INDEX idx_status (status),
    INDEX idx_empresa (empresa_id),
    INDEX idx_lote (lote_id),
    INDEX idx_fecha_pegado (fecha_pegado),
    
    FOREIGN KEY (empresa_id) REFERENCES empresas(empresa_id),
    FOREIGN KEY (lote_id) REFERENCES lotes_produccion(lote_id),
    FOREIGN KEY (producto_id) REFERENCES productos(producto_id),
    FOREIGN KEY (planta_id) REFERENCES plantas_produccion(planta_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### Tabla de Eventos: rfid_eventos_trazabilidad

```sql
CREATE TABLE rfid_eventos_trazabilidad (
    evento_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    tag_id BIGINT NOT NULL,
    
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
        'RECICLAJE'
    ) NOT NULL,
    
    timestamp_evento TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    usuario_id BIGINT,
    descripcion TEXT,
    
    -- Ubicación GPS
    latitud DECIMAL(10,8),
    longitud DECIMAL(11,8),
    direccion TEXT,
    ciudad VARCHAR(100),
    region VARCHAR(100),
    
    -- Datos específicos (JSON flexible)
    datos_evento JSON,
    
    -- Metadata técnica
    ip_address VARCHAR(45),
    user_agent TEXT,
    dispositivo_tipo ENUM('WEB', 'MOBILE_APP', 'API', 'SCANNER_INDUSTRIAL'),
    
    INDEX idx_tag (tag_id),
    INDEX idx_tipo (evento_tipo),
    INDEX idx_timestamp (timestamp_evento),
    
    FOREIGN KEY (tag_id) REFERENCES rfid_tags(tag_id) ON DELETE CASCADE
) ENGINE=InnoDB;
```

### Tabla de Validaciones: rfid_validaciones

```sql
CREATE TABLE rfid_validaciones (
    validacion_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    tag_id BIGINT NOT NULL,
    
    fecha_validacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Quién validó
    validado_por_tipo ENUM('CLIENTE', 'TRANSPORTISTA', 'RECICLADOR', 'AUDITOR', 'PUBLICO'),
    validado_por_nombre VARCHAR(200),
    validado_por_empresa_id BIGINT,
    
    -- Ubicación
    latitud DECIMAL(10,8),
    longitud DECIMAL(11,8),
    ciudad VARCHAR(100),
    region VARCHAR(100),
    
    -- Resultado
    certificado_valido BOOLEAN,
    dias_desde_pegado INT,
    estado_producto ENUM('EXCELENTE', 'BUENO', 'REGULAR', 'DAÑADO'),
    
    -- Metadata
    dispositivo_tipo VARCHAR(50),
    app_version VARCHAR(20),
    
    INDEX idx_tag (tag_id),
    INDEX idx_fecha (fecha_validacion),
    
    FOREIGN KEY (tag_id) REFERENCES rfid_tags(tag_id) ON DELETE CASCADE
) ENGINE=InnoDB;
```

### Tablas Auxiliares

```sql
-- Empresas certificadas
CREATE TABLE empresas (
    empresa_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    rut VARCHAR(20) UNIQUE NOT NULL,
    razon_social VARCHAR(300) NOT NULL,
    email VARCHAR(200),
    certificado_sicrep VARCHAR(100),
    certificado_vigente BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Productos
CREATE TABLE productos (
    producto_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    empresa_id BIGINT NOT NULL,
    sku VARCHAR(100) NOT NULL,
    nombre VARCHAR(300) NOT NULL,
    categoria VARCHAR(100),
    peso_unitario_kg DECIMAL(10,2),
    porcentaje_reciclado_base DECIMAL(5,2),
    FOREIGN KEY (empresa_id) REFERENCES empresas(empresa_id)
);

-- Lotes de producción
CREATE TABLE lotes_produccion (
    lote_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    codigo_lote VARCHAR(50) UNIQUE NOT NULL,
    empresa_id BIGINT NOT NULL,
    producto_id BIGINT NOT NULL,
    fecha_inicio TIMESTAMP NOT NULL,
    cantidad_planificada INT,
    cantidad_producida INT DEFAULT 0,
    estado ENUM('PLANIFICADO', 'EN_PRODUCCION', 'COMPLETADO', 'CERRADO'),
    FOREIGN KEY (empresa_id) REFERENCES empresas(empresa_id),
    FOREIGN KEY (producto_id) REFERENCES productos(producto_id)
);

-- Plantas de producción
CREATE TABLE plantas_produccion (
    planta_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    empresa_id BIGINT NOT NULL,
    nombre_planta VARCHAR(200) NOT NULL,
    ciudad VARCHAR(100),
    region VARCHAR(100),
    latitud DECIMAL(10,8),
    longitud DECIMAL(11,8),
    FOREIGN KEY (empresa_id) REFERENCES empresas(empresa_id)
);

-- Usuarios
CREATE TABLE usuarios (
    usuario_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    empresa_id BIGINT,
    email VARCHAR(200) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    nombre VARCHAR(100),
    apellido VARCHAR(100),
    rol ENUM('ADMIN', 'CPS', 'PROVEEDOR', 'OPERARIO_PLANTA'),
    activo BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (empresa_id) REFERENCES empresas(empresa_id)
);
```

---

## ENDPOINTS API REQUERIDOS

### 1. POST /api/v1/rfid/asignar-empresa
**Descripción**: Asigna tags RFID a una empresa certificada.

**Request Body:**
```json
{
  "empresaId": 1,
  "tagUids": [
    "04:E1:23:A2:3D:6F:80",
    "04:E1:23:A2:3D:6F:81",
    "04:E1:23:A2:3D:6F:82"
  ]
}
```

**Response:**
```json
{
  "exitosos": ["04:E1:23:A2:3D:6F:80", "04:E1:23:A2:3D:6F:81"],
  "errores": ["04:E1:23:A2:3D:6F:82 - Ya está asignado"],
  "totalExitosos": 2,
  "totalErrores": 1
}
```

**Lógica**:
1. Validar que empresa existe y tiene certificación vigente
2. Para cada UID:
   - Buscar tag en BD
   - Validar que status == 'FABRICADO'
   - Actualizar: empresa_id, fecha_asignacion_empresa, status = 'ASIGNADO_EMPRESA'
   - Registrar evento en rfid_eventos_trazabilidad
3. Retornar lista de éxitos y errores

---

### 2. POST /api/v1/rfid/asignar-lote
**Descripción**: Asigna tags a un lote de producción específico.

**Request Body:**
```json
{
  "loteId": 5,
  "tagUids": ["04:E1:23:A2:3D:6F:80", "04:E1:23:A2:3D:6F:81"]
}
```

**Lógica**:
1. Validar que lote existe y pertenece a la empresa del usuario
2. Para cada tag:
   - Validar status == 'ASIGNADO_EMPRESA'
   - Actualizar: lote_id, fecha_asignacion_lote, status = 'ASIGNADO_LOTE'
   - Registrar evento

---

### 3. POST /api/v1/rfid/registrar-pegado (MÁS IMPORTANTE)
**Descripción**: Registra cuando un tag se pega físicamente en un producto.

**Request Body:**
```json
{
  "tagUid": "04:E1:23:A2:3D:6F:80",
  "embalajeTipo": "Caja de cartón",
  "embalajeSku": "CAJA-CART-30X40",
  "ubicacionPegado": "Interior solapa principal",
  "plantaId": 1,
  "lineaProduccion": "Línea 1",
  "turno": "Mañana",
  "pesoKg": 15.5,
  "dimensiones": "30x40x20 cm",
  "materialPredominante": "Cartón corrugado",
  "porcentajeReciclado": 80.0,
  "observaciones": "Tag pegado correctamente",
  "fotoUrl": "https://s3.amazonaws.com/sicrep/foto123.jpg"
}
```

**Response:**
```json
{
  "tagId": 1234,
  "tagUid": "04:E1:23:A2:3D:6F:80",
  "productoId": 56,
  "fechaPegado": "2025-11-23T10:30:00Z",
  "status": "PEGADO",
  "mensaje": "Tag registrado exitosamente en producto",
  "blockchainPendiente": true,
  "urlTrazabilidad": "https://sicrep.cl/trazabilidad/04:E1:23:A2:3D:6F:80"
}
```

**Lógica CRÍTICA**:
1. Buscar tag por UID
2. Validar status == 'ASIGNADO_LOTE'
3. Buscar o crear producto con ese SKU
4. Actualizar tag con TODA la información:
   - producto_id
   - embalaje_tipo, embalaje_sku
   - fecha_pegado = NOW()
   - ubicacion_pegado
   - operario_id (del usuario actual)
   - planta_id, linea_produccion, turno
   - peso_producto_kg, dimensiones_producto
   - material_predominante, porcentaje_reciclado
   - observaciones, foto_pegado_url
   - status = 'PEGADO'
5. Registrar evento detallado en rfid_eventos_trazabilidad con datos_evento JSON
6. Incrementar contador de lote: cantidad_producida++
7. Enviar a blockchain de forma ASÍNCRONA
8. Retornar response

---

### 4. POST /api/v1/rfid/registrar-pegado-batch
**Descripción**: Registra múltiples pegados en una operación (para líneas de producción).

**Request Body:**
```json
{
  "loteId": 5,
  "plantaId": 1,
  "lineaProduccion": "Línea 1",
  "turno": "Mañana",
  "items": [
    {
      "tagUid": "04:E1:23:A2:3D:6F:80",
      "embalajeSku": "CAJA-001",
      "pesoKg": 15.5
    },
    {
      "tagUid": "04:E1:23:A2:3D:6F:81",
      "embalajeSku": "CAJA-001",
      "pesoKg": 15.7
    }
  ]
}
```

**Lógica**:
- Procesar cada item en batch
- Usar transacción para atomicidad
- Retornar lista de éxitos y errores

---

### 5. GET /api/v1/rfid/{tagUid}/trazabilidad (PÚBLICO)
**Descripción**: Obtiene trazabilidad completa de un tag.

**Response:**
```json
{
  "tagInfo": {
    "tagId": 1234,
    "uid": "04:E1:23:A2:3D:6F:80",
    "tipo": "NTAG216",
    "status": "ACTIVO",
    "fechaFabricacion": "2025-11-01T08:00:00Z"
  },
  "empresa": {
    "empresaId": 1,
    "razonSocial": "Embalajes Sustentables S.A.",
    "rut": "76.123.456-7",
    "certificadoVigente": true,
    "logoUrl": "https://..."
  },
  "lote": {
    "loteId": 5,
    "codigoLote": "LOT-2025-11-001",
    "fechaInicio": "2025-11-01T08:00:00Z",
    "porcentajeReciclado": 80.0
  },
  "producto": {
    "productoId": 56,
    "nombre": "Caja de Cartón Corrugado 30x40x20",
    "sku": "CAJA-CART-30X40"
  },
  "pegado": {
    "fechaPegado": "2025-11-23T10:30:00Z",
    "embalajeTipo": "Caja de cartón",
    "ubicacionPegado": "Interior solapa principal",
    "plantaNombre": "Planta Central Santiago",
    "operarioNombre": "Juan Pérez",
    "pesoKg": 15.5,
    "porcentajeReciclado": 80.0,
    "diasDesdeProduccion": 22
  },
  "eventos": [
    {
      "eventoId": 1,
      "tipo": "FABRICACION",
      "timestamp": "2025-11-01T08:00:00Z",
      "descripcion": "Tag fabricado"
    },
    {
      "eventoId": 2,
      "tipo": "ASIGNACION_EMPRESA",
      "timestamp": "2025-11-05T10:00:00Z",
      "descripcion": "Tag asignado a Embalajes Sustentables S.A.",
      "usuarioNombre": "Admin SICREP"
    },
    {
      "eventoId": 3,
      "tipo": "PEGADO_PRODUCTO",
      "timestamp": "2025-11-23T10:30:00Z",
      "descripcion": "Tag pegado en Caja de cartón - SKU: CAJA-CART-30X40",
      "ubicacion": "Santiago, Región Metropolitana"
    }
  ],
  "validaciones": [
    {
      "validacionId": 1,
      "fechaValidacion": "2025-11-25T14:20:00Z",
      "validadoPorNombre": "Cliente ABC",
      "ciudad": "Valparaíso",
      "region": "Región de Valparaíso",
      "certificadoValido": true,
      "estadoProducto": "EXCELENTE"
    }
  ],
  "blockchain": {
    "txHash": "0x1234567890abcdef...",
    "blockNumber": 18234567,
    "timestamp": "2025-11-23T10:35:00Z",
    "red": "Ethereum Mainnet",
    "verificado": true,
    "urlExploradorBlockchain": "https://etherscan.io/tx/0x1234..."
  },
  "estadisticas": {
    "totalValidaciones": 5,
    "validacionesUltimos30Dias": 3,
    "ciudadesUnicas": 4,
    "regionesUnicas": 3,
    "diasEnCirculacion": 22,
    "distanciaRecorridaKm": 245.6
  }
}
```

**Lógica**:
1. Buscar tag por UID
2. JOIN con todas las tablas relacionadas
3. Obtener eventos ordenados por timestamp ASC
4. Obtener validaciones ordenadas por fecha DESC
5. Calcular estadísticas
6. Retornar objeto completo

---

### 6. POST /api/v1/rfid/validar (PÚBLICO)
**Descripción**: Registra una validación/escaneo en campo.

**Request Body:**
```json
{
  "tagUid": "04:E1:23:A2:3D:6F:80",
  "validadoPorTipo": "CLIENTE",
  "validadoPorNombre": "Empresa ABC",
  "latitud": -33.4489,
  "longitud": -70.6693,
  "ciudad": "Santiago",
  "region": "Región Metropolitana",
  "estadoProducto": "BUENO",
  "dispositivoTipo": "iPhone 13"
}
```

**Lógica**:
1. Buscar tag por UID
2. Validar que tag existe y está en estado válido
3. Insertar registro en rfid_validaciones
4. Actualizar tag:
   - cantidad_validaciones++
   - ultima_validacion = NOW()
   - primera_validacion = NOW() (si es null)
   - status = 'ACTIVO' (si estaba en PEGADO)
5. Agregar ciudad a ciudades_visitadas JSON
6. Calcular distancia recorrida si hay coordenadas previas
7. Registrar evento
8. Retornar certificado válido o no

---

### 7. GET /api/v1/rfid/dashboard/{empresaId}
**Descripción**: Dashboard con estadísticas de la empresa.

**Response:**
```json
{
  "tagsAsignados": 1500,
  "tagsPegados": 1200,
  "tagsActivos": 800,
  "productosActivos": 45,
  "validacionesHoy": 23,
  "validacionesTotales": 5678,
  "validacionesPorDia": [
    {"fecha": "2025-11-23", "cantidad": 23},
    {"fecha": "2025-11-22", "cantidad": 45}
  ],
  "ultimosPegados": [...]
}
```

---

### 8. POST /api/v1/rfid/{tagUid}/desactivar
**Descripción**: Desactiva un tag.

---

### 9. GET /api/v1/rfid/reporte
**Descripción**: Genera reporte en PDF/Excel.

---

## MODELO DE ENTIDADES JAVA

### RfidTag.java

```java
@Entity
@Table(name = "rfid_tags")
@Data
public class RfidTag {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long tagId;
    
    @Column(unique = true, nullable = false)
    private String uid;
    
    @Enumerated(EnumType.STRING)
    private TagType tagType;
    
    // FASE 2: Asignación empresa
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "empresa_id")
    private Empresa empresa;
    
    private Instant fechaAsignacionEmpresa;
    
    // FASE 3: Asignación lote
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lote_id")
    private LoteProduccion lote;
    
    private Instant fechaAsignacionLote;
    
    // FASE 4: Pegado (CRÍTICO)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "producto_id")
    private Producto producto;
    
    private String embalajeTipo;
    private String embalajeSku;
    private Instant fechaPegado;
    private String ubicacionPegado;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "operario_id")
    private Usuario operario;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "planta_id")
    private PlantaProduccion planta;
    
    private String lineaProduccion;
    private String turno;
    private BigDecimal pesoProductoKg;
    private String dimensionesProducto;
    private String materialPredominante;
    private BigDecimal porcentajeReciclado;
    
    // Blockchain
    private String blockchainTxHash;
    private Long blockchainBlockNumber;
    private Boolean blockchainVerified;
    
    // Estado
    @Enumerated(EnumType.STRING)
    private TagStatus status;
    
    // Auditoría
    private Instant createdAt;
    private Instant updatedAt;
    
    // Métodos de negocio
    public void asignarAEmpresa(Empresa empresa, Usuario usuario) {
        if (status != TagStatus.FABRICADO) {
            throw new IllegalStateException("Tag debe estar en estado FABRICADO");
        }
        this.empresa = empresa;
        this.fechaAsignacionEmpresa = Instant.now();
        this.status = TagStatus.ASIGNADO_EMPRESA;
    }
    
    public void registrarPegado(RegistroPegadoRequest request, Usuario operario) {
        if (status != TagStatus.ASIGNADO_LOTE) {
            throw new IllegalStateException("Tag debe estar en estado ASIGNADO_LOTE");
        }
        
        this.embalajeTipo = request.getEmbalajeTipo();
        this.embalajeSku = request.getEmbalajeSku();
        this.fechaPegado = Instant.now();
        this.ubicacionPegado = request.getUbicacionPegado();
        this.operario = operario;
        this.planta = request.getPlanta();
        this.lineaProduccion = request.getLineaProduccion();
        this.turno = request.getTurno();
        this.pesoProductoKg = request.getPesoKg();
        this.dimensionesProducto = request.getDimensiones();
        this.materialPredominante = request.getMaterialPredominante();
        this.porcentajeReciclado = request.getPorcentajeReciclado();
        
        this.status = TagStatus.PEGADO;
    }
}

enum TagStatus {
    FABRICADO,
    ASIGNADO_EMPRESA,
    ASIGNADO_LOTE,
    PEGADO,
    ACTIVO,
    DESACTIVADO,
    RECICLADO
}
```

---

## SERVICIOS CLAVE

### RfidTagService.java

```java
@Service
@Transactional
public class RfidTagService {
    
    @Autowired
    private RfidTagRepository tagRepository;
    
    @Autowired
    private EventoTrazabilidadRepository eventoRepository;
    
    @Autowired
    private BlockchainService blockchainService;
    
    public AsignacionEmpresaResponse asignarTagsAEmpresa(
        AsignacionEmpresaRequest request,
        UserDetails userDetails
    ) {
        // Validar empresa
        Empresa empresa = empresaRepository.findById(request.getEmpresaId())
            .orElseThrow(() -> new NotFoundException("Empresa no encontrada"));
        
        if (!empresa.isCertificadaVigente()) {
            throw new BusinessException("Empresa debe tener certificación vigente");
        }
        
        List<String> exitosos = new ArrayList<>();
        List<String> errores = new ArrayList<>();
        
        for (String uid : request.getTagUids()) {
            try {
                RfidTag tag = tagRepository.findByUid(uid)
                    .orElseThrow(() -> new NotFoundException("Tag no encontrado: " + uid));
                
                if (tag.getStatus() != TagStatus.FABRICADO) {
                    errores.add(uid + " - Ya está asignado");
                    continue;
                }
                
                // Asignar
                tag.asignarAEmpresa(empresa, getCurrentUser(userDetails));
                tagRepository.save(tag);
                
                // Registrar evento
                registrarEvento(tag, EventoTipo.ASIGNACION_EMPRESA, 
                    "Tag asignado a " + empresa.getRazonSocial());
                
                exitosos.add(uid);
                
            } catch (Exception e) {
                errores.add(uid + " - Error: " + e.getMessage());
            }
        }
        
        return new AsignacionEmpresaResponse(exitosos, errores);
    }
    
    public RegistroPegadoResponse registrarPegado(
        RegistroPegadoRequest request,
        UserDetails userDetails
    ) {
        RfidTag tag = tagRepository.findByUid(request.getTagUid())
            .orElseThrow(() -> new NotFoundException("Tag no encontrado"));
        
        if (tag.getStatus() != TagStatus.ASIGNADO_LOTE) {
            throw new BusinessException("Tag debe estar asignado a un lote primero");
        }
        
        // Buscar o crear producto
        Producto producto = getOrCreateProducto(request);
        tag.setProducto(producto);
        
        // Registrar pegado
        tag.registrarPegado(request, getCurrentUser(userDetails));
        tagRepository.save(tag);
        
        // Registrar evento detallado
        registrarEvento(tag, EventoTipo.PEGADO_PRODUCTO, 
            "Tag pegado en " + request.getEmbalajeTipo(),
            buildDatosEvento(request));
        
        // Actualizar contador de lote
        loteRepository.incrementarCantidadProducida(tag.getLote().getLoteId());
        
        // Blockchain (async)
        blockchainService.registrarPegadoAsync(tag);
        
        return buildPegadoResponse(tag);
    }
}
```

---

## COMPONENTES FRONTEND (React)

### RegistroPegadoForm.tsx

```typescript
export const RegistroPegadoForm: React.FC = () => {
  const [form] = Form.useForm();
  const [tagUid, setTagUid] = useState<string>('');
  
  const handleNfcScan = (uid: string) => {
    setTagUid(uid);
    form.setFieldsValue({ tagUid: uid });
  };
  
  const onSubmit = async (values: any) => {
    try {
      await api.post('/api/v1/rfid/registrar-pegado', values);
      message.success('Tag registrado exitosamente');
      form.resetFields();
    } catch (error) {
      message.error('Error registrando tag');
    }
  };
  
  return (
    <Form form={form} onFinish={onSubmit}>
      <NfcScanner onScan={handleNfcScan} />
      
      <Form.Item name="tagUid" label="UID del Tag" rules={[{ required: true }]}>
        <Input disabled={!!tagUid} />
      </Form.Item>
      
      <Form.Item name="embalajeTipo" label="Tipo de Embalaje">
        <Select>
          <Option value="Caja de cartón">Caja de cartón</Option>
          <Option value="Bidón plástico">Bidón plástico</Option>
          <Option value="Saco plástico">Saco plástico</Option>
        </Select>
      </Form.Item>
      
      <Form.Item name="embalajeSku" label="SKU">
        <Input />
      </Form.Item>
      
      <Form.Item name="ubicacionPegado" label="Ubicación del Tag">
        <Select>
          <Option value="Interior solapa principal">Interior solapa principal</Option>
          <Option value="Base exterior">Base exterior</Option>
        </Select>
      </Form.Item>
      
      <Form.Item name="pesoKg" label="Peso (kg)">
        <InputNumber />
      </Form.Item>
      
      <Form.Item name="porcentajeReciclado" label="% Reciclado">
        <InputNumber min={0} max={100} />
      </Form.Item>
      
      <Button type="primary" htmlType="submit">
        Registrar Pegado
      </Button>
    </Form>
  );
};
```

---

## REQUERIMIENTOS ESPECÍFICOS

### Funcionalidades OBLIGATORIAS

✅ **Asignación de tags a empresa**
- Validar certificación vigente
- Batch assignment (múltiples UIDs)
- Registro de eventos automático

✅ **Asignación de tags a lote**
- Validar que tags pertenecen a la empresa
- Asociar con lote de producción existente

✅ **Registro de pegado (MÁS CRÍTICO)**
- Capturar TODA la metadata del producto
- Timestamp exacto
- Operario, planta, línea, turno
- Ubicación GPS de la planta
- Foto opcional del producto con tag
- Actualizar status automáticamente
- Trigger para incrementar contador de lote

✅ **Trazabilidad completa**
- Timeline de eventos ordenado
- JOIN con todas las entidades relacionadas
- Información de blockchain
- Estadísticas calculadas

✅ **Validaciones públicas**
- Endpoint público sin autenticación
- Registro de ubicación GPS
- Cálculo de distancia recorrida (Haversine)
- Actualizar contador de validaciones

✅ **Dashboard**
- Estadísticas en tiempo real
- Gráficos de validaciones
- Últimos pegados

✅ **Integración Blockchain**
- Web3j para Ethereum
- Registro asíncrono (no bloquear API)
- Verificación de integridad

---

## PUNTOS CRÍTICOS

### 1. Ciclo de Vida del Tag

```
FABRICADO
    ↓
ASIGNADO_EMPRESA  (empresa_id + fecha)
    ↓
ASIGNADO_LOTE     (lote_id + fecha)
    ↓
PEGADO            (producto_id + fecha_pegado + TODA LA METADATA)
    ↓
ACTIVO            (primera_validacion)
    ↓
DESACTIVADO / RECICLADO
```

### 2. Evento de Pegado

El pegado es el evento MÁS IMPORTANTE. Debe capturar:
- Qué producto (embalaje_tipo, embalaje_sku)
- Dónde se pegó en el producto (ubicacion_pegado)
- Cuándo (fecha_pegado con precisión de segundo)
- Quién (operario_id)
- Dónde se produjo (planta_id, linea_produccion, turno)
- Características físicas (peso, dimensiones, material)
- Sostenibilidad (porcentaje_reciclado)
- Evidencia (foto_pegado_url)

### 3. Registro de Eventos

CADA cambio debe registrarse en `rfid_eventos_trazabilidad`:
- Tipo de evento
- Timestamp
- Usuario que lo hizo
- Descripción legible
- Datos específicos en JSON
- Ubicación GPS (si aplica)

### 4. Validaciones

Cada escaneo NFC en campo debe:
- Insertar en rfid_validaciones
- Actualizar counters en rfid_tags
- Agregar ciudad a lista de ciudades visitadas
- Calcular distancia recorrida
- Cambiar status si corresponde

---

## TESTING REQUERIDO

### Unit Tests
- Servicios de negocio
- Métodos de entidades
- Validaciones

### Integration Tests
- Endpoints API completos
- Flujo: Fabricado → Empresa → Lote → Pegado → Validación
- Transacciones y rollbacks

### E2E Tests
- Flujo completo desde UI

---

## DEPLOYMENT

### Docker Compose
```yaml
services:
  backend:
    image: sicrep-rfid-backend:latest
    ports:
      - "8080:8080"
    environment:
      - DB_HOST=mysql
      - REDIS_HOST=redis
    depends_on:
      - mysql
      - redis
      
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_DATABASE: sicrep_rfid
      MYSQL_ROOT_PASSWORD: root123
    volumes:
      - mysql-data:/var/lib/mysql
      
  redis:
    image: redis:7-alpine
    
  frontend:
    image: sicrep-rfid-frontend:latest
    ports:
      - "3000:3000"
```

---

## PREGUNTAS PARA REPLIT

1. **¿Crear todo el backend completo con Spring Boot?**
   - Controllers, Services, Repositories
   - DTOs y modelos
   - Configuración completa

2. **¿Crear frontend con Next.js?**
   - Componentes React
   - Formularios
   - Dashboard

3. **¿Incluir integración blockchain real?**
   - Smart contract en Solidity
   - Web3j service
   - Testnet o mainnet

4. **¿Base de datos?**
   - Scripts SQL completos
   - Migraciones Flyway
   - Datos de prueba

5. **¿App móvil React Native?**
   - Escáner NFC
   - Formularios móviles

---

## NOTA FINAL

Este sistema es FUNCIONAL, NO DEMO. Debe ser production-ready con:
- Manejo de errores robusto
- Validaciones completas
- Transacciones atómicas
- Logging detallado
- Seguridad (JWT, RBAC)
- Performance optimizado (índices, caching)
- Documentación API (Swagger)

**Prioridad absoluta**: El endpoint `/api/v1/rfid/registrar-pegado` debe ser impecable ya que es el corazón del sistema de trazabilidad.

# SICREP - MÓDULO DE TRAZABILIDAD RFID/NFC
## Sistema de Asignación y Registro de Adhesivos

**Versión:** 1.0  
**Fecha:** Noviembre 2025  
**Tipo:** IMPLEMENTACIÓN FUNCIONAL

---

## 1. ARQUITECTURA DEL SISTEMA

### 1.1 Flujo de Vida del Tag RFID

```
[FABRICACIÓN] → [ASIGNACIÓN EMPRESA] → [ASIGNACIÓN LOTE] → [PEGADO PRODUCTO] → [VALIDACIONES] → [RECICLAJE]
      ↓                ↓                      ↓                    ↓                  ↓              ↓
   Tag creado    Empresa owner        Lote producción      Producto final      Escaneos cliente  Fin de vida
```

### 1.2 Modelo de Datos Completo

```sql
-- ============================================
-- TABLA: rfid_tags (Principal)
-- ============================================
CREATE TABLE rfid_tags (
    tag_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    uid VARCHAR(50) UNIQUE NOT NULL,                    -- UID único del tag (ej: 04:E1:23:A2:3D:6F:80)
    tag_type ENUM('NTAG216', 'NTAG213', 'NTAG215') DEFAULT 'NTAG216',
    
    -- Ciclo de vida
    status ENUM(
        'FABRICADO',        -- Tag recién fabricado, sin asignar
        'ASIGNADO_EMPRESA', -- Asignado a una empresa
        'ASIGNADO_LOTE',    -- Asociado a un lote de producción
        'PEGADO',           -- Físicamente pegado en producto
        'ACTIVO',           -- Validado en campo, funcionando
        'DESACTIVADO',      -- Producto dañado/descartado
        'RECICLADO'         -- Producto terminó su ciclo
    ) DEFAULT 'FABRICADO',
    
    -- Asignación de empresa
    empresa_id BIGINT,                                   -- FK a tabla empresas
    fecha_asignacion_empresa TIMESTAMP NULL,
    usuario_asigno_empresa BIGINT,                       -- FK a usuarios
    
    -- Asignación de lote
    lote_id BIGINT,                                      -- FK a tabla lotes_produccion
    fecha_asignacion_lote TIMESTAMP NULL,
    usuario_asigno_lote BIGINT,
    
    -- Pegado físico (NUEVO)
    producto_id BIGINT,                                  -- FK a tabla productos
    embalaje_tipo VARCHAR(100),                          -- Tipo: "Caja cartón", "Bidón plástico", etc.
    embalaje_sku VARCHAR(100),                           -- SKU del embalaje específico
    fecha_pegado TIMESTAMP NULL,                         -- Cuándo se pegó físicamente
    ubicacion_pegado VARCHAR(200),                       -- Dónde se pegó: "Interior solapa", "Base exterior"
    operario_id BIGINT,                                  -- Quién lo pegó
    planta_id BIGINT,                                    -- En qué planta se pegó
    linea_produccion VARCHAR(50),                        -- Línea de producción
    turno VARCHAR(20),                                   -- Turno: "Mañana", "Tarde", "Noche"
    
    -- Metadata
    peso_producto_kg DECIMAL(10,2),                      -- Peso del producto
    dimensiones_producto VARCHAR(100),                   -- "30x40x20 cm"
    material_predominante VARCHAR(100),                  -- "Cartón corrugado", "HDPE", etc.
    porcentaje_reciclado DECIMAL(5,2),                   -- % de material reciclado
    
    -- Trazabilidad blockchain
    blockchain_tx_hash VARCHAR(255),                     -- Hash de transacción en blockchain
    blockchain_block_number BIGINT,                      -- Número de bloque
    blockchain_timestamp TIMESTAMP NULL,
    
    -- Control de calidad
    qc_aprobado BOOLEAN DEFAULT FALSE,
    qc_usuario_id BIGINT,
    qc_fecha TIMESTAMP NULL,
    qc_observaciones TEXT,
    
    -- Auditoría
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by BIGINT,
    
    -- Índices
    INDEX idx_uid (uid),
    INDEX idx_status (status),
    INDEX idx_empresa (empresa_id),
    INDEX idx_lote (lote_id),
    INDEX idx_producto (producto_id),
    INDEX idx_fecha_pegado (fecha_pegado),
    INDEX idx_planta (planta_id),
    
    -- Foreign Keys
    FOREIGN KEY (empresa_id) REFERENCES empresas(empresa_id),
    FOREIGN KEY (lote_id) REFERENCES lotes_produccion(lote_id),
    FOREIGN KEY (producto_id) REFERENCES productos(producto_id),
    FOREIGN KEY (planta_id) REFERENCES plantas_produccion(planta_id),
    FOREIGN KEY (operario_id) REFERENCES usuarios(usuario_id)
);

-- ============================================
-- TABLA: rfid_eventos_trazabilidad (Historial)
-- ============================================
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
        'DESACTIVACION',
        'RECICLAJE'
    ) NOT NULL,
    
    -- Datos del evento
    timestamp_evento TIMESTAMP NOT NULL,
    usuario_id BIGINT,
    descripcion TEXT,
    
    -- Ubicación geográfica (opcional)
    latitud DECIMAL(10,8),
    longitud DECIMAL(11,8),
    direccion TEXT,
    
    -- Datos específicos del evento (JSON)
    datos_evento JSON,
    
    -- Metadata
    ip_address VARCHAR(45),
    user_agent TEXT,
    dispositivo_tipo ENUM('WEB', 'MOBILE_APP', 'API', 'SCANNER_INDUSTRIAL'),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_tag (tag_id),
    INDEX idx_tipo (evento_tipo),
    INDEX idx_timestamp (timestamp_evento),
    INDEX idx_usuario (usuario_id),
    
    FOREIGN KEY (tag_id) REFERENCES rfid_tags(tag_id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(usuario_id)
);

-- ============================================
-- TABLA: rfid_validaciones (Escaneos en campo)
-- ============================================
CREATE TABLE rfid_validaciones (
    validacion_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    tag_id BIGINT NOT NULL,
    
    -- Datos de la validación
    fecha_validacion TIMESTAMP NOT NULL,
    validado_por_tipo ENUM('CLIENTE', 'TRANSPORTISTA', 'RECICLADOR', 'AUDITOR', 'PUBLICO'),
    validado_por_nombre VARCHAR(200),
    validado_por_empresa_id BIGINT,
    
    -- Ubicación
    latitud DECIMAL(10,8),
    longitud DECIMAL(11,8),
    ciudad VARCHAR(100),
    region VARCHAR(100),
    pais VARCHAR(100) DEFAULT 'Chile',
    
    -- Resultado
    certificado_valido BOOLEAN,
    dias_desde_pegado INT,
    estado_producto ENUM('EXCELENTE', 'BUENO', 'REGULAR', 'DAÑADO'),
    
    -- Metadata
    dispositivo_tipo VARCHAR(50),
    app_version VARCHAR(20),
    sistema_operativo VARCHAR(50),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_tag (tag_id),
    INDEX idx_fecha (fecha_validacion),
    INDEX idx_ubicacion (latitud, longitud),
    INDEX idx_empresa (validado_por_empresa_id),
    
    FOREIGN KEY (tag_id) REFERENCES rfid_tags(tag_id)
);

-- ============================================
-- TABLA: lotes_produccion
-- ============================================
CREATE TABLE lotes_produccion (
    lote_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    codigo_lote VARCHAR(50) UNIQUE NOT NULL,             -- LOT-2025-11-001
    empresa_id BIGINT NOT NULL,
    producto_id BIGINT NOT NULL,
    
    fecha_inicio TIMESTAMP NOT NULL,
    fecha_fin TIMESTAMP,
    cantidad_planificada INT,
    cantidad_producida INT,
    
    -- Materiales
    materiales_json JSON,                                -- Lista de materiales usados
    porcentaje_reciclado DECIMAL(5,2),
    
    -- Estado
    estado ENUM('PLANIFICADO', 'EN_PRODUCCION', 'COMPLETADO', 'CERRADO') DEFAULT 'PLANIFICADO',
    
    -- Auditoría
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (empresa_id) REFERENCES empresas(empresa_id),
    FOREIGN KEY (producto_id) REFERENCES productos(producto_id)
);

-- ============================================
-- TABLA: plantas_produccion
-- ============================================
CREATE TABLE plantas_produccion (
    planta_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    empresa_id BIGINT NOT NULL,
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
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (empresa_id) REFERENCES empresas(empresa_id)
);
```

---

## 2. API REST - ENDPOINTS FUNCIONALES

### 2.1 Asignación de Tags a Empresa

```java
// Endpoint: POST /api/v1/rfid/asignar-empresa
// Descripción: Asigna tags RFID a una empresa específica

@PostMapping("/api/v1/rfid/asignar-empresa")
@PreAuthorize("hasAnyRole('CPS', 'ADMIN', 'PROVEEDOR')")
public ResponseEntity<AsignacionEmpresaResponse> asignarTagsEmpresa(
    @RequestBody AsignacionEmpresaRequest request,
    @AuthenticationPrincipal UserDetails userDetails
) {
    
    // Validar permisos
    if (!authService.puedeAsignarTags(userDetails, request.getEmpresaId())) {
        throw new UnauthorizedException("Sin permisos para asignar tags a esta empresa");
    }
    
    // Validar empresa existe y está certificada
    Empresa empresa = empresaRepository.findById(request.getEmpresaId())
        .orElseThrow(() -> new NotFoundException("Empresa no encontrada"));
    
    if (!empresa.isCertificadaVigente()) {
        throw new BusinessException("Empresa debe tener certificación vigente");
    }
    
    List<String> tagsAsignados = new ArrayList<>();
    List<String> tagsErrores = new ArrayList<>();
    
    for (String uid : request.getTagUids()) {
        try {
            RfidTag tag = rfidTagRepository.findByUid(uid)
                .orElseThrow(() -> new NotFoundException("Tag no encontrado: " + uid));
            
            // Validar estado
            if (!tag.getStatus().equals(TagStatus.FABRICADO)) {
                tagsErrores.add(uid + " - Ya está asignado");
                continue;
            }
            
            // Asignar a empresa
            tag.setEmpresaId(empresa.getEmpresaId());
            tag.setFechaAsignacionEmpresa(Instant.now());
            tag.setUsuarioAsignoEmpresa(getCurrentUserId(userDetails));
            tag.setStatus(TagStatus.ASIGNADO_EMPRESA);
            
            rfidTagRepository.save(tag);
            
            // Registrar evento
            registrarEvento(tag.getTagId(), EventoTipo.ASIGNACION_EMPRESA, 
                "Tag asignado a empresa: " + empresa.getRazonSocial(),
                getCurrentUserId(userDetails));
            
            tagsAsignados.add(uid);
            
        } catch (Exception e) {
            tagsErrores.add(uid + " - Error: " + e.getMessage());
        }
    }
    
    return ResponseEntity.ok(AsignacionEmpresaResponse.builder()
        .exitosos(tagsAsignados)
        .errores(tagsErrores)
        .totalAsignados(tagsAsignados.size())
        .build());
}

// Request DTO
@Data
public class AsignacionEmpresaRequest {
    @NotNull
    private Long empresaId;
    
    @NotEmpty
    @Size(min = 1, max = 10000)
    private List<String> tagUids;  // Lista de UIDs a asignar
}

// Response DTO
@Data
@Builder
public class AsignacionEmpresaResponse {
    private List<String> exitosos;
    private List<String> errores;
    private Integer totalAsignados;
}
```

### 2.2 Registro de Pegado en Producto

```java
// Endpoint: POST /api/v1/rfid/registrar-pegado
// Descripción: Registra cuando un tag se pega físicamente en un producto

@PostMapping("/api/v1/rfid/registrar-pegado")
@PreAuthorize("hasAnyRole('PROVEEDOR', 'OPERARIO_PLANTA')")
public ResponseEntity<RegistroPegadoResponse> registrarPegado(
    @RequestBody RegistroPegadoRequest request,
    @AuthenticationPrincipal UserDetails userDetails
) {
    
    // Buscar tag
    RfidTag tag = rfidTagRepository.findByUid(request.getTagUid())
        .orElseThrow(() -> new NotFoundException("Tag no encontrado: " + request.getTagUid()));
    
    // Validar estado (debe estar asignado a lote)
    if (!tag.getStatus().equals(TagStatus.ASIGNADO_LOTE)) {
        throw new BusinessException("Tag debe estar asignado a un lote primero. Estado actual: " + tag.getStatus());
    }
    
    // Validar que el lote pertenece a la empresa del usuario
    LoteProduccion lote = loteRepository.findById(tag.getLoteId())
        .orElseThrow(() -> new NotFoundException("Lote no encontrado"));
    
    if (!authService.puedeModificarLote(userDetails, lote.getEmpresaId())) {
        throw new UnauthorizedException("Sin permisos para este lote");
    }
    
    // Buscar o crear producto
    Producto producto = getOrCreateProducto(request, lote);
    
    // Actualizar tag con información de pegado
    tag.setProductoId(producto.getProductoId());
    tag.setEmbalajesTipo(request.getEmbalajeTipo());
    tag.setEmbalajeSku(request.getEmbalajeSku());
    tag.setFechaPegado(Instant.now());
    tag.setUbicacionPegado(request.getUbicacionPegado());
    tag.setOperarioId(getCurrentUserId(userDetails));
    tag.setPlantaId(request.getPlantaId());
    tag.setLineaProduccion(request.getLineaProduccion());
    tag.setTurno(request.getTurno());
    tag.setPesoProductoKg(request.getPesoKg());
    tag.setDimensionesProducto(request.getDimensiones());
    tag.setMaterialPredominante(request.getMaterialPredominante());
    tag.setPorcentajeReciclado(request.getPorcentajeReciclado());
    tag.setStatus(TagStatus.PEGADO);
    
    rfidTagRepository.save(tag);
    
    // Registrar evento detallado
    Map<String, Object> datosEvento = Map.of(
        "producto_id", producto.getProductoId(),
        "embalaje_tipo", request.getEmbalajeTipo(),
        "embalaje_sku", request.getEmbalajeSku(),
        "ubicacion_pegado", request.getUbicacionPegado(),
        "planta_id", request.getPlantaId(),
        "peso_kg", request.getPesoKg()
    );
    
    registrarEventoConDatos(
        tag.getTagId(), 
        EventoTipo.PEGADO_PRODUCTO,
        String.format("Tag pegado en %s - SKU: %s", request.getEmbalajeTipo(), request.getEmbalajeSku()),
        getCurrentUserId(userDetails),
        datosEvento
    );
    
    // Actualizar contador en lote
    loteRepository.incrementarCantidadProducida(lote.getLoteId());
    
    // Registrar en blockchain (async)
    blockchainService.registrarPegadoAsync(tag);
    
    return ResponseEntity.ok(RegistroPegadoResponse.builder()
        .tagId(tag.getTagId())
        .tagUid(tag.getUid())
        .productoId(producto.getProductoId())
        .fechaPegado(tag.getFechaPegado())
        .status("PEGADO")
        .mensaje("Tag registrado exitosamente en producto")
        .blockchainPendiente(true)
        .build());
}

// Request DTO
@Data
public class RegistroPegadoRequest {
    @NotBlank
    private String tagUid;                    // UID del tag RFID
    
    @NotBlank
    private String embalajeTipo;              // "Caja cartón", "Bidón plástico", etc.
    
    @NotBlank
    private String embalajeSku;               // SKU del producto
    
    @NotBlank
    private String ubicacionPegado;           // "Interior solapa principal", "Base exterior"
    
    @NotNull
    private Long plantaId;                    // ID de la planta donde se produce
    
    private String lineaProduccion;           // Línea de producción
    
    private String turno;                     // "Mañana", "Tarde", "Noche"
    
    @NotNull
    @DecimalMin("0.01")
    private BigDecimal pesoKg;                // Peso del producto en kg
    
    private String dimensiones;               // "30x40x20 cm"
    
    @NotBlank
    private String materialPredominante;      // "Cartón corrugado", "HDPE"
    
    @NotNull
    @DecimalMin("0")
    @DecimalMax("100")
    private BigDecimal porcentajeReciclado;   // % de material reciclado
    
    // Metadata opcional
    private String observaciones;
    private String fotoUrl;                   // URL de foto del producto con tag pegado
}

// Response DTO
@Data
@Builder
public class RegistroPegadoResponse {
    private Long tagId;
    private String tagUid;
    private Long productoId;
    private Instant fechaPegado;
    private String status;
    private String mensaje;
    private Boolean blockchainPendiente;
    private String urlTrazabilidad;           // URL pública para ver trazabilidad
}
```

### 2.3 Consulta de Trazabilidad Completa

```java
// Endpoint: GET /api/v1/rfid/{tagUid}/trazabilidad
// Descripción: Obtiene toda la trazabilidad de un tag específico

@GetMapping("/api/v1/rfid/{tagUid}/trazabilidad")
public ResponseEntity<TrazabilidadCompletaResponse> getTrazabilidadCompleta(
    @PathVariable String tagUid
) {
    
    // Buscar tag
    RfidTag tag = rfidTagRepository.findByUid(tagUid)
        .orElseThrow(() -> new NotFoundException("Tag no encontrado"));
    
    // Obtener todos los eventos
    List<RfidEventoTrazabilidad> eventos = eventoRepository
        .findByTagIdOrderByTimestampEventoAsc(tag.getTagId());
    
    // Obtener validaciones
    List<RfidValidacion> validaciones = validacionRepository
        .findByTagIdOrderByFechaValidacionDesc(tag.getTagId());
    
    // Construir respuesta
    TrazabilidadCompletaResponse response = TrazabilidadCompletaResponse.builder()
        .tagInfo(buildTagInfo(tag))
        .empresa(getEmpresaInfo(tag.getEmpresaId()))
        .lote(getLoteInfo(tag.getLoteId()))
        .producto(getProductoInfo(tag.getProductoId()))
        .pegado(buildPegadoInfo(tag))
        .eventos(buildEventosDTO(eventos))
        .validaciones(buildValidacionesDTO(validaciones))
        .blockchain(buildBlockchainInfo(tag))
        .estadisticas(buildEstadisticas(tag, validaciones))
        .build();
    
    return ResponseEntity.ok(response);
}

// Response DTO
@Data
@Builder
public class TrazabilidadCompletaResponse {
    
    // Información básica del tag
    private TagInfoDTO tagInfo;
    
    // Empresa propietaria
    private EmpresaInfoDTO empresa;
    
    // Lote de producción
    private LoteInfoDTO lote;
    
    // Producto al que está pegado
    private ProductoInfoDTO producto;
    
    // Información de pegado
    private PegadoInfoDTO pegado;
    
    // Historial de eventos
    private List<EventoDTO> eventos;
    
    // Validaciones en campo
    private List<ValidacionDTO> validaciones;
    
    // Información blockchain
    private BlockchainInfoDTO blockchain;
    
    // Estadísticas
    private EstadisticasDTO estadisticas;
}

@Data
@Builder
class TagInfoDTO {
    private Long tagId;
    private String uid;
    private String tipo;
    private String status;
    private Instant fechaFabricacion;
}

@Data
@Builder
class EmpresaInfoDTO {
    private Long empresaId;
    private String razonSocial;
    private String rut;
    private String certificadoSicrep;
    private Boolean certificadoVigente;
    private String logoUrl;
}

@Data
@Builder
class LoteInfoDTO {
    private Long loteId;
    private String codigoLote;
    private Instant fechaInicio;
    private Instant fechaFin;
    private Integer cantidadProducida;
    private BigDecimal porcentajeReciclado;
}

@Data
@Builder
class ProductoInfoDTO {
    private Long productoId;
    private String nombre;
    private String sku;
    private String categoria;
    private String descripcion;
}

@Data
@Builder
class PegadoInfoDTO {
    private Instant fechaPegado;
    private String embalajeTipo;
    private String embalajeSku;
    private String ubicacionPegado;
    private String plantaNombre;
    private String lineaProduccion;
    private String turno;
    private BigDecimal pesoKg;
    private String dimensiones;
    private String materialPredominante;
    private BigDecimal porcentajeReciclado;
    private String operarioNombre;
    private Integer diasDesdeProduccion;
}

@Data
@Builder
class EventoDTO {
    private Long eventoId;
    private String tipo;
    private Instant timestamp;
    private String descripcion;
    private String usuarioNombre;
    private String ubicacion;
    private Map<String, Object> datosAdicionales;
}

@Data
@Builder
class ValidacionDTO {
    private Long validacionId;
    private Instant fechaValidacion;
    private String validadoPorTipo;
    private String validadoPorNombre;
    private String ciudad;
    private String region;
    private Boolean certificadoValido;
    private String estadoProducto;
    private Integer diasDesdeProduccion;
}

@Data
@Builder
class BlockchainInfoDTO {
    private String txHash;
    private Long blockNumber;
    private Instant timestamp;
    private String red;
    private String urlExploradorBlockchain;
    private Boolean verificado;
}

@Data
@Builder
class EstadisticasDTO {
    private Integer totalValidaciones;
    private Integer validacionesUltimos30Dias;
    private Integer ciudadesUnicas;
    private Integer regionesUnicas;
    private Double promedioValidacionesPorDia;
    private String ubicacionMasFrecuente;
    private Integer diasEnCirculacion;
}
```

### 2.4 Registro Masivo (Batch)

```java
// Endpoint: POST /api/v1/rfid/registrar-pegado-batch
// Descripción: Registra múltiples pegados en una sola operación (para líneas de producción)

@PostMapping("/api/v1/rfid/registrar-pegado-batch")
@PreAuthorize("hasAnyRole('PROVEEDOR', 'OPERARIO_PLANTA')")
public ResponseEntity<RegistroPegadoBatchResponse> registrarPegadoBatch(
    @RequestBody RegistroPegadoBatchRequest request,
    @AuthenticationPrincipal UserDetails userDetails
) {
    
    List<RegistroPegadoExito> exitosos = new ArrayList<>();
    List<RegistroPegadoError> errores = new ArrayList<>();
    
    // Validar lote
    LoteProduccion lote = loteRepository.findById(request.getLoteId())
        .orElseThrow(() -> new NotFoundException("Lote no encontrado"));
    
    // Procesar cada tag
    for (RegistroPegadoBatchItem item : request.getItems()) {
        try {
            // Buscar tag
            RfidTag tag = rfidTagRepository.findByUid(item.getTagUid())
                .orElseThrow(() -> new NotFoundException("Tag no encontrado"));
            
            // Validar estado
            if (!tag.getStatus().equals(TagStatus.ASIGNADO_LOTE)) {
                throw new BusinessException("Estado inválido: " + tag.getStatus());
            }
            
            // Validar que pertenece al mismo lote
            if (!tag.getLoteId().equals(request.getLoteId())) {
                throw new BusinessException("Tag no pertenece al lote especificado");
            }
            
            // Actualizar tag
            actualizarTagConPegado(tag, item, request, userDetails);
            
            exitosos.add(RegistroPegadoExito.builder()
                .tagUid(item.getTagUid())
                .tagId(tag.getTagId())
                .timestamp(tag.getFechaPegado())
                .build());
            
        } catch (Exception e) {
            errores.add(RegistroPegadoError.builder()
                .tagUid(item.getTagUid())
                .error(e.getMessage())
                .build());
        }
    }
    
    // Actualizar contador del lote
    loteRepository.incrementarCantidadProducidaBatch(
        request.getLoteId(), 
        exitosos.size()
    );
    
    // Registrar en blockchain (async, batch)
    if (!exitosos.isEmpty()) {
        List<Long> tagIds = exitosos.stream()
            .map(RegistroPegadoExito::getTagId)
            .collect(Collectors.toList());
        blockchainService.registrarPegadosBatchAsync(tagIds);
    }
    
    return ResponseEntity.ok(RegistroPegadoBatchResponse.builder()
        .exitosos(exitosos)
        .errores(errores)
        .totalExitosos(exitosos.size())
        .totalErrores(errores.size())
        .loteId(request.getLoteId())
        .build());
}

// Request DTO
@Data
public class RegistroPegadoBatchRequest {
    @NotNull
    private Long loteId;
    
    @NotNull
    private Long plantaId;
    
    private String lineaProduccion;
    private String turno;
    
    @NotEmpty
    @Size(max = 1000)  // Máximo 1000 tags por batch
    private List<RegistroPegadoBatchItem> items;
}

@Data
class RegistroPegadoBatchItem {
    @NotBlank
    private String tagUid;
    
    private String embalajeSku;        // Puede ser el mismo para todos o diferente
    private BigDecimal pesoKg;
    private String observaciones;
    private Instant timestamp;         // Timestamp exacto del pegado (opcional)
}
```

---

## 3. SERVICIOS DE BACKEND (Java Spring Boot)

### 3.1 RfidTrazabilidadService

```java
@Service
@Slf4j
public class RfidTrazabilidadService {
    
    @Autowired
    private RfidTagRepository rfidTagRepository;
    
    @Autowired
    private RfidEventoTrazabilidadRepository eventoRepository;
    
    @Autowired
    private BlockchainService blockchainService;
    
    @Autowired
    private NotificationService notificationService;
    
    /**
     * Registra un evento de trazabilidad con datos JSON
     */
    @Transactional
    public void registrarEvento(
        Long tagId, 
        EventoTipo tipo, 
        String descripcion,
        Long usuarioId,
        Map<String, Object> datosEvento,
        Double latitud,
        Double longitud
    ) {
        RfidEventoTrazabilidad evento = RfidEventoTrazabilidad.builder()
            .tagId(tagId)
            .eventoTipo(tipo)
            .timestampEvento(Instant.now())
            .usuarioId(usuarioId)
            .descripcion(descripcion)
            .datosEvento(convertToJson(datosEvento))
            .latitud(latitud)
            .longitud(longitud)
            .build();
        
        eventoRepository.save(evento);
        
        log.info("Evento registrado - Tag: {}, Tipo: {}", tagId, tipo);
        
        // Notificar si es evento crítico
        if (tipo.equals(EventoTipo.DESACTIVACION) || tipo.equals(EventoTipo.RECICLAJE)) {
            notificationService.notificarEventoCritico(evento);
        }
    }
    
    /**
     * Obtiene la cadena de trazabilidad completa
     */
    public List<RfidEventoTrazabilidad> getTrazabilidadCompleta(Long tagId) {
        return eventoRepository.findByTagIdOrderByTimestampEventoAsc(tagId);
    }
    
    /**
     * Valida la integridad de la trazabilidad contra blockchain
     */
    public ValidationResult validarIntegridadBlockchain(Long tagId) {
        RfidTag tag = rfidTagRepository.findById(tagId)
            .orElseThrow(() -> new NotFoundException("Tag no encontrado"));
        
        if (tag.getBlockchainTxHash() == null) {
            return ValidationResult.builder()
                .valido(false)
                .mensaje("Tag no registrado en blockchain")
                .build();
        }
        
        // Verificar hash en blockchain
        boolean existe = blockchainService.verificarTransaccion(
            tag.getBlockchainTxHash()
        );
        
        if (!existe) {
            return ValidationResult.builder()
                .valido(false)
                .mensaje("Transacción no encontrada en blockchain")
                .build();
        }
        
        // Validar datos
        Map<String, Object> datosBlockchain = blockchainService.getDatosTransaccion(
            tag.getBlockchainTxHash()
        );
        
        boolean datosCoinciden = validarCoincidenciaDatos(tag, datosBlockchain);
        
        return ValidationResult.builder()
            .valido(datosCoinciden)
            .mensaje(datosCoinciden ? "Integridad verificada" : "Datos no coinciden")
            .datosBlockchain(datosBlockchain)
            .build();
    }
    
    /**
     * Genera reporte de trazabilidad para auditoría
     */
    public byte[] generarReporteTrazabilidad(Long tagId, TipoReporte tipo) {
        RfidTag tag = rfidTagRepository.findById(tagId)
            .orElseThrow(() -> new NotFoundException("Tag no encontrado"));
        
        List<RfidEventoTrazabilidad> eventos = getTrazabilidadCompleta(tagId);
        List<RfidValidacion> validaciones = validacionRepository
            .findByTagIdOrderByFechaValidacionDesc(tagId);
        
        switch (tipo) {
            case PDF:
                return pdfGenerator.generarReportePDF(tag, eventos, validaciones);
            case EXCEL:
                return excelGenerator.generarReporteExcel(tag, eventos, validaciones);
            case JSON:
                return jsonGenerator.generarReporteJSON(tag, eventos, validaciones);
            default:
                throw new IllegalArgumentException("Tipo de reporte no soportado");
        }
    }
    
    /**
     * Calcula estadísticas de uso del tag
     */
    public EstadisticasTag calcularEstadisticas(Long tagId) {
        RfidTag tag = rfidTagRepository.findById(tagId)
            .orElseThrow(() -> new NotFoundException("Tag no encontrado"));
        
        List<RfidValidacion> validaciones = validacionRepository
            .findByTagId(tagId);
        
        return EstadisticasTag.builder()
            .totalValidaciones(validaciones.size())
            .validacionesUltimos30Dias(contarValidacionesUltimos30Dias(validaciones))
            .ciudadesUnicas(contarCiudadesUnicas(validaciones))
            .regionesUnicas(contarRegionesUnicas(validaciones))
            .promedioValidacionesPorDia(calcularPromedioValidaciones(validaciones))
            .ubicacionMasFrecuente(getUbicacionMasFrecuente(validaciones))
            .diasEnCirculacion(calcularDiasEnCirculacion(tag.getFechaPegado()))
            .distanciaRecorrida(calcularDistanciaRecorrida(validaciones))
            .build();
    }
    
    private int calcularDiasEnCirculacion(Instant fechaPegado) {
        if (fechaPegado == null) return 0;
        return (int) ChronoUnit.DAYS.between(fechaPegado, Instant.now());
    }
    
    private double calcularDistanciaRecorrida(List<RfidValidacion> validaciones) {
        if (validaciones.size() < 2) return 0.0;
        
        double distanciaTotal = 0.0;
        
        for (int i = 0; i < validaciones.size() - 1; i++) {
            RfidValidacion v1 = validaciones.get(i);
            RfidValidacion v2 = validaciones.get(i + 1);
            
            if (v1.getLatitud() != null && v2.getLatitud() != null) {
                distanciaTotal += calcularDistanciaHaversine(
                    v1.getLatitud(), v1.getLongitud(),
                    v2.getLatitud(), v2.getLongitud()
                );
            }
        }
        
        return distanciaTotal;
    }
    
    // Fórmula de Haversine para calcular distancia entre dos puntos geográficos
    private double calcularDistanciaHaversine(
        double lat1, double lon1, 
        double lat2, double lon2
    ) {
        final int R = 6371; // Radio de la Tierra en km
        
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                   Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
                   Math.sin(dLon / 2) * Math.sin(dLon / 2);
        
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        
        return R * c;
    }
}
```

### 3.2 BlockchainService (Integración Ethereum)

```java
@Service
@Slf4j
public class BlockchainService {
    
    @Value("${blockchain.network}")
    private String network; // "ethereum-mainnet" o "polygon"
    
    @Value("${blockchain.contract-address}")
    private String contractAddress;
    
    @Autowired
    private Web3j web3j;
    
    @Autowired
    private Credentials credentials;
    
    /**
     * Registra pegado de tag en blockchain (async)
     */
    @Async
    public CompletableFuture<String> registrarPegadoAsync(RfidTag tag) {
        try {
            // Preparar datos para smart contract
            String dataHash = generarHash(tag);
            
            // Llamar a smart contract
            Function function = new Function(
                "registerTagPegado",
                Arrays.asList(
                    new Utf8String(tag.getUid()),
                    new Uint256(tag.getTagId()),
                    new Uint256(tag.getEmpresaId()),
                    new Uint256(tag.getLoteId()),
                    new Uint256(tag.getProductoId()),
                    new Utf8String(dataHash),
                    new Uint256(tag.getFechaPegado().getEpochSecond())
                ),
                Collections.emptyList()
            );
            
            String encodedFunction = FunctionEncoder.encode(function);
            
            // Estimar gas
            BigInteger gasPrice = web3j.ethGasPrice().send().getGasPrice();
            BigInteger gasLimit = BigInteger.valueOf(300000);
            
            // Crear transacción
            RawTransaction rawTransaction = RawTransaction.createTransaction(
                getNonce(),
                gasPrice,
                gasLimit,
                contractAddress,
                encodedFunction
            );
            
            // Firmar transacción
            byte[] signedMessage = TransactionEncoder.signMessage(rawTransaction, credentials);
            String hexValue = Numeric.toHexString(signedMessage);
            
            // Enviar transacción
            EthSendTransaction ethSendTransaction = web3j
                .ethSendRawTransaction(hexValue)
                .send();
            
            String txHash = ethSendTransaction.getTransactionHash();
            
            // Esperar confirmación
            TransactionReceipt receipt = esperarConfirmacion(txHash);
            
            // Actualizar tag con información blockchain
            actualizarTagBlockchain(tag.getTagId(), txHash, receipt.getBlockNumber());
            
            log.info("Tag {} registrado en blockchain. Tx: {}", tag.getUid(), txHash);
            
            return CompletableFuture.completedFuture(txHash);
            
        } catch (Exception e) {
            log.error("Error registrando en blockchain: {}", e.getMessage());
            return CompletableFuture.failedFuture(e);
        }
    }
    
    /**
     * Verifica si una transacción existe en blockchain
     */
    public boolean verificarTransaccion(String txHash) {
        try {
            Optional<Transaction> transaction = web3j
                .ethGetTransactionByHash(txHash)
                .send()
                .getTransaction();
            
            return transaction.isPresent();
        } catch (Exception e) {
            log.error("Error verificando transacción: {}", e.getMessage());
            return false;
        }
    }
    
    /**
     * Obtiene datos de una transacción desde blockchain
     */
    public Map<String, Object> getDatosTransaccion(String txHash) {
        try {
            Transaction tx = web3j
                .ethGetTransactionByHash(txHash)
                .send()
                .getTransaction()
                .orElseThrow(() -> new NotFoundException("Transacción no encontrada"));
            
            // Decodificar input data
            Map<String, Object> datos = decodificarInputData(tx.getInput());
            
            datos.put("blockNumber", tx.getBlockNumber());
            datos.put("from", tx.getFrom());
            datos.put("to", tx.getTo());
            datos.put("timestamp", getBlockTimestamp(tx.getBlockNumber()));
            
            return datos;
            
        } catch (Exception e) {
            log.error("Error obteniendo datos de transacción: {}", e.getMessage());
            return Collections.emptyMap();
        }
    }
    
    private String generarHash(RfidTag tag) {
        String data = String.format(
            "%s|%d|%d|%d|%d|%s",
            tag.getUid(),
            tag.getEmpresaId(),
            tag.getLoteId(),
            tag.getProductoId(),
            tag.getFechaPegado().getEpochSecond(),
            tag.getEmbalajeSku()
        );
        
        return Hash.sha3String(data);
    }
}
```

---

## 4. FRONTEND - PANTALLAS Y COMPONENTES

### 4.1 Dashboard de Trazabilidad del Proveedor

```typescript
// TrazabilidadDashboard.tsx
import React, { useState, useEffect } from 'react';
import { Card, Table, Badge, Timeline, Statistic, Row, Col } from 'antd';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

interface TrazabilidadDashboardProps {
  empresaId: number;
}

export const TrazabilidadDashboard: React.FC<TrazabilidadDashboardProps> = ({ empresaId }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    loadDashboardData();
  }, [empresaId]);
  
  const loadDashboardData = async () => {
    try {
      const response = await api.get(`/api/v1/rfid/dashboard/${empresaId}`);
      setStats(response.data);
    } catch (error) {
      message.error('Error cargando dashboard');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="trazabilidad-dashboard">
      <h1>Dashboard de Trazabilidad RFID</h1>
      
      {/* Estadísticas Principales */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Tags Asignados"
              value={stats?.tagsAsignados}
              prefix={<TagOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Tags Pegados"
              value={stats?.tagsPegados}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Validaciones Hoy"
              value={stats?.validacionesHoy}
              prefix={<ScanOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Productos Activos"
              value={stats?.productosActivos}
              prefix={<BoxPlotOutlined />}
            />
          </Card>
        </Col>
      </Row>
      
      {/* Gráfico de Validaciones */}
      <Card title="Validaciones en los últimos 30 días" style={{ marginBottom: 24 }}>
        <LineChart width={800} height={300} data={stats?.validacionesPorDia}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="fecha" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="cantidad" stroke="#8884d8" />
        </LineChart>
      </Card>
      
      {/* Últimos Tags Pegados */}
      <Card title="Últimos Tags Pegados">
        <Table
          dataSource={stats?.ultimosPegados}
          columns={[
            {
              title: 'UID',
              dataIndex: 'uid',
              key: 'uid',
              render: (uid: string) => (
                <code style={{ fontSize: 12 }}>{uid}</code>
              )
            },
            {
              title: 'Producto',
              dataIndex: 'embalajeTipo',
              key: 'embalajeTipo'
            },
            {
              title: 'SKU',
              dataIndex: 'embalajeSku',
              key: 'embalajeSku'
            },
            {
              title: 'Fecha',
              dataIndex: 'fechaPegado',
              key: 'fechaPegado',
              render: (fecha: string) => formatDate(fecha)
            },
            {
              title: 'Planta',
              dataIndex: 'plantaNombre',
              key: 'plantaNombre'
            },
            {
              title: 'Status',
              dataIndex: 'status',
              key: 'status',
              render: (status: string) => (
                <Badge 
                  status={getStatusBadgeType(status)} 
                  text={status} 
                />
              )
            },
            {
              title: 'Acciones',
              key: 'acciones',
              render: (record: any) => (
                <Space>
                  <Button 
                    type="link" 
                    icon={<EyeOutlined />}
                    onClick={() => verTrazabilidad(record.tagId)}
                  >
                    Ver Trazabilidad
                  </Button>
                  <Button 
                    type="link" 
                    icon={<BlockOutlined />}
                    onClick={() => verBlockchain(record.blockchainTxHash)}
                  >
                    Blockchain
                  </Button>
                </Space>
              )
            }
          ]}
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
};
```

### 4.2 Formulario de Registro de Pegado

```typescript
// RegistroPegadoForm.tsx
import React, { useState } from 'react';
import { Form, Input, Select, InputNumber, Button, Upload, message } from 'antd';
import { NfcScanner } from './NfcScanner';

interface RegistroPegadoFormProps {
  loteId: number;
  plantaId: number;
  onSuccess: () => void;
}

export const RegistroPegadoForm: React.FC<RegistroPegadoFormProps> = ({
  loteId,
  plantaId,
  onSuccess
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [tagUid, setTagUid] = useState<string>('');
  
  const handleNfcScan = (uid: string) => {
    setTagUid(uid);
    form.setFieldsValue({ tagUid: uid });
    message.success(`Tag escaneado: ${uid}`);
  };
  
  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      await api.post('/api/v1/rfid/registrar-pegado', {
        ...values,
        plantaId,
        loteId
      });
      
      message.success('Tag registrado exitosamente');
      form.resetFields();
      setTagUid('');
      onSuccess();
    } catch (error) {
      message.error('Error registrando tag');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      initialValues={{
        turno: 'Mañana',
        ubicacionPegado: 'Interior solapa principal'
      }}
    >
      {/* Escáner NFC */}
      <Form.Item label="Escanear Tag NFC">
        <NfcScanner onScan={handleNfcScan} />
        {tagUid && (
          <div style={{ marginTop: 8 }}>
            <Badge status="success" text={`Tag detectado: ${tagUid}`} />
          </div>
        )}
      </Form.Item>
      
      {/* UID Manual (si no tiene NFC) */}
      <Form.Item
        name="tagUid"
        label="UID del Tag"
        rules={[{ required: true, message: 'Ingrese el UID del tag' }]}
      >
        <Input 
          placeholder="04:E1:23:A2:3D:6F:80"
          disabled={!!tagUid}
        />
      </Form.Item>
      
      {/* Tipo de Embalaje */}
      <Form.Item
        name="embalajeTipo"
        label="Tipo de Embalaje"
        rules={[{ required: true }]}
      >
        <Select>
          <Select.Option value="Caja de cartón">Caja de cartón</Select.Option>
          <Select.Option value="Bidón plástico">Bidón plástico</Select.Option>
          <Select.Option value="Saco plástico">Saco plástico</Select.Option>
          <Select.Option value="Contenedor plástico">Contenedor plástico</Select.Option>
          <Select.Option value="Pallet de madera">Pallet de madera</Select.Option>
          <Select.Option value="Film plástico (rollo)">Film plástico (rollo)</Select.Option>
        </Select>
      </Form.Item>
      
      {/* SKU */}
      <Form.Item
        name="embalajeSku"
        label="SKU del Producto"
        rules={[{ required: true }]}
      >
        <Input placeholder="SKU-2025-001" />
      </Form.Item>
      
      {/* Ubicación del Pegado */}
      <Form.Item
        name="ubicacionPegado"
        label="Ubicación del Tag"
        rules={[{ required: true }]}
      >
        <Select>
          <Select.Option value="Interior solapa principal">Interior solapa principal</Select.Option>
          <Select.Option value="Base exterior">Base exterior</Select.Option>
          <Select.Option value="Lateral derecho">Lateral derecho</Select.Option>
          <Select.Option value="Etiqueta de sellado">Etiqueta de sellado</Select.Option>
          <Select.Option value="Núcleo de rollo">Núcleo de rollo</Select.Option>
        </Select>
      </Form.Item>
      
      {/* Línea de Producción */}
      <Form.Item
        name="lineaProduccion"
        label="Línea de Producción"
      >
        <Input placeholder="Línea 1" />
      </Form.Item>
      
      {/* Turno */}
      <Form.Item
        name="turno"
        label="Turno"
        rules={[{ required: true }]}
      >
        <Select>
          <Select.Option value="Mañana">Mañana (08:00-16:00)</Select.Option>
          <Select.Option value="Tarde">Tarde (16:00-00:00)</Select.Option>
          <Select.Option value="Noche">Noche (00:00-08:00)</Select.Option>
        </Select>
      </Form.Item>
      
      {/* Peso */}
      <Form.Item
        name="pesoKg"
        label="Peso (kg)"
        rules={[{ required: true, type: 'number', min: 0.01 }]}
      >
        <InputNumber 
          style={{ width: '100%' }}
          precision={2}
          placeholder="15.50"
        />
      </Form.Item>
      
      {/* Dimensiones */}
      <Form.Item
        name="dimensiones"
        label="Dimensiones"
      >
        <Input placeholder="30x40x20 cm" />
      </Form.Item>
      
      {/* Material Predominante */}
      <Form.Item
        name="materialPredominante"
        label="Material Predominante"
        rules={[{ required: true }]}
      >
        <Select>
          <Select.Option value="Cartón corrugado">Cartón corrugado</Select.Option>
          <Select.Option value="HDPE">HDPE (Polietileno alta densidad)</Select.Option>
          <Select.Option value="PET">PET (Polietileno tereftalato)</Select.Option>
          <Select.Option value="PP">PP (Polipropileno)</Select.Option>
          <Select.Option value="LDPE">LDPE (Polietileno baja densidad)</Select.Option>
          <Select.Option value="Madera">Madera</Select.Option>
        </Select>
      </Form.Item>
      
      {/* % Reciclado */}
      <Form.Item
        name="porcentajeReciclado"
        label="% Material Reciclado"
        rules={[{ required: true, type: 'number', min: 0, max: 100 }]}
      >
        <InputNumber 
          style={{ width: '100%' }}
          precision={0}
          placeholder="80"
          formatter={value => `${value}%`}
        />
      </Form.Item>
      
      {/* Observaciones */}
      <Form.Item
        name="observaciones"
        label="Observaciones"
      >
        <Input.TextArea rows={3} placeholder="Observaciones adicionales..." />
      </Form.Item>
      
      {/* Foto (opcional) */}
      <Form.Item
        name="foto"
        label="Foto del Producto con Tag"
      >
        <Upload
          listType="picture-card"
          maxCount={1}
          beforeUpload={() => false}
        >
          <div>
            <CameraOutlined />
            <div style={{ marginTop: 8 }}>Subir Foto</div>
          </div>
        </Upload>
      </Form.Item>
      
      {/* Botón Submit */}
      <Form.Item>
        <Button 
          type="primary" 
          htmlType="submit" 
          loading={loading}
          block
          size="large"
        >
          Registrar Pegado
        </Button>
      </Form.Item>
    </Form>
  );
};
```

### 4.3 Vista de Trazabilidad Completa

```typescript
// TrazabilidadViewer.tsx
import React, { useState, useEffect } from 'react';
import { Card, Timeline, Descriptions, Tag, Space, Button } from 'antd';
import { MapComponent } from './MapComponent';

interface TrazabilidadViewerProps {
  tagUid: string;
}

export const TrazabilidadViewer: React.FC<TrazabilidadViewerProps> = ({ tagUid }) => {
  const [data, setData] = useState<TrazabilidadCompleta | null>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    loadTrazabilidad();
  }, [tagUid]);
  
  const loadTrazabilidad = async () => {
    try {
      const response = await api.get(`/api/v1/rfid/${tagUid}/trazabilidad`);
      setData(response.data);
    } catch (error) {
      message.error('Error cargando trazabilidad');
    } finally {
      setLoading(false);
    }
  };
  
  if (!data) return <Spin />;
  
  return (
    <div className="trazabilidad-viewer">
      <Card title="Información del Tag" style={{ marginBottom: 16 }}>
        <Descriptions bordered column={2}>
          <Descriptions.Item label="UID">
            <code>{data.tagInfo.uid}</code>
          </Descriptions.Item>
          <Descriptions.Item label="Status">
            <Badge status={getStatusColor(data.tagInfo.status)} text={data.tagInfo.status} />
          </Descriptions.Item>
          <Descriptions.Item label="Tipo">
            {data.tagInfo.tipo}
          </Descriptions.Item>
          <Descriptions.Item label="Fabricación">
            {formatDate(data.tagInfo.fechaFabricacion)}
          </Descriptions.Item>
        </Descriptions>
      </Card>
      
      <Card title="Empresa Propietaria" style={{ marginBottom: 16 }}>
        <Space>
          {data.empresa.logoUrl && <Avatar src={data.empresa.logoUrl} size={64} />}
          <div>
            <h3>{data.empresa.razonSocial}</h3>
            <p>RUT: {data.empresa.rut}</p>
            <Tag color={data.empresa.certificadoVigente ? 'green' : 'red'}>
              {data.empresa.certificadoVigente ? 'Certificado Vigente' : 'Sin Certificación'}
            </Tag>
          </div>
        </Space>
      </Card>
      
      <Card title="Producto" style={{ marginBottom: 16 }}>
        <Descriptions bordered column={2}>
          <Descriptions.Item label="Nombre">
            {data.producto.nombre}
          </Descriptions.Item>
          <Descriptions.Item label="SKU">
            {data.producto.sku}
          </Descriptions.Item>
          <Descriptions.Item label="Lote">
            {data.lote.codigoLote}
          </Descriptions.Item>
          <Descriptions.Item label="Fecha Producción">
            {formatDate(data.lote.fechaInicio)}
          </Descriptions.Item>
          <Descriptions.Item label="% Reciclado">
            <Progress 
              percent={data.pegado.porcentajeReciclado} 
              status="active"
              strokeColor="#52c41a"
            />
          </Descriptions.Item>
          <Descriptions.Item label="Peso">
            {data.pegado.pesoKg} kg
          </Descriptions.Item>
        </Descriptions>
      </Card>
      
      <Card title="Información de Pegado" style={{ marginBottom: 16 }}>
        <Descriptions bordered column={2}>
          <Descriptions.Item label="Fecha">
            {formatDateTime(data.pegado.fechaPegado)}
          </Descriptions.Item>
          <Descriptions.Item label="Días en Circulación">
            {data.pegado.diasDesdeProduccion} días
          </Descriptions.Item>
          <Descriptions.Item label="Tipo">
            {data.pegado.embalajeTipo}
          </Descriptions.Item>
          <Descriptions.Item label="Ubicación Tag">
            {data.pegado.ubicacionPegado}
          </Descriptions.Item>
          <Descriptions.Item label="Planta">
            {data.pegado.plantaNombre}
          </Descriptions.Item>
          <Descriptions.Item label="Operario">
            {data.pegado.operarioNombre}
          </Descriptions.Item>
        </Descriptions>
      </Card>
      
      <Card title="Historial de Eventos" style={{ marginBottom: 16 }}>
        <Timeline mode="left">
          {data.eventos.map(evento => (
            <Timeline.Item 
              key={evento.eventoId}
              color={getEventoColor(evento.tipo)}
              label={formatDateTime(evento.timestamp)}
            >
              <p><strong>{evento.tipo}</strong></p>
              <p>{evento.descripcion}</p>
              {evento.usuarioNombre && <p><UserOutlined /> {evento.usuarioNombre}</p>}
              {evento.ubicacion && <p><EnvironmentOutlined /> {evento.ubicacion}</p>}
            </Timeline.Item>
          ))}
        </Timeline>
      </Card>
      
      <Card title="Validaciones en Campo" style={{ marginBottom: 16 }}>
        <Table
          dataSource={data.validaciones}
          columns={[
            {
              title: 'Fecha',
              dataIndex: 'fechaValidacion',
              render: (fecha: string) => formatDateTime(fecha)
            },
            {
              title: 'Validado Por',
              dataIndex: 'validadoPorNombre'
            },
            {
              title: 'Ubicación',
              render: (record: any) => `${record.ciudad}, ${record.region}`
            },
            {
              title: 'Estado Producto',
              dataIndex: 'estadoProducto',
              render: (estado: string) => (
                <Tag color={getEstadoColor(estado)}>{estado}</Tag>
              )
            }
          ]}
        />
      </Card>
      
      <Card title="Mapa de Validaciones" style={{ marginBottom: 16 }}>
        <MapComponent 
          validaciones={data.validaciones}
          height={400}
        />
      </Card>
      
      <Card title="Verificación Blockchain" style={{ marginBottom: 16 }}>
        {data.blockchain.verificado ? (
          <Space direction="vertical" style={{ width: '100%' }}>
            <Alert
              message="Trazabilidad Verificada en Blockchain"
              description="La información de este producto ha sido verificada y es inmutable."
              type="success"
              showIcon
            />
            <Descriptions bordered>
              <Descriptions.Item label="TX Hash">
                <code>{data.blockchain.txHash}</code>
              </Descriptions.Item>
              <Descriptions.Item label="Block">
                {data.blockchain.blockNumber}
              </Descriptions.Item>
              <Descriptions.Item label="Red">
                {data.blockchain.red}
              </Descriptions.Item>
              <Descriptions.Item label="Timestamp">
                {formatDateTime(data.blockchain.timestamp)}
              </Descriptions.Item>
            </Descriptions>
            <Button 
              type="link" 
              href={data.blockchain.urlExploradorBlockchain}
              target="_blank"
            >
              Ver en Explorador de Blockchain <LinkOutlined />
            </Button>
          </Space>
        ) : (
          <Alert
            message="Pendiente de Verificación Blockchain"
            type="warning"
            showIcon
          />
        )}
      </Card>
      
      <Card title="Estadísticas">
        <Row gutter={16}>
          <Col span={8}>
            <Statistic
              title="Total Validaciones"
              value={data.estadisticas.totalValidaciones}
              prefix={<ScanOutlined />}
            />
          </Col>
          <Col span={8}>
            <Statistic
              title="Ciudades Visitadas"
              value={data.estadisticas.ciudadesUnicas}
              prefix={<EnvironmentOutlined />}
            />
          </Col>
          <Col span={8}>
            <Statistic
              title="Días en Circulación"
              value={data.estadisticas.diasEnCirculacion}
              prefix={<ClockCircleOutlined />}
            />
          </Col>
        </Row>
      </Card>
    </div>
  );
};
```

---

## 5. APP MÓVIL (React Native)

### 5.1 Escáner NFC

```typescript
// NfcScannerScreen.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import NfcManager, { NfcTech } from 'react-native-nfc-manager';

interface NfcScannerScreenProps {
  navigation: any;
  route: any;
}

export const NfcScannerScreen: React.FC<NfcScannerScreenProps> = ({ navigation, route }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [lastScan, setLastScan] = useState<string | null>(null);
  const { loteId, plantaId } = route.params;
  
  useEffect(() => {
    initNfc();
    return () => {
      NfcManager.cancelTechnologyRequest().catch(() => {});
    };
  }, []);
  
  const initNfc = async () => {
    try {
      await NfcManager.start();
    } catch (error) {
      Alert.alert('Error', 'NFC no disponible en este dispositivo');
    }
  };
  
  const startScan = async () => {
    try {
      setIsScanning(true);
      
      await NfcManager.requestTechnology(NfcTech.Ndef);
      
      const tag = await NfcManager.getTag();
      
      if (tag && tag.id) {
        const uid = bytesToHex(tag.id);
        setLastScan(uid);
        
        // Vibrar para feedback
        Vibration.vibrate(100);
        
        // Navegar a formulario de registro
        navigation.navigate('RegistroPegado', {
          tagUid: uid,
          loteId,
          plantaId
        });
      }
      
    } catch (error) {
      Alert.alert('Error', 'No se pudo leer el tag NFC');
    } finally {
      setIsScanning(false);
      NfcManager.cancelTechnologyRequest().catch(() => {});
    }
  };
  
  const bytesToHex = (bytes: number[]): string => {
    return bytes
      .map(byte => byte.toString(16).padStart(2, '0').toUpperCase())
      .join(':');
  };
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Escanear Tag NFC</Text>
        <Text style={styles.subtitle}>
          Acerca tu dispositivo al tag NFC para escanearlo
        </Text>
      </View>
      
      <View style={styles.scanArea}>
        <TouchableOpacity
          style={[
            styles.scanButton,
            isScanning && styles.scanButtonActive
          ]}
          onPress={startScan}
          disabled={isScanning}
        >
          <Icon 
            name="nfc" 
            size={80} 
            color={isScanning ? '#52c41a' : '#1890ff'} 
          />
          <Text style={styles.scanButtonText}>
            {isScanning ? 'Escaneando...' : 'Tocar para Escanear'}
          </Text>
        </TouchableOpacity>
      </View>
      
      {lastScan && (
        <View style={styles.lastScanContainer}>
          <Text style={styles.lastScanLabel}>Último escaneo:</Text>
          <Text style={styles.lastScanValue}>{lastScan}</Text>
        </View>
      )}
      
      <View style={styles.instructions}>
        <Text style={styles.instructionsTitle}>Instrucciones:</Text>
        <Text style={styles.instructionsText}>
          1. Presiona el botón "Tocar para Escanear"{'\n'}
          2. Acerca el dispositivo al tag NFC (1-4 cm){'\n'}
          3. Mantén quieto hasta sentir la vibración{'\n'}
          4. Completa el formulario de registro
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f2f5',
    padding: 20
  },
  header: {
    alignItems: 'center',
    marginBottom: 40
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#262626'
  },
  subtitle: {
    fontSize: 14,
    color: '#8c8c8c',
    marginTop: 8
  },
  scanArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  scanButton: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5
  },
  scanButtonActive: {
    backgroundColor: '#f6ffed',
    borderWidth: 3,
    borderColor: '#52c41a'
  },
  scanButtonText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
    color: '#262626'
  },
  lastScanContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20
  },
  lastScanLabel: {
    fontSize: 12,
    color: '#8c8c8c',
    marginBottom: 4
  },
  lastScanValue: {
    fontSize: 14,
    fontFamily: 'monospace',
    color: '#262626'
  },
  instructions: {
    backgroundColor: '#e6f7ff',
    padding: 16,
    borderRadius: 8
  },
  instructionsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0050b3',
    marginBottom: 8
  },
  instructionsText: {
    fontSize: 13,
    color: '#0050b3',
    lineHeight: 20
  }
});
```

---

## 6. INTEGRACIÓN CON SISTEMAS EXTERNOS

### 6.1 Webhook para Notificaciones

```java
@RestController
@RequestMapping("/api/v1/webhooks")
public class WebhookController {
    
    @Autowired
    private WebhookService webhookService;
    
    /**
     * Configurar webhook para recibir notificaciones
     */
    @PostMapping("/configure")
    @PreAuthorize("hasRole('PROVEEDOR')")
    public ResponseEntity<WebhookConfig> configureWebhook(
        @RequestBody WebhookConfigRequest request,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        Long empresaId = getCurrentEmpresaId(userDetails);
        
        WebhookConfig config = webhookService.configurarWebhook(
            empresaId,
            request.getUrl(),
            request.getEventos(),
            request.getSecret()
        );
        
        return ResponseEntity.ok(config);
    }
}

@Service
public class WebhookService {
    
    /**
     * Envía notificación cuando se pega un tag
     */
    @Async
    public void notificarPegado(RfidTag tag) {
        List<WebhookConfig> webhooks = webhookRepository
            .findByEmpresaIdAndEventoTipo(
                tag.getEmpresaId(),
                EventoWebhook.TAG_PEGADO
            );
        
        for (WebhookConfig webhook : webhooks) {
            try {
                enviarWebhook(webhook, buildPayload(tag));
            } catch (Exception e) {
                log.error("Error enviando webhook: {}", e.getMessage());
            }
        }
    }
    
    private void enviarWebhook(WebhookConfig webhook, Map<String, Object> payload) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("X-SICREP-Signature", generarSignature(payload, webhook.getSecret()));
        
        HttpEntity<Map<String, Object>> request = new HttpEntity<>(payload, headers);
        
        restTemplate.postForEntity(webhook.getUrl(), request, String.class);
    }
}
```

---

## 7. REPORTES Y ANALYTICS

### 7.1 Generación de Reportes

```java
@Service
public class ReporteService {
    
    /**
     * Genera reporte de trazabilidad en PDF
     */
    public byte[] generarReportePDF(Long empresaId, LocalDate fechaInicio, LocalDate fechaFin) {
        // Obtener datos
        List<RfidTag> tags = rfidTagRepository.findByEmpresaIdAndFechaPegadoBetween(
            empresaId, fechaInicio, fechaFin
        );
        
        // Generar PDF con iText
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4);
        PdfWriter.getInstance(document, baos);
        
        document.open();
        
        // Título
        Font titleFont = new Font(Font.FontFamily.HELVETICA, 18, Font.BOLD);
        Paragraph title = new Paragraph("Reporte de Trazabilidad RFID", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        document.add(title);
        
        // Información general
        document.add(new Paragraph(
            String.format("Período: %s - %s", fechaInicio, fechaFin)
        ));
        document.add(new Paragraph(
            String.format("Total Tags: %d", tags.size())
        ));
        document.add(new Paragraph("\n"));
        
        // Tabla de tags
        PdfPTable table = new PdfPTable(6);
        table.setWidthPercentage(100);
        table.addCell("UID");
        table.addCell("Producto");
        table.addCell("SKU");
        table.addCell("Fecha Pegado");
        table.addCell("Validaciones");
        table.addCell("Estado");
        
        for (RfidTag tag : tags) {
            table.addCell(tag.getUid());
            table.addCell(tag.getEmbalajeTipo());
            table.addCell(tag.getEmbalajeSku());
            table.addCell(tag.getFechaPegado().toString());
            table.addCell(String.valueOf(tag.getCantidadValidaciones()));
            table.addCell(tag.getStatus().toString());
        }
        
        document.add(table);
        
        // Gráficos de estadísticas
        // ... agregar gráficos con JFreeChart
        
        document.close();
        
        return baos.toByteArray();
    }
}
```

---

## 8. CONFIGURACIÓN DE DEPLOYMENT

### 8.1 Docker Compose

```yaml
version: '3.8'

services:
  # Backend
  sicrep-backend:
    build: ./backend
    ports:
      - "8080:8080"
    environment:
      - SPRING_DATASOURCE_URL=jdbc:mysql://mysql:3306/sicrep
      - SPRING_REDIS_HOST=redis
      - ELASTICSEARCH_HOST=elasticsearch
      - BLOCKCHAIN_NETWORK=ethereum-mainnet
    depends_on:
      - mysql
      - redis
      - elasticsearch
    
  # MySQL
  mysql:
    image: mysql:8.0
    environment:
      - MYSQL_DATABASE=sicrep
      - MYSQL_ROOT_PASSWORD=root123
    volumes:
      - mysql-data:/var/lib/mysql
      - ./sql/schema.sql:/docker-entrypoint-initdb.d/01-schema.sql
      - ./sql/data.sql:/docker-entrypoint-initdb.d/02-data.sql
    
  # Redis (Cache)
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    
  # Elasticsearch (Búsqueda)
  elasticsearch:
    image: elasticsearch:8.8.0
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
    ports:
      - "9200:9200"
    volumes:
      - es-data:/usr/share/elasticsearch/data
    
  # Frontend
  sicrep-frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - sicrep-backend

volumes:
  mysql-data:
  es-data:
```

---

## 9. SEGURIDAD

### 9.1 Autenticación y Autorización

```java
@Configuration
@EnableWebSecurity
public class SecurityConfig extends WebSecurityConfigurerAdapter {
    
    @Override
    protected void configure(HttpSecurity http) throws Exception {
        http
            .authorizeRequests()
                // Endpoints públicos
                .antMatchers("/api/v1/rfid/*/trazabilidad").permitAll()
                .antMatchers("/api/v1/rfid/validar").permitAll()
                
                // Endpoints protegidos
                .antMatchers("/api/v1/rfid/asignar-empresa").hasAnyRole("CPS", "ADMIN")
                .antMatchers("/api/v1/rfid/registrar-pegado").hasRole("PROVEEDOR")
                .antMatchers("/api/v1/rfid/dashboard/**").hasRole("PROVEEDOR")
                
                .anyRequest().authenticated()
            .and()
            .oauth2ResourceServer()
                .jwt();
    }
}
```

---

## DOCUMENTACIÓN GENERADA
**Fecha:** Noviembre 2025  
**Versión:** 1.0  
**Tipo:** IMPLEMENTACIÓN FUNCIONAL - NO DEMO  
**Estado:** LISTO PARA DESARROLLO

# SICREP - INFRAESTRUCTURA RFID Y ROL TÉCNICO
## Hardware, Instalación, Configuración y Gestión Técnica

**Versión:** 1.0  
**Fecha:** 23 Noviembre 2025  
**Tipo:** Implementación Funcional (NO Demo)

---

## TABLA DE CONTENIDOS

1. [Hardware RFID Requerido](#hardware)
2. [Tipos de Instalación](#tipos-instalacion)
3. [Instalación Física Paso a Paso](#instalacion-fisica)
4. [Configuración de Red y Software](#configuracion-software)
5. [Nuevo Rol: TÉCNICO_RFID](#rol-tecnico)
6. [Dashboard del Técnico](#dashboard-tecnico)
7. [Gestión de Dispositivos](#gestion-dispositivos)
8. [APIs de Integración con Hardware](#apis-hardware)
9. [Calibración y Mantenimiento](#calibracion)
10. [Troubleshooting](#troubleshooting)

---

<a name="hardware"></a>
## 1. HARDWARE RFID REQUERIDO

### 1.1 Componentes del Sistema RFID

```
┌────────────────────────────────────────────────────────────┐
│          ECOSISTEMA HARDWARE RFID SICREP                   │
└────────────────────────────────────────────────────────────┘

┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐
│   TAGS NFC       │  │  LECTORES FIJOS  │  │   PORTALES   │
│   (Productos)    │  │  (Estaciones)    │  │  (Puertas)   │
└──────────────────┘  └──────────────────┘  └──────────────┘
        │                      │                     │
        └──────────────────────┴─────────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │  MIDDLEWARE     │
                    │  SICREP RFID    │
                    └─────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │  BACKEND API    │
                    │  Spring Boot    │
                    └─────────────────┘
```

### 1.2 Tags NFC/RFID

**NTAG216 (Recomendado para SICREP):**

| Especificación | Valor |
|----------------|-------|
| Tipo | NFC Forum Type 2 |
| Protocolo | ISO14443A |
| Frecuencia | 13.56 MHz (HF) |
| Memoria | 888 bytes |
| UID | 7 bytes único |
| Rango lectura | 0-10 cm (móvil), 0-30 cm (lector fijo) |
| Ciclos escritura | 100,000 |
| Retención datos | 10 años |
| Temperatura | -25°C a 70°C |
| Formato | Adhesivo, tag rígido, inlay |
| Precio | $200-$500 CLP/unidad |

**Proveedores Recomendados Chile:**
- **TagMaster Chile** (www.tagmaster.cl)
- **RFID Chile** (www.rfidchile.cl)
- **NFC Solutions Chile** (importación directa)

**Especificaciones Físicas:**
```
┌─────────────────────────────────────┐
│  TAG NFC NTAG216 - ADHESIVO         │
│                                     │
│  Dimensiones: 25mm x 25mm           │
│  Grosor: 0.5mm                      │
│  Adhesivo: 3M industrial            │
│  Resistente: Agua, polvo            │
│                                     │
│  [Antena en espiral]                │
│  [Chip NXP NTAG216]                 │
│                                     │
│  UID: 04:E1:23:A2:3D:6F:80          │
│  Memoria: 888 bytes                 │
└─────────────────────────────────────┘
```

---

### 1.3 Lectores RFID Fijos (Estaciones de Trabajo)

**Modelo Recomendado: ACR122U (USB Desktop Reader)**

| Especificación | Valor |
|----------------|-------|
| Interface | USB 2.0 |
| Protocolo | ISO14443A/B, NFC |
| Frecuencia | 13.56 MHz |
| Rango | 0-50mm |
| LED | Indicador multicolor |
| Buzzer | Sonido confirmación |
| Drivers | Windows, Linux, macOS |
| SDK | PC/SC, LLCP, NFC |
| Precio | $50,000-$80,000 CLP |

**Alternativa Enterprise: Impinj Speedway R420**

| Especificación | Valor |
|----------------|-------|
| Tipo | UHF RFID Reader |
| Frecuencia | 860-960 MHz |
| Antenas | 4 puertos |
| Rango | Hasta 10 metros |
| Interface | Ethernet, RS-232 |
| POE | Sí (802.3af) |
| Procesamiento | 750+ tags/seg |
| Precio | $1,500,000-$2,500,000 CLP |

**Configuración Típica en Planta:**

```
                    PLANTA DE PRODUCCIÓN
┌────────────────────────────────────────────────────────────┐
│                                                            │
│  LÍNEA 1                    LÍNEA 2                        │
│  ┌─────────┐                ┌─────────┐                   │
│  │ LECTOR  │                │ LECTOR  │                   │
│  │ ACR122U │                │ ACR122U │                   │
│  └────┬────┘                └────┬────┘                   │
│       │USB                       │USB                      │
│       ▼                          ▼                         │
│  ┌─────────┐                ┌─────────┐                   │
│  │  PC 1   │                │  PC 2   │                   │
│  │Middleware│               │Middleware│                  │
│  └────┬────┘                └────┬────┘                   │
│       └──────────┬───────────────┘                        │
│                  │Ethernet                                 │
│                  ▼                                         │
│            ┌──────────┐                                    │
│            │ SWITCH   │                                    │
│            │ RED LAN  │                                    │
│            └─────┬────┘                                    │
│                  │                                         │
└──────────────────┼─────────────────────────────────────────┘
                   │Internet
                   ▼
              ┌──────────┐
              │ SERVIDOR │
              │  SICREP  │
              └──────────┘
```

---

### 1.4 Portales RFID (Control de Acceso/Salida)

**Portal RFID Básico - Puerta Individual**

| Componente | Especificación |
|------------|----------------|
| **Antenas** | 2x antenas planas (derecha/izquierda) |
| **Dimensiones** | 2.2m alto x 1.2m ancho |
| **Lector** | Impinj R420 o similar |
| **Rango detección** | 0-3 metros |
| **Velocidad paso** | <10 km/h (caminando) |
| **Tasa lectura** | 99.9% |
| **Alimentación** | 110-220V AC + POE |
| **Salida** | Ethernet, RS-232, GPIO |
| **Precio** | $3,000,000-$5,000,000 CLP |

**Diagrama Portal RFID:**

```
         PORTAL RFID - VISTA FRONTAL
         
    2.2m │
         │   ┌─────────────────┐
         │   │   ANTENA IZQ    │
    1.8m │   │   [══════════]  │
         │   │                 │
         │   │                 │
    1.0m │   │     PASO        │
         │   │   ←────→        │
         │   │    1.2m         │
    0.5m │   │                 │
         │   │   [══════════]  │
         │   │   ANTENA DER    │
    0.0m └───┴─────────────────┘
         
              ┌──────────┐
              │  LECTOR  │
              │ Impinj   │
              │  R420    │
              └─────┬────┘
                    │Ethernet
                    ▼
              ┌──────────┐
              │  PC/     │
              │Middleware│
              └──────────┘
```

**Portal RFID Túnel (Alto Volumen):**

```
         PORTAL TÚNEL RFID
         
    ┌─────────────────────────┐
    │  ⚡ ANTENA SUPERIOR ⚡   │
    ├─────────────────────────┤
    │ ▐                     ▌ │
    │ ▐   CINTA TRANSPOR   ▌ │ 2.5m
    │ ▐   TADORA           ▌ │
    │ ▐   ═══════════════  ▌ │
    │ ▐                     ▌ │
    │ ▐ ANTENA        ANTENA▌ │
    │ ▐  IZQ            DER ▌ │
    └─┴───────────────────┴─┘
        3.0m ancho
    
    • 4 antenas (superior, inferior, izq, der)
    • 2 lectores Impinj R420
    • Velocidad: hasta 2 m/s
    • Lectura: 100% tags en caja/pallet
    • Precio: $8,000,000-$12,000,000 CLP
```

**Configuración Típica Portal de Salida:**

```
BODEGA/ALMACÉN
┌────────────────────────────────────────┐
│                                        │
│  [Productos con tags RFID]             │
│                                        │
│                  ↓                     │
│          ┌───────────────┐             │
│          │ PORTAL RFID   │             │
│          │   SALIDA      │             │
│          └───────┬───────┘             │
│                  │                     │
│         Lectura Automática             │
│                  │                     │
│                  ▼                     │
│          ┌───────────────┐             │
│          │  MIDDLEWARE   │             │
│          │  + DISPLAY    │             │
│          └───────┬───────┘             │
│                  │                     │
│                  ▼                     │
│          ┌───────────────┐             │
│          │   VALIDACIÓN  │             │
│          │   EN PANTALLA │             │
│          │   ✓ Autorizado│             │
│          └───────────────┘             │
│                                        │
└────────────────────────────────────────┘
                  │
                  ▼ Internet
         ┌─────────────────┐
         │  SERVIDOR SICREP│
         │  API Backend    │
         └─────────────────┘
```

---

### 1.5 Middleware RFID (Software Integración)

**LLRP Middleware (Low Level Reader Protocol)**

| Componente | Descripción |
|------------|-------------|
| **Función** | Interfaz entre lectores hardware y SICREP API |
| **Protocolos** | LLRP, PC/SC, NFC |
| **Plataforma** | Java, Node.js, Python |
| **Features** | - Detección automática lectores<br>- Pool de conexiones<br>- Event streaming<br>- Buffer inteligente<br>- Retry logic |
| **Deployment** | Docker container en edge |
| **Precio** | Open source (gratuito) |

**Arquitectura Middleware:**

```
┌──────────────────────────────────────────────────────────┐
│                  MIDDLEWARE SICREP RFID                  │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐        │
│  │  MÓDULO    │  │  MÓDULO    │  │  MÓDULO    │        │
│  │  LLRP      │  │  PC/SC     │  │   NFC      │        │
│  │ (Impinj)   │  │ (ACR122)   │  │  (Móvil)   │        │
│  └──────┬─────┘  └──────┬─────┘  └──────┬─────┘        │
│         │                │                │              │
│         └────────────────┴────────────────┘              │
│                         │                                │
│                         ▼                                │
│              ┌────────────────────┐                      │
│              │   EVENT PROCESSOR  │                      │
│              │   - Parse UID      │                      │
│              │   - Validate tag   │                      │
│              │   - Enrich data    │                      │
│              │   - Queue events   │                      │
│              └─────────┬──────────┘                      │
│                        │                                 │
│                        ▼                                 │
│              ┌────────────────────┐                      │
│              │   API CONNECTOR    │                      │
│              │   POST /api/v1/... │                      │
│              │   - HTTP client    │                      │
│              │   - Retry logic    │                      │
│              │   - Auth JWT       │                      │
│              └─────────┬──────────┘                      │
│                        │                                 │
└────────────────────────┼─────────────────────────────────┘
                         │HTTPS
                         ▼
                  ┌─────────────┐
                  │   SICREP    │
                  │   BACKEND   │
                  └─────────────┘
```

---

<a name="tipos-instalacion"></a>
## 2. TIPOS DE INSTALACIÓN

### 2.1 Instalación Tipo A: Estación de Trabajo (Línea de Producción)

**Caso de Uso:** Registro de pegado de tags en productos

**Hardware Necesario:**
- 1x Lector ACR122U (USB)
- 1x PC/Laptop con Windows 10+
- 1x Monitor touch opcional
- Red LAN/WiFi

**Layout Físico:**

```
┌────────────────────────────────────────┐
│   ESTACIÓN DE PEGADO - LÍNEA 1        │
├────────────────────────────────────────┤
│                                        │
│  ┌─────────┐         ┌─────────────┐  │
│  │ MONITOR │         │   LECTOR    │  │
│  │  24"    │         │   RFID      │  │
│  │ TOUCH   │         │  ACR122U    │  │
│  └────┬────┘         └──────┬──────┘  │
│       │                     │          │
│       └──────────┬──────────┘          │
│                  │USB                  │
│            ┌─────▼──────┐              │
│            │     PC     │              │
│            │ i3/4GB RAM │              │
│            │Middleware  │              │
│            └─────┬──────┘              │
│                  │Ethernet             │
│                  ▼                     │
│         [Internet/LAN]                 │
│                                        │
│  ┌──────────────────────────────────┐ │
│  │  MESA DE TRABAJO                 │ │
│  │  - Productos                     │ │
│  │  - Tags NFC                      │ │
│  │  - Herramientas                  │ │
│  └──────────────────────────────────┘ │
└────────────────────────────────────────┘
```

**Costo Estimado:** $800,000 - $1,200,000 CLP

---

### 2.2 Instalación Tipo B: Portal de Salida (Control Despacho)

**Caso de Uso:** Validación automática de productos al salir de bodega

**Hardware Necesario:**
- 1x Portal RFID (2 antenas + lector Impinj R420)
- 1x PC industrial
- 1x Display 32" para feedback visual
- 1x Semáforo LED (Rojo/Verde)
- Red LAN

**Layout Físico:**

```
┌────────────────────────────────────────────────────┐
│        PORTAL SALIDA BODEGA                        │
├────────────────────────────────────────────────────┤
│                                                    │
│              ┌───────────────┐                     │
│              │  DISPLAY 32"  │                     │
│              │  FEEDBACK     │                     │
│              └───────────────┘                     │
│                                                    │
│  ┌─────────┐                        ┌─────────┐   │
│  │ ANTENA  │                        │ ANTENA  │   │
│  │   IZQ   │      PASO VEHÍCULO     │   DER   │   │
│  │  [═══]  │  ◄═══════════════════► │  [═══]  │   │
│  └────┬────┘      3.5m ancho        └────┬────┘   │
│       │                                  │         │
│       └────────────┬─────────────────────┘         │
│                    │Cable                          │
│              ┌─────▼──────┐                        │
│              │   LECTOR   │                        │
│              │ Impinj R420│                        │
│              └─────┬──────┘                        │
│                    │Ethernet + POE                 │
│              ┌─────▼──────┐                        │
│              │     PC     │                        │
│              │ Industrial │                        │
│              │Middleware  │                        │
│              └─────┬──────┘                        │
│                    │                               │
│              ┌─────▼──────┐                        │
│              │ SEMÁFORO   │                        │
│              │ 🔴 ROJO    │                        │
│              │ 🟢 VERDE   │                        │
│              └────────────┘                        │
│                                                    │
└────────────────────────────────────────────────────┘
```

**Costo Estimado:** $4,500,000 - $6,500,000 CLP

---

### 2.3 Instalación Tipo C: Túnel RFID (Alto Volumen)

**Caso de Uso:** Lectura masiva de pallets completos con múltiples productos

**Hardware Necesario:**
- 1x Túnel RFID (4 antenas + 2 lectores)
- 1x Cinta transportadora integrada
- 1x Sistema de sensores (trigger)
- 1x PLC para control
- 1x PC industrial
- Red LAN

**Layout Físico:**

```
┌──────────────────────────────────────────────────────┐
│          TÚNEL RFID - ALTO VOLUMEN                   │
├──────────────────────────────────────────────────────┤
│                                                      │
│  ENTRADA                                    SALIDA   │
│     ↓                                         ↓      │
│  ┌────┐  ┌───────────────────────────────┐  ┌────┐  │
│  │SENS│  │    ⚡ ANTENA SUPERIOR ⚡      │  │SENS│  │
│  │ OR │  ├───────────────────────────────┤  │ OR │  │
│  └──┬─┘  │ ▌                         ▌   │  └──┬─┘  │
│     │    │ ▌                         ▌   │     │    │
│     │    │▐▌    CINTA TRANSPORTA    ▐▌   │     │    │
│     │    │▐▌    ══════════════════  ▐▌   │     │    │
│     │    │ ▌                         ▌   │     │    │
│     │    │ ▌  ANTENA          ANTENA ▌   │     │    │
│     │    │ ▌   IZQ              DER  ▌   │     │    │
│     │    └─┴─────────────────────────┴───┘     │    │
│     │           3.0m ancho                     │    │
│     │                                          │    │
│     │          ┌───────────────┐               │    │
│     └─────────►│  PLC CONTROL  │◄──────────────┘    │
│                └───────┬───────┘                    │
│                        │                            │
│                  ┌─────▼──────┐                     │
│                  │  2x LECTOR │                     │
│                  │ Impinj R420│                     │
│                  └─────┬──────┘                     │
│                        │Ethernet                    │
│                  ┌─────▼──────┐                     │
│                  │     PC     │                     │
│                  │ Industrial │                     │
│                  │Middleware  │                     │
│                  └────────────┘                     │
│                                                      │
└──────────────────────────────────────────────────────┘

Características:
• Velocidad: 0.5 m/s (cinta)
• Capacidad: 1 pallet cada 15 segundos
• Lecturas simultáneas: hasta 500 tags
• Tasa éxito: 99.9%
• Integración: Semáforo + alarma
```

**Costo Estimado:** $10,000,000 - $15,000,000 CLP

---

<a name="instalacion-fisica"></a>
## 3. INSTALACIÓN FÍSICA PASO A PASO

### 3.1 Instalación Estación de Trabajo (Tipo A)

**FASE 1: PREPARACIÓN (1 día)**

```
DÍA 1 - PREPARACIÓN DEL SITIO
─────────────────────────────

Checklist Pre-Instalación:
□ Verificar punto de red Ethernet activo
□ Confirmar alimentación 220V disponible
□ Espacio mínimo: 2m x 1.5m
□ Altura mesa: 75-85cm
□ Iluminación adecuada (>500 lux)
□ Verificar conectividad internet (>10 Mbps)

Materiales Necesarios:
□ 1x Lector ACR122U
□ 1x Cable USB 2.0 (1.5m)
□ 1x PC/Laptop Windows 10+
□ 1x Cable Ethernet Cat6
□ 1x Multitoma con protección
□ 1x Mesa de trabajo
□ Tags NFC de prueba (10 unidades)

Herramientas:
□ Destornilladores
□ Cinta métrica
□ Nivel
□ Bridas para cables
□ Etiquetas identificación
```

**FASE 2: INSTALACIÓN HARDWARE (2 horas)**

```
PASO 1: MONTAR LECTOR RFID (15 min)
────────────────────────────────────

1. Desempacar lector ACR122U
2. Verificar contenido:
   ✓ Lector ACR122U
   ✓ Cable USB
   ✓ CD con drivers (opcional)
   ✓ Manual usuario

3. Posicionar lector en mesa:
   - Zona accesible operario
   - A 20-30cm del borde
   - Superficie plana y estable

4. Conectar cable USB:
   - Puerto USB 2.0 o 3.0 del PC
   - Verificar LED enciende (rojo)

┌─────────────────────────────────┐
│  POSICIÓN ÓPTIMA LECTOR         │
│                                 │
│      ┌────────────┐             │
│      │  MONITOR   │             │
│      └────────────┘             │
│                                 │
│  ┌────────────────────────┐    │
│  │   MESA DE TRABAJO      │    │
│  │                        │    │
│  │  [LECTOR]     [TECLADO]│    │
│  │   ACR122U              │    │
│  │                        │    │
│  │  Zona de Tags          │    │
│  │  ▢ ▢ ▢ ▢ ▢            │    │
│  └────────────────────────┘    │
│                                 │
└─────────────────────────────────┘


PASO 2: INSTALAR DRIVERS (20 min)
──────────────────────────────────

Windows 10/11:
1. Conectar lector → Windows instala drivers automático
2. Abrir "Administrador de Dispositivos"
3. Verificar en "Lectores de tarjetas inteligentes":
   ✓ ACS ACR122U PICC Interface

Si no aparece:
1. Descargar drivers: https://www.acs.com.hk/
2. Ejecutar instalador
3. Reiniciar PC
4. Verificar nuevamente

Linux (Ubuntu/Debian):
```bash
# Instalar pcscd (PC/SC Daemon)
sudo apt-get update
sudo apt-get install pcscd pcsc-tools

# Verificar lector detectado
pcsc_scan

# Debe mostrar:
# Reader 0: ACS ACR122U PICC Interface 00 00
```


PASO 3: CONFIGURAR RED (15 min)
────────────────────────────────

1. Conectar cable Ethernet:
   PC → Switch → Internet

2. Verificar conectividad:
   ```cmd
   ping api.sicrep.cl
   ping 8.8.8.8
   ```

3. Abrir puertos firewall:
   - Salida TCP 443 (HTTPS)
   - Salida TCP 3306 (MySQL - si aplica)
   - Entrada TCP 8080 (Middleware - opcional)

4. Configurar IP estática (recomendado):
   IP: 192.168.1.101
   Máscara: 255.255.255.0
   Gateway: 192.168.1.1
   DNS: 8.8.8.8


PASO 4: INSTALAR MIDDLEWARE (30 min)
─────────────────────────────────────

Opción A: Docker (Recomendado)
```bash
# Instalar Docker Desktop
# https://www.docker.com/products/docker-desktop

# Pull imagen middleware
docker pull sicrep/rfid-middleware:latest

# Crear archivo config.yml
cat > config.yml <<EOF
sicrep:
  api_url: https://api.sicrep.cl
  api_key: YOUR_API_KEY_HERE
  empresa_id: 123
  planta_id: 1
  
reader:
  type: ACR122U
  connection: USB
  poll_interval: 500ms
  
logging:
  level: INFO
  output: /var/log/sicrep-middleware.log
EOF

# Ejecutar contenedor
docker run -d \
  --name sicrep-middleware \
  --device=/dev/bus/usb \
  -v $(pwd)/config.yml:/app/config.yml \
  -p 8080:8080 \
  --restart always \
  sicrep/rfid-middleware:latest

# Verificar logs
docker logs -f sicrep-middleware
```

Opción B: Instalación Manual (Java)
```bash
# Instalar Java 17
sudo apt install openjdk-17-jre

# Descargar middleware
wget https://releases.sicrep.cl/middleware/sicrep-middleware-1.0.jar

# Ejecutar
java -jar sicrep-middleware-1.0.jar \
  --server.port=8080 \
  --sicrep.api-url=https://api.sicrep.cl \
  --sicrep.api-key=YOUR_KEY
```


PASO 5: PRUEBAS FUNCIONALES (30 min)
─────────────────────────────────────

Test 1: Lectura de Tag
```bash
# Colocar tag NFC sobre lector
# Middleware debe detectar y mostrar:

[INFO] Tag detected: 04:E1:23:A2:3D:6F:80
[INFO] Sending to SICREP API...
[INFO] Response: 200 OK
```

Test 2: Registro de Pegado
```bash
# Desde app web SICREP:
1. Login como PROVEEDOR
2. Ir a "Registrar Pegado"
3. Colocar tag sobre lector
4. Completar formulario
5. Guardar

# Verificar:
✓ UID leído correctamente
✓ Datos guardados en BD
✓ Evento registrado
✓ Notificación recibida
```

Test 3: Latencia
```bash
# Medir tiempo de respuesta:
- Lectura tag: <100ms
- Envío API: <500ms
- Response total: <1 segundo

# Si >1 segundo → revisar:
- Conexión internet
- Configuración middleware
- Performance PC
```


PASO 6: DOCUMENTACIÓN (15 min)
───────────────────────────────

1. Completar ficha de instalación:
┌─────────────────────────────────────┐
│ FICHA INSTALACIÓN RFID              │
├─────────────────────────────────────┤
│ Fecha: 23/11/2025                   │
│ Técnico: Juan Pérez                 │
│ Cliente: Embalajes SpA              │
│ Planta ID: 1                        │
│                                     │
│ Hardware Instalado:                 │
│ • Lector: ACR122U                   │
│   Serial: ACS001234                 │
│ • PC: Dell Optiplex 3070            │
│   IP: 192.168.1.101                 │
│                                     │
│ Tests Realizados:                   │
│ ✓ Lectura tags                      │
│ ✓ Conexión API                      │
│ ✓ Registro pegado                   │
│                                     │
│ Firma Técnico: __________           │
│ Firma Cliente: __________           │
└─────────────────────────────────────┘

2. Tomar fotos de instalación

3. Actualizar inventario en sistema SICREP:
   POST /api/v1/dispositivos/rfid
   {
     "tipo": "LECTOR_FIJO",
     "modelo": "ACR122U",
     "serial": "ACS001234",
     "ubicacion": "Planta 1 - Línea 1",
     "ip": "192.168.1.101",
     "estado": "ACTIVO",
     "fecha_instalacion": "2025-11-23"
   }
```

---

### 3.2 Instalación Portal RFID (Tipo B)

**FASE 1: OBRA CIVIL (2-3 días)**

```
DÍA 1-2: PREPARACIÓN SITIO
──────────────────────────

Ubicación Portal:
□ Ancho mínimo: 4 metros
□ Alto libre: 2.5 metros
□ Piso nivelado (desnivel <2cm)
□ Punto eléctrico 220V 20A
□ Punto red Ethernet
□ Iluminación adecuada
□ Drenaje (si exterior)

Obra Civil Necesaria:
1. Excavación para bases:
   - 2 bases de 50x50x80cm
   - Distancia entre bases: 3.5m
   - Profundidad: 60cm

2. Fundaciones:
   - Hormigón H25
   - Fierro de 12mm
   - Pernos anclaje M16

3. Canalizaciones:
   - Tubería PVC 2" para cables
   - Desde bases → sala control
   - Longitud típica: 10-15 metros

4. Piso:
   - Pavimento nivelado
   - Marcas de carril pintadas
   - Reflectores si aplica


DÍA 3: MONTAJE ESTRUCTURA
──────────────────────────

Secuencia de Montaje:
1. Instalar postes laterales (2 horas)
   - Atornillar a pernos anclaje
   - Verificar verticalidad con plomada
   - Nivel: <1° desviación

2. Instalar viga superior (1 hora)
   - Unir postes con viga
   - Atornillar pernos M12
   - Verificar escuadra

3. Montar antenas (2 horas por antena)
   - Antena izquierda
   - Antena derecha
   - Ajustar ángulo: 0° (perpendicular al paso)
   - Altura óptima: 1.8m desde suelo

4. Cableado (3 horas)
   - Cable coaxial RF: LMR-400
   - Cable alimentación: 3x2.5mm²
   - Cable Ethernet: Cat6 STP
   - Pasar por canalizaciones
   - Dejar holgura 20cm en cada extremo
```

**FASE 2: INSTALACIÓN ELECTRÓNICA (1 día)**

```
PASO 1: INSTALAR LECTOR (2 horas)
──────────────────────────────────

1. Ubicar lector Impinj R420:
   - Rack 19" o caja IP65
   - Cerca del portal (<15m cable)
   - Ventilación adecuada

2. Conectar antenas:
   ```
   LECTOR          ANTENAS
   Puerto 1  ────► Antena Izquierda
   Puerto 2  ────► Antena Derecha
   Puerto 3  ────► (Reserva)
   Puerto 4  ────► (Reserva)
   ```

3. Conectar alimentación:
   - POE+ 802.3at (30W)
   - O fuente 12V 3A

4. Conectar red:
   - Cable Ethernet a switch
   - Verificar link LED


PASO 2: CONFIGURAR LECTOR (3 horas)
────────────────────────────────────

1. Descubrir IP del lector:
   ```bash
   # Usar herramienta Impinj
   java -jar ImpinjMultiReaderUtility.jar
   
   # O escanear red:
   nmap -p 5084 192.168.1.0/24
   ```

2. Acceder vía web:
   http://192.168.1.200
   User: root
   Pass: impinj

3. Configurar red:
   - IP estática: 192.168.1.200
   - Máscara: 255.255.255.0
   - Gateway: 192.168.1.1

4. Configurar antenas:
   ```
   Antena 1 (Izquierda):
   - Power: 27 dBm
   - Polarization: Linear
   - Mode: Max Throughput
   
   Antena 2 (Derecha):
   - Power: 27 dBm
   - Polarization: Linear
   - Mode: Max Throughput
   ```

5. Configurar LLRP:
   - Enable LLRP: Yes
   - Port: 5084
   - Keep alive: 60 seg


PASO 3: INSTALAR PC + MIDDLEWARE (2 horas)
───────────────────────────────────────────

1. PC Industrial:
   - Montaje en rack o mural
   - Conexión Ethernet
   - Alimentación UPS

2. Instalar middleware:
   ```bash
   docker run -d \
     --name sicrep-portal \
     --network host \
     -v /opt/sicrep/config:/config \
     -e READER_IP=192.168.1.200 \
     -e READER_TYPE=IMPINJ_R420 \
     -e PORTAL_MODE=SALIDA \
     -e EMPRESA_ID=123 \
     -e PLANTA_ID=1 \
     --restart always \
     sicrep/portal-middleware:latest
   ```

3. Configurar display:
   ```yaml
   # config/display.yml
   display:
     type: HDMI
     resolution: 1920x1080
     mode: FULLSCREEN
     
   feedback:
     show_tag_count: true
     show_validation: true
     timeout: 5000ms
     
   colors:
     success: "#00FF00"
     error: "#FF0000"
     warning: "#FFAA00"
   ```


PASO 4: CALIBRACIÓN (3 horas)
──────────────────────────────

1. Test de Rango:
   ```
   Objetivo: 100% lectura en 3 metros
   
   Procedimiento:
   1. Colocar tag en centro del portal
   2. Caminar a velocidad normal
   3. Repetir 20 veces
   4. Medir tasa lectura
   
   Ajustes si <99%:
   - Aumentar power antenas (+1 dBm)
   - Ajustar ángulo antenas (±5°)
   - Reducir velocidad paso
   ```

2. Test de Orientación:
   ```
   Tags en diferentes posiciones:
   - Vertical
   - Horizontal
   - 45° inclinado
   
   Todas deben leerse correctamente
   ```

3. Test de Interferencia:
   ```
   Verificar sin interferencias:
   - Otros lectores RFID cercanos
   - Motores eléctricos
   - Estructuras metálicas
   - Fuentes EMI
   
   Si hay interferencia:
   - Cambiar frecuencia
   - Aumentar shielding
   - Reposicionar antenas
   ```

4. Test de Múltiples Tags:
   ```
   Colocar caja con 50 tags
   Pasar por portal
   
   Resultado esperado:
   - 50/50 tags leídos
   - Tiempo lectura: <2 segundos
   - Sin duplicados
   ```


PASO 5: INTEGRACIÓN CON SICREP (2 horas)
─────────────────────────────────────────

1. Registrar portal en sistema:
   ```bash
   POST /api/v1/dispositivos/portales
   {
     "nombre": "Portal Salida Planta 1",
     "tipo": "PORTAL_RFID",
     "ubicacion": "Puerta Principal",
     "lector_modelo": "Impinj R420",
     "lector_serial": "IMP2001234",
     "cantidad_antenas": 2,
     "empresa_id": 123,
     "planta_id": 1,
     "ip": "192.168.1.200",
     "estado": "ACTIVO"
   }
   ```

2. Configurar reglas de negocio:
   ```yaml
   # Portal en modo SALIDA
   rules:
     - event: TAG_DETECTED
       action: VALIDATE_DESPACHO
       conditions:
         - tag.status == "PEGADO" OR "ACTIVO"
         - tag.empresa_id == portal.empresa_id
       
     - event: VALIDATION_OK
       action: SHOW_GREEN_LIGHT
       duration: 3000ms
       
     - event: VALIDATION_FAIL
       action: SHOW_RED_LIGHT + ALARM
       duration: 5000ms
   ```

3. Test end-to-end:
   ```
   Escenario 1: Tag autorizado
   1. Tag pegado en producto
   2. Producto pasa por portal
   3. Sistema detecta tag
   4. Valida contra BD SICREP
   5. Muestra LUZ VERDE
   6. Registra salida en BD
   
   Escenario 2: Tag no autorizado
   1. Tag desconocido pasa
   2. Sistema detecta tag
   3. No encuentra en BD
   4. Muestra LUZ ROJA + ALARMA
   5. Registra alerta
   6. Notifica a supervisor
   ```
```

**FASE 3: PUESTA EN MARCHA (1 día)**

```
PASO 1: CAPACITACIÓN PERSONAL (3 horas)
────────────────────────────────────────

1. Explicar funcionamiento:
   - Cómo funciona lectura RFID
   - Qué hace el sistema
   - Interpretación luces (verde/rojo)

2. Procedimientos operativos:
   - Velocidad de paso correcta
   - Qué hacer con luz roja
   - Reporte de incidencias

3. Mantenimiento básico:
   - Limpieza antenas
   - Verificación visual
   - Contacto soporte


PASO 2: OPERACIÓN PILOTO (4 horas)
───────────────────────────────────

1. Monitoreo continuo:
   - Técnico presente
   - Supervisar primeros 100 pasos
   - Ajustar según necesidad

2. Registro de incidencias:
   - Falsos positivos: 0
   - Falsos negativos: 0
   - Lecturas duplicadas: 0

3. Optimización:
   - Ajustar sensibilidad
   - Afinar reglas de negocio
   - Optimizar tiempos


PASO 3: CERTIFICACIÓN (1 hora)
───────────────────────────────

1. Tests de aceptación:
   ✓ Tasa lectura: >99%
   ✓ Tiempo respuesta: <2 seg
   ✓ Integración SICREP: OK
   ✓ Display feedback: OK
   ✓ Logs guardados: OK

2. Firma acta entrega:
   - Cliente acepta instalación
   - Documentación entregada
   - Garantía activada (12 meses)

3. Activar soporte:
   - 24/7 teléfono
   - Email soporte@sicrep.cl
   - Acceso remoto configurado
```

---

<a name="rol-tecnico"></a>
## 4. NUEVO ROL: TÉCNICO_RFID

### 4.1 Definición del Rol

```yaml
Rol: TÉCNICO_RFID
Nivel: 5 (Operacional especializado)
Categoría: Técnico de Campo

Descripción:
  Rol especializado en instalación, configuración, mantenimiento
  y soporte de infraestructura hardware RFID (lectores, antenas,
  portales). Responsable de la operación correcta de todos los
  dispositivos RFID del sistema SICREP.

Reporta a: MANAGER_OPERACIONES

Características:
  • Técnico certificado en RFID
  • Conocimientos de electrónica
  • Experiencia en redes LAN
  • Habilidades de troubleshooting
  • Disponibilidad para terreno
```

### 4.2 Responsabilidades

```yaml
Responsabilidades Principales:

1. INSTALACIÓN:
   - Instalar lectores RFID fijos
   - Montar portales RFID
   - Configurar middleware
   - Integrar con sistema SICREP
   - Documentar instalaciones

2. CONFIGURACIÓN:
   - Configurar parámetros lectores
   - Calibrar antenas
   - Ajustar potencia RF
   - Configurar reglas de negocio
   - Optimizar performance

3. MANTENIMIENTO:
   - Mantenimiento preventivo mensual
   - Limpieza de antenas
   - Verificación de conexiones
   - Actualización de firmware
   - Respaldo de configuraciones

4. SOPORTE:
   - Atender incidencias 24/7
   - Diagnosticar problemas
   - Reparar dispositivos
   - Reemplazar componentes
   - Soporte remoto

5. MONITOREO:
   - Supervisar estado dispositivos
   - Revisar logs de eventos
   - Detectar anomalías
   - Generar reportes técnicos
   - Proponer mejoras

6. CAPACITACIÓN:
   - Entrenar a operarios
   - Explicar funcionamiento RFID
   - Documentar procedimientos
   - Crear manuales de usuario
   - Soporte telefónico
```

### 4.3 Permisos del Sistema

```yaml
Accesos del TÉCNICO_RFID:

MÓDULOS:
  ✅ Dashboard Técnico (personalizado)
  ✅ Gestión de Dispositivos RFID
  ✅ Monitoreo en Tiempo Real
  ✅ Logs y Diagnóstico
  ✅ Configuración de Dispositivos
  ✅ Mantenimiento Programado
  ✅ Incidencias y Tickets
  ✅ Inventario de Hardware
  ✅ Documentación Técnica
  🚫 Certificación de Empresas (no tiene acceso)
  🚫 Evaluación de Proyectos (no tiene acceso)
  🚫 Datos financieros (no tiene acceso)
  🚫 Información confidencial de clientes (solo técnica)

PERMISOS ESPECÍFICOS:

DISPOSITIVOS RFID:
  - Crear: Registrar nuevo dispositivo
  - Leer: Ver todos los dispositivos
  - Actualizar: Modificar configuración
  - Eliminar: Dar de baja dispositivo
  - Calibrar: Ajustar parámetros RF
  - Diagnosticar: Ejecutar tests
  - Reiniciar: Reboot remoto
  - Actualizar firmware: Upload nueva versión

MONITOREO:
  - Ver estado tiempo real de dispositivos
  - Acceder logs de eventos
  - Ver métricas de performance
  - Recibir alertas de fallas
  - Generar reportes técnicos
  - Exportar datos de diagnóstico

MANTENIMIENTO:
  - Programar mantenimientos
  - Registrar actividades realizadas
  - Subir fotos de instalaciones
  - Actualizar fichas técnicas
  - Registrar repuestos utilizados
  - Cerrar órdenes de trabajo

SOPORTE:
  - Ver tickets asignados
  - Actualizar estado tickets
  - Comunicarse con clientes (técnico)
  - Escalar incidencias críticas
  - Acceso remoto a dispositivos
  - Generar reportes de solución

INVENTARIO:
  - Ver stock de hardware
  - Solicitar repuestos
  - Registrar salidas de almacén
  - Devolver equipos a inventario
  - Ver historial de dispositivos
```

### 4.4 KPIs del Técnico RFID

```yaml
Indicadores de Desempeño:

INSTALACIONES:
  - Meta: 95% instalaciones exitosas primer intento
  - Meta: Tiempo promedio instalación estación < 4 horas
  - Meta: Tiempo promedio instalación portal < 3 días
  - Meta: 100% documentación completa

DISPONIBILIDAD:
  - Meta: >99.5% uptime de dispositivos
  - Meta: MTBF (Mean Time Between Failures) > 6 meses
  - Meta: MTTR (Mean Time To Repair) < 4 horas

CALIDAD:
  - Meta: Tasa de lectura promedio >99%
  - Meta: <1% falsos positivos
  - Meta: <1% falsos negativos
  - Meta: Satisfacción cliente >4.5/5

RESPUESTA:
  - Meta: Respuesta incidencia crítica < 30 min
  - Meta: Resolución remota: 70% casos
  - Meta: Visita terreno si necesario < 24h
  - Meta: Cierre ticket < 48h promedio
```

---

<a name="dashboard-tecnico"></a>
## 5. DASHBOARD DEL TÉCNICO

### 5.1 Layout del Dashboard

```typescript
// src/components/dashboards/TecnicoRFIDDashboard.tsx

const TecnicoRFIDDashboard: React.FC = () => {
  const { user } = useAuth();
  
  const [datos, setDatos] = useState({
    // Dispositivos
    totalDispositivos: 0,
    dispositivosActivos: 0,
    dispositivosOffline: 0,
    dispositivosEnMantenimiento: 0,
    
    // Salud del sistema
    uptimePromedio: 0,
    tasaLecturaPromedio: 0,
    dispositivosConAlertas: 0,
    
    // Trabajo pendiente
    instalacionesPendientes: 0,
    mantenimientosProgramados: 0,
    ticketsAbiertos: 0,
    ticketsCriticos: 0,
    
    // Actividad
    instalacionesHoy: 0,
    reparacionesHoy: 0,
    visitasTerreno: []
  });
  
  return (
    <div className="tecnico-rfid-dashboard">
      
      {/* Sección 1: Estado General del Sistema */}
      <Card title="Estado General - Red RFID SICREP">
        <Row gutter={16}>
          <Col span={6}>
            <Statistic
              title="Dispositivos Totales"
              value={datos.totalDispositivos}
              prefix={<ApartmentOutlined />}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="Activos (Online)"
              value={datos.dispositivosActivos}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="Offline"
              value={datos.dispositivosOffline}
              prefix={<CloseCircleOutlined />}
              valueStyle={{ color: '#cf1322' }}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="En Mantenimiento"
              value={datos.dispositivosEnMantenimiento}
              prefix={<ToolOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Col>
        </Row>
        
        <Divider />
        
        <Row gutter={16}>
          <Col span={8}>
            <Statistic
              title="Uptime Promedio"
              value={datos.uptimePromedio}
              precision={2}
              suffix="%"
              prefix={<RiseOutlined />}
              valueStyle={{ 
                color: datos.uptimePromedio >= 99.5 ? '#3f8600' : '#cf1322' 
              }}
            />
          </Col>
          <Col span={8}>
            <Statistic
              title="Tasa Lectura Promedio"
              value={datos.tasaLecturaPromedio}
              precision={1}
              suffix="%"
              prefix={<ThunderboltOutlined />}
              valueStyle={{ 
                color: datos.tasaLecturaPromedio >= 99 ? '#3f8600' : '#faad14' 
              }}
            />
          </Col>
          <Col span={8}>
            <Statistic
              title="Dispositivos con Alertas"
              value={datos.dispositivosConAlertas}
              prefix={<WarningOutlined />}
              valueStyle={{ 
                color: datos.dispositivosConAlertas > 0 ? '#faad14' : '#3f8600' 
              }}
            />
          </Col>
        </Row>
      </Card>
      
      {/* Sección 2: Mapa de Dispositivos */}
      <Card title="Mapa de Dispositivos RFID" style={{ marginTop: 16 }}>
        <MapaDispositivosRFID 
          dispositivos={datos.dispositivos}
          onDeviceClick={handleDeviceClick}
        />
      </Card>
      
      {/* Sección 3: Trabajo Pendiente */}
      <Card title="Trabajo Pendiente" style={{ marginTop: 16 }}>
        <Row gutter={16}>
          <Col span={6}>
            <Card bordered={false}>
              <Statistic
                title="Instalaciones Pendientes"
                value={datos.instalacionesPendientes}
                prefix={<PlusCircleOutlined />}
              />
              <Button 
                type="link"
                onClick={() => navigate('/tecnico/instalaciones')}
              >
                Ver Detalle
              </Button>
            </Card>
          </Col>
          
          <Col span={6}>
            <Card bordered={false}>
              <Statistic
                title="Mantenimientos Programados"
                value={datos.mantenimientosProgramados}
                prefix={<CalendarOutlined />}
              />
              <Button 
                type="link"
                onClick={() => navigate('/tecnico/mantenimientos')}
              >
                Ver Calendario
              </Button>
            </Card>
          </Col>
          
          <Col span={6}>
            <Card bordered={false}>
              <Statistic
                title="Tickets Abiertos"
                value={datos.ticketsAbiertos}
                prefix={<MessageOutlined />}
              />
              <Button 
                type="link"
                onClick={() => navigate('/tecnico/tickets')}
              >
                Atender Tickets
              </Button>
            </Card>
          </Col>
          
          <Col span={6}>
            <Card bordered={false}>
              <Statistic
                title="Tickets Críticos"
                value={datos.ticketsCriticos}
                prefix={<ExclamationCircleOutlined />}
                valueStyle={{ color: '#cf1322' }}
              />
              {datos.ticketsCriticos > 0 && (
                <Alert
                  message="Atención inmediata requerida"
                  type="error"
                  showIcon
                  style={{ marginTop: 8 }}
                />
              )}
            </Card>
          </Col>
        </Row>
      </Card>
      
      {/* Sección 4: Lista de Dispositivos con Problemas */}
      <Card title="Dispositivos Requieren Atención" style={{ marginTop: 16 }}>
        <TablaDispositivosProblemas />
      </Card>
      
      {/* Sección 5: Actividad del Día */}
      <Card title="Mi Actividad Hoy" style={{ marginTop: 16 }}>
        <Descriptions bordered column={3}>
          <Descriptions.Item label="Instalaciones Completadas">
            <Badge count={datos.instalacionesHoy} showZero />
          </Descriptions.Item>
          <Descriptions.Item label="Reparaciones Realizadas">
            <Badge count={datos.reparacionesHoy} showZero />
          </Descriptions.Item>
          <Descriptions.Item label="Visitas Terreno">
            <Badge count={datos.visitasTerreno.length} showZero />
          </Descriptions.Item>
        </Descriptions>
        
        <Divider>Próximas Visitas Programadas</Divider>
        
        <Timeline>
          {datos.visitasTerreno.map((visita, idx) => (
            <Timeline.Item key={idx} color={visita.urgencia === 'ALTA' ? 'red' : 'blue'}>
              <p><strong>{visita.titulo}</strong></p>
              <p>{visita.cliente} - {visita.ubicacion}</p>
              <p>Hora: {visita.hora}</p>
              <Button size="small" type="primary">
                Ver Detalles
              </Button>
            </Timeline.Item>
          ))}
        </Timeline>
      </Card>
      
      {/* Sección 6: Acciones Rápidas */}
      <Card title="Acciones Rápidas" style={{ marginTop: 16 }}>
        <Space size="middle">
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => navigate('/tecnico/nuevo-dispositivo')}
          >
            Registrar Nuevo Dispositivo
          </Button>
          
          <Button 
            icon={<ToolOutlined />}
            onClick={() => navigate('/tecnico/diagnostico')}
          >
            Herramienta Diagnóstico
          </Button>
          
          <Button 
            icon={<SearchOutlined />}
            onClick={() => navigate('/tecnico/buscar-dispositivo')}
          >
            Buscar Dispositivo
          </Button>
          
          <Button 
            icon={<DownloadOutlined />}
            onClick={() => navigate('/tecnico/reportes')}
          >
            Generar Reporte
          </Button>
          
          <Button 
            icon={<SettingOutlined />}
            onClick={() => navigate('/tecnico/configuracion')}
          >
            Configuración
          </Button>
        </Space>
      </Card>
      
    </div>
  );
};
```

---

<a name="gestion-dispositivos"></a>
## 6. GESTIÓN DE DISPOSITIVOS

### 6.1 Registro de Nuevo Dispositivo

```typescript
// Formulario de registro de dispositivo

interface NuevoDispositivoForm {
  tipo: 'LECTOR_FIJO' | 'LECTOR_MOVIL' | 'PORTAL' | 'ANTENA' | 'GATEWAY';
  marca: string;
  modelo: string;
  serial: string;
  
  // Ubicación
  empresaId: number;
  plantaId: number;
  ubicacionDetallada: string;
  latitud?: number;
  longitud?: number;
  
  // Red
  ip: string;
  mac?: string;
  puerto?: number;
  protocolo: 'LLRP' | 'PC_SC' | 'HTTP' | 'MQTT';
  
  // Configuración
  frecuencia?: number;  // MHz
  potencia?: number;    // dBm
  antenas?: number;
  
  // Documentación
  fechaCompra?: Date;
  proveedor?: string;
  garantiaHasta?: Date;
  manuales?: File[];
  fotos?: File[];
}

const RegistroDispositivoForm: React.FC = () => {
  const [form] = Form.useForm();
  
  const handleSubmit = async (values: NuevoDispositivoForm) => {
    // Upload fotos y manuales
    const fotosUrls = await uploadFiles(values.fotos, 'fotos');
    const manualesUrls = await uploadFiles(values.manuales, 'manuales');
    
    // Crear dispositivo
    const response = await fetch('/api/v1/dispositivos/rfid', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...values,
        fotosUrls,
        manualesUrls,
        estado: 'PENDIENTE_CONFIGURACION',
        fechaRegistro: new Date()
      })
    });
    
    if (response.ok) {
      message.success('Dispositivo registrado exitosamente');
      navigate('/tecnico/dispositivos');
    }
  };
  
  return (
    <Form form={form} onFinish={handleSubmit} layout="vertical">
      <Form.Item 
        name="tipo" 
        label="Tipo de Dispositivo"
        rules={[{ required: true }]}
      >
        <Select>
          <Option value="LECTOR_FIJO">Lector Fijo (Estación)</Option>
          <Option value="PORTAL">Portal RFID</Option>
          <Option value="ANTENA">Antena RFID</Option>
          <Option value="GATEWAY">Gateway/Middleware</Option>
        </Select>
      </Form.Item>
      
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item name="marca" label="Marca" rules={[{ required: true }]}>
            <Input placeholder="Ej: Impinj, ACS, Zebra" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="modelo" label="Modelo" rules={[{ required: true }]}>
            <Input placeholder="Ej: R420, ACR122U" />
          </Form.Item>
        </Col>
      </Row>
      
      <Form.Item name="serial" label="Número de Serie" rules={[{ required: true }]}>
        <Input placeholder="Ej: IMP2001234" />
      </Form.Item>
      
      <Divider>Ubicación</Divider>
      
      <Form.Item name="empresaId" label="Empresa" rules={[{ required: true }]}>
        <Select showSearch placeholder="Seleccionar empresa">
          {/* Opciones de empresas */}
        </Select>
      </Form.Item>
      
      <Form.Item name="plantaId" label="Planta" rules={[{ required: true }]}>
        <Select showSearch placeholder="Seleccionar planta">
          {/* Opciones de plantas */}
        </Select>
      </Form.Item>
      
      <Form.Item name="ubicacionDetallada" label="Ubicación Detallada">
        <TextArea placeholder="Ej: Línea 1, Salida principal, Bodega A" rows={2} />
      </Form.Item>
      
      <Divider>Configuración de Red</Divider>
      
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item name="ip" label="Dirección IP" rules={[{ required: true }]}>
            <Input placeholder="192.168.1.100" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="puerto" label="Puerto">
            <InputNumber placeholder="5084" style={{ width: '100%' }} />
          </Form.Item>
        </Col>
      </Row>
      
      <Form.Item name="protocolo" label="Protocolo" rules={[{ required: true }]}>
        <Select>
          <Option value="LLRP">LLRP (Low Level Reader Protocol)</Option>
          <Option value="PC_SC">PC/SC (Smart Card)</Option>
          <Option value="HTTP">HTTP/REST API</Option>
          <Option value="MQTT">MQTT</Option>
        </Select>
      </Form.Item>
      
      <Divider>Documentación</Divider>
      
      <Form.Item name="fotos" label="Fotos de la Instalación">
        <Upload 
          listType="picture-card"
          multiple
          beforeUpload={() => false}
        >
          <div>
            <PlusOutlined />
            <div style={{ marginTop: 8 }}>Upload</div>
          </div>
        </Upload>
      </Form.Item>
      
      <Form.Item name="manuales" label="Manuales y Documentos">
        <Upload 
          multiple
          beforeUpload={() => false}
        >
          <Button icon={<UploadOutlined />}>Seleccionar Archivos</Button>
        </Upload>
      </Form.Item>
      
      <Form.Item>
        <Space>
          <Button type="primary" htmlType="submit">
            Registrar Dispositivo
          </Button>
          <Button onClick={() => navigate(-1)}>
            Cancelar
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );
};
```

---

### 6.2 Monitor de Dispositivos en Tiempo Real

```typescript
// Monitor en tiempo real de todos los dispositivos

const MonitorDispositivosRealTime: React.FC = () => {
  const [dispositivos, setDispositivos] = useState([]);
  const wsRef = useRef<WebSocket | null>(null);
  
  useEffect(() => {
    // Cargar dispositivos iniciales
    cargarDispositivos();
    
    // Conectar WebSocket para updates en tiempo real
    conectarWebSocket();
    
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);
  
  const conectarWebSocket = () => {
    wsRef.current = new WebSocket('wss://api.sicrep.cl/ws/dispositivos');
    
    wsRef.current.onmessage = (event) => {
      const update = JSON.parse(event.data);
      actualizarDispositivo(update);
    };
  };
  
  const actualizarDispositivo = (update: any) => {
    setDispositivos(prev => 
      prev.map(d => d.id === update.dispositivoId ? { ...d, ...update } : d)
    );
  };
  
  const columns = [
    {
      title: 'Estado',
      key: 'estado',
      render: (record: any) => (
        <Badge 
          status={
            record.estado === 'ONLINE' ? 'success' :
            record.estado === 'OFFLINE' ? 'error' : 'warning'
          }
          text={record.estado}
        />
      )
    },
    {
      title: 'Dispositivo',
      key: 'dispositivo',
      render: (record: any) => (
        <div>
          <Text strong>{record.nombre}</Text>
          <br />
          <Text type="secondary">{record.modelo}</Text>
        </div>
      )
    },
    {
      title: 'Ubicación',
      dataIndex: 'ubicacion',
      key: 'ubicacion'
    },
    {
      title: 'IP',
      dataIndex: 'ip',
      key: 'ip'
    },
    {
      title: 'Uptime',
      key: 'uptime',
      render: (record: any) => (
        <Statistic
          value={record.uptime}
          precision={2}
          suffix="%"
          valueStyle={{ 
            fontSize: '14px',
            color: record.uptime >= 99.5 ? '#3f8600' : '#cf1322' 
          }}
        />
      )
    },
    {
      title: 'Tasa Lectura',
      key: 'tasaLectura',
      render: (record: any) => (
        <Progress 
          percent={record.tasaLectura} 
          status={record.tasaLectura >= 99 ? 'success' : 'exception'}
          size="small"
        />
      )
    },
    {
      title: 'Último Evento',
      key: 'ultimoEvento',
      render: (record: any) => (
        <Text type="secondary">
          {moment(record.ultimoEvento).fromNow()}
        </Text>
      )
    },
    {
      title: 'Acciones',
      key: 'acciones',
      render: (record: any) => (
        <Space>
          <Button 
            size="small" 
            icon={<EyeOutlined />}
            onClick={() => verDetalles(record)}
          >
            Ver
          </Button>
          <Button 
            size="small" 
            icon={<SettingOutlined />}
            onClick={() => configurar(record)}
          >
            Config
          </Button>
          <Button 
            size="small" 
            icon={<ToolOutlined />}
            onClick={() => diagnosticar(record)}
          >
            Test
          </Button>
        </Space>
      )
    }
  ];
  
  return (
    <Card title="Monitor de Dispositivos RFID en Tiempo Real">
      <Table 
        columns={columns}
        dataSource={dispositivos}
        rowKey="id"
        pagination={{ pageSize: 20 }}
      />
    </Card>
  );
};
```

---

<a name="apis-hardware"></a>
## 7. APIS DE INTEGRACIÓN CON HARDWARE

### 7.1 API Backend: Gestión de Dispositivos

```java
// DispositivosRFIDController.java

@RestController
@RequestMapping("/api/v1/dispositivos/rfid")
@PreAuthorize("hasAnyRole('TECNICO_RFID', 'SUPER_ADMIN')")
public class DispositivosRFIDController {
    
    @Autowired
    private DispositivoRFIDService dispositivoService;
    
    /**
     * Registrar nuevo dispositivo RFID
     */
    @PostMapping
    public ResponseEntity<DispositivoRFIDDTO> registrarDispositivo(
            @Valid @RequestBody NuevoDispositivoRequest request) {
        
        DispositivoRFIDDTO dispositivo = dispositivoService.registrar(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(dispositivo);
    }
    
    /**
     * Listar todos los dispositivos con filtros
     */
    @GetMapping
    public ResponseEntity<Page<DispositivoRFIDDTO>> listarDispositivos(
            @RequestParam(required = false) String tipo,
            @RequestParam(required = false) String estado,
            @RequestParam(required = false) Long empresaId,
            @RequestParam(required = false) Long plantaId,
            Pageable pageable) {
        
        Page<DispositivoRFIDDTO> dispositivos = dispositivoService.listar(
            tipo, estado, empresaId, plantaId, pageable
        );
        return ResponseEntity.ok(dispositivos);
    }
    
    /**
     * Obtener dispositivo por ID
     */
    @GetMapping("/{dispositivoId}")
    public ResponseEntity<DispositivoRFIDDTO> obtenerDispositivo(
            @PathVariable Long dispositivoId) {
        
        DispositivoRFIDDTO dispositivo = dispositivoService.obtenerPorId(dispositivoId);
        return ResponseEntity.ok(dispositivo);
    }
    
    /**
     * Actualizar configuración de dispositivo
     */
    @PutMapping("/{dispositivoId}/configuracion")
    public ResponseEntity<DispositivoRFIDDTO> actualizarConfiguracion(
            @PathVariable Long dispositivoId,
            @Valid @RequestBody ConfiguracionDispositivoRequest request) {
        
        DispositivoRFIDDTO dispositivo = dispositivoService.actualizarConfiguracion(
            dispositivoId, request
        );
        return ResponseEntity.ok(dispositivo);
    }
    
    /**
     * Ejecutar diagnóstico remoto
     */
    @PostMapping("/{dispositivoId}/diagnostico")
    public ResponseEntity<DiagnosticoResultadoDTO> ejecutarDiagnostico(
            @PathVariable Long dispositivoId,
            @RequestBody DiagnosticoRequest request) {
        
        DiagnosticoResultadoDTO resultado = dispositivoService.ejecutarDiagnostico(
            dispositivoId, request
        );
        return ResponseEntity.ok(resultado);
    }
    
    /**
     * Reiniciar dispositivo remoto
     */
    @PostMapping("/{dispositivoId}/reiniciar")
    public ResponseEntity<Void> reiniciarDispositivo(
            @PathVariable Long dispositivoId) {
        
        dispositivoService.reiniciar(dispositivoId);
        return ResponseEntity.ok().build();
    }
    
    /**
     * Obtener logs del dispositivo
     */
    @GetMapping("/{dispositivoId}/logs")
    public ResponseEntity<List<LogEntryDTO>> obtenerLogs(
            @PathVariable Long dispositivoId,
            @RequestParam(required = false) @DateTimeFormat(iso = ISO.DATE_TIME) LocalDateTime desde,
            @RequestParam(required = false) @DateTimeFormat(iso = ISO.DATE_TIME) LocalDateTime hasta,
            @RequestParam(defaultValue = "100") int limit) {
        
        List<LogEntryDTO> logs = dispositivoService.obtenerLogs(
            dispositivoId, desde, hasta, limit
        );
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Obtener métricas de performance
     */
    @GetMapping("/{dispositivoId}/metricas")
    public ResponseEntity<MetricasDispositivoDTO> obtenerMetricas(
            @PathVariable Long dispositivoId,
            @RequestParam(defaultValue = "24") int horas) {
        
        MetricasDispositivoDTO metricas = dispositivoService.obtenerMetricas(
            dispositivoId, horas
        );
        return ResponseEntity.ok(metricas);
    }
    
    /**
     * Actualizar firmware
     */
    @PostMapping("/{dispositivoId}/firmware")
    public ResponseEntity<ActualizacionFirmwareDTO> actualizarFirmware(
            @PathVariable Long dispositivoId,
            @RequestParam("file") MultipartFile firmwareFile,
            @RequestParam String version) {
        
        ActualizacionFirmwareDTO resultado = dispositivoService.actualizarFirmware(
            dispositivoId, firmwareFile, version
        );
        return ResponseEntity.ok(resultado);
    }
}
```

---

### 7.2 WebSocket: Updates en Tiempo Real

```java
// DispositivoEventoWebSocketHandler.java

@Component
public class DispositivoEventoWebSocketHandler {
    
    @Autowired
    private SimpMessagingTemplate messagingTemplate;
    
    /**
     * Enviar update de estado de dispositivo
     */
    public void enviarUpdateEstado(Long dispositivoId, EstadoDispositivoDTO estado) {
        messagingTemplate.convertAndSend(
            "/topic/dispositivos/" + dispositivoId + "/estado",
            estado
        );
    }
    
    /**
     * Enviar alerta de dispositivo
     */
    public void enviarAlerta(Long dispositivoId, AlertaDTO alerta) {
        messagingTemplate.convertAndSend(
            "/topic/dispositivos/" + dispositivoId + "/alertas",
            alerta
        );
        
        // También enviar a dashboard de técnicos
        messagingTemplate.convertAndSend(
            "/topic/tecnicos/alertas",
            alerta
        );
    }
    
    /**
     * Enviar evento de lectura RFID
     */
    public void enviarEventoLectura(Long dispositivoId, EventoLecturaDTO evento) {
        messagingTemplate.convertAndSend(
            "/topic/dispositivos/" + dispositivoId + "/lecturas",
            evento
        );
    }
}

// DispositivoMonitorService.java

@Service
public class DispositivoMonitorService {
    
    @Autowired
    private DispositivoEventoWebSocketHandler websocketHandler;
    
    /**
     * Monitoreo continuo de dispositivos
     */
    @Scheduled(fixedRate = 10000) // Cada 10 segundos
    public void monitorearDispositivos() {
        List<DispositivoRFID> dispositivos = dispositivoRepository.findByEstado("ACTIVO");
        
        for (DispositivoRFID dispositivo : dispositivos) {
            try {
                // Verificar estado
                EstadoDispositivoDTO estado = verificarEstado(dispositivo);
                
                // Enviar update vía WebSocket
                websocketHandler.enviarUpdateEstado(dispositivo.getId(), estado);
                
                // Si hay problema, crear alerta
                if (!estado.isOnline() || estado.getTasaLectura() < 95.0) {
                    AlertaDTO alerta = crearAlerta(dispositivo, estado);
                    websocketHandler.enviarAlerta(dispositivo.getId(), alerta);
                }
                
            } catch (Exception e) {
                log.error("Error monitoring dispositivo {}: {}", dispositivo.getId(), e.getMessage());
            }
        }
    }
    
    private EstadoDispositivoDTO verificarEstado(DispositivoRFID dispositivo) {
        // Ping al dispositivo
        boolean online = pingDispositivo(dispositivo);
        
        // Obtener métricas
        MetricasDTO metricas = obtenerMetricas(dispositivo);
        
        return EstadoDispositivoDTO.builder()
            .online(online)
            .uptime(metricas.getUptime())
            .tasaLectura(metricas.getTasaLectura())
            .ultimoEvento(metricas.getUltimoEvento())
            .build();
    }
}
```

---

<a name="calibracion"></a>
## 8. CALIBRACIÓN Y MANTENIMIENTO

### 8.1 Procedimiento de Calibración

```
PROCEDIMIENTO DE CALIBRACIÓN - LECTOR RFID FIJO
═══════════════════════════════════════════════

FRECUENCIA: Mensual o cuando tasa lectura <99%

HERRAMIENTAS NECESARIAS:
□ Laptop con middleware
□ 20 tags NFC de prueba
□ Medidor de potencia RF (opcional)
□ Software Impinj MultiReader (si aplica)

PASO 1: PREPARACIÓN (10 min)
─────────────────────────────
1. Verificar que no hay producción activa
2. Conectar laptop a lector
3. Abrir interfaz de configuración
4. Registrar configuración actual (backup)

PASO 2: TEST DE BASELINE (15 min)
──────────────────────────────────
1. Colocar tag en posición 1 (centro)
2. Leer tag 20 veces consecutivas
3. Registrar:
   - Lecturas exitosas: __/20
   - RSSI promedio: ____ dBm
   - Tiempo promedio: ____ ms

4. Repetir en posiciones 2-6:
   
   Posiciones de Test:
   ┌────────────────────────┐
   │         2              │
   │    ┌─────────┐         │
   │  1 │ LECTOR  │ 3       │
   │    └─────────┘         │
   │         4              │
   │    5         6         │
   └────────────────────────┘

5. Calcular tasa éxito global:
   Objetivo: ≥99% (≥119/120 lecturas)

PASO 3: AJUSTE DE POTENCIA (si necesario)
──────────────────────────────────────────
Si tasa éxito <99%:

1. Aumentar potencia +1 dBm
2. Repetir test de baseline
3. Si mejora continuar, si no deshacer

Potencias típicas:
- ACR122U: No ajustable (fijo)
- Impinj R420: 10-30 dBm (ajustable)

Configuración recomendada:
- Estación trabajo: 27 dBm
- Portal: 30 dBm

PASO 4: AJUSTE DE SENSIBILIDAD (si necesario)
──────────────────────────────────────────────
Parámetros ajustables:

1. Session (Impinj):
   - S0: Lectura rápida, múltiples lecturas
   - S1: Balance
   - S2/S3: Lecturas únicas (inventario)
   
   Recomendado: S1

2. Search Mode:
   - Reader Selected: Máxima velocidad
   - Dual Target: Balance
   - Tag Focus: Densidad alta
   
   Recomendado: Dual Target

3. Tag Population:
   - Configurar según cantidad de tags esperados
   - Estación: 1-10 tags
   - Portal: 10-500 tags

PASO 5: TEST DE ESTRÉS (30 min)
────────────────────────────────
1. Test de múltiples tags:
   - Colocar 10 tags juntos
   - Leer simultáneamente
   - Verificar 100% detección

2. Test de orientación:
   - Tag vertical: ✓
   - Tag horizontal: ✓
   - Tag 45°: ✓
   - Tag pegado en metal: ✓

3. Test de velocidad:
   - Pasar tag rápidamente
   - Verificar lectura exitosa
   - Tiempo máximo: 500ms

4. Test de distancia:
   - Medir rango máximo de lectura
   - ACR122U: 0-50mm
   - Impinj R420: 0-3000mm

PASO 6: VALIDACIÓN (10 min)
────────────────────────────
1. Test final con tags de producción real
2. Verificar tasa lectura ≥99%
3. Verificar tiempo respuesta <1 seg
4. No falsos positivos
5. No lecturas duplicadas

PASO 7: DOCUMENTACIÓN (10 min)
───────────────────────────────
1. Completar formulario calibración:

┌─────────────────────────────────────┐
│ REGISTRO CALIBRACIÓN RFID           │
├─────────────────────────────────────┤
│ Fecha: 23/11/2025                   │
│ Técnico: Juan Pérez                 │
│ Dispositivo ID: LEC-001             │
│ Ubicación: Planta 1 - Línea 1       │
│                                     │
│ RESULTADOS CALIBRACIÓN:             │
│ • Tasa lectura: 99.5% (119/120)     │
│ • RSSI promedio: -45 dBm            │
│ • Tiempo respuesta: 250 ms          │
│                                     │
│ AJUSTES REALIZADOS:                 │
│ • Potencia: 27 dBm (↑1)             │
│ • Session: S1                       │
│ • Search Mode: Dual Target          │
│                                     │
│ PRÓXIMA CALIBRACIÓN: 23/12/2025     │
│ Firma: __________                   │
└─────────────────────────────────────┘

2. Subir a sistema SICREP:
   POST /api/v1/dispositivos/{id}/calibracion
   
3. Programar próxima calibración
```

### 8.2 Mantenimiento Preventivo

```
PLAN DE MANTENIMIENTO PREVENTIVO
═════════════════════════════════

FRECUENCIA: Mensual

CHECKLIST MANTENIMIENTO:

□ INSPECCIÓN VISUAL (15 min)
  ────────────────────────────
  □ Verificar integridad física
  □ Revisar cables y conexiones
  □ Buscar signos de sobrecalentamiento
  □ Verificar LEDs de estado
  □ Limpiar polvo externo

□ LIMPIEZA ANTENAS (20 min)
  ──────────────────────────
  □ Desconectar alimentación
  □ Limpiar superficie con paño seco
  □ No usar líquidos en superficie antena
  □ Verificar montaje firme
  □ Reconectar y verificar

□ VERIFICACIÓN ELÉCTRICA (15 min)
  ─────────────────────────────────
  □ Verificar voltaje alimentación
  □ Revisar conexión a tierra
  □ Medir consumo de corriente
  □ Verificar POE si aplica
  □ Probar fuente de respaldo

□ VERIFICACIÓN DE RED (15 min)
  ──────────────────────────────
  □ Ping al dispositivo
  □ Verificar latencia <50ms
  □ Probar conectividad API
  □ Revisar firewall rules
  □ Actualizar certificados si vencen

□ BACKUP CONFIGURACIÓN (10 min)
  ───────────────────────────────
  □ Exportar configuración actual
  □ Guardar en repositorio
  □ Verificar integridad backup
  □ Etiquetar con fecha

□ ACTUALIZACIÓN SOFTWARE (20 min)
  ─────────────────────────────────
  □ Verificar versión actual
  □ Consultar actualizaciones disponibles
  □ Leer release notes
  □ Programar update si procede
  □ Realizar update en ventana de mantención

□ TESTS FUNCIONALES (30 min)
  ────────────────────────────
  □ Test lectura tags (20 tags)
  □ Medir tasa éxito ≥99%
  □ Verificar tiempos respuesta
  □ Test de estrés (múltiples tags)
  □ Verificar logs sin errores

□ DOCUMENTACIÓN (15 min)
  ────────────────────────
  □ Completar reporte mantención
  □ Subir fotos de estado
  □ Actualizar sistema SICREP
  □ Programar próxima mantención

TIEMPO TOTAL: ~2.5 horas por dispositivo
```

---

<a name="troubleshooting"></a>
## 9. TROUBLESHOOTING

### 9.1 Problemas Comunes y Soluciones

```
GUÍA RÁPIDA DE TROUBLESHOOTING
═══════════════════════════════

PROBLEMA 1: Lector no detectado por PC
───────────────────────────────────────
Síntomas:
• PC no reconoce lector USB
• No aparece en Device Manager
• Middleware no conecta

Diagnóstico:
1. Verificar cable USB conectado
2. Probar otro puerto USB
3. Verificar LED del lector (debe estar encendido)
4. Revisar Device Manager → "Dispositivos desconocidos"

Solución:
Step 1: Reinstalar drivers
  - Desinstalar dispositivo
  - Reiniciar PC
  - Conectar lector
  - Instalar drivers desde sitio fabricante

Step 2: Si persiste
  - Probar lector en otro PC
  - Si funciona → problema en PC original
  - Si no funciona → lector defectuoso (RMA)

────────────────────────────────────────

PROBLEMA 2: Tasa de lectura baja (<95%)
────────────────────────────────────────
Síntomas:
• Tags no se leen consistentemente
• Múltiples intentos necesarios
• Lecturas intermitentes

Diagnóstico:
1. Ejecutar test de calibración
2. Verificar distancia tag-lector
3. Comprobar orientación tag
4. Revisar interferencias

Solución:
Step 1: Aumentar potencia RF (+1-2 dBm)
Step 2: Acercar lector a zona de trabajo
Step 3: Verificar tags no estén dañados
Step 4: Eliminar fuentes de interferencia
  - Motores eléctricos
  - Estructuras metálicas
  - Otros lectores RFID

Step 5: Si persiste:
  - Recalibrar antena
  - Reemplazar tags de prueba
  - Consultar soporte fabricante

────────────────────────────────────────

PROBLEMA 3: Portal RFID sin comunicación
─────────────────────────────────────────
Síntomas:
• Lector no responde a comandos
• Middleware reporta timeout
• No se registran eventos

Diagnóstico:
1. Ping al IP del lector
2. Verificar cable Ethernet conectado
3. Revisar switch/router
4. Comprobar firewall

Solución:
Step 1: Verificar red física
  ```bash
  ping 192.168.1.200
  # Si no responde:
  - Revisar cable Ethernet
  - Verificar LED link en lector
  - Probar cable en otro dispositivo
  ```

Step 2: Verificar configuración IP
  - Acceder vía consola serial si disponible
  - Verificar IP asignada correctamente
  - Comprobar máscara de red
  - Verificar gateway

Step 3: Verificar puerto LLRP
  ```bash
  telnet 192.168.1.200 5084
  # Si no conecta:
  - Verificar firewall del lector
  - Comprobar que servicio LLRP esté activo
  ```

Step 4: Reiniciar lector
  - Power cycle (desconectar 30 seg)
  - Esperar boot completo (2-3 min)
  - Verificar nuevamente conectividad

────────────────────────────────────────

PROBLEMA 4: Lecturas duplicadas
────────────────────────────────────────
Síntomas:
• Mismo tag se lee múltiples veces
• Eventos duplicados en BD
• Contadores incorrectos

Diagnóstico:
1. Revisar configuración Session
2. Verificar lógica de deduplicación
3. Comprobar tiempos de polling

Solución:
Step 1: Ajustar Session a S1 o S2
  - S0: Permite múltiples lecturas rápidas
  - S1: Balance (recomendado)
  - S2/S3: Lectura única

Step 2: Implementar deduplicación en middleware
  ```java
  // Cache de UIDs recientes
  private final Map<String, Long> recentScans = new ConcurrentHashMap<>();
  private static final long DEDUP_WINDOW_MS = 5000; // 5 segundos
  
  public boolean isDuplicate(String uid) {
      Long lastScan = recentScans.get(uid);
      long now = System.currentTimeMillis();
      
      if (lastScan != null && (now - lastScan) < DEDUP_WINDOW_MS) {
          return true; // Duplicado
      }
      
      recentScans.put(uid, now);
      return false; // Nuevo
  }
  ```

Step 3: Ajustar poll interval
  - Reducir frecuencia de polling
  - Aumentar de 100ms a 500ms

────────────────────────────────────────

PROBLEMA 5: Middleware desconectado
────────────────────────────────────────
Síntomas:
• No se registran eventos en BD
• Dashboard sin datos en tiempo real
• Logs muestran errores de conexión

Diagnóstico:
1. Verificar estado contenedor Docker
2. Revisar logs de middleware
3. Comprobar conectividad a API SICREP

Solución:
Step 1: Verificar estado Docker
  ```bash
  docker ps
  # Si no aparece:
  docker ps -a  # Ver todos incluyendo stopped
  docker logs sicrep-middleware
  ```

Step 2: Reiniciar middleware
  ```bash
  docker restart sicrep-middleware
  docker logs -f sicrep-middleware
  # Verificar arranque exitoso
  ```

Step 3: Verificar conectividad API
  ```bash
  # Desde contenedor:
  docker exec sicrep-middleware curl https://api.sicrep.cl/health
  # Debe retornar 200 OK
  ```

Step 4: Revisar configuración
  - API key válida
  - URL correcta
  - Certificados SSL vigentes

Step 5: Si persiste
  - Revisar firewall saliente
  - Verificar DNS resolution
  - Comprobar rate limiting en API

────────────────────────────────────────

PROBLEMA 6: Alta latencia en lecturas
──────────────────────────────────────────
Síntomas:
• Tiempo de respuesta >2 segundos
• Portal lento para autorizar paso
• Users reportan delays

Diagnóstico:
1. Medir latencia en cada hop:
   - Lector → Middleware: __ms
   - Middleware → API: __ms
   - API → BD: __ms
   - Total: __ms

2. Identificar bottleneck

Solución:
Step 1: Optimizar red
  - Usar cable Ethernet (no WiFi)
  - Verificar ancho de banda disponible
  - Reducir hops de red si posible

Step 2: Optimizar middleware
  - Aumentar tamaño de pool de conexiones
  - Implementar buffer local
  - Activar compresión en requests

Step 3: Optimizar queries BD
  - Agregar índices faltantes
  - Optimizar joins
  - Implementar cache Redis

Step 4: Escalar recursos
  - Más CPU/RAM en servidor
  - Múltiples instancias middleware (load balance)
  - CDN para assets estáticos
```

---

## 10. RESUMEN Y PRÓXIMOS PASOS

### 10.1 Checklist de Implementación Completa

```
CHECKLIST IMPLEMENTACIÓN INFRAESTRUCTURA RFID
══════════════════════════════════════════════

□ FASE 1: PROCUREMENT (2 semanas)
  ────────────────────────────────
  □ Cotizar hardware (lectores, antenas, portales)
  □ Seleccionar proveedores
  □ Aprobar presupuesto
  □ Realizar pedidos
  □ Recibir y verificar hardware

□ FASE 2: SETUP INICIAL (1 semana)
  ──────────────────────────────────
  □ Crear rol TÉCNICO_RFID en sistema
  □ Contratar/designar técnico certificado
  □ Preparar herramientas y equipos
  □ Configurar middleware base
  □ Preparar documentación

□ FASE 3: INSTALACIÓN PILOTO (2 semanas)
  ─────────────────────────────────────────
  □ Instalar primera estación de trabajo
  □ Configurar y calibrar
  □ Realizar pruebas extensivas
  □ Capacitar primer operario
  □ Validar funcionamiento end-to-end

□ FASE 4: ROLLOUT COMPLETO (4-8 semanas)
  ─────────────────────────────────────────
  □ Instalar todas las estaciones
  □ Instalar portales RFID
  □ Configurar todos los dispositivos
  □ Integrar con sistema SICREP
  □ Capacitar todo el personal

□ FASE 5: OPERACIÓN (Ongoing)
  ──────────────────────────────
  □ Monitoreo continuo 24/7
  □ Mantenimiento preventivo mensual
  □ Atención de incidencias
  □ Optimización continua
  □ Reportes mensuales

TIEMPO TOTAL: 9-13 semanas
COSTO ESTIMADO: Ver breakdown por instalación
```

### 10.2 Recursos Adicionales

```
ENLACES ÚTILES:

Documentación Técnica:
• Impinj: https://support.impinj.com
• ACS (ACR122U): https://www.acs.com.hk/en/products/342/acr122u-usb-nfc-reader/
• LLRP Protocol: https://www.gs1.org/standards/epc-rfid/llrp

Software y Drivers:
• Impinj MultiReader: https://support.impinj.com/hc/en-us/articles/202764268
• ACS Unified Driver: https://www.acs.com.hk/en/driver/

Middleware Open Source:
• Fosstrak LLRP Commander: https://github.com/Fosstrak/fosstrak-llrp
• RFIDler: https://github.com/AdamLaurie/RFIDler

Capacitación:
• RFID+ Certification: CompTIA
• Cursos Impinj University: https://www.impinj.com/education

Soporte SICREP:
• Email: soporte@sicrep.cl
• Teléfono: +56 9 XXXX XXXX
• Portal: https://soporte.sicrep.cl
```

---

**FIN DEL DOCUMENTO**

**Archivos Generados:**
1. `SICREP_Infraestructura_RFID_Tecnico.md` (Este archivo - 50KB)
2. Documentos RFID anteriores (7 archivos)

**Total Documentación RFID:** 8 archivos, ~400KB, +100,000 palabras
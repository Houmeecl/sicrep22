# 📋 Guía de Formatos de Diseño de Informes SICREP

## Índice de Documentos
1. [Certificado REP Oficial](#1-certificado-rep-oficial)
2. [Reporte de Evaluación](#2-reporte-de-evaluación)
3. [Reporte ESG](#3-reporte-esg)
4. [Certificado ISO](#4-certificado-iso)
5. [Green Bond Certificate](#5-green-bond-certificate)
6. [Certificado de Embalaje](#6-certificado-de-embalaje)
7. [Sello SICREP](#7-sello-sicrep)
8. [Hoja de Sellos](#8-hoja-de-sellos)

---

## 1. Certificado REP Oficial

### 📐 Especificaciones
- **Tamaño**: Letter (8.5" x 11")
- **Orientación**: Portrait
- **Márgenes**: 20pt todos los lados
- **Colores**: Verde #166534 (header), Gris #f0f0f0 (secciones)

### 🎨 Estructura del Diseño

```
┌────────────────────────────────────────┐
│ █████ HEADER VERDE #166534 █████████  │ ← 35pt altura
│  REPÚBLICA DE CHILE                    │
│  MINISTERIO DEL MEDIO AMBIENTE         │
│  CERTIFICACIÓN REP - LEY 20.920        │
├────────────────────────────────────────┤
│                                        │
│  CERTIFICADO DE CUMPLIMIENTO REP       │
│  N° SICREP-CL-2025-000001             │
│                                        │
├────────────────────────────────────────┤
│ ▓▓▓ INFORMACIÓN DEL PROVEEDOR ▓▓▓     │ ← Box gris claro
│  Razón Social: [Nombre]                │
│  RUT: [12.345.678-9]                   │
│  Certificado CPS: [CPS-001]            │
├────────────────────────────────────────┤
│ ▓▓▓ INFORMACIÓN DEL MATERIAL ▓▓▓      │
│  Tipo: Cartón Corrugado                │
│  Peso: 150 kg | Reciclabilidad: 92%    │
├────────────────────────────────────────┤
│ █████ EVALUACIÓN CUMPLIMIENTO █████   │ ← Header verde
│ ┌────────┬────────┬─────┬──────────┐  │
│ │CRITERIO│PUNTAJE │ MAX │  CUMPLE  │  │
│ ├────────┼────────┼─────┼──────────┤  │
│ │Documental│  28  │ 30  │    SÍ    │  │
│ │Operativo │  35  │ 40  │    SÍ    │  │
│ │V.Agregado│  27  │ 30  │    SÍ    │  │
│ └────────┴────────┴─────┴──────────┘  │
│ █████ PUNTAJE TOTAL: 90/100 █████     │
├────────────────────────────────────────┤
│  [QR CODE]    TRAZABILIDAD              │
│               NFC: NFC-0001             │
│               Hash: 0x7a8f...           │
├────────────────────────────────────────┤
│  Vigencia: dd/mm/yyyy - dd/mm/yyyy     │
│  Evaluador: [Nombre]                   │
│  Auditor: [Nombre]                     │
└────────────────────────────────────────┘
```

### 🔧 Características Técnicas
- **Fuentes**: Helvetica, Helvetica-Bold
- **Header**: Fondo verde (#166534), texto blanco
- **Secciones**: Fondo gris claro (#f0f0f0)
- **Tabla de scores**: Header gris (#e6e6e6)
- **Códigos QR**: 100x100pt, nivel de corrección 'H'
- **Aprobación**: Verde #008000 / Rechazo: Rojo #ff0000

---

## 2. Reporte de Evaluación

### 📐 Especificaciones
- **Tamaño**: Letter
- **Páginas**: 2-3 páginas típicas
- **Colores**: Verde #166534, Azul #4169e1

### 🎨 Estructura del Diseño

```
Página 1: RESUMEN EJECUTIVO
┌────────────────────────────────────────┐
│ █████ REPORTE DE EVALUACIÓN ████████  │
│  Sistema SICREP - Evaluación Técnica   │
├────────────────────────────────────────┤
│  Proveedor: [Nombre]                   │
│  Código: [REP-2025-001]                │
│  Fecha: [dd/mm/yyyy]                   │
├────────────────────────────────────────┤
│ ▓▓▓ RESULTADO GENERAL ▓▓▓              │
│  Estado: [APROBADO/CONDICIONAL]        │
│  Score Total: 85/100                   │
│  Nivel: [Excelente/Bueno/Regular]      │
├────────────────────────────────────────┤
│ █████ ANÁLISIS POR CATEGORÍAS █████   │
│                                        │
│  Documentales       ████████░░ 28/30   │
│  Operativos         ██████░░░░ 32/40   │
│  Valor Agregado     █████████░ 25/30   │
│                                        │
├────────────────────────────────────────┤
│ ▓▓▓ CUMPLIMIENTO NORMATIVO ▓▓▓        │
│  ✓ Ley 20.920                          │
│  ✓ DS 8/2021                           │
│  ✓ NCh 3322                            │
└────────────────────────────────────────┘

Página 2: DETALLE DE EVALUACIÓN
┌────────────────────────────────────────┐
│ █████ DOCUMENTACIÓN REVISADA █████    │
│  • Certificados de origen              │
│  • Fichas técnicas                     │
│  • Planes de gestión                   │
│  • Registros de auditoría              │
├────────────────────────────────────────┤
│ █████ OBSERVACIONES █████              │
│  [Texto detallado de hallazgos]        │
├────────────────────────────────────────┤
│ █████ RECOMENDACIONES █████            │
│  1. [Acción correctiva 1]              │
│  2. [Acción correctiva 2]              │
│  3. [Acción preventiva 1]              │
└────────────────────────────────────────┘
```

### 🔧 Características Técnicas
- **Gráficos de barras**: Visualización de scores
- **Indicadores visuales**: ✓ (aprobado), ✗ (rechazado), ⚠ (observación)
- **Colores de estado**:
  - Aprobado: #22c55e
  - Condicional: #f59e0b
  - Rechazado: #ef4444

---

## 3. Reporte ESG

### 📐 Especificaciones
- **Tamaño**: Letter
- **Enfoque**: Métricas ambientales y Copper Mark
- **Colores**: Verde #166534, Azul #6495ed

### 🎨 Estructura del Diseño

```
┌────────────────────────────────────────┐
│ █████ INFORME ESG - HUELLA CARBONO ██ │
│  SISTEMA SICREP - LEY 20.920           │
│  Copper Mark Compliance Framework      │
├────────────────────────────────────────┤
│  Proveedor: [Nombre]                   │
│  Período: [Q1 2025]                    │
├────────────────────────────────────────┤
│ ▓▓▓ COPPER MARK STATUS ▓▓▓            │
│  Estado: APPROVED ✓                    │
│  Score: 87.5/100                       │
│  Válido hasta: 31/12/2025              │
├────────────────────────────────────────┤
│ █████ MÉTRICAS AMBIENTALES █████      │
│                                        │
│ ┌──────────────┐  ┌──────────────┐   │
│ │ HUELLA CO2   │  │ RECICLABILIDAD│   │
│ │ Emisiones:   │  │ Tasa global:  │   │
│ │ 1,245 kg CO2e│  │    94.2%      │   │
│ │ Evitadas:    │  │ Material rec: │   │
│ │ 3,890 kg     │  │    1,250 kg   │   │
│ │ Reducción:   │  │ Reutilizado:  │   │
│ │   68.9%      │  │    340 kg     │   │
│ └──────────────┘  └──────────────┘   │
├────────────────────────────────────────┤
│ █████ ALINEACIÓN ODS █████            │
│                                        │
│  ODS 12 - Producción y Consumo        │
│  ████████████████░░ 85%               │
│                                        │
│  ODS 13 - Acción por el Clima         │
│  ██████████████░░░░ 72%               │
│                                        │
│  ODS 15 - Vida de Ecosistemas         │
│  ███████████░░░░░░░ 65%               │
├────────────────────────────────────────┤
│  [GRÁFICOS DE TENDENCIA]               │
│  • Evolución huella carbono            │
│  • Tasa de reciclaje mensual           │
│  • Cumplimiento Copper Mark            │
└────────────────────────────────────────┘
```

### 🔧 Características Técnicas
- **Boxes con bordes**: Azul #6495ed para métricas
- **Gráficos de progreso**: Barras horizontales con %
- **Colores de impacto**:
  - Positivo: #228b22
  - Neutro: #ffa500
  - Negativo: #dc143c
- **Indicadores ODS**: Colores oficiales ONU

---

## 4. Certificado ISO

### 📐 Especificaciones
- **Tamaño**: A4
- **Estilo**: Formal internacional
- **Borde**: Verde #005221

### 🎨 Estructura del Diseño

```
Página 1: CERTIFICADO
┌────────────────────────────────────────┐
│ ╔════════════════════════════════════╗ │
│ ║                                    ║ │
│ ║  CERTIFICADO DE CUMPLIMIENTO       ║ │
│ ║                                    ║ │
│ ║  [EMPRESA S.A.]                    ║ │
│ ║  [Dirección]                       ║ │
│ ║                                    ║ │
│ ║  Estándar: ISO 9001:2015           ║ │
│ ║  Alcance: [Descripción]            ║ │
│ ║                                    ║ │
│ ║  Emisión: dd/mm/yyyy               ║ │
│ ║  Expiración: dd/mm/yyyy            ║ │
│ ║                                    ║ │
│ ║                                    ║ │
│ ║  _______________                   ║ │
│ ║  [Auditor Líder]                   ║ │
│ ║                                    ║ │
│ ╚════════════════════════════════════╝ │
└────────────────────────────────────────┘

Página 2: INFORME DE AUDITORÍA
┌────────────────────────────────────────┐
│ INFORME DE AUDITORÍA                   │
│                                        │
│ Puntaje Total: 92/100                  │
│                                        │
│ ✓ Cumplimientos: 45                    │
│ ⚠ No Conformidades: 2                  │
│ ℹ Observaciones: 8                     │
│                                        │
│ Resumen de Auditoría:                  │
│ [Texto detallado...]                   │
└────────────────────────────────────────┘
```

### 🔧 Características Técnicas
- **Borde ornamental**: 1pt, color #005221
- **Espaciado formal**: Amplios márgenes
- **Firma digitalizada**: Línea de firma + nombre
- **Iconos**: ✓ ⚠ ℹ para hallazgos

---

## 5. Green Bond Certificate

### 📐 Especificaciones
- **Tamaño**: Letter
- **Enfoque**: Bonos verdes corporativos
- **Colores**: Verde #2d5016, Dorado #ffd700

### 🎨 Estructura del Diseño

```
┌────────────────────────────────────────┐
│ █████ GREEN BOND CERTIFICATE █████    │
│  ICMA Green Bond Principles            │
├────────────────────────────────────────┤
│  Emisor: [Empresa]                     │
│  Monto: USD $10,000,000                │
│  Fecha emisión: dd/mm/yyyy             │
├────────────────────────────────────────┤
│ ▓▓▓ PROYECTOS FINANCIADOS ▓▓▓         │
│                                        │
│  1. Energía Renovable                  │
│     Asignado: $4,500,000               │
│     Impacto: -12,500 ton CO2/año       │
│                                        │
│  2. Eficiencia Energética              │
│     Asignado: $3,000,000               │
│     Impacto: -8,200 ton CO2/año        │
│                                        │
│  3. Gestión de Residuos                │
│     Asignado: $2,500,000               │
│     Impacto: 85% reciclaje             │
├────────────────────────────────────────┤
│ █████ IMPACTO AMBIENTAL █████         │
│                                        │
│  CO2 Evitado Total: 20,700 ton/año     │
│  Energía Limpia: 45 GWh/año            │
│  Agua Ahorrada: 12,000 m³/año          │
│  Residuos Reciclados: 8,500 ton/año    │
├────────────────────────────────────────┤
│  Validación ICMA: ✓ APROBADO           │
│  Second Party Opinion: [Firma]         │
│  [QR Code]  Hash: 0x9f2e...            │
└────────────────────────────────────────┘
```

### 🔧 Características Técnicas
- **Diseño premium**: Bordes dorados, fondos verdes
- **Métricas cuantificables**: Impacto medible
- **Validación externa**: SPO (Second Party Opinion)
- **Trazabilidad blockchain**: Hash único

---

## 6. Certificado de Embalaje

### 📐 Especificaciones
- **Tamaño**: Letter
- **Enfoque**: Packaging sostenible
- **Colores**: Verde #166534, Naranja #ff8c00

### 🎨 Estructura del Diseño

```
┌────────────────────────────────────────┐
│ █████ CERTIFICADO DE EMBALAJE █████   │
│  REP - Packaging Sostenible            │
├────────────────────────────────────────┤
│  Código: PKG-2025-001                  │
│  Fecha: dd/mm/yyyy                     │
├────────────────────────────────────────┤
│ ▓▓▓ COMPOSICIÓN DE MATERIALES ▓▓▓     │
│                                        │
│  Cartón Corrugado   ████████░░ 75.5%  │
│  Plástico HDPE      ██░░░░░░░░ 12.3%  │
│  Adhesivo vegetal   █░░░░░░░░░  8.2%  │
│  Tinta biodegradable █░░░░░░░░  4.0%  │
│                                        │
│  Peso Total: 850 gramos                │
├────────────────────────────────────────┤
│ █████ RECICLABILIDAD █████            │
│                                        │
│  Tasa Global: ████████████ 96.0%      │
│                                        │
│  ✓ Cartón: 100% reciclable             │
│  ✓ HDPE: 95% reciclable                │
│  ✓ Adhesivo: Compostable               │
│  ✓ Tinta: Biodegradable                │
├────────────────────────────────────────┤
│ ▓▓▓ CÓDIGO DE DESPACHO ▓▓▓            │
│  SHPMT-BHP-2025-00245                  │
│  Cliente: BHP Escondida                │
│  OC: OC-BHP-245801                     │
│                                        │
│  [QR CODE]    NFC: NFC-00245           │
└────────────────────────────────────────┘
```

### 🔧 Características Técnicas
- **Gráficos de composición**: Barras horizontales con %
- **Checklist visual**: ✓ para componentes reciclables
- **Códigos de trazabilidad**: QR + NFC
- **Colores progreso**: Gradiente verde según %

---

## 7. Sello SICREP

### 📐 Especificaciones
- **Tamaños**: Pequeño (5x5cm), Mediano (7x7cm), Grande (10x10cm)
- **Formato**: Cuadrado
- **Uso**: Etiqueta adhesiva

### 🎨 Estructura del Diseño

```
┌────────────────┐
│                │
│   ┌──────┐     │
│   │[LOGO]│     │
│   │SICREP│     │
│   └──────┘     │
│                │
│   CERTIFICADO  │
│      REP       │
│                │
│   [QR CODE]    │
│                │
│  CERT-2025-001 │
│   dd/mm/yyyy   │
│                │
└────────────────┘
```

### 🔧 Características Técnicas
- **Logo SICREP**: Centrado superior
- **QR Code**: 40% del área total
- **Código**: Formato CERT-YYYY-NNN
- **Validación**: escaneable, validación online
- **Impresión**: Optimizado para adhesivo

---

## 8. Hoja de Sellos

### 📐 Especificaciones
- **Tamaño**: A4 (210mm x 297mm)
- **Cantidad**: 30 sellos por hoja (6 filas x 5 columnas)
- **Tamaño unitario**: 5cm x 5cm
- **Guías de corte**: Líneas punteadas

### 🎨 Estructura del Diseño

```
A4 Sheet Layout (6x5 grid):

┌─┬─┬─┬─┬─┐
├─┼─┼─┼─┼─┤
├─┼─┼─┼─┼─┤
├─┼─┼─┼─┼─┤
├─┼─┼─┼─┼─┤
├─┼─┼─┼─┼─┤
└─┴─┴─┴─┴─┘

Cada celda contiene:
┌────┐
│LOGO│
│ QR │
│CODE│
└────┘
```

### 🔧 Características Técnicas
- **Guías de corte**: Líneas punteadas gris claro
- **Márgenes**: 5mm entre sellos
- **Numeración**: Secuencial automática
- **Formato impresión**: Optimizado para papel adhesivo 70g

---

## 🎨 Paleta de Colores General

### Colores Principales
```
Verde SICREP:    #166534  rgb(22, 101, 52)
Verde Oscuro:    #005221  rgb(0, 82, 33)
Verde Claro:     #22c55e  rgb(34, 197, 94)

Gris Claro:      #f0f0f0  rgb(240, 240, 240)
Gris Medio:      #e6e6e6  rgb(230, 230, 230)

Azul Info:       #6495ed  rgb(100, 149, 237)
Naranja Alert:   #ffa500  rgb(255, 165, 0)
Rojo Error:      #dc143c  rgb(220, 20, 60)
```

### Colores de Estado
```
Aprobado:        #22c55e  ✓
Condicional:     #f59e0b  ⚠
Rechazado:       #ef4444  ✗
En Proceso:      #3b82f6  ●
```

---

## 📏 Estándares de Tipografía

### Fuentes Utilizadas
- **Principal**: Helvetica
- **Negrita**: Helvetica-Bold
- **Mono**: Courier

### Tamaños Estándar
```
Títulos principales:  20-24pt
Subtítulos:          14-16pt
Texto normal:        10-12pt
Texto pequeño:       8-9pt
Códigos/IDs:         9pt monospace
```

---

## 🔐 Elementos de Seguridad

### Trazabilidad
- **QR Codes**: 100x100pt mínimo, nivel 'H'
- **NFC Tags**: Formato NDEF, URL encoded
- **Blockchain Hash**: SHA-256, formato 0x...
- **Firma Digital**: ECDSA cuando disponible

### Validación
- **Códigos únicos**: Formato estandarizado
- **Fechas**: dd/mm/yyyy formato chileno
- **Vigencia**: Claramente visible
- **Número de serie**: Secuencial anual

---

## 📱 Responsividad y Formatos

### Tamaños Soportados
- **Letter**: 8.5" x 11" (216mm x 279mm)
- **A4**: 210mm x 297mm
- **Custom**: Etiquetas personalizadas

### Orientaciones
- **Portrait**: Mayoría de certificados
- **Landscape**: Reportes gráficos (opcional)

---

## 🚀 Generación de PDFs

### Endpoint API
```bash
GET  /api/test/pdf/simple        # PDF simple prueba
GET  /api/test/pdf/full          # PDF completo con parámetros
POST /api/test/pdf/custom        # PDF personalizado JSON
```

### Parámetros Query
```
?title=string          # Título del documento
&content=string        # Contenido principal
&qr=boolean           # Incluir QR code (default: true)
&qrData=string        # Datos para QR
```

### Ejemplo
```bash
curl "http://localhost:5000/api/test/pdf/full?title=Mi%20Certificado&content=Texto%20del%20documento&qr=true" -o certificado.pdf
```

---

## 📊 Métricas de Calidad

### Estándares de Impresión
- **Resolución**: 300 DPI mínimo
- **Formato color**: RGB para digital, CMYK para impresión
- **Márgenes seguros**: 20pt mínimo
- **Sangrado**: 3mm cuando aplique

### Validaciones
- ✓ Códigos QR escaneables
- ✓ Texto legible a 100%
- ✓ Colores accesibles (WCAG AA)
- ✓ Información completa y precisa

---

## 🔄 Versionamiento

**Versión actual**: 3.3.0
**Última actualización**: Diciembre 2025
**Ley aplicable**: Ley 20.920 - República de Chile

---

## 📞 Soporte

Para consultas sobre formatos de diseño:
- Repositorio: `/server/*-generator.ts`
- Documentación: Este archivo
- Testing: `/api/test/pdf/*`

---

**© 2025 SICREP - Sistema de Certificación REP**
*Todos los formatos cumplen con normativa chilena vigente*

# 🎨 SICREP Brand Identity & PDF Generation Guide

## 📋 Tabla de Contenidos

1. [Identidad de Marca](#identidad-de-marca)
2. [Sistema de Colores](#sistema-de-colores)
3. [Tipografía](#tipografía)
4. [Logos y Activos](#logos-y-activos)
5. [Generadores PDF Mejorados](#generadores-pdf-mejorados)
6. [Ejemplos de Uso](#ejemplos-de-uso)
7. [Mejores Prácticas](#mejores-prácticas)

---

## 🎯 Identidad de Marca

### Nombre del Sistema
- **Corto**: SICREP
- **Completo**: Sistema Integral de Certificación REP
- **Subtítulo**: Acreditación de Proveedores bajo Ley 20.920

### Propósito
SICREP es la plataforma oficial para la certificación REP (Responsabilidad Extendida del Productor) en Chile, enfocada en proveedores del sector minero y sostenibilidad ambiental.

---

## 🎨 Sistema de Colores

### Paleta Principal - Verde SICREP

```typescript
primary: {
  dark:  '#1a5f2a',  // Verde Oscuro (color principal de marca)
  main:  '#228b3b',  // Verde Medio
  light: '#2ea44f',  // Verde Claro
  pale:  '#f0fdf4',  // Verde Muy Claro (fondos)
}
```

**Uso**:
- `dark`: Textos principales, bordes, títulos importantes
- `main`: Elementos secundarios, iconos
- `light`: Hover states, bordes suaves
- `pale`: Fondos de cajas destacadas, secciones

### Paleta Secundaria

```typescript
secondary: {
  emerald: '#10b981',  // Acento esmeralda
  teal:    '#14b8a6',  // Acento turquesa
  forest:  '#22543d',  // Verde bosque
}
```

### Acentos

```typescript
accent: {
  gold:  '#c9a227',  // Oro (para certificados oficiales)
  amber: '#f59e0b',  // Ámbar (advertencias)
  blue:  '#3b82f6',  // Azul (información)
}
```

**El oro es especial**: Se usa exclusivamente para:
- Bordes decorativos de certificados oficiales
- Elementos de lujo/premium
- Sellos de autenticidad

### Estados

```typescript
status: {
  success: '#22c55e',  // ✓ Aprobado
  warning: '#f59e0b',  // ⚠ Advertencia
  error:   '#ef4444',  // ✗ Error/Rechazado
  info:    '#3b82f6',  // ℹ Información
}
```

### Colores Especiales

```typescript
special: {
  firmaGob:   '#1e40af',  // Firma digital gobierno chileno
  blockchain: '#8b5cf6',  // Referencias blockchain
  nfc:        '#06b6d4',  // Tags NFC
}
```

---

## 📝 Tipografía

### Familia de Fuentes

**Helvetica** (estándar en PDFKit)

```typescript
fontFamily: {
  primary:      'Helvetica',
  bold:         'Helvetica-Bold',
  oblique:      'Helvetica-Oblique',
  boldOblique:  'Helvetica-BoldOblique',
}
```

### Escala de Tamaños

```typescript
fontSize: {
  xs:   8,   // Notas al pie, disclaimers
  sm:   9,   // Subtextos, tablas
  base: 10,  // Texto body principal
  md:   11,  // Texto destacado
  lg:   12,  // Subtítulos pequeños
  xl:   14,  // Subtítulos
  '2xl': 16, // Títulos de sección
  '3xl': 18, // Títulos de página
  '4xl': 20, // Títulos destacados
  '5xl': 24, // Títulos principales
  '6xl': 30, // Títulos de portada
  '7xl': 36, // Títulos heroicos
}
```

### Jerarquía Visual

| Elemento | Fuente | Tamaño | Color |
|----------|--------|--------|-------|
| Título Principal Certificado | Bold | 24-30pt | Primary Dark |
| Subtítulo Certificado | Bold | 16-18pt | Primary Dark |
| Nombre Proveedor | Bold | 16-18pt | Primary Dark |
| Títulos de Sección | Bold | 12-14pt | Primary Dark |
| Texto Body | Regular | 10-11pt | Gray 800 |
| Subtextos | Regular | 8-9pt | Gray 600 |
| Footer | Regular | 8pt | Gray 500 |

---

## 🖼️ Logos y Activos

### Estructura de Archivos

```
public/
├── sicrep-logo.png          # Logo principal (color)
├── sicrep-logo-white.png    # Logo blanco (para fondos oscuros)
├── sicrep-icon.png           # Icono/isotipo
└── prueba/                   # Ejemplos de certificados
    ├── 01-certificado-rep-oficial.pdf
    ├── 02-certificado-bono-verde.pdf
    ├── 03-informe-esg-huella-carbono.pdf
    ├── 04-certificado-iso-auditoria.pdf
    ├── 05-certificado-embalaje.pdf
    ├── 06a-sello-sicrep-pequeno.pdf
    ├── 06b-sello-sicrep-mediano.pdf
    ├── 06c-sello-sicrep-grande.pdf
    └── 07-reporte-evaluacion.pdf
```

### Uso del Logo

#### En Certificados
```typescript
// Tamaño recomendado: 160-180px de ancho
doc.image(logoPath, centerX - 80, yPos, { width: 160 });
```

#### En Reportes
```typescript
// Tamaño recomendado: 120-140px de ancho
doc.image(logoPath, centerX - 60, yPos, { width: 120 });
```

#### Espaciado
- **Arriba del logo**: mínimo 40pt desde el borde superior
- **Debajo del logo**: mínimo 20pt antes del siguiente elemento
- **Zona de protección**: 10% del ancho del logo en todos los lados

---

## 📄 Generadores PDF Mejorados

### Nuevos Archivos Creados

#### 1. `server/pdf/branding.ts`
**Sistema centralizado de marca**

Exports principales:
- `BRAND`: Objeto con toda la identidad de marca
- `getLogoPath()`: Obtiene la ruta del logo disponible
- `drawBrandedHeader()`: Dibuja header consistente
- `drawBrandedFooter()`: Dibuja footer con contacto
- `drawCertificateBorder()`: Borde decorativo para certificados

#### 2. `server/pdf/enhanced-certificate-generator.ts`
**Generador mejorado de certificados REP**

Características:
- ✅ Diseño profesional con borde dorado decorativo
- ✅ Logo SICREP oficial
- ✅ Tabla de evaluación con estados visuales
- ✅ QR code para verificación
- ✅ Referencias blockchain y NFC
- ✅ Firmas de evaluador y auditor
- ✅ Footer con información de contacto

Función principal:
```typescript
generateEnhancedREPCertificate(data: EnhancedCertificateData): Promise<Buffer>
```

#### 3. `server/pdf/enhanced-report-generator.ts`
**Generador de reportes multi-página**

Características:
- ✅ Portada profesional
- ✅ Soporte multi-página automático
- ✅ Sistema de secciones flexible
- ✅ Múltiples tipos de contenido (texto, tablas, métricas, listas)
- ✅ Numeración de páginas
- ✅ Firmas de aprobación

Función principal:
```typescript
generateEnhancedReport(data: ReportData): Promise<Buffer>
```

---

## 💻 Ejemplos de Uso

### Ejemplo 1: Generar Certificado REP Mejorado

```typescript
import { generateEnhancedREPCertificate } from './server/pdf/enhanced-certificate-generator';

const certificateData = {
  code: 'REP-2025-00123',
  providerName: 'Minera del Norte SpA',
  providerRut: '76.123.456-7',
  cpsCode: 'CPS-MIN-001',

  // Scores
  scoreDocumentales: 28,
  scoreOperativos: 38,
  scoreValorAgregado: 27,
  scoreTotal: 93,

  // Security
  qrCode: 'https://sicrep.com/verify/REP-2025-00123',
  nfcTag: 'NFC-A1B2C3D4',
  blockchainHash: '0x1234567890abcdef...',

  // Dates
  issuedAt: new Date('2025-01-15'),
  expiresAt: new Date('2026-01-15'),

  // People
  evaluatorName: 'Juan Pérez Torres',
  auditorName: 'María González Silva',
};

const pdfBuffer = await generateEnhancedREPCertificate(certificateData);
```

### Ejemplo 2: Generar Reporte ESG

```typescript
import { generateEnhancedReport } from './server/pdf/enhanced-report-generator';

const reportData = {
  title: 'Informe de Sostenibilidad ESG 2024',
  subtitle: 'Análisis Ambiental, Social y Gobernanza',
  reportType: 'esg',
  reportDate: new Date(),
  reportPeriod: {
    start: new Date('2024-01-01'),
    end: new Date('2024-12-31'),
  },
  reportCode: 'ESG-2024-Q4-001',

  entityName: 'Minera del Norte SpA',
  entityRut: '76.123.456-7',

  sections: [
    {
      title: 'Resumen Ejecutivo',
      content: [
        {
          type: 'text',
          text: 'La empresa ha demostrado un compromiso significativo con la sostenibilidad...'
        },
        {
          type: 'metrics',
          metrics: [
            { label: 'Score ESG Total', value: 87, unit: '/100', trend: 'up' },
            { label: 'Huella de Carbono', value: '1,234', unit: ' tCO₂e', trend: 'down' },
            { label: 'Residuos Reciclados', value: 78, unit: '%', trend: 'up' },
            { label: 'Proveedores Certificados', value: 45, unit: '', trend: 'up' },
          ]
        }
      ]
    },
    {
      title: 'Dimensión Ambiental',
      subtitle: 'Gestión de recursos naturales y emisiones',
      content: [
        {
          type: 'heading',
          text: 'Gestión de Residuos',
          level: 3
        },
        {
          type: 'text',
          text: 'La empresa ha implementado un sistema integral de gestión de residuos...'
        },
        {
          type: 'list',
          items: [
            'Segregación en origen de 8 tipos de residuos',
            'Valorización del 78% de residuos generados',
            'Reducción del 15% en generación de residuos vs. año anterior',
            'Alianzas con 12 gestores autorizados',
          ]
        }
      ]
    }
  ],

  preparedBy: 'Departamento de Sostenibilidad',
  reviewedBy: 'Gerencia de Operaciones',
  approvedBy: 'Gerencia General',
  confidential: false,
};

const pdfBuffer = await generateEnhancedReport(reportData);
```

### Ejemplo 3: Usar Sistema de Branding

```typescript
import BRAND, {
  drawBrandedHeader,
  drawBrandedFooter,
  drawCertificateBorder
} from './server/pdf/branding';

// En tu generador PDF personalizado
const doc = new PDFDocument({
  size: 'LETTER',
  margins: BRAND.layout.page.margin,
});

// Dibujar borde decorativo
drawCertificateBorder(doc);

// Header con logo
let yPos = 50;
yPos = drawBrandedHeader(doc, yPos, {
  showLogo: true,
  showSubtitle: true,
  logoWidth: 160,
});

// Usar colores de marca
doc.fillColor(BRAND.colors.primary.dark)
   .font(BRAND.typography.fontFamily.bold)
   .fontSize(BRAND.typography.fontSize['5xl']);
doc.text('Mi Título', 0, yPos, { align: 'center', width: doc.page.width });

// Footer con info de contacto
drawBrandedFooter(doc, {
  showContact: true,
  showLegal: true,
  pageNumber: 1,
  totalPages: 1,
});
```

---

## ✅ Mejores Prácticas

### DO ✅

1. **Usar el sistema de branding centralizado**
   ```typescript
   import BRAND from './server/pdf/branding';
   const color = BRAND.colors.primary.dark;
   ```

2. **Mantener consistencia de espaciado**
   ```typescript
   yPos += BRAND.layout.spacing.lg;  // ✅ Espaciado consistente
   yPos += 20;                        // ❌ Número mágico
   ```

3. **Usar helpers de branding**
   ```typescript
   yPos = drawBrandedHeader(doc, yPos);  // ✅ Header consistente
   ```

4. **Verificar disponibilidad del logo**
   ```typescript
   const logoPath = getLogoPath();
   if (logoPath) {
     doc.image(logoPath, x, y, { width: 160 });
   } else {
     // Fallback a texto
   }
   ```

5. **Usar jerarquía de colores correcta**
   - Primary dark para títulos importantes
   - Gray 800 para texto body
   - Gray 600 para texto secundario
   - Gold solo para elementos premium/certificados

### DON'T ❌

1. **No usar colores hardcodeados**
   ```typescript
   doc.fillColor('#1a5f2a');  // ❌ Hardcoded
   doc.fillColor(BRAND.colors.primary.dark);  // ✅ Desde branding
   ```

2. **No crear bordes/headers personalizados**
   ```typescript
   // ❌ Reinventar la rueda
   doc.rect(25, 25, 500, 700).stroke();

   // ✅ Usar helper
   drawCertificateBorder(doc);
   ```

3. **No ignorar la zona de protección del logo**
   - Siempre dejar espacio alrededor del logo

4. **No mezclar sistemas de medida**
   - Usar siempre points (pt) en PDFKit
   - No mezclar px, em, rem

5. **No usar oro (#c9a227) casualmente**
   - Reservado para certificados oficiales y elementos premium

---

## 📊 Tipos de Documentos y Plantillas

### 1. Certificados Oficiales
**Archivo**: `enhanced-certificate-generator.ts`

**Características**:
- Borde decorativo dorado
- Logo prominente
- Sello de autenticidad
- QR code de verificación
- Firmas oficiales

**Usar para**:
- Certificados REP
- Certificados ISO
- Bonos verdes
- Acreditaciones oficiales

### 2. Reportes Corporativos
**Archivo**: `enhanced-report-generator.ts`

**Características**:
- Portada profesional
- Multi-página con navegación
- Secciones estructuradas
- Gráficos y métricas
- Firmas de aprobación

**Usar para**:
- Informes ESG
- Reportes de evaluación
- Auditorías
- Análisis de cumplimiento

### 3. Sellos y Badges
**Ubicación**: `public/prueba/06*-sello-sicrep-*.pdf`

**Tamaños disponibles**:
- Pequeño (60x60pt)
- Mediano (80x80pt)
- Grande (100x100pt)

**Usar para**:
- Marca de agua en documentos
- Verificación visual
- Elementos decorativos

---

## 🎯 Checklist de Calidad

Antes de generar un PDF oficial, verifica:

- [ ] Logo SICREP visible y bien posicionado
- [ ] Colores de marca correctos (verde SICREP)
- [ ] Tipografía Helvetica consistente
- [ ] Espaciado uniforme entre secciones
- [ ] Márgenes respetados (50pt)
- [ ] Footer con información de contacto
- [ ] Numeración de páginas (si aplica)
- [ ] QR code de verificación (certificados)
- [ ] Firmas con líneas y roles claros
- [ ] Texto legal de validez (certificados)
- [ ] Sin texto cortado entre páginas
- [ ] Calidad de imágenes adecuada (300dpi recomendado)

---

## 📞 Contacto y Soporte

Para dudas sobre el sistema de branding:
- **Email**: acreditacion@sicrep.com
- **Teléfono**: +56 2 2345 6789
- **Web**: www.sicrep.com

---

## 📚 Referencias

- **Ley 20.920**: [BCN Chile](https://www.bcn.cl/leychile/navegar?idNorma=1090894)
- **PDFKit Documentation**: [pdfkit.org](http://pdfkit.org/)
- **Copper Mark Standards**: [coppermark.org](https://coppermark.org/)

---

**Última actualización**: Diciembre 2024
**Versión del sistema**: 3.3.0
**Mantenedor**: Equipo SICREP

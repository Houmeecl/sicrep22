# Guía de Presentación SICREP
## Sistema de Captura y Exportación para Gamma/Canva

---

## ✅ Archivos Ya Generados

He creado tu presentación en **dos formatos** listos para usar:

### 1. **SICREP_Presentacion.pptx** (177 KB)
- ✅ **PowerPoint completo** con slides profesionales
- ✅ **Compatible con Gamma** - importa directamente
- ✅ **Compatible con Canva** - importa y edita
- ✅ **15+ slides** con contenido estructurado
- ⚠️ **Sin screenshots aún** (agrégalas siguiendo los pasos abajo)

### 2. **SICREP_Presentacion.html** (17 KB)
- ✅ **HTML standalone** con diseño profesional
- ✅ **Abre en cualquier navegador**
- ✅ **Imágenes embebidas en base64** (cuando capturas)
- ✅ **Responsive y lista para imprimir**
- ✅ **No requiere internet** para visualizar

---

## 🚀 Uso Rápido - 3 Pasos

### Paso 1: Capturar Screenshots de tu Web

```bash
# Inicia el servidor (terminal 1)
npm run dev

# Captura todas las páginas (terminal 2)
npm run screenshots
```

Esto creará:
```
screenshots/
├── 01-landing.png
├── 02-login.png
├── 03-presentacion.png
├── 04-autoevaluacion.png
├── 05-solicitar-certificacion.png
├── 06-validate-qr.png
├── 07-dashboard.png (si tienes auth)
├── 08-certifications.png (si tienes auth)
├── 09-providers.png (si tienes auth)
├── 10-traceability.png (si tienes auth)
├── 11-esg.png (si tienes auth)
└── 12-nfc-scanner.png
```

### Paso 2: Generar Presentaciones con Imágenes

```bash
# Genera AMBOS formatos (PowerPoint + HTML) con las screenshots
npm run export:all
```

O por separado:
```bash
# Solo PowerPoint
npm run export:pptx

# Solo HTML
npm run export:html
```

### Paso 3: Importar a Gamma o Canva

#### Opción A: Gamma (Recomendado)
1. Ve a [gamma.app](https://gamma.app)
2. Click en **"Import"** o **"New from file"**
3. Sube `SICREP_Presentacion.pptx`
4. Gamma convertirá automáticamente a su formato
5. Edita, personaliza y comparte

#### Opción B: Canva
1. Ve a [canva.com](https://canva.com)
2. Click en **"Create a design"** → **"Presentation"**
3. En el editor, click en **"Uploads"**
4. Sube `SICREP_Presentacion.pptx`
5. Canva importará las slides
6. Personaliza con las herramientas de Canva

#### Opción C: Usar HTML Directamente
1. Abre `SICREP_Presentacion.html` en Chrome/Firefox
2. Presiona `Ctrl/Cmd + P` para imprimir
3. Selecciona "Guardar como PDF"
4. Listo - tienes un PDF profesional

---

## 🎯 Comandos Disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run screenshots` | Captura screenshots de todas las páginas |
| `npm run screenshots:video` | Captura screenshots + graba videos |
| `npm run export:pptx` | Genera PowerPoint para Gamma/Canva |
| `npm run export:html` | Genera HTML standalone |
| `npm run export:all` | Genera PowerPoint + HTML |
| `npm run capture:all` | **TODO EN UNO**: captura + exporta todo |

---

## 🔐 Capturar Páginas Protegidas

Si quieres capturar las páginas que requieren login (Dashboard, Certificaciones, etc.):

```bash
tsx screenshot-agent.ts http://localhost:5000 ./screenshots \
  --username tu-usuario@email.com \
  --password tu-password
```

Luego regenera las presentaciones:
```bash
npm run export:all
```

---

## 📊 Contenido de la Presentación

Tu presentación incluye:

### Slides Principales:
1. **Portada** - SICREP título y branding
2. **Resumen Ejecutivo** - Propósito y características clave
3. **Stack Tecnológico** - Tecnologías utilizadas
4. **Páginas Públicas** (7 slides):
   - Landing Page
   - Login
   - Presentación
   - Auto-evaluación REP
   - Solicitar Certificación
   - Validación QR/NFC
   - NFC Scanner
5. **Páginas Protegidas** (5 slides):
   - Dashboard
   - Certificaciones
   - Proveedores
   - Trazabilidad
   - Métricas ESG
6. **Arquitectura del Sistema**
7. **Características Principales**
8. **Estadísticas del Proyecto**
9. **Slide de Cierre**

**Total: ~18 slides profesionales**

---

## 🎨 Personalización

### Modificar el PowerPoint

Edita `export-presentation.ts` para personalizar:

```typescript
// Cambiar colores corporativos (líneas 16-17)
const COMPANY_COLOR = '1E3A8A'; // Tu color primario
const ACCENT_COLOR = '3B82F6';  // Tu color de acento

// Agregar tu logo
slide.addImage({
  path: './assets/logo.png',
  x: 0.5,
  y: 0.5,
  w: 2,
  h: 1
});
```

### Modificar el HTML

Edita la sección `<style>` en `export-presentation.ts` (línea ~200+) para cambiar:
- Colores
- Fuentes
- Layout
- Animaciones

---

## 🎥 Grabar Videos de tu Web

Si quieres videos además de screenshots:

```bash
npm run screenshots:video
```

Los videos se guardarán en `screenshots/videos/` en formato `.webm`

---

## 📁 Estructura de Archivos

```
/home/runner/workspace/
├── screenshot-agent.ts              # Agente de captura automática
├── export-presentation.ts           # Exportador PowerPoint + HTML
├── generate-presentation.ts         # Generador Markdown
│
├── SICREP_Presentacion.pptx        # ⭐ Para Gamma/Canva
├── SICREP_Presentacion.html        # ⭐ HTML standalone
├── PRESENTACION_WEB.md             # Markdown (referencia)
│
├── README_SCREENSHOT_AGENT.md      # Documentación técnica
├── GUIA_PRESENTACION.md            # Esta guía
│
└── screenshots/                     # Capturas de pantalla
    ├── 01-landing.png
    ├── 02-login.png
    └── ...
```

---

## 💡 Tips y Trucos

### Para Gamma:

1. **Usa el PowerPoint como base** y deja que Gamma lo mejore con AI
2. **Pide a Gamma que agregue más contenido** con sus herramientas AI
3. **Exporta desde Gamma** a PDF para compartir
4. **Comparte el link** de Gamma directamente (no necesitas descargar)

### Para Canva:

1. **Importa el PowerPoint** como punto de partida
2. **Usa las plantillas de Canva** para mejorar el diseño
3. **Agrega animaciones y transiciones** con herramientas de Canva
4. **Descarga como PDF o Video** para presentar

### Para el HTML:

1. **Abre en navegador** y usa modo presentación (F11)
2. **Imprime a PDF** para compartir fácilmente
3. **Comparte el archivo HTML** - funciona sin internet
4. **Edita CSS inline** para personalización rápida

---

## 🔧 Troubleshooting

### "No se encontraron screenshots"
**Solución:** Ejecuta `npm run screenshots` primero

### "Error: ECONNREFUSED"
**Solución:** Asegúrate de que el servidor esté corriendo (`npm run dev`)

### "Páginas protegidas no capturadas"
**Solución:** Usa `--username` y `--password` en el comando de captura

### "PowerPoint vacío o sin imágenes"
**Solución:** Ejecuta `npm run screenshots` antes de `npm run export:pptx`

### "HTML muy pesado"
**Solución:** Las imágenes están en base64 - es normal. El archivo sigue siendo portable.

---

## 📞 Workflow Completo Recomendado

### Primera Vez:

```bash
# 1. Inicia el servidor
npm run dev

# 2. En otra terminal, captura TODO
npm run capture:all

# 3. Abre los archivos generados
# - SICREP_Presentacion.pptx → Importa a Gamma
# - SICREP_Presentacion.html → Abre en navegador
```

### Actualizaciones:

```bash
# Solo re-captura y exporta
npm run capture:all

# O paso por paso:
npm run screenshots     # Solo capturas
npm run export:all      # Solo exportación
```

---

## 🎯 Próximos Pasos Sugeridos

1. **Captura tu web ahora:**
   ```bash
   npm run dev
   # Nueva terminal:
   npm run capture:all
   ```

2. **Importa a Gamma:**
   - Sube `SICREP_Presentacion.pptx`
   - Deja que Gamma mejore el diseño
   - Comparte el link

3. **Personaliza en Canva:**
   - Importa el PowerPoint
   - Usa plantillas de Canva
   - Agrega tu branding

4. **Comparte:**
   - Link de Gamma (interactivo)
   - PDF desde Gamma/Canva
   - HTML (portable)

---

## 📚 Documentación Adicional

- **README_SCREENSHOT_AGENT.md** - Guía técnica completa
- **PRESENTACION_WEB.md** - Versión Markdown de la presentación
- **package.json** - Scripts disponibles

---

## ✨ Resumen

**Ya tienes:**
- ✅ PowerPoint listo para Gamma/Canva (177 KB)
- ✅ HTML standalone (17 KB)
- ✅ Sistema de captura automatizado
- ✅ Exportadores configurados

**Siguiente paso:**
```bash
npm run dev          # Terminal 1
npm run capture:all  # Terminal 2
```

**Resultado:**
- Presentación completa con screenshots
- Lista para importar a Gamma o Canva
- HTML listo para compartir

---

**Fecha:** ${new Date().toLocaleDateString('es-CL')}
**Plataforma:** SICREP - Sistema Integral de Certificación REP
**Formatos:** PowerPoint (.pptx) + HTML

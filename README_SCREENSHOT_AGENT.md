# Screenshot Agent & Presentation Generator

Agente automatizado para capturar pantallas y generar presentaciones de la plataforma SICREP.

## Instalación

Las dependencias ya están instaladas:
- ✅ Playwright
- ✅ Chromium browser
- ✅ FFMPEG (para video)

## Uso Rápido

### 1. Capturar Screenshots

```bash
# Opción 1: Usar npm script (recomendado)
npm run screenshots

# Opción 2: Ejecutar directamente con tsx
tsx screenshot-agent.ts

# Opción 3: Con URL personalizada
tsx screenshot-agent.ts http://localhost:3000

# Opción 4: Con directorio de salida personalizado
tsx screenshot-agent.ts http://localhost:5000 ./mis-capturas
```

### 2. Capturar con Video

```bash
# Captura screenshots Y graba video de cada página
npm run screenshots:video

# O directamente:
tsx screenshot-agent.ts http://localhost:5000 ./screenshots --video
```

### 3. Generar Presentación

```bash
# Genera el documento de presentación con las screenshots capturadas
npm run presentation

# O directamente:
tsx generate-presentation.ts

# Con directorio personalizado:
tsx generate-presentation.ts ./screenshots ./mi-presentacion.md
```

### 4. Proceso Completo (Todo de una vez)

```bash
# Captura screenshots Y genera presentación automáticamente
npm run capture:all
```

## Uso Avanzado

### Capturar con Autenticación

Si necesitas capturar páginas que requieren login:

```bash
tsx screenshot-agent.ts http://localhost:5000 ./screenshots \
  --username admin@example.com \
  --password tu-password
```

Esto permitirá capturar las páginas protegidas como:
- Dashboard
- Certificaciones
- Proveedores
- Trazabilidad
- Métricas ESG

### Opciones Disponibles

```bash
tsx screenshot-agent.ts <baseUrl> <outputDir> [options]

Argumentos:
  baseUrl      URL base de la aplicación (default: http://localhost:5000)
  outputDir    Directorio de salida (default: ./screenshots)

Opciones:
  --video              Grabar video de cada página
  --viewport-only      Solo capturar viewport visible (no full page)
  --username <user>    Usuario para login (con --password)
  --password <pass>    Password para login (con --username)

Ejemplos:
  # Capturas básicas
  tsx screenshot-agent.ts

  # Con video
  tsx screenshot-agent.ts --video

  # Con autenticación
  tsx screenshot-agent.ts --username admin --password secret

  # Todo combinado
  tsx screenshot-agent.ts http://localhost:5000 ./capturas --video --username admin --password secret
```

## Páginas Capturadas

El agente captura automáticamente las siguientes páginas:

### Públicas (sin autenticación):
1. ✅ Landing Page (`/`)
2. ✅ Login (`/login`)
3. ✅ Presentación (`/presentacion`)
4. ✅ Auto-evaluación (`/auto-evaluacion`)
5. ✅ Solicitar Certificación (`/solicitar-certificacion`)
6. ✅ Validación QR/NFC (`/verify`)
7. ✅ NFC Scanner (`/nfc-scanner`)

### Protegidas (requieren autenticación):
8. 🔒 Dashboard (`/dashboard`)
9. 🔒 Certificaciones (`/certifications`)
10. 🔒 Proveedores (`/providers`)
11. 🔒 Trazabilidad (`/traceability`)
12. 🔒 Métricas ESG (`/esg`)

## Estructura de Salida

```
screenshots/
├── 01-landing.png           # Landing page
├── 02-login.png             # Login page
├── 03-presentacion.png      # Presentation page
├── 04-autoevaluacion.png    # Self-assessment
├── 05-solicitar-certificacion.png  # Cert request form
├── 06-validate-qr.png       # QR/NFC validation
├── 07-dashboard.png         # Dashboard (si autenticado)
├── 08-certifications.png    # Certifications (si autenticado)
├── 09-providers.png         # Providers (si autenticado)
├── 10-traceability.png      # Traceability (si autenticado)
├── 11-esg.png              # ESG metrics (si autenticado)
├── 12-nfc-scanner.png      # NFC scanner
└── videos/                  # (si usas --video)
    ├── video-01.webm
    ├── video-02.webm
    └── ...
```

## Presentación Generada

El comando `npm run presentation` genera:

**Archivo:** `PRESENTACION_WEB.md`

**Contenido:**
- ✅ Resumen ejecutivo de SICREP
- ✅ Descripción de cada página con screenshot
- ✅ Características técnicas
- ✅ Stack tecnológico completo
- ✅ Arquitectura del sistema
- ✅ Estadísticas del proyecto
- ✅ Guía de próximos pasos

## Workflow Completo

### 1. Iniciar el servidor

```bash
# Terminal 1: Iniciar SICREP
npm run dev
```

### 2. Capturar y generar presentación

```bash
# Terminal 2: Capturar todo
npm run capture:all

# O paso por paso:
npm run screenshots           # Captura screenshots
npm run presentation          # Genera presentación
```

### 3. Ver resultados

```bash
# Ver screenshots
ls -la screenshots/

# Abrir presentación
cat PRESENTACION_WEB.md
# O usar un visor Markdown
```

## Personalización

### Agregar Nuevas Páginas

Edita `screenshot-agent.ts` y añade a la lista `PAGES`:

```typescript
{
  name: '13-mi-pagina',
  path: '/mi-ruta',
  description: 'Descripción de mi página',
  waitFor: 'main',        // Selector CSS a esperar
  delay: 1000,            // Delay adicional en ms
  requiresAuth: true      // Si requiere login
}
```

### Modificar Presentación

Edita `generate-presentation.ts` para:
- Cambiar el formato del documento
- Agregar secciones personalizadas
- Modificar el estilo de las descripciones
- Exportar a otros formatos

## Troubleshooting

### Error: "Browser not found"

```bash
# Reinstalar browsers de Playwright
npx playwright install chromium
```

### Error: "ECONNREFUSED"

```bash
# Asegúrate de que el servidor esté corriendo
npm run dev
```

### Error: "Screenshot failed"

```bash
# Aumenta los timeouts en screenshot-agent.ts
# O verifica que la página exista y cargue correctamente
```

### Páginas protegidas no capturadas

```bash
# Usa credenciales de login
tsx screenshot-agent.ts --username admin --password secret
```

## Scripts npm Disponibles

```json
{
  "screenshots": "Captura screenshots de todas las páginas",
  "screenshots:video": "Captura screenshots + graba videos",
  "presentation": "Genera documento de presentación",
  "capture:all": "Captura screenshots + genera presentación"
}
```

## Características del Agente

### Screenshot Agent

- ✅ Browser headless (Chromium)
- ✅ Viewport configurable (default: 1920x1080)
- ✅ Full page screenshots
- ✅ Espera inteligente (networkidle + selectores)
- ✅ Manejo de errores robusto
- ✅ Soporte para autenticación
- ✅ Grabación de video opcional
- ✅ Logging detallado

### Presentation Generator

- ✅ Markdown profesional
- ✅ Referencias automáticas a screenshots
- ✅ Documentación técnica completa
- ✅ Índice navegable
- ✅ Estadísticas del proyecto
- ✅ Guías de uso
- ✅ Formato GitHub-friendly

## Próximas Mejoras

Ideas para extender el agente:

- [ ] Exportar a PDF
- [ ] Generar presentación PowerPoint
- [ ] Captura de interacciones (clicks, forms)
- [ ] Tests visuales de regresión
- [ ] Comparación de screenshots
- [ ] Modo CI/CD
- [ ] Lighthouse audits
- [ ] Accessibility checks
- [ ] Performance metrics

## Soporte

Para problemas o preguntas:
1. Verifica que todas las dependencias estén instaladas
2. Asegúrate de que el servidor esté corriendo
3. Revisa los logs del agente
4. Consulta la documentación de Playwright

---

**Creado con:** Playwright + TypeScript + Node.js
**Plataforma:** SICREP - Sistema Integral de Certificación REP
**Fecha:** Diciembre 2025

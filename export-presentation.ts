import pkg from 'pptxgenjs';
const PptxGenJS = pkg.default || pkg;
import { readdir, readFile, writeFile } from 'fs/promises';
import { join } from 'path';
import { PAGES } from './screenshot-agent.js';

/**
 * Presentation Exporter for Gamma & Canva
 * Generates PowerPoint (.pptx) and HTML presentations with embedded images
 */

interface SlideContent {
  title: string;
  subtitle?: string;
  content: string[];
  image?: string;
  imagePath?: string;
}

const COMPANY_COLOR = '1E3A8A'; // Blue-900
const ACCENT_COLOR = '3B82F6'; // Blue-500

async function createPowerPointPresentation(
  screenshotDir: string = './screenshots',
  outputFile: string = './SICREP_Presentacion.pptx'
): Promise<string> {
  console.log('📊 Creating PowerPoint presentation...\n');

  const pptx = new PptxGenJS();

  // Presentation metadata
  pptx.author = 'SICREP Team';
  pptx.company = 'SICREP - Sistema Integral de Certificación REP';
  pptx.title = 'SICREP Platform Presentation';
  pptx.subject = 'REP Certification Platform';

  // Layout settings
  pptx.layout = 'LAYOUT_16x9';

  // Read available screenshots
  const files = await readdir(screenshotDir);
  const screenshots = files.filter(f => f.endsWith('.png')).sort();

  console.log(`Found ${screenshots.length} screenshots\n`);

  // Helper function to add title slide
  const addTitleSlide = (title: string, subtitle: string) => {
    const slide = pptx.addSlide();
    slide.background = { color: COMPANY_COLOR };

    slide.addText(title, {
      x: 0.5,
      y: 2.5,
      w: '90%',
      h: 1.5,
      fontSize: 44,
      bold: true,
      color: 'FFFFFF',
      align: 'center'
    });

    slide.addText(subtitle, {
      x: 0.5,
      y: 4.0,
      w: '90%',
      h: 0.8,
      fontSize: 24,
      color: 'E5E7EB',
      align: 'center'
    });
  };

  // Helper function to add content slide
  const addContentSlide = async (slideContent: SlideContent) => {
    const slide = pptx.addSlide();

    // Title
    slide.addText(slideContent.title, {
      x: 0.5,
      y: 0.3,
      w: '90%',
      h: 0.7,
      fontSize: 28,
      bold: true,
      color: COMPANY_COLOR
    });

    // Subtitle if exists
    if (slideContent.subtitle) {
      slide.addText(slideContent.subtitle, {
        x: 0.5,
        y: 1.0,
        w: '90%',
        h: 0.4,
        fontSize: 16,
        color: '6B7280',
        italic: true
      });
    }

    // Content bullets
    if (slideContent.content.length > 0) {
      slide.addText(
        slideContent.content.map(c => ({ text: c, options: { bullet: true } })),
        {
          x: 0.5,
          y: slideContent.subtitle ? 1.5 : 1.2,
          w: slideContent.image ? 5.0 : 9.0,
          h: 4.0,
          fontSize: 14,
          color: '1F2937'
        }
      );
    }

    // Image if exists
    if (slideContent.imagePath) {
      try {
        const imageData = await readFile(slideContent.imagePath);
        const base64 = imageData.toString('base64');

        slide.addImage({
          data: `image/png;base64,${base64}`,
          x: slideContent.content.length > 0 ? 5.8 : 1.0,
          y: 1.5,
          w: slideContent.content.length > 0 ? 4.0 : 8.0,
          h: 4.0,
          sizing: { type: 'contain' }
        });
      } catch (error) {
        console.log(`⚠️  Could not load image: ${slideContent.imagePath}`);
      }
    }
  };

  // Slide 1: Title
  addTitleSlide(
    'SICREP',
    'Sistema Integral de Certificación REP'
  );

  // Slide 2: Executive Summary
  await addContentSlide({
    title: 'Resumen Ejecutivo',
    content: [
      'Plataforma SaaS profesional para certificación REP (Ley 20.920 Chile)',
      'Especializada en minería y energías renovables',
      'Trazabilidad completa con Blockchain y NFC',
      'Reportes ESG con 32 indicadores de sostenibilidad',
      'Workflow de certificación de 10 fases',
      'Cumplimiento RETC y preparación Copper Mark 2026'
    ]
  });

  // Slide 3: Technology Stack
  await addContentSlide({
    title: 'Stack Tecnológico',
    subtitle: 'Tecnologías de vanguardia',
    content: [
      'Frontend: React 18.3 + TypeScript + TailwindCSS',
      'Backend: Express.js + Node.js + PostgreSQL (Neon)',
      'ORM: Drizzle ORM + Zod validation',
      'Búsqueda: Elasticsearch 9.2',
      'Blockchain: Ethers.js para inmutabilidad',
      'Trazabilidad: QR Codes + NFC Tags',
      'Integraciones: HubSpot, Notion, Claude AI'
    ]
  });

  // Slides 4-15: Page Screenshots
  const pageSlides: Array<{ config: typeof PAGES[0]; screenshot?: string }> = PAGES.map(page => ({
    config: page,
    screenshot: screenshots.find(s => s.includes(page.name))
  }));

  for (const { config, screenshot } of pageSlides) {
    const imagePath = screenshot ? join(screenshotDir, screenshot) : undefined;

    await addContentSlide({
      title: config.description,
      subtitle: `Ruta: ${config.path}`,
      content: [
        config.requiresAuth ? '🔒 Requiere autenticación' : '🌐 Acceso público',
        ...(getPageFeatures(config.name))
      ],
      imagePath
    });

    console.log(`✅ Added slide: ${config.description}`);
  }

  // Slide: Architecture
  await addContentSlide({
    title: 'Arquitectura del Sistema',
    content: [
      'Frontend React con 75+ componentes modulares',
      'Backend Express con 60+ endpoints RESTful',
      'Base de datos PostgreSQL con 22+ tablas',
      'Elasticsearch para búsqueda avanzada',
      'WebSockets para actualizaciones en tiempo real',
      'Blockchain para registros inmutables',
      'Microservicios especializados (Email, PDF, ESG, etc.)'
    ]
  });

  // Slide: Key Features
  await addContentSlide({
    title: 'Características Principales',
    content: [
      '✅ Certificación REP en 10 fases estandarizadas',
      '✅ 15 roles con dashboards especializados',
      '✅ Generación automática de certificados PDF',
      '✅ Sistema de notificaciones en tiempo real',
      '✅ Trazabilidad QR/NFC de productos',
      '✅ Reportes ESG automatizados',
      '✅ Búsqueda avanzada con Elasticsearch',
      '✅ Integraciones empresariales (HubSpot, Notion)'
    ]
  });

  // Slide: Statistics
  await addContentSlide({
    title: 'Estadísticas del Proyecto',
    content: [
      '📄 55+ páginas y rutas',
      '🧩 75+ componentes React',
      '🔌 60+ endpoints API',
      '🗄️ 22+ tablas de base de datos',
      '👥 15 roles de usuario diferentes',
      '📊 32 métricas ESG',
      '⚡ 97 dependencias de producción',
      '💻 ~15,000+ líneas de código'
    ]
  });

  // Final slide: Contact
  addTitleSlide(
    '¿Preguntas?',
    'Gracias por su atención'
  );

  // Save presentation
  await pptx.writeFile({ fileName: outputFile });
  console.log(`\n✅ PowerPoint saved: ${outputFile}\n`);

  return outputFile;
}

async function createHTMLPresentation(
  screenshotDir: string = './screenshots',
  outputFile: string = './SICREP_Presentacion.html'
): Promise<string> {
  console.log('🌐 Creating HTML presentation...\n');

  // Read screenshots and convert to base64
  const files = await readdir(screenshotDir);
  const screenshots = files.filter(f => f.endsWith('.png')).sort();

  console.log(`Found ${screenshots.length} screenshots\n`);

  const imageMap: Record<string, string> = {};
  for (const screenshot of screenshots) {
    try {
      const imagePath = join(screenshotDir, screenshot);
      const imageData = await readFile(imagePath);
      const base64 = imageData.toString('base64');
      imageMap[screenshot] = `data:image/png;base64,${base64}`;
      console.log(`✅ Embedded: ${screenshot}`);
    } catch (error) {
      console.log(`⚠️  Could not embed: ${screenshot}`);
    }
  }

  // Generate HTML
  const html = `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SICREP - Presentación de la Plataforma</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #1f2937;
            background: #f9fafb;
        }

        .presentation {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
        }

        .slide {
            min-height: 100vh;
            padding: 60px 80px;
            display: flex;
            flex-direction: column;
            justify-content: center;
            page-break-after: always;
            border-bottom: 4px solid #e5e7eb;
        }

        .slide.title-slide {
            background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%);
            color: white;
            text-align: center;
        }

        .slide.title-slide h1 {
            font-size: 4rem;
            font-weight: 800;
            margin-bottom: 1rem;
        }

        .slide.title-slide .subtitle {
            font-size: 1.8rem;
            opacity: 0.9;
        }

        h2 {
            font-size: 2.5rem;
            color: #1e3a8a;
            margin-bottom: 1rem;
            border-bottom: 3px solid #3b82f6;
            padding-bottom: 0.5rem;
        }

        h3 {
            font-size: 1.2rem;
            color: #6b7280;
            margin-bottom: 2rem;
            font-style: italic;
        }

        .content {
            display: grid;
            grid-template-columns: 1fr;
            gap: 2rem;
            margin-top: 2rem;
        }

        .content.with-image {
            grid-template-columns: 1fr 1fr;
        }

        ul {
            list-style: none;
        }

        ul li {
            padding: 0.8rem 0;
            padding-left: 2rem;
            position: relative;
            font-size: 1.1rem;
        }

        ul li:before {
            content: "●";
            color: #3b82f6;
            font-weight: bold;
            position: absolute;
            left: 0;
        }

        .screenshot {
            width: 100%;
            height: auto;
            border-radius: 8px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
            border: 1px solid #e5e7eb;
        }

        .badge {
            display: inline-block;
            padding: 0.3rem 0.8rem;
            border-radius: 20px;
            font-size: 0.9rem;
            font-weight: 600;
            margin-bottom: 1rem;
        }

        .badge.public {
            background: #d1fae5;
            color: #065f46;
        }

        .badge.protected {
            background: #fef3c7;
            color: #92400e;
        }

        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 1.5rem;
            margin-top: 2rem;
        }

        .stat-card {
            background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
            padding: 1.5rem;
            border-radius: 8px;
            text-align: center;
            border: 2px solid #3b82f6;
        }

        .stat-card .number {
            font-size: 2.5rem;
            font-weight: 800;
            color: #1e3a8a;
        }

        .stat-card .label {
            font-size: 0.9rem;
            color: #6b7280;
            margin-top: 0.5rem;
        }

        .tech-stack {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
            gap: 1rem;
            margin-top: 2rem;
        }

        .tech-item {
            background: #f3f4f6;
            padding: 1rem;
            border-radius: 6px;
            border-left: 4px solid #3b82f6;
        }

        .footer {
            margin-top: auto;
            padding-top: 2rem;
            text-align: center;
            color: #9ca3af;
            font-size: 0.9rem;
        }

        @media print {
            .slide {
                page-break-after: always;
            }
        }
    </style>
</head>
<body>
    <div class="presentation">
        <!-- Slide 1: Title -->
        <div class="slide title-slide">
            <h1>SICREP</h1>
            <div class="subtitle">Sistema Integral de Certificación REP</div>
            <div class="footer" style="color: rgba(255,255,255,0.7); margin-top: 3rem;">
                Plataforma de Certificación para Minería y Energías Renovables
            </div>
        </div>

        <!-- Slide 2: Executive Summary -->
        <div class="slide">
            <h2>Resumen Ejecutivo</h2>
            <div class="content">
                <ul>
                    <li>Plataforma SaaS profesional para certificación REP bajo Ley 20.920 de Chile</li>
                    <li>Especializada en industrias de minería y energías renovables</li>
                    <li>Trazabilidad completa con tecnología Blockchain y NFC</li>
                    <li>Reportes ESG automatizados con 32 indicadores de sostenibilidad</li>
                    <li>Workflow de certificación estandarizado en 10 fases</li>
                    <li>Cumplimiento RETC y preparación para The Copper Mark 2026</li>
                </ul>
            </div>
        </div>

        <!-- Slide 3: Technology Stack -->
        <div class="slide">
            <h2>Stack Tecnológico</h2>
            <h3>Tecnologías de vanguardia</h3>
            <div class="tech-stack">
                <div class="tech-item"><strong>Frontend:</strong> React 18.3 + TypeScript + TailwindCSS</div>
                <div class="tech-item"><strong>Backend:</strong> Express.js + Node.js + PostgreSQL</div>
                <div class="tech-item"><strong>ORM:</strong> Drizzle ORM + Zod validation</div>
                <div class="tech-item"><strong>Búsqueda:</strong> Elasticsearch 9.2</div>
                <div class="tech-item"><strong>Blockchain:</strong> Ethers.js</div>
                <div class="tech-item"><strong>Trazabilidad:</strong> QR Codes + NFC Tags</div>
                <div class="tech-item"><strong>UI:</strong> Radix UI (30+ components)</div>
                <div class="tech-item"><strong>Integraciones:</strong> HubSpot, Notion, Claude AI</div>
            </div>
        </div>

        ${PAGES.map(page => {
          const screenshot = screenshots.find(s => s.includes(page.name));
          const imageData = screenshot ? imageMap[screenshot] : null;
          const features = getPageFeatures(page.name);

          return `<!-- Slide: ${page.description} -->
        <div class="slide">
            <h2>${page.description}</h2>
            <h3>Ruta: ${page.path}</h3>
            <span class="badge ${page.requiresAuth ? 'protected' : 'public'}">
                ${page.requiresAuth ? '🔒 Requiere autenticación' : '🌐 Acceso público'}
            </span>
            <div class="content ${imageData ? 'with-image' : ''}">
                ${features.length > 0 ? `<ul>${features.map(f => `<li>${f}</li>`).join('')}</ul>` : ''}
                ${imageData ? `<img src="${imageData}" alt="${page.description}" class="screenshot" />` : ''}
            </div>
        </div>`;
        }).join('\n')}

        <!-- Slide: Architecture -->
        <div class="slide">
            <h2>Arquitectura del Sistema</h2>
            <div class="content">
                <ul>
                    <li>Frontend React con 75+ componentes modulares y reutilizables</li>
                    <li>Backend Express con 60+ endpoints RESTful</li>
                    <li>Base de datos PostgreSQL con 22+ tablas optimizadas</li>
                    <li>Elasticsearch para búsqueda avanzada y autocomplete</li>
                    <li>WebSockets para actualizaciones en tiempo real</li>
                    <li>Blockchain Ethereum para registros inmutables</li>
                    <li>Microservicios especializados (Email, PDF, ESG, Blockchain)</li>
                </ul>
            </div>
        </div>

        <!-- Slide: Features -->
        <div class="slide">
            <h2>Características Principales</h2>
            <div class="content">
                <ul>
                    <li>✅ Certificación REP en 10 fases estandarizadas con SLAs</li>
                    <li>✅ 15 roles de usuario con dashboards especializados</li>
                    <li>✅ Generación automática de certificados PDF oficiales</li>
                    <li>✅ Sistema de notificaciones en tiempo real</li>
                    <li>✅ Trazabilidad completa con QR/NFC</li>
                    <li>✅ Reportes ESG automatizados y personalizables</li>
                    <li>✅ Búsqueda avanzada con Elasticsearch</li>
                    <li>✅ Integraciones empresariales (HubSpot, Notion)</li>
                </ul>
            </div>
        </div>

        <!-- Slide: Statistics -->
        <div class="slide">
            <h2>Estadísticas del Proyecto</h2>
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="number">55+</div>
                    <div class="label">Páginas y Rutas</div>
                </div>
                <div class="stat-card">
                    <div class="number">75+</div>
                    <div class="label">Componentes React</div>
                </div>
                <div class="stat-card">
                    <div class="number">60+</div>
                    <div class="label">Endpoints API</div>
                </div>
                <div class="stat-card">
                    <div class="number">22+</div>
                    <div class="label">Tablas DB</div>
                </div>
                <div class="stat-card">
                    <div class="number">15</div>
                    <div class="label">Roles de Usuario</div>
                </div>
                <div class="stat-card">
                    <div class="number">10</div>
                    <div class="label">Fases Workflow</div>
                </div>
                <div class="stat-card">
                    <div class="number">32</div>
                    <div class="label">Métricas ESG</div>
                </div>
                <div class="stat-card">
                    <div class="number">15K+</div>
                    <div class="label">Líneas de Código</div>
                </div>
            </div>
        </div>

        <!-- Final Slide -->
        <div class="slide title-slide">
            <h1>¿Preguntas?</h1>
            <div class="subtitle">Gracias por su atención</div>
            <div class="footer" style="color: rgba(255,255,255,0.7); margin-top: 3rem;">
                SICREP - Sistema Integral de Certificación REP<br>
                ${new Date().toLocaleDateString('es-CL')}
            </div>
        </div>
    </div>
</body>
</html>`;

  await writeFile(outputFile, html, 'utf-8');
  console.log(`\n✅ HTML presentation saved: ${outputFile}\n`);

  return outputFile;
}

function getPageFeatures(pageName: string): string[] {
  const features: Record<string, string[]> = {
    '01-landing': [
      'Hero section con llamado a la acción',
      'Resumen de servicios principales',
      'Información sobre certificación REP',
      'Diseño responsive y moderno'
    ],
    '02-login': [
      'Autenticación segura con Passport.js',
      'Sesiones almacenadas en PostgreSQL',
      'Soporte OAuth configurable',
      'Validación de formularios con Zod'
    ],
    '03-presentacion': [
      'Información detallada de la plataforma',
      'Casos de uso y beneficios',
      'Proceso de certificación explicado',
      'Información de contacto'
    ],
    '04-autoevaluacion': [
      'Cuestionario interactivo de cumplimiento',
      'Evaluación automática REP',
      'Recomendaciones personalizadas',
      'Exportación de resultados'
    ],
    '05-solicitar-certificacion': [
      'Formulario público de solicitud',
      'Validación en tiempo real',
      'Upload de documentos requeridos',
      'Proceso de aprobación administrativo'
    ],
    '06-validate-qr': [
      'Validación de códigos QR',
      'Lectura de tags NFC',
      'Verificación de autenticidad',
      'Historial de trazabilidad completo'
    ],
    '07-dashboard': [
      'KPIs personalizados por rol (15 roles)',
      'Gráficos en tiempo real',
      'Notificaciones contextuales',
      'Accesos directos a tareas pendientes'
    ],
    '08-certifications': [
      'Gestión de ciclo completo de certificaciones',
      'Workflow de 10 fases con SLAs',
      'Generación de PDF oficial',
      'Trazabilidad y historial completo'
    ],
    '09-providers': [
      'Administración de proveedores certificados',
      'Evaluación de cumplimiento REP',
      'Métricas ESG por proveedor',
      'Integración con HubSpot CRM'
    ],
    '10-traceability': [
      'Tracking completo de envíos',
      'Registro en blockchain inmutable',
      'QR codes y NFC tags únicos',
      'Historial de eventos detallado'
    ],
    '11-esg': [
      '32 indicadores de sostenibilidad',
      'Reportes Environmental, Social, Governance',
      'Comparativas y evolución temporal',
      'Exportación a PDF/Excel'
    ],
    '12-nfc-scanner': [
      'Progressive Web App (PWA)',
      'Lectura NFC en dispositivos móviles',
      'Modo offline con sincronización',
      'Registro de eventos de escaneo'
    ]
  };

  return features[pageName] || [];
}

// CLI execution
if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const format = args[0] || 'all'; // 'pptx', 'html', or 'all'
  const screenshotDir = args[1] || './screenshots';

  console.log('SICREP Presentation Exporter');
  console.log('='.repeat(50));
  console.log(`Format: ${format}`);
  console.log(`Screenshots: ${screenshotDir}`);
  console.log('='.repeat(50) + '\n');

  const promises: Promise<any>[] = [];

  if (format === 'pptx' || format === 'all') {
    promises.push(createPowerPointPresentation(screenshotDir));
  }

  if (format === 'html' || format === 'all') {
    promises.push(createHTMLPresentation(screenshotDir));
  }

  Promise.all(promises)
    .then(() => {
      console.log('✨ All presentations exported successfully!');
      console.log('\n📁 Files created:');
      if (format === 'pptx' || format === 'all') {
        console.log('   - SICREP_Presentacion.pptx (import to Gamma or Canva)');
      }
      if (format === 'html' || format === 'all') {
        console.log('   - SICREP_Presentacion.html (standalone, open in browser)');
      }
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Export failed:', error);
      process.exit(1);
    });
}

export { createPowerPointPresentation, createHTMLPresentation };

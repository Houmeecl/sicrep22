import { chromium, Browser, Page } from 'playwright';
import { mkdir } from 'fs/promises';
import { join } from 'path';

/**
 * Screenshot Agent - Automated Web Presentation Generator
 * Captures screenshots and videos of the SICREP platform
 */

interface PageConfig {
  name: string;
  path: string;
  description: string;
  waitFor?: string; // CSS selector to wait for
  delay?: number; // Additional delay in ms
  requiresAuth?: boolean;
}

// Pages to capture
const PAGES: PageConfig[] = [
  {
    name: '01-landing',
    path: '/',
    description: 'Landing Page - Página principal de SICREP',
    waitFor: 'main',
    delay: 1000
  },
  {
    name: '02-login',
    path: '/login',
    description: 'Login Page - Autenticación de usuarios',
    waitFor: 'form',
    delay: 500
  },
  {
    name: '03-presentacion',
    path: '/presentacion',
    description: 'Presentation Page - Información sobre la plataforma',
    waitFor: 'main',
    delay: 1000
  },
  {
    name: '04-autoevaluacion',
    path: '/auto-evaluacion',
    description: 'Auto-evaluación REP - Herramienta de evaluación',
    waitFor: 'main',
    delay: 1000
  },
  {
    name: '05-solicitar-certificacion',
    path: '/solicitar-certificacion',
    description: 'Solicitar Certificación - Formulario público',
    waitFor: 'form',
    delay: 1000
  },
  {
    name: '06-validate-qr',
    path: '/verify',
    description: 'QR/NFC Validation - Landing de validación',
    waitFor: 'main',
    delay: 500
  },
  // Protected pages (will need manual login or mock auth)
  {
    name: '07-dashboard',
    path: '/dashboard',
    description: 'Dashboard Principal',
    requiresAuth: true,
    waitFor: 'main',
    delay: 1500
  },
  {
    name: '08-certifications',
    path: '/certifications',
    description: 'Certificaciones REP - Lista de certificaciones',
    requiresAuth: true,
    waitFor: 'main',
    delay: 1500
  },
  {
    name: '09-providers',
    path: '/providers',
    description: 'Proveedores - Gestión de proveedores',
    requiresAuth: true,
    waitFor: 'main',
    delay: 1500
  },
  {
    name: '10-traceability',
    path: '/traceability',
    description: 'Trazabilidad - Seguimiento de materiales',
    requiresAuth: true,
    waitFor: 'main',
    delay: 1500
  },
  {
    name: '11-esg',
    path: '/esg',
    description: 'ESG Metrics - Métricas de sostenibilidad',
    requiresAuth: true,
    waitFor: 'main',
    delay: 1500
  },
  {
    name: '12-nfc-scanner',
    path: '/nfc-scanner',
    description: 'NFC Scanner - Escáner NFC',
    waitFor: 'main',
    delay: 1000
  }
];

async function captureScreenshots(
  baseUrl: string = 'http://localhost:5000',
  outputDir: string = './screenshots',
  options: {
    fullPage?: boolean;
    recordVideo?: boolean;
    login?: { username: string; password: string };
  } = {}
) {
  console.log('🚀 Starting Screenshot Agent...\n');

  // Create output directory
  await mkdir(outputDir, { recursive: true });
  if (options.recordVideo) {
    await mkdir(join(outputDir, 'videos'), { recursive: true });
  }

  let browser: Browser | null = null;

  try {
    // Launch browser
    console.log('🌐 Launching Chromium browser...');
    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      recordVideo: options.recordVideo
        ? { dir: join(outputDir, 'videos'), size: { width: 1920, height: 1080 } }
        : undefined
    });

    const page = await context.newPage();

    // Login if credentials provided
    let isAuthenticated = false;
    if (options.login) {
      console.log('🔐 Attempting to login...');
      try {
        await page.goto(`${baseUrl}/login`);
        await page.waitForLoadState('networkidle');

        // Fill login form (adjust selectors based on your actual form)
        await page.fill('input[name="username"], input[type="email"]', options.login.username);
        await page.fill('input[name="password"], input[type="password"]', options.login.password);
        await page.click('button[type="submit"]');

        // Wait for redirect after login
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000);

        isAuthenticated = true;
        console.log('✅ Login successful!\n');
      } catch (error) {
        console.log('⚠️  Login failed, will skip protected pages\n');
      }
    }

    // Capture screenshots
    const results: Array<{ name: string; success: boolean; error?: string }> = [];

    for (const pageConfig of PAGES) {
      try {
        // Skip protected pages if not authenticated
        if (pageConfig.requiresAuth && !isAuthenticated) {
          console.log(`⏭️  Skipping ${pageConfig.name} (requires authentication)`);
          results.push({ name: pageConfig.name, success: false, error: 'Not authenticated' });
          continue;
        }

        console.log(`📸 Capturing: ${pageConfig.name}`);
        console.log(`   URL: ${baseUrl}${pageConfig.path}`);
        console.log(`   Description: ${pageConfig.description}`);

        // Navigate to page
        await page.goto(`${baseUrl}${pageConfig.path}`, {
          waitUntil: 'networkidle',
          timeout: 30000
        });

        // Wait for specific element if specified
        if (pageConfig.waitFor) {
          await page.waitForSelector(pageConfig.waitFor, { timeout: 10000 });
        }

        // Additional delay if specified
        if (pageConfig.delay) {
          await page.waitForTimeout(pageConfig.delay);
        }

        // Take screenshot
        const screenshotPath = join(outputDir, `${pageConfig.name}.png`);
        await page.screenshot({
          path: screenshotPath,
          fullPage: options.fullPage ?? true
        });

        console.log(`   ✅ Saved: ${screenshotPath}\n`);
        results.push({ name: pageConfig.name, success: true });

      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        console.log(`   ❌ Failed: ${errorMsg}\n`);
        results.push({ name: pageConfig.name, success: false, error: errorMsg });
      }
    }

    // Close browser
    await context.close();
    await browser.close();

    // Print summary
    console.log('\n📊 Capture Summary:');
    console.log('='.repeat(50));
    const successful = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;
    console.log(`✅ Successful: ${successful}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`📁 Output directory: ${outputDir}`);

    if (options.recordVideo) {
      console.log(`🎥 Videos saved in: ${join(outputDir, 'videos')}`);
    }

    return results;

  } catch (error) {
    console.error('❌ Fatal error:', error);
    throw error;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

// CLI execution
if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const baseUrl = args[0] || 'http://localhost:5000';
  const outputDir = args[1] || './screenshots';

  // Parse options
  const recordVideo = args.includes('--video');
  const fullPage = !args.includes('--viewport-only');

  // Check for login credentials
  const usernameFlag = args.indexOf('--username');
  const passwordFlag = args.indexOf('--password');
  const login = usernameFlag !== -1 && passwordFlag !== -1
    ? { username: args[usernameFlag + 1], password: args[passwordFlag + 1] }
    : undefined;

  console.log('SICREP Screenshot Agent');
  console.log('='.repeat(50));
  console.log(`Base URL: ${baseUrl}`);
  console.log(`Output Dir: ${outputDir}`);
  console.log(`Record Video: ${recordVideo ? 'Yes' : 'No'}`);
  console.log(`Full Page: ${fullPage ? 'Yes' : 'No'}`);
  console.log(`Authentication: ${login ? 'Yes' : 'No'}`);
  console.log('='.repeat(50) + '\n');

  captureScreenshots(baseUrl, outputDir, { recordVideo, fullPage, login })
    .then(() => {
      console.log('\n✨ Screenshot Agent completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Screenshot Agent failed:', error);
      process.exit(1);
    });
}

export { captureScreenshots, PAGES };

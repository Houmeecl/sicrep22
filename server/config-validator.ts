/**
 * Configuration Validator
 * Validates required environment variables and security settings on startup
 */

interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Validate required environment variables for production
 */
export function validateProductionConfig(): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const isProduction = process.env.NODE_ENV === 'production';

  // Critical: SESSION_SECRET must be set in production
  if (isProduction && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET === 'sicrep-secret-key-change-in-production')) {
    errors.push(
      '🚨 CRITICAL: SESSION_SECRET must be set to a secure random value in production.\n' +
      '   Generate one with: openssl rand -hex 32\n' +
      '   Then set it in your environment: SESSION_SECRET=your-random-secret'
    );
  }

  // Critical: DATABASE_URL must be set
  if (!process.env.DATABASE_URL) {
    errors.push('🚨 CRITICAL: DATABASE_URL environment variable is required');
  }

  // Warnings for production
  if (isProduction) {
    // Elasticsearch configuration
    if (!process.env.ELASTICSEARCH_URL) {
      warnings.push('⚠️  WARNING: ELASTICSEARCH_URL not set - search features will be disabled');
    }

    // Email configuration
    if (!process.env.EMAIL_SERVICE || !process.env.EMAIL_API_KEY) {
      warnings.push('⚠️  WARNING: Email service not configured - email notifications will be disabled');
    }

    // Application URL
    if (!process.env.APP_URL) {
      warnings.push('⚠️  WARNING: APP_URL not set - using default URL for QR codes and links');
    }
  }

  // Development warnings
  if (!isProduction) {
    if (process.env.SESSION_SECRET === 'sicrep-secret-key-change-in-production') {
      warnings.push('⚠️  DEVELOPMENT: Using default SESSION_SECRET (acceptable for development)');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

/**
 * Validate configuration and exit if critical errors are found
 */
export function validateConfigOrExit(): void {
  console.log('\n🔍 Validating configuration...\n');

  const result = validateProductionConfig();

  // Display warnings
  if (result.warnings.length > 0) {
    result.warnings.forEach(warning => console.warn(warning));
    console.log('');
  }

  // Display errors
  if (result.errors.length > 0) {
    console.error('❌ Configuration validation failed:\n');
    result.errors.forEach(error => console.error(error));
    console.error('\n💡 Please fix the configuration errors above and restart the server.\n');
    process.exit(1);
  }

  console.log('✅ Configuration validation passed\n');
}

/**
 * Get a required environment variable or throw error
 */
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Required environment variable ${name} is not set`);
  }
  return value;
}

/**
 * Get environment variable with fallback (with console warning if using fallback in production)
 */
export function getEnv(name: string, fallback: string): string {
  const value = process.env[name];
  if (!value) {
    if (process.env.NODE_ENV === 'production') {
      console.warn(`⚠️  WARNING: Using fallback value for ${name} in production`);
    }
    return fallback;
  }
  return value;
}

/**
 * Generate a secure session secret
 */
export function generateSecureSecret(): string {
  const crypto = require('crypto');
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Validate session secret strength
 */
export function validateSessionSecret(secret: string): boolean {
  // Minimum 32 characters
  if (secret.length < 32) {
    return false;
  }

  // Should not be the default placeholder
  if (secret === 'sicrep-secret-key-change-in-production') {
    return false;
  }

  // Should have some complexity (mix of letters and numbers)
  const hasLetters = /[a-zA-Z]/.test(secret);
  const hasNumbers = /[0-9]/.test(secret);

  return hasLetters && hasNumbers;
}

/**
 * Get session secret with validation
 */
export function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET || 'sicrep-secret-key-change-in-production';

  if (process.env.NODE_ENV === 'production' && !validateSessionSecret(secret)) {
    throw new Error(
      'Invalid SESSION_SECRET for production. ' +
      'Generate a secure secret with: openssl rand -hex 32'
    );
  }

  if (process.env.NODE_ENV !== 'production' && secret === 'sicrep-secret-key-change-in-production') {
    console.warn('⚠️  DEVELOPMENT: Using default SESSION_SECRET');
  }

  return secret;
}

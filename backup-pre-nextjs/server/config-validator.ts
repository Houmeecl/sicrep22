/**
 * Configuration Validator
 * Validates required environment variables and security settings on startup
 */

import { logger } from './logger';

const log = logger.service('config');

interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export function validateProductionConfig(): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const isProduction = process.env.NODE_ENV === 'production';

  if (isProduction && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET === 'sicrep-secret-key-change-in-production')) {
    errors.push(
      'CRITICAL: SESSION_SECRET debe configurarse con un valor seguro en producción.\n' +
      '   Genera uno con: openssl rand -hex 32\n' +
      '   Luego configúralo: SESSION_SECRET=tu-secreto-aleatorio'
    );
  }

  if (!process.env.DATABASE_URL) {
    errors.push('CRITICAL: DATABASE_URL es requerida');
  }

  if (isProduction) {
    if (!process.env.ELASTICSEARCH_URL) {
      warnings.push('ELASTICSEARCH_URL no configurada - búsqueda deshabilitada');
    }

    if (!process.env.EMAIL_SERVICE || !process.env.EMAIL_API_KEY) {
      warnings.push('Email no configurado - notificaciones deshabilitadas');
    }

    if (!process.env.APP_URL) {
      warnings.push('APP_URL no configurada - usando URL por defecto para QR y enlaces');
    }
  }

  if (!isProduction) {
    if (process.env.SESSION_SECRET === 'sicrep-secret-key-change-in-production') {
      warnings.push('DESARROLLO: Usando SESSION_SECRET por defecto');
    }
  }

  return { valid: errors.length === 0, errors, warnings };
}

export function validateConfigOrExit(): void {
  log.info('Validando configuración...');

  const result = validateProductionConfig();

  if (result.warnings.length > 0) {
    result.warnings.forEach(warning => log.warn(warning));
  }

  if (result.errors.length > 0) {
    log.error('Validación de configuración fallida');
    result.errors.forEach(error => log.error(error));
    process.exit(1);
  }

  log.info('Configuración válida');
}

export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Variable de entorno requerida ${name} no está configurada`);
  }
  return value;
}

export function getEnv(name: string, fallback: string): string {
  const value = process.env[name];
  if (!value) {
    if (process.env.NODE_ENV === 'production') {
      log.warn(`Usando valor por defecto para ${name} en producción`);
    }
    return fallback;
  }
  return value;
}

export function generateSecureSecret(): string {
  const crypto = require('crypto');
  return crypto.randomBytes(32).toString('hex');
}

export function validateSessionSecret(secret: string): boolean {
  if (secret.length < 32) return false;
  if (secret === 'sicrep-secret-key-change-in-production') return false;
  
  const hasLetters = /[a-zA-Z]/.test(secret);
  const hasNumbers = /[0-9]/.test(secret);
  return hasLetters && hasNumbers;
}

export function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET || 'sicrep-secret-key-change-in-production';

  if (process.env.NODE_ENV === 'production' && !validateSessionSecret(secret)) {
    throw new Error(
      'SESSION_SECRET inválido para producción. ' +
      'Genera uno seguro con: openssl rand -hex 32'
    );
  }

  if (process.env.NODE_ENV !== 'production' && secret === 'sicrep-secret-key-change-in-production') {
    log.warn('DESARROLLO: Usando SESSION_SECRET por defecto');
  }

  return secret;
}

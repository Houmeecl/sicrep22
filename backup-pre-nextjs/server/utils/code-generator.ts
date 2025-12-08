/**
 * Backend code generation utilities
 */

import crypto from 'crypto';

/**
 * Generate unique codes for database records
 */
export function generateCertificationCode(year?: number): string {
  const currentYear = year || new Date().getFullYear();
  const randomNum = Math.floor(Math.random() * 100000);
  return `SICREP-CERT-${currentYear}-${randomNum.toString().padStart(5, '0')}`;
}

export function generateVerificationCode(): string {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 12; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `SICREP-VER-${code}`;
}

export function generateNFCTagId(): string {
  return `SICREP-NFC-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
}

export function generateBatchCode(): string {
  const now = new Date();
  const dateStr = `${now.getFullYear()}${(now.getMonth() + 1)
    .toString()
    .padStart(2, '0')}${now.getDate().toString().padStart(2, '0')}`;
  const seq = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
  return `SICREP-BATCH-${dateStr}-${seq}`;
}

export function generateRETCCode(): string {
  const now = new Date();
  const dateStr = `${now.getFullYear()}${(now.getMonth() + 1)
    .toString()
    .padStart(2, '0')}${now.getDate().toString().padStart(2, '0')}`;
  const seq = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
  return `RETC-SICREP-${dateStr}-${seq}`;
}

export function generateTrackingCode(): string {
  return `SICREP-TRACK-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
}

export function generateAuditCode(): string {
  const now = new Date();
  const dateStr = `${now.getFullYear()}${(now.getMonth() + 1)
    .toString()
    .padStart(2, '0')}${now.getDate().toString().padStart(2, '0')}`;
  const seq = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
  return `SICREP-AUDIT-${dateStr}-${seq}`;
}

export function generateSealCode(): string {
  const year = new Date().getFullYear();
  const hash = crypto.randomBytes(8).toString('hex').toUpperCase();
  return `SICREP-SEAL-${year}-${hash}`;
}

/**
 * Hash a code for security/verification
 */
export function hashCode(code: string): string {
  return crypto.createHash('sha256').update(code).digest('hex');
}

/**
 * Verify a code against its hash
 */
export function verifyCode(code: string, hash: string): boolean {
  return hashCode(code) === hash;
}

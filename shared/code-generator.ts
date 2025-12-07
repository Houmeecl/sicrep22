/**
 * SICREP Code Generator
 * Generates unique codes for certifications, verifications, and tracking
 */

import crypto from 'crypto';

export class SICREPCodeGenerator {
  /**
   * Generate certification code: SICREP-CERT-YYYY-XXXXX
   * Example: SICREP-CERT-2025-00142
   */
  static generateCertificationCode(year: number = new Date().getFullYear()): string {
    const sequence = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
    return `SICREP-CERT-${year}-${sequence}`;
  }

  /**
   * Generate verification code: SICREP-VER-XXXXXXXXXXXX
   * 12-character alphanumeric for QR/NFC scanning
   * Example: SICREP-VER-A7K2M9P5Q8X1
   */
  static generateVerificationCode(): string {
    const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // Removed similar-looking chars (I, L, O, 0, 1)
    let code = '';
    for (let i = 0; i < 12; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `SICREP-VER-${code}`;
  }

  /**
   * Generate NFC tag ID: SICREP-NFC-XXXXXXXXXXXXXXXX
   * 16-character hexadecimal for NFC technology
   * Example: SICREP-NFC-A1B2C3D4E5F6G7H8
   */
  static generateNFCTagId(): string {
    const hex = crypto.randomBytes(8).toString('hex').toUpperCase();
    return `SICREP-NFC-${hex}`;
  }

  /**
   * Generate QR code content: SICREP://verify/VERCODE
   * Used to encode in QR codes
   */
  static generateQRContent(verificationCode: string): string {
    return `https://sicrep.com/verify/${verificationCode}`;
  }

  /**
   * Generate provider batch code: SICREP-BATCH-YYYYMMDD-XXXXX
   * For grouping multiple certifications by date
   * Example: SICREP-BATCH-20250207-00015
   */
  static generateBatchCode(): string {
    const now = new Date();
    const dateStr = now.getFullYear().toString() + 
                    (now.getMonth() + 1).toString().padStart(2, '0') + 
                    now.getDate().toString().padStart(2, '0');
    const sequence = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
    return `SICREP-BATCH-${dateStr}-${sequence}`;
  }

  /**
   * Generate RETC reference code: RETC-SICREP-YYYYMMDD-XXXXX
   * For linking with official RETC reporting
   */
  static generateRETCCode(): string {
    const now = new Date();
    const dateStr = now.getFullYear().toString() + 
                    (now.getMonth() + 1).toString().padStart(2, '0') + 
                    now.getDate().toString().padStart(2, '0');
    const sequence = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
    return `RETC-SICREP-${dateStr}-${sequence}`;
  }

  /**
   * Generate tracking code: SICREP-TRACK-XXXXXXXXXXXXXXXX
   * For shipment and packaging tracking
   */
  static generateTrackingCode(): string {
    const hash = crypto.randomBytes(8).toString('hex').toUpperCase();
    return `SICREP-TRACK-${hash}`;
  }

  /**
   * Generate audit code: SICREP-AUDIT-YYYYMMDD-XXXXX
   * For internal compliance and audit trails
   */
  static generateAuditCode(): string {
    const now = new Date();
    const dateStr = now.getFullYear().toString() + 
                    (now.getMonth() + 1).toString().padStart(2, '0') + 
                    now.getDate().toString().padStart(2, '0');
    const sequence = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
    return `SICREP-AUDIT-${dateStr}-${sequence}`;
  }

  /**
   * Generate seal/watermark code for certificates
   * Example: SICREP-SEAL-2025-A1B2C3D4E5F6G7H8
   */
  static generateSealCode(): string {
    const year = new Date().getFullYear();
    const hash = crypto.randomBytes(8).toString('hex').toUpperCase();
    return `SICREP-SEAL-${year}-${hash}`;
  }

  /**
   * Validate any SICREP code format
   */
  static validateCode(code: string): boolean {
    const patterns = [
      /^SICREP-CERT-\d{4}-\d{5}$/, // Certification code
      /^SICREP-VER-[A-Z0-9]{12}$/, // Verification code
      /^SICREP-NFC-[A-F0-9]{16}$/, // NFC tag
      /^SICREP-BATCH-\d{8}-\d{5}$/, // Batch code
      /^RETC-SICREP-\d{8}-\d{5}$/, // RETC code
      /^SICREP-TRACK-[A-F0-9]{16}$/, // Tracking code
      /^SICREP-AUDIT-\d{8}-\d{6}$/, // Audit code
      /^SICREP-SEAL-\d{4}-[A-F0-9]{16}$/, // Seal code
    ];

    return patterns.some(pattern => pattern.test(code));
  }

  /**
   * Extract information from code
   */
  static parseCode(code: string): Record<string, any> {
    if (code.includes('CERT')) {
      const [, , year, sequence] = code.split('-');
      return { type: 'certification', year, sequence };
    }
    if (code.includes('VER')) {
      const [, , verCode] = code.split('-');
      return { type: 'verification', code: verCode };
    }
    if (code.includes('NFC')) {
      const [, , nfcId] = code.split('-');
      return { type: 'nfc', id: nfcId };
    }
    if (code.includes('BATCH')) {
      const [, , date, sequence] = code.split('-');
      return { type: 'batch', date, sequence };
    }
    if (code.includes('RETC')) {
      const [, , date, sequence] = code.split('-');
      return { type: 'retc', date, sequence };
    }
    if (code.includes('TRACK')) {
      const [, , trackId] = code.split('-');
      return { type: 'tracking', id: trackId };
    }
    if (code.includes('AUDIT')) {
      const [, , date, sequence] = code.split('-');
      return { type: 'audit', date, sequence };
    }
    if (code.includes('SEAL')) {
      const [, , year, hash] = code.split('-');
      return { type: 'seal', year, hash };
    }
    return { type: 'unknown' };
  }
}

export default SICREPCodeGenerator;

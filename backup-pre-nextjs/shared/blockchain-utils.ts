/**
 * Blockchain & Hash Utilities for SICREP
 * Sistema de trazabilidad inmutable con validación criptográfica
 */

import crypto from 'crypto';

export interface BlockData {
  timestamp: number;
  data: Record<string, any>;
  previousHash: string;
  nonce: number;
}

export interface Block extends BlockData {
  hash: string;
}

export interface CertificationData {
  certificationCode: string;
  providerName: string;
  providerRut: string;
  materialType: string;
  weight: string;
  recyclability: number;
  scoreTotal: number;
  nfcTag?: string;
  issuedAt: Date;
}

/**
 * Genera un hash SHA-256 de datos
 */
export function generateHash(data: string | Buffer): string {
  return crypto
    .createHash('sha256')
    .update(data)
    .digest('hex');
}

/**
 * Genera un hash SHA-512 (más seguro) de datos
 */
export function generateSecureHash(data: string | Buffer): string {
  return crypto
    .createHash('sha512')
    .update(data)
    .digest('hex');
}

/**
 * Genera hash de un bloque completo
 */
export function calculateBlockHash(block: BlockData): string {
  const blockString = JSON.stringify({
    timestamp: block.timestamp,
    data: block.data,
    previousHash: block.previousHash,
    nonce: block.nonce
  });

  return generateHash(blockString);
}

/**
 * Crea un nuevo bloque en la cadena
 */
export function createBlock(
  data: Record<string, any>,
  previousHash: string = '0',
  difficulty: number = 2
): Block {
  let nonce = 0;
  let hash: string;
  const timestamp = Date.now();

  // Proof of Work: encontrar hash que comience con N ceros
  const prefix = '0'.repeat(difficulty);

  do {
    nonce++;
    const blockData: BlockData = {
      timestamp,
      data,
      previousHash,
      nonce
    };
    hash = calculateBlockHash(blockData);
  } while (!hash.startsWith(prefix));

  return {
    timestamp,
    data,
    previousHash,
    nonce,
    hash
  };
}

/**
 * Valida un bloque individual
 */
export function validateBlock(block: Block): boolean {
  const calculatedHash = calculateBlockHash({
    timestamp: block.timestamp,
    data: block.data,
    previousHash: block.previousHash,
    nonce: block.nonce
  });

  return calculatedHash === block.hash;
}

/**
 * Valida una cadena completa de bloques
 */
export function validateChain(chain: Block[]): {
  isValid: boolean;
  invalidBlock?: number;
  error?: string;
} {
  // Validar genesis block
  if (chain.length === 0) {
    return { isValid: false, error: 'Cadena vacía' };
  }

  // Validar cada bloque y su enlace con el anterior
  for (let i = 0; i < chain.length; i++) {
    const block = chain[i];

    // Validar hash del bloque
    if (!validateBlock(block)) {
      return {
        isValid: false,
        invalidBlock: i,
        error: `Hash inválido en bloque ${i}`
      };
    }

    // Validar enlace con bloque anterior (excepto genesis)
    if (i > 0) {
      const previousBlock = chain[i - 1];
      if (block.previousHash !== previousBlock.hash) {
        return {
          isValid: false,
          invalidBlock: i,
          error: `Bloque ${i} no enlaza con bloque anterior`
        };
      }
    }
  }

  return { isValid: true };
}

/**
 * Genera hash de certificación único
 */
export function generateCertificationHash(certData: CertificationData): string {
  const dataString = `${certData.certificationCode}|${certData.providerRut}|${certData.materialType}|${certData.weight}|${certData.recyclability}|${certData.scoreTotal}|${certData.issuedAt.getTime()}`;

  return generateSecureHash(dataString);
}

/**
 * Genera tag NFC único
 */
export function generateNFCTag(prefix: string = 'SICREP'): string {
  const randomBytes = crypto.randomBytes(16);
  const timestamp = Date.now().toString(36);
  const hash = generateHash(randomBytes).substring(0, 12).toUpperCase();

  return `${prefix}-${timestamp}-${hash}`;
}

/**
 * Valida formato de hash
 */
export function isValidHash(hash: string, algorithm: 'sha256' | 'sha512' = 'sha256'): boolean {
  const expectedLength = algorithm === 'sha256' ? 64 : 128;
  const hexRegex = new RegExp(`^[a-f0-9]{${expectedLength}}$`, 'i');

  return hexRegex.test(hash);
}

/**
 * Genera QR code data
 */
export function generateQRData(certificationCode: string, baseUrl: string = ''): string {
  return `${baseUrl}/validate/${certificationCode}`;
}

/**
 * Encripta datos sensibles (opcional)
 */
export function encryptData(data: string, key: string): string {
  const algorithm = 'aes-256-cbc';
  const keyHash = crypto.createHash('sha256').update(key).digest();
  const iv = crypto.randomBytes(16);

  const cipher = crypto.createCipheriv(algorithm, keyHash, iv);
  let encrypted = cipher.update(data, 'utf8', 'hex');
  encrypted += cipher.final('hex');

  return iv.toString('hex') + ':' + encrypted;
}

/**
 * Desencripta datos
 */
export function decryptData(encryptedData: string, key: string): string {
  const algorithm = 'aes-256-cbc';
  const keyHash = crypto.createHash('sha256').update(key).digest();

  const [ivHex, encrypted] = encryptedData.split(':');
  const iv = Buffer.from(ivHex, 'hex');

  const decipher = crypto.createDecipheriv(algorithm, keyHash, iv);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}

/**
 * Genera firma digital de documento
 */
export function signDocument(data: string, privateKey: string): string {
  const sign = crypto.createSign('SHA256');
  sign.update(data);
  sign.end();

  return sign.sign(privateKey, 'hex');
}

/**
 * Verifica firma digital
 */
export function verifySignature(data: string, signature: string, publicKey: string): boolean {
  const verify = crypto.createVerify('SHA256');
  verify.update(data);
  verify.end();

  return verify.verify(publicKey, signature, 'hex');
}

/**
 * Genera merkle root de múltiples hashes (para batch certification)
 */
export function generateMerkleRoot(hashes: string[]): string {
  if (hashes.length === 0) return '';
  if (hashes.length === 1) return hashes[0];

  const newLevel: string[] = [];

  for (let i = 0; i < hashes.length; i += 2) {
    const left = hashes[i];
    const right = i + 1 < hashes.length ? hashes[i + 1] : left;
    const combined = generateHash(left + right);
    newLevel.push(combined);
  }

  return generateMerkleRoot(newLevel);
}

/**
 * Formato legible de hash (primeros y últimos caracteres)
 */
export function formatHashShort(hash: string, length: number = 8): string {
  if (!hash || hash.length < length * 2) return hash;
  return `${hash.substring(0, length)}...${hash.substring(hash.length - length)}`;
}

/**
 * Valida integridad de certificación
 */
export function validateCertificationIntegrity(
  certData: CertificationData,
  storedHash: string
): boolean {
  const calculatedHash = generateCertificationHash(certData);
  return calculatedHash === storedHash;
}

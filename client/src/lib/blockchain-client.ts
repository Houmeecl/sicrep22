/**
 * Blockchain utilities for browser (client-side)
 * Versión sin dependencias de Node.js crypto
 */

export interface Block {
  hash: string;
  previousHash: string;
  timestamp: number;
  data: Record<string, any>;
  nonce: number;
}

/**
 * Genera hash SHA-256 usando Web Crypto API
 */
export async function generateHash(data: string): Promise<string> {
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data);
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

/**
 * Calcula el hash de un bloque
 */
export async function calculateBlockHash(block: Omit<Block, 'hash'>): Promise<string> {
  const blockString = JSON.stringify({
    timestamp: block.timestamp,
    data: block.data,
    previousHash: block.previousHash,
    nonce: block.nonce
  });

  return await generateHash(blockString);
}

/**
 * Valida un bloque individual
 */
export async function validateBlock(block: Block): Promise<boolean> {
  const calculatedHash = await calculateBlockHash({
    timestamp: block.timestamp,
    data: block.data,
    previousHash: block.previousHash,
    nonce: block.nonce
  });

  return calculatedHash === block.hash;
}

/**
 * Valida cadena completa de bloques
 */
export async function validateChain(chain: Block[]): Promise<{
  isValid: boolean;
  invalidBlock?: number;
  error?: string;
}> {
  if (chain.length === 0) {
    return { isValid: false, error: 'Cadena vacía' };
  }

  for (let i = 0; i < chain.length; i++) {
    const block = chain[i];

    // Validar hash del bloque
    const isBlockValid = await validateBlock(block);
    if (!isBlockValid) {
      return {
        isValid: false,
        invalidBlock: i,
        error: `Hash inválido en bloque ${i}`
      };
    }

    // Validar enlace con bloque anterior
    if (i > 0) {
      const previousBlock = chain[i - 1];
      if (block.previousHash !== previousBlock.hash) {
        return {
          isValid: false,
          invalidBlock: i,
          error: `Bloque ${i} no enlaza correctamente con el anterior`
        };
      }
    }
  }

  return { isValid: true };
}

/**
 * Formatea hash para visualización
 */
export function formatHashShort(hash: string, length: number = 8): string {
  if (!hash || hash.length < length * 2) return hash;
  return `${hash.substring(0, length)}...${hash.substring(hash.length - length)}`;
}

/**
 * Valida formato de hash SHA-256
 */
export function isValidHashFormat(hash: string): boolean {
  return /^[a-f0-9]{64}$/i.test(hash);
}

/**
 * Genera un identificador único
 */
export function generateUniqueId(prefix: string = ''): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 15);
  return `${prefix}${prefix ? '-' : ''}${timestamp}-${randomPart}`.toUpperCase();
}

/**
 * Crea representación visual de hash (para QR o display)
 */
export function hashToColor(hash: string): string {
  if (!hash || hash.length < 6) return '#3b82f6';
  const r = parseInt(hash.substring(0, 2), 16);
  const g = parseInt(hash.substring(2, 4), 16);
  const b = parseInt(hash.substring(4, 6), 16);
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Convierte timestamp a formato legible
 */
export function formatBlockTimestamp(timestamp: number): string {
  return new Date(timestamp).toLocaleString('es-CL', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

/**
 * Calcula estadísticas de la cadena
 */
export function calculateChainStats(chain: Block[]) {
  if (chain.length === 0) {
    return {
      totalBlocks: 0,
      oldestBlock: null,
      newestBlock: null,
      averageNonce: 0,
      totalDataSize: 0
    };
  }

  const timestamps = chain.map(b => b.timestamp);
  const nonces = chain.map(b => b.nonce);
  const totalDataSize = JSON.stringify(chain).length;

  return {
    totalBlocks: chain.length,
    oldestBlock: new Date(Math.min(...timestamps)),
    newestBlock: new Date(Math.max(...timestamps)),
    averageNonce: nonces.reduce((a, b) => a + b, 0) / nonces.length,
    totalDataSize
  };
}

/**
 * Exporta cadena a JSON
 */
export function exportChainToJSON(chain: Block[]): string {
  return JSON.stringify({
    exported: new Date().toISOString(),
    version: '1.0',
    blocks: chain
  }, null, 2);
}

/**
 * Importa cadena desde JSON
 */
export function importChainFromJSON(json: string): Block[] {
  try {
    const parsed = JSON.parse(json);
    if (parsed.blocks && Array.isArray(parsed.blocks)) {
      return parsed.blocks;
    }
    throw new Error('Formato inválido');
  } catch (error) {
    console.error('Error importando cadena:', error);
    return [];
  }
}

/**
 * Busca bloque por hash
 */
export function findBlockByHash(chain: Block[], hash: string): Block | null {
  return chain.find(block => block.hash === hash) || null;
}

/**
 * Busca bloques por criterio en data
 */
export function searchBlocksByData(
  chain: Block[],
  key: string,
  value: any
): Block[] {
  return chain.filter(block => block.data[key] === value);
}

/**
 * Obtiene historial de cambios para una certificación
 */
export function getBlockHistory(chain: Block[], certificationCode: string): Block[] {
  return searchBlocksByData(chain, 'certificationCode', certificationCode);
}

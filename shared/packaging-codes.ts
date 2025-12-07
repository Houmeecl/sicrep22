/**
 * SICREP Packaging Material Codes
 * Standard codes for different packaging types under REP Law 20.920
 */

export type PackagingType = 
  | 'PAPER_CARDBOARD'
  | 'PLASTIC'
  | 'GLASS'
  | 'METAL'
  | 'WOOD'
  | 'COMPOSITE'
  | 'ALUMINUM'
  | 'STEEL';

export type PackagingCategory =
  | 'PRIMARY' // Direct contact with product
  | 'SECONDARY' // Outer packaging
  | 'TERTIARY'; // Shipping/transport packaging

export interface PackagingCode {
  code: string;
  type: PackagingType;
  category: PackagingCategory;
  description: string;
  recyclePercentage: number;
  harmfulSubstances: boolean;
}

/**
 * Official SICREP packaging codes based on Law 20.920 classifications
 */
export const PACKAGING_CODES: Record<string, PackagingCode> = {
  'PKG-PC-001': {
    code: 'PKG-PC-001',
    type: 'PAPER_CARDBOARD',
    category: 'PRIMARY',
    description: 'Paper/Cardboard - Direct contact (100% recyclable)',
    recyclePercentage: 100,
    harmfulSubstances: false,
  },
  'PKG-PC-002': {
    code: 'PKG-PC-002',
    type: 'PAPER_CARDBOARD',
    category: 'SECONDARY',
    description: 'Paper/Cardboard - Outer packaging (100% recyclable)',
    recyclePercentage: 100,
    harmfulSubstances: false,
  },
  'PKG-PC-003': {
    code: 'PKG-PC-003',
    type: 'PAPER_CARDBOARD',
    category: 'TERTIARY',
    description: 'Paper/Cardboard - Shipping box (100% recyclable)',
    recyclePercentage: 100,
    harmfulSubstances: false,
  },
  'PKG-PL-001': {
    code: 'PKG-PL-001',
    type: 'PLASTIC',
    category: 'PRIMARY',
    description: 'Plastic (PET) - Food contact safe, recyclable',
    recyclePercentage: 85,
    harmfulSubstances: false,
  },
  'PKG-PL-002': {
    code: 'PKG-PL-002',
    type: 'PLASTIC',
    category: 'SECONDARY',
    description: 'Plastic (LDPE) - Flexible film, recyclable',
    recyclePercentage: 80,
    harmfulSubstances: false,
  },
  'PKG-PL-003': {
    code: 'PKG-PL-003',
    type: 'PLASTIC',
    category: 'TERTIARY',
    description: 'Plastic (HDPE) - Rigid containers, recyclable',
    recyclePercentage: 90,
    harmfulSubstances: false,
  },
  'PKG-GL-001': {
    code: 'PKG-GL-001',
    type: 'GLASS',
    category: 'PRIMARY',
    description: 'Glass - Bottles/containers (100% recyclable)',
    recyclePercentage: 100,
    harmfulSubstances: false,
  },
  'PKG-GL-002': {
    code: 'PKG-GL-002',
    type: 'GLASS',
    category: 'SECONDARY',
    description: 'Glass - Jars (100% recyclable)',
    recyclePercentage: 100,
    harmfulSubstances: false,
  },
  'PKG-MT-001': {
    code: 'PKG-MT-001',
    type: 'METAL',
    category: 'PRIMARY',
    description: 'Metal (Aluminum) - Cans/tins (95% recyclable)',
    recyclePercentage: 95,
    harmfulSubstances: false,
  },
  'PKG-MT-002': {
    code: 'PKG-MT-002',
    type: 'METAL',
    category: 'SECONDARY',
    description: 'Metal (Steel) - Drums/containers (90% recyclable)',
    recyclePercentage: 90,
    harmfulSubstances: false,
  },
  'PKG-WD-001': {
    code: 'PKG-WD-001',
    type: 'WOOD',
    category: 'TERTIARY',
    description: 'Wood - Pallets/crates (80% reusable)',
    recyclePercentage: 80,
    harmfulSubstances: false,
  },
  'PKG-CM-001': {
    code: 'PKG-CM-001',
    type: 'COMPOSITE',
    category: 'PRIMARY',
    description: 'Composite - Beverage carton (Tetra Pak)',
    recyclePercentage: 75,
    harmfulSubstances: false,
  },
  'PKG-AL-001': {
    code: 'PKG-AL-001',
    type: 'ALUMINUM',
    category: 'SECONDARY',
    description: 'Aluminum - Foil/wrapping (100% recyclable)',
    recyclePercentage: 100,
    harmfulSubstances: false,
  },
};

/**
 * Get packaging code by type and category
 */
export function getPackagingCode(type: PackagingType, category: PackagingCategory): PackagingCode | null {
  const entry = Object.values(PACKAGING_CODES).find(
    p => p.type === type && p.category === category
  );
  return entry || null;
}

/**
 * Get all packaging codes for a specific type
 */
export function getPackagingsByType(type: PackagingType): PackagingCode[] {
  return Object.values(PACKAGING_CODES).filter(p => p.type === type);
}

/**
 * Validate if a packaging code exists
 */
export function isValidPackagingCode(code: string): boolean {
  return code in PACKAGING_CODES;
}

/**
 * Get total recyclable percentage for a set of packaging codes
 */
export function calculateRecyclePercentage(codes: string[]): number {
  const validCodes = codes.filter(isValidPackagingCode);
  if (validCodes.length === 0) return 0;
  
  const total = validCodes.reduce((sum, code) => {
    return sum + (PACKAGING_CODES[code]?.recyclePercentage || 0);
  }, 0);
  
  return Math.round(total / validCodes.length);
}

/**
 * Check if packaging contains harmful substances
 */
export function hasHarmfulSubstances(codes: string[]): boolean {
  return codes.some(code => PACKAGING_CODES[code]?.harmfulSubstances === true);
}

export default PACKAGING_CODES;

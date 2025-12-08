/**
 * Shared Validators
 * Common validation functions for RUT, email, etc.
 */

/**
 * Validate Chilean RUT (Rol Único Tributario)
 * Formats accepted: 12345678-9, 12.345.678-9, 123456789
 */
export function validateRUT(rut: string): boolean {
  if (!rut || typeof rut !== 'string') {
    return false;
  }

  // Remove dots and hyphens
  const cleanRut = rut.replace(/\./g, '').replace(/-/g, '').trim();

  // Validate format: should be 8-9 digits
  if (cleanRut.length < 8 || cleanRut.length > 9) {
    return false;
  }

  // Separate number and verification digit
  const body = cleanRut.slice(0, -1);
  const dv = cleanRut.slice(-1).toUpperCase();

  // Validate that body is numeric
  if (!/^\d+$/.test(body)) {
    return false;
  }

  // Calculate verification digit
  const calculatedDV = calculateRUTVerificationDigit(parseInt(body));

  return dv === calculatedDV;
}

/**
 * Calculate RUT verification digit
 */
function calculateRUTVerificationDigit(rut: number): string {
  let sum = 0;
  let multiplier = 2;

  // Process each digit from right to left
  while (rut > 0) {
    sum += (rut % 10) * multiplier;
    rut = Math.floor(rut / 10);
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }

  const remainder = sum % 11;
  const dv = 11 - remainder;

  if (dv === 11) return '0';
  if (dv === 10) return 'K';
  return dv.toString();
}

/**
 * Format RUT with dots and hyphen
 * Input: 123456789 or 12345678-9
 * Output: 12.345.678-9
 */
export function formatRUT(rut: string): string {
  if (!rut) return '';

  // Clean RUT
  const cleanRut = rut.replace(/\./g, '').replace(/-/g, '').trim();

  if (cleanRut.length < 2) return cleanRut;

  // Separate body and DV
  const body = cleanRut.slice(0, -1);
  const dv = cleanRut.slice(-1);

  // Format body with dots (reverse, add dots every 3, reverse back)
  const formattedBody = body
    .split('')
    .reverse()
    .reduce((acc, digit, index) => {
      if (index > 0 && index % 3 === 0) {
        return digit + '.' + acc;
      }
      return digit + acc;
    }, '');

  return `${formattedBody}-${dv}`;
}

/**
 * Normalize RUT (remove formatting)
 * Input: 12.345.678-9
 * Output: 12345678-9
 */
export function normalizeRUT(rut: string): string {
  if (!rut) return '';
  return rut.replace(/\./g, '').toUpperCase().trim();
}

/**
 * Validate that a value is one of the allowed user roles
 */
export const VALID_USER_ROLES = [
  'super_admin',
  'admin',
  'gerente_general',
  'manager_operaciones',
  'cps',
  'evaluador',
  'auditor',
  'auditor_interno',
  'comite',
  'proveedor',
  'sustentabilidad_empresas',
  'analista',
  'viewer',
  'monitoreo',
  'coordinador',
  'tecnico',
  'inspector',
  'supervisor'
] as const;

export type UserRole = typeof VALID_USER_ROLES[number];

export function isValidUserRole(role: string): role is UserRole {
  return VALID_USER_ROLES.includes(role as UserRole);
}

/**
 * Check if a role is an admin role
 */
export function isAdminRole(role: string): boolean {
  return role === 'admin';
}

/**
 * Check if a role can assign other roles
 */
export function canAssignRoles(role: string): boolean {
  return role === 'admin';
}

/**
 * Check if a user can assign a specific role
 */
export function canAssignRole(userRole: string, targetRole: string): boolean {
  // Only admins can assign roles
  if (!canAssignRoles(userRole)) {
    return false;
  }

  // Admins can assign any role
  return true;
}

export function formatRut(rut: string): string {
  const cleaned = rut.replace(/[^\dkK]/g, '');
  
  if (cleaned.length < 2) return cleaned;
  
  const body = cleaned.slice(0, -1);
  const dv = cleaned.slice(-1).toUpperCase();
  
  const formatted = body.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  
  return `${formatted}-${dv}`;
}

export function cleanRut(rut: string): string {
  return rut.replace(/[^\dkK]/g, '');
}

export function validateRut(rut: string): boolean {
  const cleaned = cleanRut(rut);
  
  if (cleaned.length < 2) return false;
  
  const body = cleaned.slice(0, -1);
  const dv = cleaned.slice(-1).toUpperCase();
  
  if (!/^\d+$/.test(body)) return false;
  
  const expectedDv = calculateDv(body);
  
  return dv === expectedDv;
}

function calculateDv(rut: string): string {
  let sum = 0;
  let multiplier = 2;
  
  for (let i = rut.length - 1; i >= 0; i--) {
    sum += parseInt(rut[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  
  const remainder = sum % 11;
  const dv = 11 - remainder;
  
  if (dv === 11) return '0';
  if (dv === 10) return 'K';
  return dv.toString();
}

export function isValidRutFormat(rut: string): boolean {
  const rutRegex = /^\d{1,2}\.\d{3}\.\d{3}-[\dkK]$/;
  return rutRegex.test(rut);
}

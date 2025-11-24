/**
 * NFC Capabilities Detection
 * Multi-platform support: Android (Web NFC), iOS (NDEF URL), Desktop (QR fallback)
 */

export type NFCCapability = 
  | 'web-nfc'      // Full Web NFC API (Android Chrome 89+)
  | 'ndef-url'     // NDEF URL records only (iOS 13+ Safari)
  | 'qr-only'      // No NFC, use QR codes
  | 'unsupported'; // Not supported at all

export interface DeviceInfo {
  platform: 'android' | 'ios' | 'desktop' | 'unknown';
  browser: 'chrome' | 'safari' | 'firefox' | 'edge' | 'other';
  nfcCapability: NFCCapability;
  canReadNFC: boolean;
  canWriteNFC: boolean;
  hasGeolocation: boolean;
  isPWA: boolean;
}

/**
 * Detect user's platform
 */
export function detectPlatform(): DeviceInfo['platform'] {
  const ua = navigator.userAgent.toLowerCase();
  
  if (/android/.test(ua)) return 'android';
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  if (/mobile/.test(ua)) return 'android'; // Fallback for unrecognized mobile
  return 'desktop';
}

/**
 * Detect browser type
 */
export function detectBrowser(): DeviceInfo['browser'] {
  const ua = navigator.userAgent.toLowerCase();
  
  if (/chrome/.test(ua) && !/edge/.test(ua)) return 'chrome';
  if (/safari/.test(ua) && !/chrome/.test(ua)) return 'safari';
  if (/firefox/.test(ua)) return 'firefox';
  if (/edge/.test(ua)) return 'edge';
  return 'other';
}

/**
 * Detect NFC capabilities
 */
export function detectNFCCapability(): NFCCapability {
  const platform = detectPlatform();
  const browser = detectBrowser();
  
  // Web NFC API (Android Chrome 89+)
  if ('NDEFReader' in window) {
    return 'web-nfc';
  }
  
  // iOS Safari with NFC capability (limited to NDEF URL records)
  if (platform === 'ios' && browser === 'safari') {
    // iOS 13+ supports NFC tag reading via NDEF URL records
    // Tags must have NDEF URL format and user taps notification
    return 'ndef-url';
  }
  
  // Fallback to QR codes
  return 'qr-only';
}

/**
 * Get complete device information
 */
export function getDeviceInfo(): DeviceInfo {
  const platform = detectPlatform();
  const browser = detectBrowser();
  const nfcCapability = detectNFCCapability();
  
  return {
    platform,
    browser,
    nfcCapability,
    canReadNFC: nfcCapability === 'web-nfc' || nfcCapability === 'ndef-url',
    canWriteNFC: nfcCapability === 'web-nfc', // Only Web NFC can write
    hasGeolocation: 'geolocation' in navigator,
    isPWA: window.matchMedia('(display-mode: standalone)').matches,
  };
}

/**
 * Request NFC permission (Android only)
 */
export async function requestNFCPermission(): Promise<boolean> {
  const capability = detectNFCCapability();
  
  if (capability !== 'web-nfc') {
    return false;
  }
  
  try {
    const ndef = new (window as any).NDEFReader();
    await ndef.scan();
    return true;
  } catch (error) {
    console.error('NFC permission denied:', error);
    return false;
  }
}

/**
 * Get user-friendly capability message
 */
export function getCapabilityMessage(capability: NFCCapability): {
  title: string;
  description: string;
  action: string;
} {
  switch (capability) {
    case 'web-nfc':
      return {
        title: 'NFC Listo',
        description: 'Tu dispositivo soporta lectura y escritura NFC completa',
        action: 'Escanear Tag NFC',
      };
    
    case 'ndef-url':
      return {
        title: 'NFC Limitado',
        description: 'Tu iPhone puede leer tags NFC tipo URL. Acerca el dispositivo al tag y toca la notificación.',
        action: 'Preparar para NFC',
      };
    
    case 'qr-only':
      return {
        title: 'Solo QR',
        description: 'Tu dispositivo no soporta NFC. Usa el código QR para validar certificaciones.',
        action: 'Escanear QR',
      };
    
    default:
      return {
        title: 'No Soportado',
        description: 'Tu navegador no soporta NFC ni QR',
        action: 'Ver Detalles',
      };
  }
}

/**
 * Generate NDEF URL for iOS compatibility
 * iOS can read NFC tags that contain NDEF URL records
 */
export function generateNDEFURL(certificationCode: string): string {
  // Create URL that iOS will recognize
  const baseUrl = window.location.origin;
  return `${baseUrl}/validate-nfc?code=${encodeURIComponent(certificationCode)}`;
}

/**
 * Check if device is in landscape mode
 */
export function isLandscape(): boolean {
  return window.innerWidth > window.innerHeight;
}

/**
 * Check if device has camera (for QR scanning)
 */
export async function hasCameraAccess(): Promise<boolean> {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices.some(device => device.kind === 'videoinput');
  } catch (error) {
    return false;
  }
}

/**
 * Get recommended scanning method based on device
 */
export function getRecommendedScanMethod(deviceInfo: DeviceInfo): 'nfc' | 'qr' | 'manual' {
  if (deviceInfo.canReadNFC) return 'nfc';
  return 'qr';
}

/**
 * Format NFC tag UID for display
 */
export function formatTagUID(uid: string): string {
  // Convert to uppercase and add colons every 2 characters
  return uid.toUpperCase().match(/.{1,2}/g)?.join(':') || uid;
}

/**
 * Validate NFC tag UID format
 */
export function isValidTagUID(uid: string): boolean {
  // Check for valid hexadecimal format with optional colons
  const pattern = /^([0-9A-Fa-f]{2}:?){7}[0-9A-Fa-f]{2}$/;
  return pattern.test(uid);
}

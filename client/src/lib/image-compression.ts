/**
 * SICREP Image Compression Utility
 * JPEG compression with max 1.5MB limit while preserving EXIF geolocation data
 */

const MAX_FILE_SIZE_MB = 1.5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const DEFAULT_QUALITY = 0.85;
const MIN_QUALITY = 0.3;
const QUALITY_STEP = 0.1;
const MAX_DIMENSION = 2048;

export interface CompressionResult {
  dataUrl: string;
  blob: Blob;
  originalSize: number;
  compressedSize: number;
  compressionRatio: number;
  width: number;
  height: number;
  mimeType: string;
  exifData: ExifData | null;
}

export interface ExifData {
  latitude?: number;
  longitude?: number;
  altitude?: number;
  timestamp?: string;
  orientation?: number;
  make?: string;
  model?: string;
}

interface ExifParseResult {
  data: ExifData;
  rawExifSegment: ArrayBuffer | null;
}

/**
 * Parse EXIF data from a File or Blob
 * Focuses on GPS coordinates for geolocation
 */
async function parseExif(file: File | Blob): Promise<ExifParseResult> {
  const data: ExifData = {};
  let rawExifSegment: ArrayBuffer | null = null;

  try {
    const buffer = await file.arrayBuffer();
    const dataView = new DataView(buffer);

    if (dataView.getUint16(0) !== 0xFFD8) {
      return { data, rawExifSegment: null };
    }

    let offset = 2;
    while (offset < dataView.byteLength - 2) {
      const marker = dataView.getUint16(offset);
      
      if (marker === 0xFFE1) {
        const segmentLength = dataView.getUint16(offset + 2);
        const exifStart = offset + 4;
        
        const exifHeader = String.fromCharCode(
          dataView.getUint8(exifStart),
          dataView.getUint8(exifStart + 1),
          dataView.getUint8(exifStart + 2),
          dataView.getUint8(exifStart + 3)
        );
        
        if (exifHeader === 'Exif') {
          rawExifSegment = buffer.slice(offset, offset + 2 + segmentLength);
          
          const tiffStart = exifStart + 6;
          const littleEndian = dataView.getUint16(tiffStart) === 0x4949;
          
          const ifdOffset = dataView.getUint32(tiffStart + 4, littleEndian);
          const ifdStart = tiffStart + ifdOffset;
          
          const entries = dataView.getUint16(ifdStart, littleEndian);
          
          for (let i = 0; i < entries; i++) {
            const entryOffset = ifdStart + 2 + (i * 12);
            const tag = dataView.getUint16(entryOffset, littleEndian);
            
            if (tag === 0x8769) {
              const exifIFDPointer = dataView.getUint32(entryOffset + 8, littleEndian);
              const exifIFDOffset = tiffStart + exifIFDPointer;
              const exifEntries = dataView.getUint16(exifIFDOffset, littleEndian);
              
              for (let j = 0; j < exifEntries; j++) {
                const exifEntryOffset = exifIFDOffset + 2 + (j * 12);
                const exifTag = dataView.getUint16(exifEntryOffset, littleEndian);
                
                if (exifTag === 0x9003) {
                  const valueOffset = dataView.getUint32(exifEntryOffset + 8, littleEndian);
                  const dateTimeOffset = tiffStart + valueOffset;
                  let dateTime = '';
                  for (let k = 0; k < 19; k++) {
                    const charCode = dataView.getUint8(dateTimeOffset + k);
                    if (charCode === 0) break;
                    dateTime += String.fromCharCode(charCode);
                  }
                  data.timestamp = dateTime;
                }
              }
            }
            
            if (tag === 0x8825) {
              const gpsIFDPointer = dataView.getUint32(entryOffset + 8, littleEndian);
              const gpsData = parseGPSData(dataView, tiffStart + gpsIFDPointer, tiffStart, littleEndian);
              Object.assign(data, gpsData);
            }
            
            if (tag === 0x010F) {
              const count = dataView.getUint32(entryOffset + 4, littleEndian);
              if (count <= 4) {
                let make = '';
                for (let k = 0; k < count; k++) {
                  const charCode = dataView.getUint8(entryOffset + 8 + k);
                  if (charCode === 0) break;
                  make += String.fromCharCode(charCode);
                }
                data.make = make;
              } else {
                const valueOffset = dataView.getUint32(entryOffset + 8, littleEndian);
                let make = '';
                for (let k = 0; k < count; k++) {
                  const charCode = dataView.getUint8(tiffStart + valueOffset + k);
                  if (charCode === 0) break;
                  make += String.fromCharCode(charCode);
                }
                data.make = make;
              }
            }
            
            if (tag === 0x0110) {
              const count = dataView.getUint32(entryOffset + 4, littleEndian);
              if (count <= 4) {
                let model = '';
                for (let k = 0; k < count; k++) {
                  const charCode = dataView.getUint8(entryOffset + 8 + k);
                  if (charCode === 0) break;
                  model += String.fromCharCode(charCode);
                }
                data.model = model;
              } else {
                const valueOffset = dataView.getUint32(entryOffset + 8, littleEndian);
                let model = '';
                for (let k = 0; k < count; k++) {
                  const charCode = dataView.getUint8(tiffStart + valueOffset + k);
                  if (charCode === 0) break;
                  model += String.fromCharCode(charCode);
                }
                data.model = model;
              }
            }
            
            if (tag === 0x0112) {
              data.orientation = dataView.getUint16(entryOffset + 8, littleEndian);
            }
          }
        }
        break;
      }
      
      if ((marker & 0xFF00) !== 0xFF00) break;
      
      const length = dataView.getUint16(offset + 2);
      offset += 2 + length;
    }
  } catch (error) {
    console.warn('EXIF parsing error:', error);
  }

  return { data, rawExifSegment };
}

/**
 * Parse GPS IFD data for geolocation
 */
function parseGPSData(
  dataView: DataView,
  gpsIFDOffset: number,
  tiffStart: number,
  littleEndian: boolean
): Partial<ExifData> {
  const result: Partial<ExifData> = {};

  try {
    const entries = dataView.getUint16(gpsIFDOffset, littleEndian);
    
    let latRef = 'N';
    let lonRef = 'E';
    let latValues: number[] | null = null;
    let lonValues: number[] | null = null;

    for (let i = 0; i < entries; i++) {
      const entryOffset = gpsIFDOffset + 2 + (i * 12);
      const tag = dataView.getUint16(entryOffset, littleEndian);
      const type = dataView.getUint16(entryOffset + 2, littleEndian);
      const count = dataView.getUint32(entryOffset + 4, littleEndian);

      switch (tag) {
        case 0x0001:
          latRef = String.fromCharCode(dataView.getUint8(entryOffset + 8));
          break;
          
        case 0x0002:
          if (type === 5 && count === 3) {
            const valueOffset = dataView.getUint32(entryOffset + 8, littleEndian);
            latValues = readRationalArray(dataView, tiffStart + valueOffset, 3, littleEndian);
          }
          break;
          
        case 0x0003:
          lonRef = String.fromCharCode(dataView.getUint8(entryOffset + 8));
          break;
          
        case 0x0004:
          if (type === 5 && count === 3) {
            const valueOffset = dataView.getUint32(entryOffset + 8, littleEndian);
            lonValues = readRationalArray(dataView, tiffStart + valueOffset, 3, littleEndian);
          }
          break;
          
        case 0x0006:
          if (type === 5 && count === 1) {
            const valueOffset = dataView.getUint32(entryOffset + 8, littleEndian);
            const num = dataView.getUint32(tiffStart + valueOffset, littleEndian);
            const den = dataView.getUint32(tiffStart + valueOffset + 4, littleEndian);
            result.altitude = den !== 0 ? num / den : 0;
          }
          break;
      }
    }

    if (latValues) {
      result.latitude = convertDMSToDD(latValues[0], latValues[1], latValues[2]);
      if (latRef === 'S') result.latitude = -result.latitude;
    }
    
    if (lonValues) {
      result.longitude = convertDMSToDD(lonValues[0], lonValues[1], lonValues[2]);
      if (lonRef === 'W') result.longitude = -result.longitude;
    }
  } catch (error) {
    console.warn('GPS data parsing error:', error);
  }

  return result;
}

/**
 * Read array of RATIONAL values (pairs of UInt32)
 */
function readRationalArray(
  dataView: DataView,
  offset: number,
  count: number,
  littleEndian: boolean
): number[] {
  const values: number[] = [];
  for (let i = 0; i < count; i++) {
    const rationalOffset = offset + (i * 8);
    const numerator = dataView.getUint32(rationalOffset, littleEndian);
    const denominator = dataView.getUint32(rationalOffset + 4, littleEndian);
    values.push(denominator !== 0 ? numerator / denominator : 0);
  }
  return values;
}

/**
 * Convert Degrees/Minutes/Seconds to Decimal Degrees
 */
function convertDMSToDD(degrees: number, minutes: number, seconds: number): number {
  return degrees + (minutes / 60) + (seconds / 3600);
}

/**
 * Apply EXIF orientation to canvas
 */
function applyOrientation(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  orientation: number
): { width: number; height: number } {
  const width = img.naturalWidth;
  const height = img.naturalHeight;

  switch (orientation) {
    case 2:
      canvas.width = width;
      canvas.height = height;
      ctx.transform(-1, 0, 0, 1, width, 0);
      break;
    case 3:
      canvas.width = width;
      canvas.height = height;
      ctx.transform(-1, 0, 0, -1, width, height);
      break;
    case 4:
      canvas.width = width;
      canvas.height = height;
      ctx.transform(1, 0, 0, -1, 0, height);
      break;
    case 5:
      canvas.width = height;
      canvas.height = width;
      ctx.transform(0, 1, 1, 0, 0, 0);
      break;
    case 6:
      canvas.width = height;
      canvas.height = width;
      ctx.transform(0, 1, -1, 0, height, 0);
      break;
    case 7:
      canvas.width = height;
      canvas.height = width;
      ctx.transform(0, -1, -1, 0, height, width);
      break;
    case 8:
      canvas.width = height;
      canvas.height = width;
      ctx.transform(0, -1, 1, 0, 0, width);
      break;
    default:
      canvas.width = width;
      canvas.height = height;
  }

  return { width: canvas.width, height: canvas.height };
}

/**
 * Resize image while maintaining aspect ratio
 */
function calculateResizedDimensions(
  width: number,
  height: number,
  maxDimension: number
): { width: number; height: number } {
  if (width <= maxDimension && height <= maxDimension) {
    return { width, height };
  }

  const ratio = Math.min(maxDimension / width, maxDimension / height);
  return {
    width: Math.round(width * ratio),
    height: Math.round(height * ratio),
  };
}

/**
 * Load image from File/Blob into HTMLImageElement
 */
function loadImage(file: File | Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };

    img.src = url;
  });
}

/**
 * Compress image to target size with quality reduction
 */
async function compressToTargetSize(
  canvas: HTMLCanvasElement,
  maxSizeBytes: number,
  initialQuality: number
): Promise<{ blob: Blob; quality: number }> {
  let quality = initialQuality;
  let blob: Blob | null = null;

  while (quality >= MIN_QUALITY) {
    blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, 'image/jpeg', quality);
    });

    if (blob && blob.size <= maxSizeBytes) {
      return { blob, quality };
    }

    quality -= QUALITY_STEP;
  }

  blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/jpeg', MIN_QUALITY);
  });

  if (!blob) {
    throw new Error('Failed to compress image');
  }

  return { blob, quality: MIN_QUALITY };
}

/**
 * Main compression function
 * Compresses image to max 1.5MB while preserving EXIF geolocation data
 */
export async function compressImage(
  file: File | Blob,
  options?: {
    maxSizeMB?: number;
    maxDimension?: number;
    quality?: number;
    preserveExif?: boolean;
  }
): Promise<CompressionResult> {
  const {
    maxSizeMB = MAX_FILE_SIZE_MB,
    maxDimension = MAX_DIMENSION,
    quality = DEFAULT_QUALITY,
    preserveExif = true,
  } = options || {};

  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  const originalSize = file.size;

  const exifResult = preserveExif ? await parseExif(file) : { data: {}, rawExifSegment: null };

  const img = await loadImage(file);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  if (!ctx) {
    throw new Error('Failed to get canvas context');
  }

  let { width, height } = exifResult.data.orientation
    ? applyOrientation(canvas, ctx, img, exifResult.data.orientation)
    : { width: img.naturalWidth, height: img.naturalHeight };

  if (!exifResult.data.orientation) {
    canvas.width = width;
    canvas.height = height;
  }

  const resized = calculateResizedDimensions(width, height, maxDimension);
  
  if (resized.width !== width || resized.height !== height) {
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    
    if (!tempCtx) {
      throw new Error('Failed to get temp canvas context');
    }
    
    tempCanvas.width = resized.width;
    tempCanvas.height = resized.height;
    
    ctx.drawImage(img, 0, 0, width, height);
    
    tempCtx.drawImage(canvas, 0, 0, width, height, 0, 0, resized.width, resized.height);
    
    canvas.width = resized.width;
    canvas.height = resized.height;
    ctx.drawImage(tempCanvas, 0, 0);
    
    width = resized.width;
    height = resized.height;
  } else {
    ctx.drawImage(img, 0, 0, width, height);
  }

  const { blob } = await compressToTargetSize(canvas, maxSizeBytes, quality);

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

  return {
    dataUrl,
    blob,
    originalSize,
    compressedSize: blob.size,
    compressionRatio: originalSize > 0 ? blob.size / originalSize : 1,
    width,
    height,
    mimeType: 'image/jpeg',
    exifData: Object.keys(exifResult.data).length > 0 ? exifResult.data : null,
  };
}

/**
 * Compress multiple images in parallel
 */
export async function compressImages(
  files: (File | Blob)[],
  options?: Parameters<typeof compressImage>[1]
): Promise<CompressionResult[]> {
  return Promise.all(files.map((file) => compressImage(file, options)));
}

/**
 * Check if file needs compression
 */
export function needsCompression(
  file: File | Blob,
  maxSizeMB: number = MAX_FILE_SIZE_MB
): boolean {
  return file.size > maxSizeMB * 1024 * 1024;
}

/**
 * Get file size in human-readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Create a compressed photo object for IndexedDB storage
 */
export async function createCompressedPhoto(
  file: File | Blob,
  geolocation?: GeolocationPosition
): Promise<{
  id: string;
  dataUrl: string;
  mimeType: string;
  sizeBytes: number;
  latitude?: number;
  longitude?: number;
  capturedAt: string;
  compressed: boolean;
}> {
  const result = await compressImage(file);

  const latitude = geolocation?.coords.latitude ?? result.exifData?.latitude;
  const longitude = geolocation?.coords.longitude ?? result.exifData?.longitude;

  return {
    id: `photo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    dataUrl: result.dataUrl,
    mimeType: result.mimeType,
    sizeBytes: result.compressedSize,
    latitude,
    longitude,
    capturedAt: result.exifData?.timestamp || new Date().toISOString(),
    compressed: result.compressionRatio < 1,
  };
}

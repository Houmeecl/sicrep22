/**
 * NFC/RFID Manager - Advanced Tag Reading and Writing
 * Soporte para Web NFC API con fallback a QR
 */

export interface NFCTag {
  serialNumber: string;
  type: string;
  records: NFCRecord[];
  timestamp: Date;
}

export interface NFCRecord {
  recordType: 'text' | 'url' | 'mime' | 'absolute-url' | 'empty' | 'unknown';
  data: any;
  encoding?: string;
  lang?: string;
  mediaType?: string;
}

export interface NFCWriteData {
  certificationCode: string;
  providerName: string;
  providerRut: string;
  nfcTag: string;
  validationUrl: string;
  metadata?: Record<string, any>;
}

export class NFCRFIDManager {
  private reader: any | null = null;
  private isSupported: boolean = false;
  private isScanning: boolean = false;
  private abortController: AbortController | null = null;

  constructor() {
    this.checkSupport();
  }

  /**
   * Verifica si NFC está soportado
   */
  private checkSupport(): void {
    if ('NDEFReader' in window) {
      this.isSupported = true;
      console.log('[NFC] Web NFC API soportado');
    } else {
      this.isSupported = false;
      console.log('[NFC] Web NFC API no soportado en este dispositivo');
    }
  }

  /**
   * Verifica si NFC está disponible
   */
  public isAvailable(): boolean {
    return this.isSupported;
  }

  /**
   * Solicita permisos NFC al usuario
   */
  public async requestPermissions(): Promise<boolean> {
    if (!this.isSupported) {
      throw new Error('NFC no está soportado en este dispositivo');
    }

    try {
      // @ts-ignore
      const ndef = new NDEFReader();
      await ndef.scan();
      this.reader = ndef;
      return true;
    } catch (error: any) {
      if (error.name === 'NotAllowedError') {
        throw new Error('Permiso NFC denegado. Por favor, habilita NFC en la configuración.');
      } else if (error.name === 'NotSupportedError') {
        throw new Error('NFC no está soportado en este dispositivo');
      }
      throw error;
    }
  }

  /**
   * Inicia el escaneo NFC
   */
  public async startScanning(
    onRead: (tag: NFCTag) => void,
    onError?: (error: Error) => void
  ): Promise<void> {
    if (!this.isSupported) {
      throw new Error('NFC no soportado');
    }

    if (this.isScanning) {
      console.log('[NFC] Ya hay un escaneo en progreso');
      return;
    }

    try {
      this.isScanning = true;
      this.abortController = new AbortController();

      // @ts-ignore
      const ndef = new NDEFReader();
      await ndef.scan({ signal: this.abortController.signal });

      console.log('[NFC] Escaneo iniciado - Acerca un tag NFC');

      // Evento de lectura exitosa
      ndef.addEventListener('reading', async (event: any) => {
        console.log('[NFC] Tag detectado:', event.serialNumber);

        const records: NFCRecord[] = [];

        // Parsear records del mensaje NDEF
        for (const record of event.message.records) {
          const parsedRecord = await this.parseNDEFRecord(record);
          records.push(parsedRecord);
        }

        const tag: NFCTag = {
          serialNumber: event.serialNumber,
          type: 'NFC',
          records,
          timestamp: new Date()
        };

        onRead(tag);
      });

      // Evento de error de lectura
      ndef.addEventListener('readingerror', (event: any) => {
        console.error('[NFC] Error de lectura:', event);
        const error = new Error('Error al leer el tag NFC. Intenta acercarlo nuevamente.');
        if (onError) {
          onError(error);
        }
      });

    } catch (error: any) {
      this.isScanning = false;
      console.error('[NFC] Error al iniciar escaneo:', error);

      if (error.name === 'NotAllowedError') {
        throw new Error('Permiso NFC denegado. Habilita NFC en configuración del dispositivo.');
      } else if (error.name === 'NotReadableError') {
        throw new Error('No se puede acceder al hardware NFC. Verifica que NFC esté habilitado.');
      }

      throw error;
    }
  }

  /**
   * Detiene el escaneo NFC
   */
  public stopScanning(): void {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    this.isScanning = false;
    console.log('[NFC] Escaneo detenido');
  }

  /**
   * Parsea un registro NDEF
   */
  private async parseNDEFRecord(record: any): Promise<NFCRecord> {
    const decoder = new TextDecoder(record.encoding || 'utf-8');

    switch (record.recordType) {
      case 'text':
        return {
          recordType: 'text',
          data: decoder.decode(record.data),
          encoding: record.encoding,
          lang: record.lang
        };

      case 'url':
        return {
          recordType: 'url',
          data: decoder.decode(record.data)
        };

      case 'mime':
        return {
          recordType: 'mime',
          data: decoder.decode(record.data),
          mediaType: record.mediaType
        };

      case 'absolute-url':
        return {
          recordType: 'absolute-url',
          data: decoder.decode(record.data)
        };

      case 'empty':
        return {
          recordType: 'empty',
          data: null
        };

      default:
        return {
          recordType: 'unknown',
          data: decoder.decode(record.data)
        };
    }
  }

  /**
   * Escribe datos en un tag NFC
   * IMPORTANTE: Requiere permisos especiales y dispositivo compatible
   */
  public async writeTag(data: NFCWriteData): Promise<boolean> {
    if (!this.isSupported) {
      throw new Error('NFC no soportado');
    }

    try {
      // @ts-ignore
      const ndef = new NDEFReader();

      // Preparar el mensaje NDEF
      const records: any[] = [];

      // Record 1: Datos en formato JSON
      const jsonData = JSON.stringify({
        certificationCode: data.certificationCode,
        providerName: data.providerName,
        providerRut: data.providerRut,
        nfcTag: data.nfcTag,
        timestamp: new Date().toISOString(),
        metadata: data.metadata || {}
      });

      records.push({
        recordType: 'text',
        data: jsonData,
        encoding: 'utf-8',
        lang: 'es'
      });

      // Record 2: URL de validación
      records.push({
        recordType: 'url',
        data: data.validationUrl
      });

      // Escribir en el tag
      await ndef.write({ records });

      console.log('[NFC] Tag escrito exitosamente:', data.nfcTag);
      return true;

    } catch (error: any) {
      console.error('[NFC] Error escribiendo tag:', error);

      if (error.name === 'NotAllowedError') {
        throw new Error('Permiso de escritura NFC denegado');
      } else if (error.name === 'NotSupportedError') {
        throw new Error('Escritura NFC no soportada en este dispositivo');
      } else if (error.name === 'NotReadableError') {
        throw new Error('No se puede escribir en el tag. Verifica que sea escribible.');
      } else if (error.name === 'NetworkError') {
        throw new Error('El tag está fuera de alcance o es incompatible');
      }

      throw new Error(`Error al escribir tag: ${error.message}`);
    }
  }

  /**
   * Formatea (borra) un tag NFC
   */
  public async formatTag(): Promise<boolean> {
    if (!this.isSupported) {
      throw new Error('NFC no soportado');
    }

    try {
      // @ts-ignore
      const ndef = new NDEFReader();

      // Escribir un mensaje vacío para borrar el tag
      await ndef.write({ records: [{ recordType: 'empty' }] });

      console.log('[NFC] Tag formateado exitosamente');
      return true;

    } catch (error: any) {
      console.error('[NFC] Error formateando tag:', error);
      throw new Error(`Error al formatear tag: ${error.message}`);
    }
  }

  /**
   * Hace un tag de solo lectura (PERMANENTE - no reversible)
   */
  public async makeReadOnly(): Promise<boolean> {
    if (!this.isSupported) {
      throw new Error('NFC no soportado');
    }

    try {
      // @ts-ignore
      const ndef = new NDEFReader();

      // Hacer el tag de solo lectura
      await ndef.makeReadOnly();

      console.log('[NFC] Tag configurado como solo lectura');
      return true;

    } catch (error: any) {
      console.error('[NFC] Error haciendo tag solo lectura:', error);

      if (error.name === 'NotSupportedError') {
        throw new Error('Esta función no está soportada en este dispositivo');
      }

      throw new Error(`Error al hacer tag solo lectura: ${error.message}`);
    }
  }

  /**
   * Extrae el código de certificación de un tag
   */
  public extractCertificationCode(tag: NFCTag): string | null {
    for (const record of tag.records) {
      if (record.recordType === 'text') {
        try {
          const data = JSON.parse(record.data);
          if (data.certificationCode) {
            return data.certificationCode;
          }
        } catch {
          // Si no es JSON, intentar buscar patrón de código
          const match = record.data.match(/CRT-[\w-]+/);
          if (match) {
            return match[0];
          }
        }
      } else if (record.recordType === 'url') {
        // Extraer código de URL
        const match = record.data.match(/\/validate\/([^\/\?]+)/);
        if (match) {
          return match[1];
        }
      }
    }
    return null;
  }

  /**
   * Genera estadísticas del tag
   */
  public getTagInfo(tag: NFCTag): {
    hasText: boolean;
    hasUrl: boolean;
    totalRecords: number;
    estimatedSize: number;
  } {
    let hasText = false;
    let hasUrl = false;
    let estimatedSize = 0;

    for (const record of tag.records) {
      if (record.recordType === 'text') hasText = true;
      if (record.recordType === 'url') hasUrl = true;

      // Estimar tamaño (aproximado)
      if (record.data) {
        estimatedSize += JSON.stringify(record.data).length;
      }
    }

    return {
      hasText,
      hasUrl,
      totalRecords: tag.records.length,
      estimatedSize
    };
  }
}

// Instancia singleton
export const nfcManager = new NFCRFIDManager();

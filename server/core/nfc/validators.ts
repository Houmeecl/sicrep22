export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export interface TagDataValidation {
  tagUid: string;
  data: string;
  signature?: string;
}

export interface WorkflowValidation {
  providerId: string;
  totalTags: number;
  method: string;
}

export class NFCValidators {
  static validateTagUID(uid: string): ValidationResult {
    const errors: string[] = [];

    if (!uid || uid.trim() === '') {
      errors.push('UID de tag es requerido');
    }

    const uidPattern = /^([0-9A-F]{2}:){6}[0-9A-F]{2}$/;
    if (!uidPattern.test(uid)) {
      errors.push('Formato de UID inválido. Debe ser formato hexadecimal separado por : (ej: 04:E1:23:A2:3D:6F:80)');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  static validateTagData(validation: TagDataValidation): ValidationResult {
    const errors: string[] = [];

    if (!validation.tagUid || validation.tagUid.trim() === '') {
      errors.push('UID de tag es requerido');
    }

    if (!validation.data || validation.data.trim() === '') {
      errors.push('Datos del tag son requeridos');
    }

    try {
      JSON.parse(validation.data);
    } catch (e) {
      errors.push('Los datos del tag deben ser un JSON válido');
    }

    if (validation.signature && validation.signature.length !== 64) {
      errors.push('Firma inválida - debe ser un hash SHA-256 (64 caracteres hex)');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  static validateWorkflowData(workflow: WorkflowValidation): ValidationResult {
    const errors: string[] = [];

    if (!workflow.providerId) {
      errors.push('ID de proveedor es requerido');
    }

    if (!workflow.totalTags || workflow.totalTags < 1) {
      errors.push('Total de tags debe ser mayor a 0');
    }

    if (workflow.totalTags > 10000) {
      errors.push('Total de tags no puede exceder 10,000 por workflow');
    }

    const validMethods = ['manual', 'masivo_csv', 'masivo_lector', 'api_integracion'];
    if (!validMethods.includes(workflow.method)) {
      errors.push(`Método inválido. Debe ser uno de: ${validMethods.join(', ')}`);
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  static validateCSVData(csvData: string): ValidationResult {
    const errors: string[] = [];

    if (!csvData || csvData.trim() === '') {
      errors.push('Datos CSV son requeridos');
    }

    const lines = csvData.trim().split('\n');
    
    if (lines.length < 2) {
      errors.push('CSV debe contener al menos una línea de encabezado y una línea de datos');
    }

    const header = lines[0].toLowerCase();
    if (!header.includes('tag_uid') && !header.includes('uid')) {
      errors.push('CSV debe contener columna "tag_uid" o "uid"');
    }

    const dataLines = lines.slice(1);
    if (dataLines.length > 10000) {
      errors.push('CSV no puede contener más de 10,000 líneas');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  static validateBatchSize(method: string, batchSize: number): ValidationResult {
    const errors: string[] = [];

    const limits: Record<string, number> = {
      manual: 100,
      masivo_csv: 10000,
      masivo_lector: 5000,
      api_integracion: 10000,
    };

    const maxSize = limits[method] || 100;

    if (batchSize > maxSize) {
      errors.push(`El método ${method} permite máximo ${maxSize} tags por lote`);
    }

    if (batchSize < 1) {
      errors.push('El tamaño del lote debe ser al menos 1');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}

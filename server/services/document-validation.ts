import { eq } from 'drizzle-orm';
import { db } from '../db';
import { 
  documentValidations, 
  certificationDocuments,
  requestDocuments,
  type InsertDocumentValidation,
  type DocumentValidation
} from '@shared/schema';
import { ObjectStorageService } from '../objectStorage';

// Tipos de validación disponibles (matching documentValidationTypeEnum)
export const VALIDATION_TYPES = {
  OCR_CHECK: 'ocr_check',
  CHECKLIST: 'checklistValidation',
  AI_SCORING: 'ai_scoring',
  MANUAL: 'manual_review',
} as const;

// Tipos de documentos comunes y sus reglas de validación
export const DOCUMENT_RULES = {
  rut_certificate: {
    requiredKeywords: ['RUT', 'Servicio de Impuestos Internos', 'SII'],
    minConfidence: 70,
    ocrRequired: true,
  },
  incorporation_cert: {
    requiredKeywords: ['constitución', 'sociedad', 'escritura pública'],
    minConfidence: 65,
    ocrRequired: true,
  },
  payment_proof: {
    requiredKeywords: ['pago', 'transferencia', 'comprobante'],
    minConfidence: 60,
    ocrRequired: true,
  },
  technical_sheet: {
    requiredKeywords: ['ficha técnica', 'especificaciones', 'material'],
    minConfidence: 70,
    ocrRequired: true,
  },
  default: {
    requiredKeywords: [],
    minConfidence: 50,
    ocrRequired: false,
  }
} as const;

interface ValidationResult {
  status: 'approved' | 'rejected' | 'requires_review';
  confidenceScore: number;
  findings: Array<{
    type: 'error' | 'warning' | 'info';
    message: string;
    field?: string;
  }>;
  ocrText?: string;
  aiAnalysis?: Record<string, any>;
}

/**
 * Servicio de validación automática de documentos
 * Soporta OCR básico, validación por checklist y scoring
 */
export class DocumentValidationService {
  private objectStorage: ObjectStorageService;

  constructor() {
    this.objectStorage = new ObjectStorageService();
  }

  /**
   * Obtiene el contenido del documento, ya sea de fileData inline o de object storage
   */
  private async getDocumentContent(
    fileData: string | null,
    fileName: string | null,
    documentType: 'certification' | 'request',
    userId: string
  ): Promise<string> {
    // Si fileData está disponible inline, usarlo
    if (fileData) {
      return fileData;
    }

    // Si no hay fileData pero hay fileName, intentar obtenerlo de object storage
    if (fileName) {
      try {
        // Usar fileName directamente como objectPath
        // Se espera que fileName ya esté normalizado por el upload flow
        const objectPath = fileName;

        // Obtener el File object
        const file = await this.objectStorage.getObjectEntityFile(objectPath);

        // Verificar permisos de acceso antes de descargar
        const canAccess = await this.objectStorage.canAccessObjectEntity({
          userId,
          objectFile: file,
        });

        if (!canAccess) {
          throw new Error('Access denied to this document');
        }
        
        // Descargar el archivo y convertirlo a buffer
        const [fileBuffer] = await file.download();
        
        // Convertir buffer a base64 data URL
        const base64 = fileBuffer.toString('base64');
        const mimeType = this.getMimeType(fileName);
        return `data:${mimeType};base64,${base64}`;
      } catch (error) {
        console.error('Failed to fetch document from object storage:', error);
        throw new Error('Document file not accessible from object storage');
      }
    }

    throw new Error('No file data or file name available for this document');
  }

  /**
   * Determina el mime type basado en la extensión del archivo
   */
  private getMimeType(fileName: string): string {
    const ext = fileName.split('.').pop()?.toLowerCase();
    const mimeTypes: Record<string, string> = {
      'pdf': 'application/pdf',
      'png': 'image/png',
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'gif': 'image/gif',
      'webp': 'image/webp',
    };
    return mimeTypes[ext || ''] || 'application/octet-stream';
  }
  
  /**
   * Valida un documento de certificación
   */
  async validateCertificationDocument(
    documentId: string,
    certificationId: string,
    validationType: 'ocr_check' | 'checklistValidation' | 'ai_scoring' | 'manual_review' = 'ocr_check',
    userId: string
  ): Promise<DocumentValidation> {
    // Obtener documento
    const [document] = await db
      .select()
      .from(certificationDocuments)
      .where(eq(certificationDocuments.id, documentId))
      .limit(1);

    if (!document) {
      throw new Error('Document not found');
    }

    // Verificar que certificationId coincida
    if (document.certificationId !== certificationId) {
      throw new Error('Document does not belong to this certification');
    }

    // Obtener contenido del documento (inline o desde object storage)
    const fileContent = await this.getDocumentContent(
      document.fileData,
      document.fileName,
      'certification',
      userId
    );

    // Ejecutar validación
    const result = await this.performValidation(
      fileContent,
      document.category || 'default',
      validationType
    );

    // Crear registro de validación con todos los campos requeridos
    const validation = await this.createValidationRecord({
      certificationId,
      documentId,
      documentType: document.category || 'default',
      documentUrl: null,
      validationType,
      status: result.status,
      confidenceScore: result.confidenceScore.toString(),
      findings: JSON.stringify(result.findings),
      ocrText: result.ocrText || null,
      aiAnalysis: result.aiAnalysis ? JSON.stringify(result.aiAnalysis) : null,
      evaluatorOverride: false,
      evaluatorNotes: null,
    }, userId);

    return validation;
  }

  /**
   * Valida un documento de solicitud pública
   */
  async validateRequestDocument(
    requestDocumentId: string,
    requestId: string,
    validationType: 'ocr_check' | 'checklistValidation' | 'ai_scoring' | 'manual_review' = 'ocr_check',
    userId: string
  ): Promise<DocumentValidation> {
    // Obtener documento
    const [document] = await db
      .select()
      .from(requestDocuments)
      .where(eq(requestDocuments.id, requestDocumentId))
      .limit(1);

    if (!document) {
      throw new Error('Request document not found');
    }

    // Verificar que el documento pertenezca al request especificado
    if (document.requestId !== requestId) {
      throw new Error('Document does not belong to this certification request');
    }

    // Obtener contenido del documento (inline o desde object storage)
    const fileContent = await this.getDocumentContent(
      document.fileData,
      document.fileName,
      'request',
      userId
    );

    // Ejecutar validación
    const result = await this.performValidation(
      fileContent,
      document.category || 'default',
      validationType
    );

    // Crear registro de validación con todos los campos requeridos
    const validation = await this.createValidationRecord({
      requestDocumentId,
      documentType: document.category || 'default',
      documentUrl: null,
      validationType,
      status: result.status,
      confidenceScore: result.confidenceScore.toString(),
      findings: JSON.stringify(result.findings),
      ocrText: result.ocrText || null,
      aiAnalysis: result.aiAnalysis ? JSON.stringify(result.aiAnalysis) : null,
      evaluatorOverride: false,
      evaluatorNotes: null,
    }, userId);

    return validation;
  }

  /**
   * Ejecuta el proceso de validación según el tipo
   */
  private async performValidation(
    fileData: string,
    documentType: string,
    validationType: 'ocr_check' | 'checklistValidation' | 'ai_scoring' | 'manual_review'
  ): Promise<ValidationResult> {
    switch (validationType) {
      case 'ocr_check':
        return this.performOCRValidation(fileData, documentType);
      
      case 'checklistValidation':
        return this.performChecklistValidation(fileData, documentType);
      
      case 'ai_scoring':
        return this.performAIValidation(fileData, documentType);
      
      case 'manual_review':
      default:
        return this.performBasicValidation(documentType);
    }
  }

  /**
   * Validación OCR básica (simulada - en producción usaría Tesseract.js o AWS Textract)
   */
  private async performOCRValidation(
    fileData: string,
    documentType: string
  ): Promise<ValidationResult> {
    const findings: ValidationResult['findings'] = [];
    
    // Simular extracción de texto OCR
    // En producción, aquí se llamaría a Tesseract.js o AWS Textract
    const ocrText = await this.simulateOCR(fileData, documentType);
    
    // Obtener reglas para este tipo de documento
    const rules = DOCUMENT_RULES[documentType as keyof typeof DOCUMENT_RULES] || DOCUMENT_RULES.default;
    
    // Validar palabras clave requeridas
    let keywordsFound = 0;
    const missingKeywords: string[] = [];
    
    for (const keyword of rules.requiredKeywords) {
      const regex = new RegExp(keyword, 'i');
      if (regex.test(ocrText)) {
        keywordsFound++;
      } else {
        missingKeywords.push(keyword);
      }
    }
    
    // Calcular score de confianza
    const keywordScore = rules.requiredKeywords.length > 0
      ? (keywordsFound / rules.requiredKeywords.length) * 100
      : 100;
    
    const lengthScore = Math.min((ocrText.length / 500) * 100, 100);
    const confidenceScore = Math.round((keywordScore * 0.7) + (lengthScore * 0.3));
    
    // Generar findings
    if (missingKeywords.length > 0) {
      findings.push({
        type: 'warning',
        message: `Palabras clave faltantes: ${missingKeywords.join(', ')}`,
        field: 'keywords',
      });
    }
    
    if (ocrText.length < 100) {
      findings.push({
        type: 'warning',
        message: 'Documento parece tener poco texto extraíble',
        field: 'content',
      });
    }
    
    if (confidenceScore >= rules.minConfidence) {
      findings.push({
        type: 'info',
        message: `Documento validado con ${confidenceScore}% de confianza`,
      });
    }
    
    // Determinar status
    const status: ValidationResult['status'] = 
      confidenceScore >= rules.minConfidence ? 'approved' :
      confidenceScore >= 40 ? 'requires_review' : 'rejected';
    
    return {
      status,
      confidenceScore,
      findings,
      ocrText,
    };
  }

  /**
   * Validación por checklist
   */
  private async performChecklistValidation(
    fileData: string,
    documentType: string
  ): Promise<ValidationResult> {
    const findings: ValidationResult['findings'] = [];
    
    // Checklist básico
    const checks = [
      { id: 'file_size', label: 'Tamaño de archivo válido', passed: fileData.length < 10000000 },
      { id: 'file_format', label: 'Formato de archivo válido', passed: this.isValidFileFormat(fileData) },
      { id: 'readable', label: 'Documento legible', passed: true }, // Simulated
    ];
    
    let passedChecks = 0;
    checks.forEach(check => {
      if (check.passed) {
        passedChecks++;
      } else {
        findings.push({
          type: 'error',
          message: `Verificación fallida: ${check.label}`,
          field: check.id,
        });
      }
    });
    
    const confidenceScore = Math.round((passedChecks / checks.length) * 100);
    const status: ValidationResult['status'] = 
      confidenceScore === 100 ? 'approved' :
      confidenceScore >= 66 ? 'requires_review' : 'rejected';
    
    return {
      status,
      confidenceScore,
      findings,
    };
  }

  /**
   * Validación con AI (simulada - en producción usaría OpenAI Vision o similar)
   */
  private async performAIValidation(
    fileData: string,
    documentType: string
  ): Promise<ValidationResult> {
    // Simular análisis de AI
    const aiAnalysis = {
      documentClass: documentType,
      extractedFields: {},
      anomalies: [],
      confidence: 85,
    };
    
    const findings: ValidationResult['findings'] = [
      {
        type: 'info',
        message: 'Análisis de AI completado',
      },
    ];
    
    return {
      status: 'approved',
      confidenceScore: 85,
      findings,
      aiAnalysis,
    };
  }

  /**
   * Validación básica sin OCR
   */
  private async performBasicValidation(documentType: string): Promise<ValidationResult> {
    return {
      status: 'requires_review',
      confidenceScore: 50,
      findings: [
        {
          type: 'info',
          message: 'Validación manual requerida',
        },
      ],
    };
  }

  /**
   * Simula extracción de texto OCR
   * En producción, esto llamaría a Tesseract.js o AWS Textract
   */
  private async simulateOCR(fileData: string, documentType: string): Promise<string> {
    // Simular diferentes resultados según el tipo de documento
    const templates: Record<string, string> = {
      rut_certificate: `
        SERVICIO DE IMPUESTOS INTERNOS
        Certificado de RUT
        Nombre: EMPRESA EJEMPLO S.A.
        RUT: 76.123.456-7
        Actividad Principal: Comercio al por mayor
        Fecha de inicio de actividades: 15/03/2020
      `,
      incorporation_cert: `
        REPERTORIO N° 12345
        ESCRITURA PÚBLICA DE CONSTITUCIÓN DE SOCIEDAD
        En Santiago, a quince de marzo de dos mil veinte
        Comparecen: Juan Pérez y María González
        Sociedad: EJEMPLO MINERÍA S.A.
        Capital: $50.000.000
      `,
      payment_proof: `
        COMPROBANTE DE TRANSFERENCIA
        Fecha: 24/11/2025
        Monto: $150.000
        Banco: Banco de Chile
        Concepto: Pago inscripción certificación REP
      `,
      technical_sheet: `
        FICHA TÉCNICA DE PRODUCTO
        Material: Polietileno de alta densidad (HDPE)
        Dimensiones: 30x40cm
        Peso: 250g
        Reciclable: Sí
      `,
      default: `
        Documento sin formato específico
        Contenido de ejemplo
      `,
    };
    
    return templates[documentType] || templates.default;
  }

  /**
   * Valida formato de archivo (básico)
   */
  private isValidFileFormat(fileData: string): boolean {
    // Verificar que sea base64 válido y tenga prefijo de imagen/pdf
    return fileData.startsWith('data:image/') || fileData.startsWith('data:application/pdf');
  }

  /**
   * Crea un registro de validación en la base de datos
   * Persiste validatedBy en una sola transacción para mantener audit chain completo
   */
  private async createValidationRecord(
    data: InsertDocumentValidation,
    userId?: string
  ): Promise<DocumentValidation> {
    const now = new Date();
    
    const [validation] = await db
      .insert(documentValidations)
      .values({
        ...data,
        validatedBy: userId || null,
        validatedAt: userId ? now : null,
      })
      .returning();
    
    return validation;
  }

  /**
   * Obtiene validaciones de un documento
   */
  async getDocumentValidations(documentId: string): Promise<DocumentValidation[]> {
    return db
      .select()
      .from(documentValidations)
      .where(eq(documentValidations.documentId, documentId));
  }

  /**
   * Permite override manual por evaluador
   */
  async overrideValidation(
    validationId: string,
    userId: string,
    status: 'approved' | 'rejected' | 'requires_review',
    notes: string
  ): Promise<DocumentValidation> {
    const [updated] = await db
      .update(documentValidations)
      .set({
        status,
        evaluatorOverride: true,
        evaluatorNotes: notes,
        validatedBy: userId,
        validatedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(documentValidations.id, validationId))
      .returning();
    
    return updated;
  }
}

// Exportar instancia singleton
export const documentValidationService = new DocumentValidationService();

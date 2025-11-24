import { NFCValidators, ValidationResult } from "./validators";

export interface ProgrammingStrategy {
  name: string;
  validate(data: any): ValidationResult;
  maxBatchSize: number;
  estimatedTimePerTag: number;
  process(data: any): Promise<any[]>;
}

export class ManualProgrammingStrategy implements ProgrammingStrategy {
  name = 'manual';
  maxBatchSize = 100;
  estimatedTimePerTag = 0.5; // segundos

  validate(data: { tagUid: string; batchData: string }): ValidationResult {
    return NFCValidators.validateTagData({
      tagUid: data.tagUid,
      data: data.batchData,
    });
  }

  async process(data: { tagUid: string; batchData: string }): Promise<any[]> {
    return [{
      tagUid: data.tagUid,
      data: data.batchData,
      status: 'success',
    }];
  }
}

export class MasiveCSVProgrammingStrategy implements ProgrammingStrategy {
  name = 'masivo_csv';
  maxBatchSize = 10000;
  estimatedTimePerTag = 0.3; // segundos

  validate(data: { csvContent: string }): ValidationResult {
    return NFCValidators.validateCSVData(data.csvContent);
  }

  async process(data: { csvContent: string }): Promise<any[]> {
    const lines = data.csvContent.trim().split('\n');
    const header = lines[0].toLowerCase().split(',').map(h => h.trim());
    
    const uidIndex = header.findIndex(h => h.includes('uid'));
    if (uidIndex === -1) {
      throw new Error('CSV debe contener columna uid');
    }

    const results = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      if (values.length > uidIndex && values[uidIndex]) {
        results.push({
          tagUid: values[uidIndex],
          sequenceNumber: i,
          status: 'pending',
        });
      }
    }

    return results;
  }
}

export class MassiveReaderProgrammingStrategy implements ProgrammingStrategy {
  name = 'masivo_lector';
  maxBatchSize = 5000;
  estimatedTimePerTag = 0.2; // segundos

  validate(data: { readerData: string; equipmentId: string }): ValidationResult {
    if (!data.readerData || !data.equipmentId) {
      return {
        valid: false,
        errors: ['Reader data y equipment ID son requeridos'],
      };
    }

    try {
      JSON.parse(data.readerData);
    } catch {
      return {
        valid: false,
        errors: ['Reader data debe ser JSON válido'],
      };
    }

    return { valid: true, errors: [] };
  }

  async process(data: { readerData: string; equipmentId: string }): Promise<any[]> {
    const parsed = JSON.parse(data.readerData);
    const tags = Array.isArray(parsed) ? parsed : parsed.tags || [];

    return tags.map((tag: any, index: number) => ({
      tagUid: tag.uid || tag.tagUid,
      equipmentId: data.equipmentId,
      signalStrength: tag.rssi,
      sequenceNumber: index,
      status: 'pending',
    }));
  }
}

export class APIIntegrationProgrammingStrategy implements ProgrammingStrategy {
  name = 'api_integracion';
  maxBatchSize = 10000;
  estimatedTimePerTag = 0.1; // segundos

  validate(data: { apiPayload: string }): ValidationResult {
    try {
      const payload = JSON.parse(data.apiPayload);
      if (!Array.isArray(payload.tags)) {
        return {
          valid: false,
          errors: ['API payload debe contener array "tags"'],
        };
      }
      return { valid: true, errors: [] };
    } catch {
      return {
        valid: false,
        errors: ['API payload debe ser JSON válido'],
      };
    }
  }

  async process(data: { apiPayload: string }): Promise<any[]> {
    const payload = JSON.parse(data.apiPayload);
    return payload.tags.map((tag: any, index: number) => ({
      tagUid: tag.uid,
      batchId: tag.batchId,
      productId: tag.productId,
      sequenceNumber: index,
      status: 'pending',
      metadata: tag.metadata,
    }));
  }
}

export class StrategyFactory {
  private static strategies: Map<string, ProgrammingStrategy> = new Map([
    ['manual' as string, new ManualProgrammingStrategy()],
    ['masivo_csv' as string, new MasiveCSVProgrammingStrategy()],
    ['masivo_lector' as string, new MassiveReaderProgrammingStrategy()],
    ['api_integracion' as string, new APIIntegrationProgrammingStrategy()],
  ] as const);

  static getStrategy(method: string): ProgrammingStrategy | null {
    return this.strategies.get(method) || null;
  }

  static getAllStrategies(): ProgrammingStrategy[] {
    return Array.from(this.strategies.values());
  }
}

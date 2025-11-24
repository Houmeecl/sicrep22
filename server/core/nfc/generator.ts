import crypto from "crypto";

export interface NFCTagData {
  tagId: string;
  uid: string;
  entityType: string;
  entityId: string;
  data: string;
  signature: string;
}

export interface WorkflowCodeOptions {
  providerId: string;
  timestamp?: Date;
}

export class NFCGenerator {
  static generateWorkflowCode(options: WorkflowCodeOptions): string {
    const timestamp = options.timestamp || new Date();
    const year = timestamp.getFullYear();
    const sequence = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
    return `NFC-PROG-${year}-${sequence}`;
  }

  static generateTagId(): string {
    const timestamp = Date.now();
    const random = crypto.randomBytes(4).toString('hex').toUpperCase();
    return `NFC-${timestamp}-${random}`;
  }

  static generateUID(): string {
    const bytes = crypto.randomBytes(7);
    return bytes.toString('hex').toUpperCase().match(/.{1,2}/g)!.join(':');
  }

  static generateSignature(data: string): string {
    return crypto
      .createHash('sha256')
      .update(data)
      .digest('hex');
  }

  static createTagData(
    entityType: string,
    entityId: string,
    metadata: Record<string, any>
  ): NFCTagData {
    const tagId = this.generateTagId();
    const uid = this.generateUID();
    const data = JSON.stringify({ entityType, entityId, ...metadata, timestamp: new Date().toISOString() });
    const signature = this.generateSignature(data + uid);

    return {
      tagId,
      uid,
      entityType,
      entityId,
      data,
      signature,
    };
  }

  static generateVerificationHash(tagUid: string, data: string): string {
    return crypto
      .createHash('sha256')
      .update(`${tagUid}:${data}:${Date.now()}`)
      .digest('hex');
  }
}

export interface NFCTraceabilityConfig {
  baseUrl: string;
  apiKey?: string;
  jwt?: string;
  timeout?: number;
}

export interface CreateTagParams {
  uid: string;
  entityType: 'certification' | 'shipment' | 'batch' | 'product' | 'asset';
  entityId: string;
  metadata?: Record<string, any>;
}

export interface RecordScanParams {
  tagId: string;
  location?: {
    latitude?: number;
    longitude?: number;
    name?: string;
    address?: string;
  };
  scannerId?: string;
  scannerName?: string;
  scannerCompany?: string;
  metadata?: Record<string, any>;
}

export interface ValidateTagParams {
  tagId: string;
  signature: string;
}

export interface NFCTag {
  id: string;
  tagId: string;
  uid: string;
  type: string;
  entityType: string;
  entityId: string;
  data: string;
  signature: string;
  blockchainHash: string | null;
  blockchainTxUrl: string | null;
  active: boolean;
  scanCount: number;
  lastScanned: string | null;
  createdAt: string;
}

export interface NFCScan {
  id: string;
  tagId: string;
  location: {
    latitude?: number;
    longitude?: number;
    name?: string;
    address?: string;
  } | null;
  scannerId: string | null;
  scannerName: string | null;
  isValid: boolean;
  validationResult: string | null;
  blockchainHash: string | null;
  createdAt: string;
}

export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    hasMore?: boolean;
  };
}

export interface BlockchainStatus {
  ready: boolean;
  network: string;
  balance?: string;
}

export interface Stats {
  totalTags: number;
  activeTags: number;
  totalScans: number;
  scansToday: number;
  tagsWithBlockchain: number;
  blockchainPercentage: number;
}

export class NFCTraceabilitySDK {
  private config: NFCTraceabilityConfig;
  private headers: Record<string, string>;

  constructor(config: NFCTraceabilityConfig) {
    this.config = {
      timeout: 30000,
      ...config,
    };

    this.headers = {
      'Content-Type': 'application/json',
    };

    if (config.jwt) {
      this.headers['Authorization'] = `Bearer ${config.jwt}`;
    } else if (config.apiKey) {
      this.headers['X-API-Key'] = config.apiKey;
    }
  }

  private async request<T>(
    method: string,
    endpoint: string,
    body?: any
  ): Promise<APIResponse<T>> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

    try {
      const response = await fetch(`${this.config.baseUrl}${endpoint}`, {
        method,
        headers: this.headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const data = await response.json();
      return data;
    } catch (error: any) {
      clearTimeout(timeoutId);

      if (error.name === 'AbortError') {
        return {
          success: false,
          error: { code: 'TIMEOUT', message: 'Request timed out' },
        };
      }

      return {
        success: false,
        error: { code: 'NETWORK_ERROR', message: error.message },
      };
    }
  }

  async health(): Promise<APIResponse<{ status: string; version: string; blockchain: BlockchainStatus }>> {
    return this.request('GET', '/health');
  }

  async info(): Promise<APIResponse<any>> {
    return this.request('GET', '/info');
  }

  async getStats(): Promise<APIResponse<Stats>> {
    return this.request('GET', '/stats');
  }

  async createTag(params: CreateTagParams): Promise<APIResponse<NFCTag>> {
    return this.request('POST', '/tags', params);
  }

  async getTags(page = 1, limit = 20): Promise<APIResponse<NFCTag[]>> {
    return this.request('GET', `/tags?page=${page}&limit=${limit}`);
  }

  async getTag(tagId: string): Promise<APIResponse<NFCTag>> {
    return this.request('GET', `/tags/${tagId}`);
  }

  async getTagScans(tagId: string, page = 1, limit = 20): Promise<APIResponse<NFCScan[]>> {
    return this.request('GET', `/tags/${tagId}/scans?page=${page}&limit=${limit}`);
  }

  async recordScan(params: RecordScanParams): Promise<APIResponse<NFCScan>> {
    return this.request('POST', '/scans', params);
  }

  async validateTag(params: ValidateTagParams): Promise<APIResponse<{ valid: boolean; tag?: NFCTag }>> {
    return this.request('POST', '/validate', params);
  }

  async validateTagPublic(tagId: string, signature: string): Promise<APIResponse<{ valid: boolean; tag?: NFCTag }>> {
    return this.request('GET', `/validate/${tagId}?signature=${encodeURIComponent(signature)}`);
  }

  async getBlockchainStatus(): Promise<APIResponse<BlockchainStatus>> {
    return this.request('GET', '/blockchain/status');
  }

  async verifyBlockchainTransaction(txHash: string): Promise<APIResponse<any>> {
    return this.request('GET', `/blockchain/verify/${txHash}`);
  }

  async createWebhook(url: string, events: string[]): Promise<APIResponse<any>> {
    return this.request('POST', '/webhooks', { url, events });
  }

  async getWebhooks(): Promise<APIResponse<any[]>> {
    return this.request('GET', '/webhooks');
  }

  async deleteWebhook(webhookId: string): Promise<APIResponse<void>> {
    return this.request('DELETE', `/webhooks/${webhookId}`);
  }

  async refreshToken(): Promise<APIResponse<{ token: string; expiresIn: string }>> {
    return this.request('POST', '/auth/token');
  }

  setJWT(jwt: string): void {
    this.config.jwt = jwt;
    this.headers['Authorization'] = `Bearer ${jwt}`;
    delete (this.headers as any)['X-API-Key'];
  }

  setAPIKey(apiKey: string): void {
    this.config.apiKey = apiKey;
    (this.headers as any)['X-API-Key'] = apiKey;
    delete (this.headers as any)['Authorization'];
  }
}

export function createNFCTraceabilityClient(config: NFCTraceabilityConfig): NFCTraceabilitySDK {
  return new NFCTraceabilitySDK(config);
}

export class NFCReader {
  private sdk: NFCTraceabilitySDK;
  private reader: any = null;
  private isSupported: boolean = false;

  constructor(sdk: NFCTraceabilitySDK) {
    this.sdk = sdk;
    this.isSupported = 'NDEFReader' in window;
  }

  get supported(): boolean {
    return this.isSupported;
  }

  async startReading(
    onRead: (tag: NFCTag | null, error?: Error) => void,
    options?: { autoRecord?: boolean; location?: { latitude: number; longitude: number } }
  ): Promise<void> {
    if (!this.isSupported) {
      onRead(null, new Error('Web NFC API not supported on this device'));
      return;
    }

    try {
      this.reader = new (window as any).NDEFReader();
      await this.reader.scan();

      this.reader.onreading = async (event: any) => {
        try {
          const records = event.message.records;
          let tagData: any = null;

          for (const record of records) {
            if (record.recordType === 'text' || record.recordType === 'url') {
              const decoder = new TextDecoder();
              const text = decoder.decode(record.data);
              
              try {
                tagData = JSON.parse(text);
              } catch {
                if (text.includes('tagId=')) {
                  const url = new URL(text);
                  tagData = {
                    tagId: url.searchParams.get('tagId'),
                    signature: url.searchParams.get('signature'),
                  };
                }
              }
            }
          }

          if (tagData?.tagId) {
            const result = await this.sdk.getTag(tagData.tagId);
            
            if (result.success && result.data && options?.autoRecord) {
              await this.sdk.recordScan({
                tagId: tagData.tagId,
                location: options.location,
              });
            }

            onRead(result.data || null);
          } else {
            onRead(null, new Error('Invalid NFC tag data'));
          }
        } catch (error: any) {
          onRead(null, error);
        }
      };

      this.reader.onreadingerror = () => {
        onRead(null, new Error('Error reading NFC tag'));
      };
    } catch (error: any) {
      onRead(null, error);
    }
  }

  stopReading(): void {
    if (this.reader) {
      this.reader = null;
    }
  }

  async write(tagId: string, signature: string, validationUrl: string): Promise<boolean> {
    if (!this.isSupported) {
      throw new Error('Web NFC API not supported');
    }

    try {
      const writer = new (window as any).NDEFReader();
      
      await writer.write({
        records: [
          {
            recordType: 'url',
            data: `${validationUrl}?tagId=${tagId}&signature=${signature}`,
          },
          {
            recordType: 'text',
            data: JSON.stringify({ tagId, signature, platform: 'SICREP' }),
          },
        ],
      });

      return true;
    } catch (error) {
      console.error('NFC write error:', error);
      return false;
    }
  }
}

export function createNFCReader(sdk: NFCTraceabilitySDK): NFCReader {
  return new NFCReader(sdk);
}

export default {
  createNFCTraceabilityClient,
  createNFCReader,
  NFCTraceabilitySDK,
  NFCReader,
};

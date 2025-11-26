import { ethers } from 'ethers';
import crypto from 'crypto';

export interface BlockchainConfig {
  network: 'polygon-mainnet' | 'polygon-amoy' | 'local';
  rpcUrl: string;
  privateKey?: string;
  contractAddress?: string;
}

export interface TransactionResult {
  success: boolean;
  txHash: string;
  blockNumber?: number;
  timestamp: number;
  gasUsed?: string;
  network: string;
  explorerUrl: string;
}

export interface VerificationResult {
  valid: boolean;
  txHash: string;
  blockNumber: number;
  timestamp: number;
  data: any;
  network: string;
}

export interface TraceabilityData {
  entityType: 'certification' | 'shipment' | 'nfc_tag' | 'batch' | 'product';
  entityId: string;
  action: string;
  dataHash: string;
  metadata?: Record<string, any>;
  timestamp?: number;
}

const NETWORK_CONFIGS = {
  'polygon-mainnet': {
    chainId: 137,
    name: 'Polygon Mainnet',
    rpcUrl: 'https://polygon-rpc.com',
    explorerUrl: 'https://polygonscan.com',
    symbol: 'MATIC',
  },
  'polygon-amoy': {
    chainId: 80002,
    name: 'Polygon Amoy Testnet',
    rpcUrl: 'https://rpc-amoy.polygon.technology',
    explorerUrl: 'https://amoy.polygonscan.com',
    symbol: 'MATIC',
  },
  'local': {
    chainId: 31337,
    name: 'Local Hardhat',
    rpcUrl: 'http://127.0.0.1:8545',
    explorerUrl: '',
    symbol: 'ETH',
  },
};

export class BlockchainService {
  private provider: ethers.JsonRpcProvider | null = null;
  private wallet: ethers.Wallet | null = null;
  private network: keyof typeof NETWORK_CONFIGS;
  private isConfigured: boolean = false;
  private retryCount: number = 3;
  private retryDelay: number = 1000;

  constructor(config?: Partial<BlockchainConfig>) {
    this.network = (config?.network || process.env.BLOCKCHAIN_NETWORK || 'polygon-amoy') as keyof typeof NETWORK_CONFIGS;
    
    const networkConfig = NETWORK_CONFIGS[this.network];
    const rpcUrl = config?.rpcUrl || process.env.POLYGON_RPC_URL || networkConfig.rpcUrl;
    
    try {
      this.provider = new ethers.JsonRpcProvider(rpcUrl, {
        chainId: networkConfig.chainId,
        name: networkConfig.name,
      });

      const privateKey = config?.privateKey || process.env.POLYGON_PRIVATE_KEY;
      if (privateKey) {
        this.wallet = new ethers.Wallet(privateKey, this.provider);
        this.isConfigured = true;
        console.log(`[BlockchainService] Configured for ${networkConfig.name}`);
      } else {
        console.log(`[BlockchainService] Read-only mode (no private key) for ${networkConfig.name}`);
      }
    } catch (error) {
      console.error('[BlockchainService] Failed to initialize:', error);
    }
  }

  isReady(): boolean {
    return this.isConfigured && this.wallet !== null;
  }

  getNetworkInfo(): typeof NETWORK_CONFIGS[keyof typeof NETWORK_CONFIGS] {
    return NETWORK_CONFIGS[this.network];
  }

  generateDataHash(data: object | string): string {
    const dataString = typeof data === 'string' ? data : JSON.stringify(data);
    return ethers.keccak256(ethers.toUtf8Bytes(dataString));
  }

  generateSignature(data: string, secret?: string): string {
    const key = secret || process.env.BLOCKCHAIN_SIGNING_KEY || 'sicrep-default-key';
    return crypto
      .createHmac('sha256', key)
      .update(data)
      .digest('hex');
  }

  async registerTraceabilityEvent(data: TraceabilityData): Promise<TransactionResult> {
    if (!this.isReady()) {
      return this.simulateTransaction(data);
    }

    const payload = {
      ...data,
      timestamp: data.timestamp || Date.now(),
      platform: 'SICREP',
      version: '2.0',
    };

    return this.executeWithRetry(async () => {
      const message = JSON.stringify(payload);
      const messageBytes = ethers.toUtf8Bytes(message);
      
      const tx = await this.wallet!.sendTransaction({
        to: this.wallet!.address,
        value: 0,
        data: ethers.hexlify(messageBytes),
      });

      const receipt = await tx.wait();
      
      const networkConfig = NETWORK_CONFIGS[this.network];
      
      return {
        success: true,
        txHash: tx.hash,
        blockNumber: receipt?.blockNumber,
        timestamp: Date.now(),
        gasUsed: receipt?.gasUsed?.toString(),
        network: this.network,
        explorerUrl: `${networkConfig.explorerUrl}/tx/${tx.hash}`,
      };
    });
  }

  async registerCertification(
    certificationId: string,
    certificationCode: string,
    providerId: string,
    data: Record<string, any>
  ): Promise<TransactionResult> {
    const payload: TraceabilityData = {
      entityType: 'certification',
      entityId: certificationId,
      action: 'CERTIFICATION_ISSUED',
      dataHash: this.generateDataHash({
        certificationId,
        certificationCode,
        providerId,
        ...data,
        timestamp: Date.now(),
      }),
      metadata: {
        certificationCode,
        providerId,
        issuedAt: new Date().toISOString(),
        ...data,
      },
    };

    return this.registerTraceabilityEvent(payload);
  }

  async registerNFCTag(
    tagId: string,
    tagUid: string,
    entityType: string,
    entityId: string,
    signature: string
  ): Promise<TransactionResult> {
    const payload: TraceabilityData = {
      entityType: 'nfc_tag',
      entityId: tagId,
      action: 'NFC_TAG_PROGRAMMED',
      dataHash: this.generateDataHash({
        tagId,
        tagUid,
        linkedEntityType: entityType,
        linkedEntityId: entityId,
        signature,
        timestamp: Date.now(),
      }),
      metadata: {
        tagUid,
        linkedEntityType: entityType,
        linkedEntityId: entityId,
      },
    };

    return this.registerTraceabilityEvent(payload);
  }

  async registerNFCScan(
    tagId: string,
    location: { lat?: number; lng?: number; name?: string },
    scannerId?: string,
    metadata?: Record<string, any>
  ): Promise<TransactionResult> {
    const payload: TraceabilityData = {
      entityType: 'nfc_tag',
      entityId: tagId,
      action: 'NFC_SCAN_RECORDED',
      dataHash: this.generateDataHash({
        tagId,
        location,
        scannerId,
        ...metadata,
        timestamp: Date.now(),
      }),
      metadata: {
        location,
        scannerId,
        ...metadata,
      },
    };

    return this.registerTraceabilityEvent(payload);
  }

  async registerShipment(
    shipmentId: string,
    shipmentCode: string,
    action: 'CREATED' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED',
    data: Record<string, any>
  ): Promise<TransactionResult> {
    const payload: TraceabilityData = {
      entityType: 'shipment',
      entityId: shipmentId,
      action: `SHIPMENT_${action}`,
      dataHash: this.generateDataHash({
        shipmentId,
        shipmentCode,
        action,
        ...data,
        timestamp: Date.now(),
      }),
      metadata: {
        shipmentCode,
        ...data,
      },
    };

    return this.registerTraceabilityEvent(payload);
  }

  async verifyTransaction(txHash: string): Promise<VerificationResult | null> {
    if (!this.provider) {
      return null;
    }

    try {
      const tx = await this.provider.getTransaction(txHash);
      if (!tx) {
        return null;
      }

      const receipt = await this.provider.getTransactionReceipt(txHash);
      const block = await this.provider.getBlock(tx.blockNumber!);

      let decodedData = null;
      try {
        const dataBytes = ethers.getBytes(tx.data);
        const dataString = new TextDecoder().decode(dataBytes);
        decodedData = JSON.parse(dataString);
      } catch {
        decodedData = { raw: tx.data };
      }

      return {
        valid: receipt?.status === 1,
        txHash: tx.hash,
        blockNumber: tx.blockNumber!,
        timestamp: block?.timestamp || 0,
        data: decodedData,
        network: this.network,
      };
    } catch (error) {
      console.error('[BlockchainService] Verification failed:', error);
      return null;
    }
  }

  async getTransactionsByAddress(
    address: string,
    fromBlock?: number,
    toBlock?: number
  ): Promise<ethers.TransactionResponse[]> {
    if (!this.provider) {
      return [];
    }

    const currentBlock = await this.provider.getBlockNumber();
    const from = fromBlock || currentBlock - 1000;
    const to = toBlock || currentBlock;

    const transactions: ethers.TransactionResponse[] = [];
    
    for (let i = from; i <= to; i++) {
      try {
        const block = await this.provider.getBlock(i, true);
        if (block?.prefetchedTransactions) {
          const filtered = block.prefetchedTransactions.filter(
            (tx) => tx.from?.toLowerCase() === address.toLowerCase() ||
                    tx.to?.toLowerCase() === address.toLowerCase()
          );
          transactions.push(...filtered);
        }
      } catch {
        continue;
      }
    }

    return transactions;
  }

  async getBalance(): Promise<string> {
    if (!this.wallet) {
      return '0';
    }

    try {
      const balance = await this.provider!.getBalance(this.wallet.address);
      return ethers.formatEther(balance);
    } catch {
      return '0';
    }
  }

  async getGasPrice(): Promise<{ gasPrice: string; maxFeePerGas: string }> {
    if (!this.provider) {
      return { gasPrice: '0', maxFeePerGas: '0' };
    }

    try {
      const feeData = await this.provider.getFeeData();
      return {
        gasPrice: ethers.formatUnits(feeData.gasPrice || 0, 'gwei'),
        maxFeePerGas: ethers.formatUnits(feeData.maxFeePerGas || 0, 'gwei'),
      };
    } catch {
      return { gasPrice: '0', maxFeePerGas: '0' };
    }
  }

  private async executeWithRetry<T>(fn: () => Promise<T>): Promise<T> {
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= this.retryCount; attempt++) {
      try {
        return await fn();
      } catch (error: any) {
        lastError = error;
        console.warn(`[BlockchainService] Attempt ${attempt}/${this.retryCount} failed:`, error.message);
        
        if (attempt < this.retryCount) {
          await new Promise(resolve => setTimeout(resolve, this.retryDelay * attempt));
        }
      }
    }
    
    throw lastError;
  }

  private simulateTransaction(data: TraceabilityData): TransactionResult {
    const simulatedHash = this.generateDataHash({
      ...data,
      simulated: true,
      timestamp: Date.now(),
    });

    console.log('[BlockchainService] Simulated transaction (no wallet configured):', simulatedHash.slice(0, 20) + '...');

    return {
      success: true,
      txHash: `0x${simulatedHash.slice(2, 66)}`,
      timestamp: Date.now(),
      network: `${this.network}-simulated`,
      explorerUrl: '',
    };
  }
}

export const blockchainService = new BlockchainService();

import { ethers } from "ethers";
import { logger } from "../logger";

const log = logger.service('blockchain');

let contractAbi: any = null;

function getContractAbi() {
  if (contractAbi) {
    return contractAbi;
  }
  contractAbi = [
      "function registerHash(string memory recordId, bytes32 documentHash, string memory metadata) external",
      "function verifyHash(string memory recordId, bytes32 documentHash) external view returns (bool)",
      "function getRecord(string memory recordId) external view returns (bytes32, uint256, string)",
      "event HashRegistered(string indexed recordId, bytes32 documentHash, uint256 timestamp)"
  ];
  return contractAbi;
}

class BlockchainService {
  private provider: ethers.JsonRpcProvider | null = null;
  private wallet: ethers.Wallet | null = null;
  private contract: ethers.Contract | null = null;
  private isConfigured: boolean = false;

  constructor() {
    const rpcUrl = process.env.BLOCKCHAIN_RPC_URL;
    const privateKey = process.env.BLOCKCHAIN_PRIVATE_KEY;
    const contractAddress = process.env.BLOCKCHAIN_CONTRACT_ADDRESS;

    if (!rpcUrl || !privateKey || !contractAddress) {
      log.info("Variables de entorno no configuradas. Blockchain deshabilitado.");
      this.isConfigured = false;
      return;
    }

    try {
      this.provider = new ethers.JsonRpcProvider(rpcUrl);
      this.wallet = new ethers.Wallet(privateKey, this.provider);
      
      const abi = getContractAbi();
      this.contract = new ethers.Contract(contractAddress, abi, this.wallet);
      this.isConfigured = true;

      log.info("Servicio inicializado y conectado");
    } catch (error) {
      log.error("Error al inicializar", error);
      this.isConfigured = false;
    }
  }

  public isAvailable(): boolean {
    return this.isConfigured && this.contract !== null;
  }

  public async registerHash(recordId: string, documentHash: string, metadata: string): Promise<ethers.TransactionReceipt | null> {
    if (!this.isAvailable() || !this.contract) {
      log.debug("No disponible, omitiendo registerHash");
      return null;
    }

    try {
      const formattedHash = ethers.zeroPadValue(ethers.hexlify(documentHash), 32);
      const tx = await this.contract.registerHash(recordId, formattedHash, metadata);
      log.info("Transacción enviada", { hash: tx.hash });
      
      const receipt = await tx.wait();
      log.info("Transacción confirmada", { block: receipt.blockNumber });
      
      return receipt;
    } catch (error) {
      log.error("Error registrando hash en blockchain", error);
      return null;
    }
  }

  public async verifyHash(recordId: string, documentHash: string): Promise<boolean> {
    if (!this.isAvailable() || !this.contract) {
      log.debug("No disponible, omitiendo verifyHash");
      return false;
    }

    try {
      const formattedHash = ethers.zeroPadValue(ethers.hexlify(documentHash), 32);
      return await this.contract.verifyHash(recordId, formattedHash);
    } catch (error) {
      log.error("Error verificando hash en blockchain", error);
      return false;
    }
  }
}

export const blockchainService = new BlockchainService();

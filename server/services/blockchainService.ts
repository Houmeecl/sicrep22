import { ethers } from "ethers";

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
      console.log("BlockchainService: Environment variables not configured. Blockchain features disabled.");
      this.isConfigured = false;
      return;
    }

    try {
      this.provider = new ethers.JsonRpcProvider(rpcUrl);
      this.wallet = new ethers.Wallet(privateKey, this.provider);
      
      const abi = getContractAbi();
      this.contract = new ethers.Contract(contractAddress, abi, this.wallet);
      this.isConfigured = true;

      console.log("BlockchainService initialized and connected.");
    } catch (error) {
      console.error("BlockchainService: Failed to initialize:", error);
      this.isConfigured = false;
    }
  }

  public isAvailable(): boolean {
    return this.isConfigured && this.contract !== null;
  }

  public async registerHash(recordId: string, documentHash: string, metadata: string): Promise<ethers.TransactionReceipt | null> {
    if (!this.isAvailable() || !this.contract) {
      console.log("BlockchainService: Not available, skipping registerHash");
      return null;
    }

    try {
      const formattedHash = ethers.zeroPadValue(ethers.hexlify(documentHash), 32);
      const tx = await this.contract.registerHash(recordId, formattedHash, metadata);
      console.log(`Transaction sent: ${tx.hash}`);
      
      const receipt = await tx.wait();
      console.log(`Transaction confirmed in block: ${receipt.blockNumber}`);
      
      return receipt;
    } catch (error) {
      console.error("Error registering hash on the blockchain:", error);
      return null;
    }
  }

  public async verifyHash(recordId: string, documentHash: string): Promise<boolean> {
    if (!this.isAvailable() || !this.contract) {
      console.log("BlockchainService: Not available, skipping verifyHash");
      return false;
    }

    try {
      const formattedHash = ethers.zeroPadValue(ethers.hexlify(documentHash), 32);
      return await this.contract.verifyHash(recordId, formattedHash);
    } catch (error) {
      console.error("Error verifying hash on the blockchain:", error);
      return false;
    }
  }
}

export const blockchainService = new BlockchainService();

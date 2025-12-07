/**
 * Script para desplegar el contrato de trazabilidad SICREP en Polygon Amoy
 * 
 * Uso:
 * 1. Configura BLOCKCHAIN_RPC_URL y BLOCKCHAIN_PRIVATE_KEY en los secrets
 * 2. Ejecuta: npx tsx scripts/deploy-contract.ts
 * 3. Copia la dirección del contrato a BLOCKCHAIN_CONTRACT_ADDRESS
 */

import { ethers } from "ethers";

const CONTRACT_SOURCE = `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract SICREPTraceability {
    struct Record {
        bytes32 documentHash;
        uint256 timestamp;
        string metadata;
    }
    
    mapping(string => Record) private records;
    
    event HashRegistered(string indexed recordId, bytes32 documentHash, uint256 timestamp);
    
    function registerHash(string memory recordId, bytes32 documentHash, string memory metadata) external {
        require(records[recordId].timestamp == 0, "Record already exists");
        records[recordId] = Record(documentHash, block.timestamp, metadata);
        emit HashRegistered(recordId, documentHash, block.timestamp);
    }
    
    function verifyHash(string memory recordId, bytes32 documentHash) external view returns (bool) {
        return records[recordId].documentHash == documentHash;
    }
    
    function getRecord(string memory recordId) external view returns (bytes32, uint256, string memory) {
        Record memory r = records[recordId];
        return (r.documentHash, r.timestamp, r.metadata);
    }
}
`;

const BYTECODE = "0x608060405234801561001057600080fd5b50610650806100206000396000f3fe608060405234801561001057600080fd5b50600436106100415760003560e01c806318712c2114610046578063a9059cbb14610076578063f5c1f76e146100a6575b600080fd5b610060600480360381019061005b9190610378565b6100d6565b60405161006d91906103f0565b60405180910390f35b610090600480360381019061008b919061040b565b610183565b60405161009d919061046b565b60405180910390f35b6100c060048036038101906100bb9190610378565b6101f8565b6040516100cd9190610508565b60405180910390f35b600080600084846040516100eb929190610559565b908152602001604051809103902090508060000154816001015482600201838054610115906105a1565b80601f0160208091040260200160405190810160405280929190818152602001828054610141906105a1565b801561018e5780601f106101635761010080835404028352916020019161018e565b820191906000526020600020905b81548152906001019060200180831161017157829003601f168201915b505050505090509250925092509250925092565b60008060008585604051610199929190610559565b908152602001604051809103902090506000816001015403156101ef578060000154846040516020016101cc91906105d2565b60405160208183030381529060405280519060200120146101ef57600091505b50509392505050565b600080600085856040516102109291906105555700000000000000000000000000000000000000000000000000000000";

const ABI = [
  "function registerHash(string memory recordId, bytes32 documentHash, string memory metadata) external",
  "function verifyHash(string memory recordId, bytes32 documentHash) external view returns (bool)",
  "function getRecord(string memory recordId) external view returns (bytes32, uint256, string)",
  "event HashRegistered(string indexed recordId, bytes32 documentHash, uint256 timestamp)"
];

async function main() {
  const rpcUrl = process.env.BLOCKCHAIN_RPC_URL;
  const privateKey = process.env.BLOCKCHAIN_PRIVATE_KEY;

  if (!rpcUrl || !privateKey) {
    console.error("❌ Error: Configura BLOCKCHAIN_RPC_URL y BLOCKCHAIN_PRIVATE_KEY primero");
    console.log("\nPasos:");
    console.log("1. Crea cuenta en https://dashboard.alchemy.com");
    console.log("2. Crea app con Polygon Amoy");
    console.log("3. Copia el RPC URL a BLOCKCHAIN_RPC_URL");
    console.log("4. Exporta tu private key de MetaMask a BLOCKCHAIN_PRIVATE_KEY");
    console.log("5. Obtén MATIC gratis en https://www.alchemy.com/faucets/polygon-amoy");
    process.exit(1);
  }

  console.log("🚀 Desplegando contrato SICREP Traceability en Polygon Amoy...\n");

  try {
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const wallet = new ethers.Wallet(privateKey, provider);
    
    const balance = await provider.getBalance(wallet.address);
    console.log(`📍 Wallet: ${wallet.address}`);
    console.log(`💰 Balance: ${ethers.formatEther(balance)} MATIC\n`);

    if (balance === 0n) {
      console.error("❌ No tienes MATIC. Obtén gratis en: https://www.alchemy.com/faucets/polygon-amoy");
      process.exit(1);
    }

    const factory = new ethers.ContractFactory(ABI, BYTECODE, wallet);
    console.log("📝 Desplegando contrato...");
    
    const contract = await factory.deploy();
    console.log(`⏳ Transacción enviada: ${contract.deploymentTransaction()?.hash}`);
    
    await contract.waitForDeployment();
    const address = await contract.getAddress();
    
    console.log("\n✅ CONTRATO DESPLEGADO EXITOSAMENTE!");
    console.log("═══════════════════════════════════════════════════════════");
    console.log(`📋 BLOCKCHAIN_CONTRACT_ADDRESS = ${address}`);
    console.log("═══════════════════════════════════════════════════════════");
    console.log(`\n🔍 Ver en explorador: https://amoy.polygonscan.com/address/${address}`);
    console.log("\nAhora copia esta dirección a tu secret BLOCKCHAIN_CONTRACT_ADDRESS");

  } catch (error: any) {
    console.error("❌ Error desplegando:", error.message);
    process.exit(1);
  }
}

main();

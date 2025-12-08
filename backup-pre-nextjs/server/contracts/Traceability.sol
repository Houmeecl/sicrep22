// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title Traceability
 * @dev A simple smart contract to store and verify document hashes for traceability.
 * This contract is designed to be used on the Polygon network (or any EVM-compatible chain).
 */
contract Traceability {
    address public owner;

    struct Record {
        bytes32 documentHash;
        uint256 timestamp;
        string metadata;
        bool exists;
    }

    mapping(string => Record) public records;

    event HashRegistered(string indexed recordId, bytes32 documentHash, uint256 timestamp);
    event HashVerified(string indexed recordId, bool isValid);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only the owner can perform this action");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /**
     * @dev Registers a new document hash.
     * @param recordId A unique identifier for the record (e.g., certification code, shipment ID).
     * @param documentHash The SHA-256 hash of the document or data to be stored.
     * @param metadata Additional information about the record (e.g., provider RUT, product SKU).
     */
    function registerHash(string memory recordId, bytes32 documentHash, string memory metadata) external onlyOwner {
        require(!records[recordId].exists, "Record ID already exists");

        records[recordId] = Record({
            documentHash: documentHash,
            timestamp: block.timestamp,
            metadata: metadata,
            exists: true
        });

        emit HashRegistered(recordId, documentHash, block.timestamp);
    }

    /**
     * @dev Verifies if a document hash is valid and registered.
     * @param recordId The unique identifier for the record.
     * @param documentHash The hash to verify.
     * @return A boolean indicating if the hash is valid.
     */
    function verifyHash(string memory recordId, bytes32 documentHash) external view returns (bool) {
        bool isValid = records[recordId].exists && records[recordId].documentHash == documentHash;
        // The event is not emitted in a view function, so this will be removed.
        // For off-chain verification, you can check the return value.
        // emit HashVerified(recordId, isValid);
        return isValid;
    }

    /**
     * @dev Retrieves a registered record.
     * @param recordId The unique identifier for the record.
     * @return The document hash, timestamp, and metadata of the record.
     */
    function getRecord(string memory recordId) external view returns (bytes32, uint256, string memory) {
        require(records[recordId].exists, "Record does not exist");
        Record storage record = records[recordId];
        return (record.documentHash, record.timestamp, record.metadata);
    }
}

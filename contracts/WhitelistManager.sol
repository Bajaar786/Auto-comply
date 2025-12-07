// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title WhitelistManager
 * @dev KYC/AML verification and whitelist management
 */
contract WhitelistManager {
    address public owner;
    
    enum VerificationLevel { NONE, BASIC, ENHANCED, INSTITUTIONAL }
    
    struct Entity {
        bool whitelisted;
        VerificationLevel level;
        uint256 verifiedAt;
        string jurisdiction;
        bytes32 kycHash; // Hash of KYC documents
    }
    
    mapping(address => Entity) public entities;
    mapping(string => address[]) public jurisdictionEntities;
    
    uint256 public whitelistedCount;
    
    event EntityWhitelisted(address indexed entity, VerificationLevel level);
    event EntityRemoved(address indexed entity);
    event VerificationUpgraded(address indexed entity, VerificationLevel newLevel);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Not authorized");
        _;
    }
    
    constructor() {
        owner = msg.sender;
    }
    
    function addToWhitelist(
        address entity,
        VerificationLevel level,
        string memory jurisdiction,
        bytes32 kycHash
    ) external onlyOwner {
        require(!entities[entity].whitelisted, "Already whitelisted");
        
        entities[entity] = Entity({
            whitelisted: true,
            level: level,
            verifiedAt: block.timestamp,
            jurisdiction: jurisdiction,
            kycHash: kycHash
        });
        
        jurisdictionEntities[jurisdiction].push(entity);
        whitelistedCount++;
        
        emit EntityWhitelisted(entity, level);
    }
    
    function removeFromWhitelist(address entity) external onlyOwner {
        require(entities[entity].whitelisted, "Not whitelisted");
        
        entities[entity].whitelisted = false;
        whitelistedCount--;
        
        emit EntityRemoved(entity);
    }
    
    function upgradeVerification(address entity, VerificationLevel newLevel) external onlyOwner {
        require(entities[entity].whitelisted, "Not whitelisted");
        require(newLevel > entities[entity].level, "Must upgrade");
        
        entities[entity].level = newLevel;
        entities[entity].verifiedAt = block.timestamp;
        
        emit VerificationUpgraded(entity, newLevel);
    }
    
    function isWhitelisted(address entity) external view returns (bool) {
        return entities[entity].whitelisted;
    }
    
    function getVerificationLevel(address entity) external view returns (VerificationLevel) {
        return entities[entity].level;
    }
    
    function getEntity(address entity) external view returns (Entity memory) {
        return entities[entity];
    }
    
    function getJurisdictionEntities(string memory jurisdiction) external view returns (address[] memory) {
        return jurisdictionEntities[jurisdiction];
    }
}

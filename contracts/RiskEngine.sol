// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title RiskEngine
 * @dev ML-based risk scoring engine for transaction pattern analysis
 * @notice Simulates on-chain ML inference using deterministic algorithms
 */
contract RiskEngine {
    address public owner;
    
    // Pattern detection weights
    uint256 public constant VELOCITY_WEIGHT = 30;
    uint256 public constant AMOUNT_WEIGHT = 25;
    uint256 public constant FREQUENCY_WEIGHT = 20;
    uint256 public constant NETWORK_WEIGHT = 15;
    uint256 public constant TIME_WEIGHT = 10;
    
    // Thresholds
    uint256 public constant LARGE_TRANSACTION = 100 ether;
    uint256 public constant SUSPICIOUS_FREQUENCY = 10; // transactions per hour
    
    struct AddressProfile {
        uint256 totalTransactions;
        uint256 totalVolume;
        uint256 lastTransactionTime;
        uint256 hourlyTransactionCount;
        uint256 hourlyResetTime;
        uint256 riskHistory;
    }
    
    mapping(address => AddressProfile) public profiles;
    mapping(address => mapping(address => uint256)) public pairTransactions;
    
    event RiskScoreCalculated(address indexed from, address indexed to, uint256 score);
    event PatternDetected(address indexed account, string pattern, uint256 severity);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Not authorized");
        _;
    }
    
    constructor() {
        owner = msg.sender;
    }
    
    /**
     * @dev Calculate comprehensive risk score for a transaction
     * @param from Sender address
     * @param to Recipient address
     * @param amount Transaction amount
     * @return riskScore Score from 0-100 (higher = riskier)
     */
    function calculateRiskScore(
        address from,
        address to,
        uint256 amount
    ) external returns (uint256 riskScore) {
        _updateProfile(from);
        
        uint256 velocityScore = _calculateVelocityRisk(from, amount);
        uint256 amountScore = _calculateAmountRisk(amount);
        uint256 frequencyScore = _calculateFrequencyRisk(from);
        uint256 networkScore = _calculateNetworkRisk(from, to);
        uint256 timeScore = _calculateTimeRisk(from);
        
        riskScore = (
            (velocityScore * VELOCITY_WEIGHT) +
            (amountScore * AMOUNT_WEIGHT) +
            (frequencyScore * FREQUENCY_WEIGHT) +
            (networkScore * NETWORK_WEIGHT) +
            (timeScore * TIME_WEIGHT)
        ) / 100;
        
        // Cap at 100
        if (riskScore > 100) riskScore = 100;
        
        // Update profiles
        profiles[from].totalTransactions++;
        profiles[from].totalVolume += amount;
        profiles[from].lastTransactionTime = block.timestamp;
        profiles[from].riskHistory = (profiles[from].riskHistory + riskScore) / 2;
        pairTransactions[from][to]++;
        
        emit RiskScoreCalculated(from, to, riskScore);
        
        return riskScore;
    }
    
    function _updateProfile(address account) internal {
        AddressProfile storage profile = profiles[account];
        
        // Reset hourly counter if hour has passed
        if (block.timestamp >= profile.hourlyResetTime + 1 hours) {
            profile.hourlyTransactionCount = 0;
            profile.hourlyResetTime = block.timestamp;
        }
        
        profile.hourlyTransactionCount++;
    }
    
    function _calculateVelocityRisk(address from, uint256 amount) internal returns (uint256) {
        AddressProfile memory profile = profiles[from];
        
        if (profile.totalTransactions == 0) return 50; // New account = medium risk
        
        uint256 avgVolume = profile.totalVolume / profile.totalTransactions;
        
        if (amount > avgVolume * 10) {
            emit PatternDetected(from, "Unusual transaction velocity", 80);
            return 90;
        } else if (amount > avgVolume * 5) {
            return 60;
        }
        
        return 20;
    }
    
    function _calculateAmountRisk(uint256 amount) internal pure returns (uint256) {
        if (amount >= LARGE_TRANSACTION * 10) return 95;
        if (amount >= LARGE_TRANSACTION * 5) return 80;
        if (amount >= LARGE_TRANSACTION) return 60;
        if (amount >= LARGE_TRANSACTION / 2) return 40;
        return 15;
    }
    
    function _calculateFrequencyRisk(address from) internal returns (uint256) {
        uint256 hourlyCount = profiles[from].hourlyTransactionCount;
        
        if (hourlyCount > SUSPICIOUS_FREQUENCY * 2) {
            emit PatternDetected(from, "Rapid transaction frequency", 90);
            return 95;
        } else if (hourlyCount > SUSPICIOUS_FREQUENCY) {
            emit PatternDetected(from, "High transaction frequency", 70);
            return 75;
        }
        
        return 10;
    }
    
    function _calculateNetworkRisk(address from, address to) internal returns (uint256) {
        uint256 pairCount = pairTransactions[from][to];
        
        // Repeated transactions to same address
        if (pairCount > 20) return 80;
        if (pairCount > 10) return 60;
        if (pairCount > 5) return 40;
        
        return 15;
    }
    
    function _calculateTimeRisk(address from) internal returns (uint256) {
        AddressProfile memory profile = profiles[from];
        
        if (profile.lastTransactionTime == 0) return 30;
        
        uint256 timeSinceLastTx = block.timestamp - profile.lastTransactionTime;
        
        // Rapid succession
        if (timeSinceLastTx < 1 minutes) return 85;
        if (timeSinceLastTx < 5 minutes) return 60;
        if (timeSinceLastTx < 15 minutes) return 40;
        
        return 10;
    }
    
    function getAddressProfile(address account) external view returns (AddressProfile memory) {
        return profiles[account];
    }
    
    function getPairRisk(address from, address to) external view returns (uint256) {
        return pairTransactions[from][to];
    }
}

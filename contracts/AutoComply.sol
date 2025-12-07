// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "./RiskEngine.sol";
import "./WhitelistManager.sol";
import "./RegulatorOracle.sol";

/**
 * @title AutoComply
 * @dev Real-time regulatory compliance system for financial transactions
 * @notice Leverages Qubic's deterministic execution for reproducible compliance decisions
 */
contract AutoComply {
    RiskEngine public riskEngine;
    WhitelistManager public whitelistManager;
    RegulatorOracle public regulatorOracle;
    
    address public owner;
    uint256 public transactionCount;
    uint256 public blockedCount;
    uint256 public flaggedCount;
    
    // Risk thresholds
    uint256 public constant HIGH_RISK_THRESHOLD = 75;
    uint256 public constant MEDIUM_RISK_THRESHOLD = 50;
    
    enum TransactionStatus { PENDING, APPROVED, BLOCKED, FLAGGED }
    
    struct Transaction {
        address from;
        address to;
        uint256 amount;
        uint256 timestamp;
        uint256 riskScore;
        TransactionStatus status;
        string reason;
    }
    
    mapping(uint256 => Transaction) public transactions;
    mapping(address => bool) public frozenAccounts;
    mapping(address => uint256[]) public userTransactions;
    
    event TransactionAssessed(
        uint256 indexed txId,
        address indexed from,
        address indexed to,
        uint256 amount,
        uint256 riskScore,
        TransactionStatus status
    );
    
    event AccountFrozen(address indexed account, string reason);
    event AccountUnfrozen(address indexed account);
    event RegulatorNotified(uint256 indexed txId, uint256 riskScore);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Not authorized");
        _;
    }
    
    modifier notFrozen(address account) {
        require(!frozenAccounts[account], "Account frozen");
        _;
    }
    
    constructor(
        address _riskEngine,
        address _whitelistManager,
        address _regulatorOracle
    ) {
        owner = msg.sender;
        riskEngine = RiskEngine(_riskEngine);
        whitelistManager = WhitelistManager(_whitelistManager);
        regulatorOracle = RegulatorOracle(_regulatorOracle);
    }
    
    /**
     * @dev Assess transaction in real-time before execution
     * @param from Sender address
     * @param to Recipient address
     * @param amount Transaction amount
     * @return approved Whether transaction is approved
     * @return txId Transaction ID for tracking
     */
    function assessTransaction(
        address from,
        address to,
        uint256 amount
    ) external notFrozen(from) notFrozen(to) returns (bool approved, uint256 txId) {
        txId = transactionCount++;
        
        // Calculate risk score using ML-based engine
        uint256 riskScore = riskEngine.calculateRiskScore(from, to, amount);
        
        // Check whitelist status
        bool fromWhitelisted = whitelistManager.isWhitelisted(from);
        
        // Check sanctions list via oracle
        bool sanctioned = regulatorOracle.isSanctioned(from) || regulatorOracle.isSanctioned(to);
        
        TransactionStatus status;
        string memory reason;
        
        if (sanctioned) {
            status = TransactionStatus.BLOCKED;
            reason = "Sanctioned entity";
            blockedCount++;
            _freezeAccount(from, "Sanctioned");
        } else if (riskScore >= HIGH_RISK_THRESHOLD) {
            status = TransactionStatus.BLOCKED;
            reason = "High risk score";
            blockedCount++;
            _notifyRegulator(txId, riskScore);
        } else if (riskScore >= MEDIUM_RISK_THRESHOLD && !fromWhitelisted) {
            status = TransactionStatus.FLAGGED;
            reason = "Medium risk - manual review required";
            flaggedCount++;
            _notifyRegulator(txId, riskScore);
        } else {
            status = TransactionStatus.APPROVED;
            reason = "Compliant";
        }
        
        transactions[txId] = Transaction({
            from: from,
            to: to,
            amount: amount,
            timestamp: block.timestamp,
            riskScore: riskScore,
            status: status,
            reason: reason
        });
        
        userTransactions[from].push(txId);
        userTransactions[to].push(txId);
        
        emit TransactionAssessed(txId, from, to, amount, riskScore, status);
        
        approved = (status == TransactionStatus.APPROVED);
        return (approved, txId);
    }
    
    function _freezeAccount(address account, string memory reason) internal {
        frozenAccounts[account] = true;
        emit AccountFrozen(account, reason);
    }
    
    function _notifyRegulator(uint256 txId, uint256 riskScore) internal {
        regulatorOracle.reportSuspiciousActivity(txId, riskScore);
        emit RegulatorNotified(txId, riskScore);
    }
    
    function freezeAccount(address account, string memory reason) external onlyOwner {
        _freezeAccount(account, reason);
    }
    
    function unfreezeAccount(address account) external onlyOwner {
        frozenAccounts[account] = false;
        emit AccountUnfrozen(account);
    }
    
    function getTransaction(uint256 txId) external view returns (Transaction memory) {
        return transactions[txId];
    }
    
    function getUserTransactions(address user) external view returns (uint256[] memory) {
        return userTransactions[user];
    }
    
    function getStats() external view returns (
        uint256 total,
        uint256 blocked,
        uint256 flagged,
        uint256 blockRate
    ) {
        total = transactionCount;
        blocked = blockedCount;
        flagged = flaggedCount;
        blockRate = total > 0 ? (blocked * 100) / total : 0;
    }
}

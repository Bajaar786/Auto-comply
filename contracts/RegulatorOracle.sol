// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title RegulatorOracle
 * @dev Interface with external regulatory data feeds and reporting
 */
contract RegulatorOracle {
    address public owner;
    
    struct SuspiciousActivityReport {
        uint256 txId;
        uint256 riskScore;
        uint256 reportedAt;
        bool reviewed;
        string notes;
    }
    
    mapping(address => bool) public sanctionsList;
    mapping(uint256 => SuspiciousActivityReport) public reports;
    
    uint256 public reportCount;
    address[] public sanctionedAddresses;
    
    event SanctionAdded(address indexed entity, string reason);
    event SanctionRemoved(address indexed entity);
    event SARFiled(uint256 indexed reportId, uint256 txId, uint256 riskScore);
    event SARReviewed(uint256 indexed reportId, string notes);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Not authorized");
        _;
    }
    
    constructor() {
        owner = msg.sender;
    }
    
    function addToSanctionsList(address entity, string memory reason) external onlyOwner {
        require(!sanctionsList[entity], "Already sanctioned");
        
        sanctionsList[entity] = true;
        sanctionedAddresses.push(entity);
        
        emit SanctionAdded(entity, reason);
    }
    
    function removeFromSanctionsList(address entity) external onlyOwner {
        require(sanctionsList[entity], "Not sanctioned");
        
        sanctionsList[entity] = false;
        
        emit SanctionRemoved(entity);
    }
    
    function isSanctioned(address entity) external view returns (bool) {
        return sanctionsList[entity];
    }
    
    function reportSuspiciousActivity(uint256 txId, uint256 riskScore) external {
        uint256 reportId = reportCount++;
        
        reports[reportId] = SuspiciousActivityReport({
            txId: txId,
            riskScore: riskScore,
            reportedAt: block.timestamp,
            reviewed: false,
            notes: ""
        });
        
        emit SARFiled(reportId, txId, riskScore);
    }
    
    function reviewReport(uint256 reportId, string memory notes) external onlyOwner {
        require(reportId < reportCount, "Invalid report");
        
        reports[reportId].reviewed = true;
        reports[reportId].notes = notes;
        
        emit SARReviewed(reportId, notes);
    }
    
    function getReport(uint256 reportId) external view returns (SuspiciousActivityReport memory) {
        return reports[reportId];
    }
    
    function getSanctionedAddresses() external view returns (address[] memory) {
        return sanctionedAddresses;
    }
    
    function getPendingReports() external view returns (uint256) {
        uint256 pending = 0;
        for (uint256 i = 0; i < reportCount; i++) {
            if (!reports[i].reviewed) pending++;
        }
        return pending;
    }
}

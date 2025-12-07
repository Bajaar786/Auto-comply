# Implementation Plan

- [ ] 1. Set up project structure and testing framework
  - Configure Hardhat with Solidity 0.8+
  - Install and configure fast-check for property-based testing
  - Set up test directory structure (unit tests, property tests, integration tests)
  - Create base test utilities and helper functions
  - _Requirements: All (foundational)_

- [ ] 2. Implement core data structures and enums
  - Define RiskLevel enum (LOW, MEDIUM, HIGH, CRITICAL)
  - Define Action enum (ALLOW, FLAG, BLOCK, FREEZE_AND_REPORT)
  - Define WalletProfile struct with all required fields
  - Define Transaction struct with all required fields
  - Define AddressProfile struct for RiskEngine
  - Define RegulatoryData struct for RegulatorOracle
  - _Requirements: 1.1, 1.4, 1.5, 2.6, 7.1, 7.2, 7.3_

- [ ] 3. Implement role-based access control system
  - Create role constants (ADMIN_ROLE, REGULATOR_ROLE, MONITOR_ROLE)
  - Implement role assignment and checking functions
  - Add role modifiers (onlyAdmin, onlyRegulator, onlyMonitor)
  - Initialize default admin role in constructor
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [ ] 3.1 Write property test for RBAC
  - **Property 26: Admin role permissions**
  - **Property 27: Regulator role permissions**
  - **Property 28: Monitor role permissions**
  - **Property 29: Unauthorized access rejection**
  - **Validates: Requirements 8.2, 8.3, 8.4, 8.5**

- [ ] 4. Implement WhitelistManager contract
  - Create Entity struct with verification levels
  - Implement isWhitelisted function
  - Implement getVerificationLevel function
  - Implement addToWhitelist with role check
  - Implement removeFromWhitelist with role check
  - Add storage mappings for entities and jurisdictions
  - _Requirements: 7.1, 7.3_

- [ ] 4.1 Write unit tests for WhitelistManager
  - Test whitelist addition and removal
  - Test verification level queries
  - Test jurisdiction tracking
  - Test access control for whitelist management

- [ ] 5. Implement RegulatorOracle contract
  - Create RegulatoryData and SuspiciousActivityReport structs
  - Implement getTravelRuleRequirements function
  - Implement isSanctioned function with sanctions list lookup
  - Implement getJurisdictionRequirements function
  - Implement reportSuspiciousActivity function
  - Implement updateSanctionsList with authorization check
  - Add storage mappings for sanctions and reports
  - _Requirements: 7.1, 7.2, 7.3, 7.4_

- [ ] 5.1 Write property tests for RegulatorOracle
  - **Property 22: Travel rule data retrieval**
  - **Property 23: Sanctions list lookup**
  - **Property 24: Jurisdiction requirements retrieval**
  - **Property 25: Oracle update authorization**
  - **Validates: Requirements 7.1, 7.2, 7.3, 7.4**

- [ ] 5.2 Write unit tests for RegulatorOracle
  - Test sanctions list updates
  - Test SAR filing and retrieval
  - Test regulatory data queries
  - Test unauthorized update rejection

- [ ] 6. Implement RiskEngine contract - Core structure
  - Create AddressProfile struct
  - Implement storage mappings (addressProfiles, pairTransactionCounts)
  - Create detection weight configuration variables
  - Implement updateDetectionWeights function with admin check
  - Implement getAddressProfile view function
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 6.1, 6.2_

- [ ] 7. Implement RiskEngine - Amount threshold detection
  - Calculate average transaction volume from address profile
  - Implement threshold violation logic (>5x, >10x average)
  - Implement absolute threshold checks (>100, >500, >1000 ETH)
  - Return weighted score contribution
  - _Requirements: 2.1_

- [ ] 7.1 Write property test for amount threshold detection
  - **Property 6: Amount threshold detection**
  - **Validates: Requirements 2.1**

- [ ] 8. Implement RiskEngine - Velocity monitoring
  - Track hourly transaction count with rolling window
  - Implement hourly reset logic based on timestamps
  - Detect high-frequency transactions (>10/hour, >20/hour)
  - Detect rapid succession (<1 min between transactions)
  - Return weighted score contribution
  - _Requirements: 2.2_

- [ ] 8.1 Write property test for velocity monitoring
  - **Property 7: Velocity detection**
  - **Validates: Requirements 2.2**

- [ ] 9. Implement RiskEngine - Geographic and counterparty risk
  - Query RegulatorOracle for jurisdiction data
  - Apply risk multipliers for high-risk jurisdictions
  - Track pair-wise transaction counts (from → to)
  - Implement counterparty risk scoring (>5, >10, >20 transactions)
  - Return weighted score contributions
  - _Requirements: 2.3, 2.4_

- [ ] 9.1 Write property tests for geographic and counterparty risk
  - **Property 8: Geographic risk integration**
  - **Property 9: Counterparty risk accumulation**
  - **Validates: Requirements 2.3, 2.4**

- [ ] 10. Implement RiskEngine - Behavioral anomaly detection
  - Detect first-time transactions (zero previous transactions)
  - Compare current transaction to historical average
  - Identify sudden pattern changes
  - Return weighted score contribution
  - _Requirements: 2.5_

- [ ] 10.1 Write property test for behavioral anomaly detection
  - **Property 10: Behavioral anomaly detection for new accounts**
  - **Validates: Requirements 2.5**

- [ ] 11. Implement RiskEngine - Score calculation and aggregation
  - Combine all detection pattern scores with configured weights
  - Apply formula: (velocity×30% + amount×25% + frequency×20% + network×15% + time×10%)
  - Cap final score at 100
  - Update address profiles with new transaction data
  - Return final risk score
  - _Requirements: 2.6_

- [ ] 11.1 Write property test for risk score bounds
  - **Property 5: Risk score bounds**
  - **Validates: Requirements 2.6**

- [ ] 11.2 Write unit tests for RiskEngine
  - Test each detection pattern individually
  - Test score aggregation with different weights
  - Test profile updates after calculations
  - Test edge cases (new accounts, max values)

- [ ] 12. Implement AutoComply contract - Core structure and storage
  - Define storage mappings (walletProfiles, transactionHistory, authorizedRegulators)
  - Implement constructor with role initialization
  - Create references to RiskEngine, RegulatorOracle, WhitelistManager
  - Define all events (TransactionAssessed, WalletFrozen, RegulatorAlert, EmergencyShutdown, ContractUpgraded)
  - _Requirements: 1.1, 1.3, 1.4, 1.5, 4.2, 5.1, 9.5, 12.4_

- [ ] 13. Implement AutoComply - Transaction assessment core logic
  - Implement assessTransaction function signature
  - Validate input parameters (non-zero addresses, positive amount)
  - Check if sender or recipient wallet is frozen
  - If frozen, return (CRITICAL, FREEZE_AND_REPORT) immediately
  - Call RiskEngine.calculateRiskScore
  - Query WhitelistManager for whitelist status
  - Query RegulatorOracle for sanctions status
  - _Requirements: 1.1, 4.4_

- [ ] 13.1 Write property tests for transaction assessment
  - **Property 1: Transaction assessment completeness**
  - **Property 15: Frozen wallet override**
  - **Validates: Requirements 1.1, 4.4**

- [ ] 14. Implement AutoComply - Risk level classification and action determination
  - Map risk score to RiskLevel enum (0-30→LOW, 31-70→MEDIUM, 71-90→HIGH, 91-100→CRITICAL)
  - Map RiskLevel to Action enum (LOW→ALLOW, MEDIUM→FLAG, HIGH→BLOCK, CRITICAL→FREEZE_AND_REPORT)
  - Apply whitelist override (whitelisted addresses get risk reduction)
  - Apply sanctions override (sanctioned addresses get CRITICAL risk)
  - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [ ] 14.1 Write property test for risk level mapping
  - **Property 11: Risk level mapping consistency**
  - **Validates: Requirements 3.1, 3.2, 3.3, 3.4**

- [ ] 15. Implement AutoComply - Transaction storage and profile updates
  - Create Transaction struct instance with all fields
  - Store transaction in transactionHistory mapping
  - Update sender WalletProfile (totalTransactions, totalVolume, averageRiskScore, lastAssessmentTime)
  - Update recipient WalletProfile (totalTransactions, lastAssessmentTime)
  - Emit TransactionAssessed event with indexed txHash
  - _Requirements: 1.3, 1.4, 1.5_

- [ ] 15.1 Write property tests for transaction storage and updates
  - **Property 2: Transaction assessment event emission**
  - **Property 3: Transaction storage round-trip**
  - **Property 4: Wallet profile updates**
  - **Validates: Requirements 1.3, 1.4, 1.5**

- [ ] 16. Implement AutoComply - Critical risk automatic actions
  - Check if action is FREEZE_AND_REPORT
  - If yes, call internal freezeWallet function for sender
  - Call internal reportToRegulator for all authorized regulators
  - Ensure both operations complete before returning
  - _Requirements: 3.5, 5.5_

- [ ] 16.1 Write property test for critical risk actions
  - **Property 12: Critical risk automatic actions**
  - **Validates: Requirements 3.5, 5.5**

- [ ] 17. Implement AutoComply - Wallet freeze functionality
  - Implement freezeWallet function with onlyAdmin modifier
  - Validate wallet address is not zero
  - Validate reason string is not empty
  - Check if wallet is already frozen
  - Set frozen flag to true in WalletProfile
  - Store freeze reason and timestamp
  - Emit WalletFrozen event
  - Return true on success
  - _Requirements: 4.1, 4.2, 4.3, 4.5_

- [ ] 17.1 Write property tests for wallet freezing
  - **Property 13: Wallet freeze state persistence**
  - **Property 14: Wallet freeze event emission**
  - **Property 16: Freeze authorization enforcement**
  - **Validates: Requirements 4.1, 4.2, 4.5**

- [ ] 17.2 Write unit tests for wallet freeze edge cases
  - Test freezing zero address (should revert)
  - Test freezing with empty reason (should revert)
  - Test freezing already frozen wallet (should revert)
  - Test unauthorized freeze attempt (should revert)

- [ ] 18. Implement AutoComply - Regulatory reporting
  - Implement reportToRegulator function
  - Validate transaction hash exists in transactionHistory
  - Check if regulator is in authorizedRegulators list
  - If unauthorized, return false without emitting event
  - If authorized, emit RegulatorAlert event with indexed regulator address
  - Store report metadata in RegulatorOracle
  - Return true on success
  - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [ ] 18.1 Write property tests for regulatory reporting
  - **Property 17: Regulator alert event emission**
  - **Property 18: Regulator authorization check**
  - **Validates: Requirements 5.1, 5.2**

- [ ] 18.2 Write unit tests for reporting edge cases
  - Test reporting with invalid transaction hash
  - Test reporting to unauthorized regulator
  - Test reporting to multiple authorized regulators

- [ ] 19. Implement AutoComply - Risk model updates
  - Implement updateRiskModel function with onlyAdmin modifier
  - Validate new model parameters (weights sum to 100, no negative values)
  - Store proposed model with timestamp
  - Implement time-lock mechanism (e.g., 24 hour delay)
  - Create applyRiskModelUpdate function to activate after time-lock
  - Call RiskEngine.updateDetectionWeights with new parameters
  - Return true on success
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [ ] 19.1 Write property tests for risk model updates
  - **Property 19: Risk model update authorization**
  - **Property 20: Risk model update application**
  - **Property 21: Risk model time-lock**
  - **Validates: Requirements 6.1, 6.2, 6.5**

- [ ] 19.2 Write unit tests for risk model update edge cases
  - Test update with invalid parameters (weights > 100)
  - Test update from unauthorized address
  - Test applying update before time-lock expires

- [ ] 20. Implement AutoComply - Emergency shutdown functionality
  - Add paused state boolean variable
  - Implement emergencyShutdown function with onlyAdmin modifier
  - Set paused to true
  - Emit EmergencyShutdown event with timestamp and reason
  - Implement resume function with onlyAdmin modifier
  - Modify assessTransaction to check paused state and return BLOCK if paused
  - Ensure read-only functions work during pause
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

- [ ] 20.1 Write property tests for emergency shutdown
  - **Property 30: Emergency shutdown activation**
  - **Property 31: Paused state transaction blocking**
  - **Property 32: Paused state query allowance**
  - **Property 33: Emergency shutdown round-trip**
  - **Property 34: Emergency shutdown event emission**
  - **Validates: Requirements 9.1, 9.2, 9.3, 9.4, 9.5**

- [ ] 20.2 Write unit tests for emergency shutdown edge cases
  - Test shutdown from non-admin (should revert)
  - Test double shutdown (should revert)
  - Test resume when not paused (should revert)

- [ ] 21. Implement comprehensive event logging
  - Review all state-changing functions
  - Ensure each emits appropriate event with indexed parameters
  - Add events for wallet unfreeze operations
  - Add events for regulator list updates
  - Verify event parameters match requirements
  - _Requirements: 10.1_

- [ ] 21.1 Write property tests for audit trail
  - **Property 35: State change event emission**
  - **Property 36: Transaction record completeness**
  - **Property 37: Freeze history tracking**
  - **Property 38: Report metadata storage**
  - **Validates: Requirements 10.1, 10.2, 10.3, 10.4**

- [ ] 22. Implement upgradeability pattern
  - Create proxy contract for AutoComply
  - Separate storage contract from logic contract
  - Implement upgrade function with time-lock
  - Ensure data preservation during upgrades
  - Emit ContractUpgraded event with version info
  - Test upgrade process with mock upgrade
  - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5_

- [ ] 22.1 Write property tests for upgradeability
  - **Property 39: Upgrade data preservation**
  - **Property 40: Upgrade time-lock enforcement**
  - **Property 41: Upgrade event emission**
  - **Validates: Requirements 12.2, 12.3, 12.4**

- [ ] 22.2 Write unit tests for upgrade scenarios
  - Test upgrade with data preservation
  - Test upgrade time-lock enforcement
  - Test unauthorized upgrade attempt
  - Test backward compatibility

- [ ] 23. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 24. Write integration tests for complete workflows
  - Test end-to-end transaction assessment flow
  - Test critical risk transaction with automatic freeze and report
  - Test emergency shutdown and recovery
  - Test risk model update and application
  - Test multi-contract interactions

- [ ] 25. Optimize gas consumption
  - Profile gas usage for all functions
  - Optimize storage access patterns
  - Reduce redundant computations
  - Target <500,000 gas for assessTransaction
  - Document gas costs in comments

- [ ] 26. Add comprehensive NatSpec documentation
  - Document all public and external functions
  - Add parameter descriptions
  - Add return value descriptions
  - Document events and their purposes
  - Add contract-level documentation
  - _Requirements: All (documentation)_

- [ ] 27. Prepare deployment scripts
  - Create Hardhat deployment script for all contracts
  - Configure constructor parameters
  - Set up initial authorized regulators
  - Configure initial risk model weights
  - Deploy to local Hardhat network for testing
  - Prepare deployment configuration for Qubic testnet
  - _Requirements: All (deployment)_

- [ ] 28. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

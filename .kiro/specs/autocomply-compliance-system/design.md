# Design Document

## Overview

The AutoComply Compliance System is a blockchain-based automated compliance platform that provides real-time transaction risk assessment, regulatory reporting, and wallet management capabilities. The system is designed to operate on the Qubic blockchain network, leveraging its deterministic execution model to ensure reproducible compliance decisions across all nodes.

The architecture follows a modular design with four primary smart contracts:

1. **AutoComply.sol** - Main orchestration contract coordinating transaction assessment, wallet freezing, and regulatory reporting
2. **RiskEngine.sol** - Risk scoring engine implementing multiple detection patterns to calculate transaction risk scores
3. **RegulatorOracle.sol** - Oracle contract managing external regulatory data feeds and suspicious activity reporting
4. **WhitelistManager.sol** - KYC/AML verification and whitelist management for trusted entities

The system processes transactions through a pipeline: submission → risk assessment → action determination → execution/blocking → audit logging. All operations complete within 100ms to meet real-time performance requirements while maintaining comprehensive audit trails for regulatory compliance.

## Architecture

### System Components

```mermaid
graph TB
    User[User/DApp] --> AC[AutoComply Contract]
    AC --> RE[RiskEngine]
    AC --> WM[WhitelistManager]
    AC --> RO[RegulatorOracle]
    
    RE --> Profiles[Address Profiles]
    RE --> Patterns[Risk Patterns]
    
    WM --> KYC[KYC Data]
    WM --> Jurisdictions[Jurisdiction Rules]
    
    RO --> Sanctions[Sanctions Lists]
    RO --> Reports[SAR Reports]
    
    AC --> Events[Event Logs]
    AC --> Storage[Transaction History]
    
    Regulator[Regulatory Authority] --> RO
    Admin[System Admin] --> AC
    Admin --> RE
    Admin --> WM
    Admin --> RO
```

### Transaction Assessment Flow

```mermaid
sequenceDiagram
    participant User
    participant AutoComply
    participant RiskEngine
    participant WhitelistManager
    participant RegulatorOracle
    
    User->>AutoComply: assessTransaction(from, to, amount)
    AutoComply->>AutoComply: Check frozen status
    AutoComply->>RiskEngine: calculateRiskScore(from, to, amount)
    RiskEngine->>RiskEngine: Apply 5 detection patterns
    RiskEngine-->>AutoComply: riskScore (0-100)
    AutoComply->>WhitelistManager: isWhitelisted(from)
    WhitelistManager-->>AutoComply: whitelisted status
    AutoComply->>RegulatorOracle: isSanctioned(from/to)
    RegulatorOracle-->>AutoComply: sanctions status
    AutoComply->>AutoComply: Determine action (ALLOW/FLAG/BLOCK/FREEZE)
    alt CRITICAL Risk (91-100)
        AutoComply->>AutoComply: freezeWallet(from)
        AutoComply->>RegulatorOracle: reportSuspiciousActivity()
    end
    AutoComply->>AutoComply: Store transaction record
    AutoComply->>AutoComply: Emit TransactionAssessed event
    AutoComply-->>User: (approved, txId)
```

### Data Flow

Transaction data flows through the system in the following sequence:

1. **Input Stage**: User submits transaction parameters (from, to, amount, txHash)
2. **Validation Stage**: System checks wallet frozen status and basic parameter validity
3. **Risk Assessment Stage**: RiskEngine calculates composite risk score using 5 detection patterns
4. **Context Enrichment Stage**: System queries WhitelistManager and RegulatorOracle for additional context
5. **Decision Stage**: System maps risk score to RiskLevel and determines Action
6. **Execution Stage**: System executes action (allow, flag, block, or freeze+report)
7. **Persistence Stage**: System stores transaction record and updates wallet profiles
8. **Notification Stage**: System emits events for off-chain monitoring and audit

## Components and Interfaces

### AutoComply Contract

**Primary Interface:**

```solidity
interface IAutoComply {
    enum RiskLevel { LOW, MEDIUM, HIGH, CRITICAL }
    enum Action { ALLOW, FLAG, BLOCK, FREEZE_AND_REPORT }
    
    struct WalletProfile {
        bool frozen;
        uint256 totalTransactions;
        uint256 totalVolume;
        uint256 averageRiskScore;
        uint256 lastAssessmentTime;
        string freezeReason;
    }
    
    struct Transaction {
        address from;
        address to;
        uint256 amount;
        bytes32 txHash;
        uint256 timestamp;
        uint256 riskScore;
        RiskLevel riskLevel;
        Action action;
        string notes;
    }
    
    function assessTransaction(
        address from,
        address to,
        uint256 amount,
        bytes32 txHash
    ) external returns (RiskLevel, Action);
    
    function freezeWallet(address wallet, string memory reason) external returns (bool);
    
    function reportToRegulator(bytes32 txHash, string memory regulation) external returns (bool);
    
    function updateRiskModel(bytes memory newModel) external returns (bool);
    
    event TransactionAssessed(
        bytes32 indexed txHash,
        RiskLevel risk,
        Action action
    );
    
    event WalletFrozen(address indexed wallet, string reason);
    
    event RegulatorAlert(
        address indexed regulator,
        bytes32 txHash
    );
}
```

**Responsibilities:**
- Orchestrate transaction assessment workflow
- Manage wallet profiles and frozen status
- Coordinate with RiskEngine, WhitelistManager, and RegulatorOracle
- Enforce role-based access control
- Emit comprehensive event logs
- Maintain transaction history for audit purposes

### RiskEngine Contract

**Primary Interface:**

```solidity
interface IRiskEngine {
    struct AddressProfile {
        uint256 totalTransactions;
        uint256 totalVolume;
        uint256 lastTransactionTime;
        uint256 hourlyTransactionCount;
        uint256 hourlyResetTime;
        uint256 averageRiskScore;
    }
    
    function calculateRiskScore(
        address from,
        address to,
        uint256 amount
    ) external returns (uint256 riskScore);
    
    function updateDetectionWeights(
        uint256 velocityWeight,
        uint256 amountWeight,
        uint256 frequencyWeight,
        uint256 networkWeight,
        uint256 timeWeight
    ) external;
    
    function getAddressProfile(address account) external view returns (AddressProfile memory);
}
```

**Risk Detection Patterns:**

1. **Amount Threshold Violations**: Detects unusually large transactions relative to historical patterns
   - Compares current amount to average transaction volume
   - Flags transactions >5x average (score: 60), >10x average (score: 90)
   - Absolute thresholds: >100 ETH (score: 60), >500 ETH (score: 80), >1000 ETH (score: 95)

2. **Velocity Monitoring**: Tracks transaction frequency over time windows
   - Monitors hourly transaction count with rolling window reset
   - Flags >10 transactions/hour (score: 75), >20 transactions/hour (score: 95)
   - Detects rapid succession: <1 min between transactions (score: 85)

3. **Geographic Risk**: Assesses jurisdiction-based risk via oracle data
   - Queries RegulatorOracle for jurisdiction information
   - Applies risk multipliers based on FATF high-risk jurisdictions
   - Considers cross-border transaction patterns

4. **Counterparty Risk Scoring**: Evaluates transaction partner history
   - Tracks pair-wise transaction counts (from → to)
   - Flags repeated transactions to same address: >5 (score: 40), >10 (score: 60), >20 (score: 80)
   - Considers counterparty's historical risk scores

5. **Behavioral Anomaly Detection**: Identifies deviations from normal patterns
   - Compares current behavior to address profile baseline
   - Detects first-time transactions (score: 50 for new accounts)
   - Identifies sudden changes in transaction patterns

**Risk Score Calculation:**

```
finalScore = (velocityScore × 30% + amountScore × 25% + frequencyScore × 20% + 
              networkScore × 15% + timeScore × 10%) / 100
```

Capped at 100, mapped to RiskLevel thresholds.

### RegulatorOracle Contract

**Primary Interface:**

```solidity
interface IRegulatorOracle {
    struct RegulatoryData {
        bool travelRuleRequired;
        uint256 travelRuleThreshold;
        bool sanctioned;
        string jurisdiction;
        string[] applicableRegulations;
    }
    
    struct SuspiciousActivityReport {
        bytes32 txHash;
        uint256 riskScore;
        uint256 timestamp;
        address reportedBy;
        bool reviewed;
        string regulatorNotes;
    }
    
    function getTravelRuleRequirements(address entity) external view returns (bool required, uint256 threshold);
    
    function isSanctioned(address entity) external view returns (bool);
    
    function getJurisdictionRequirements(address entity) external view returns (RegulatoryData memory);
    
    function reportSuspiciousActivity(bytes32 txHash, uint256 riskScore) external;
    
    function updateSanctionsList(address[] memory entities, bool sanctioned) external;
    
    event SanctionsListUpdated(uint256 entitiesCount, uint256 timestamp);
    event SARFiled(bytes32 indexed txHash, uint256 riskScore);
}
```

**Responsibilities:**
- Maintain OFAC sanctions list (mock implementation with manual updates)
- Provide FATF Travel Rule compliance data
- Store and manage Suspicious Activity Reports (SARs)
- Interface with authorized regulators for data updates
- Emit events for regulatory notifications

**Oracle Pattern:**
The contract implements a push-based oracle pattern where authorized data providers (regulators) push updates to the contract. For production deployment, this would integrate with Chainlink or similar oracle networks to pull real-time regulatory data.

### WhitelistManager Contract

**Primary Interface:**

```solidity
interface IWhitelistManager {
    enum VerificationLevel { NONE, BASIC, ENHANCED, INSTITUTIONAL }
    
    struct Entity {
        bool whitelisted;
        VerificationLevel level;
        uint256 verifiedAt;
        string jurisdiction;
        bytes32 kycHash;
    }
    
    function isWhitelisted(address entity) external view returns (bool);
    
    function getVerificationLevel(address entity) external view returns (VerificationLevel);
    
    function addToWhitelist(
        address entity,
        VerificationLevel level,
        string memory jurisdiction,
        bytes32 kycHash
    ) external;
    
    function removeFromWhitelist(address entity) external;
}
```

**Responsibilities:**
- Manage KYC/AML verified entity whitelist
- Track verification levels (BASIC, ENHANCED, INSTITUTIONAL)
- Store jurisdiction information for regulatory compliance
- Provide fast lookup for transaction assessment

## Data Models

### WalletProfile

```solidity
struct WalletProfile {
    bool frozen;                    // Wallet frozen status
    uint256 totalTransactions;      // Lifetime transaction count
    uint256 totalVolume;            // Lifetime transaction volume
    uint256 averageRiskScore;       // Rolling average risk score
    uint256 lastAssessmentTime;     // Timestamp of last assessment
    string freezeReason;            // Reason for freeze (if applicable)
    uint256 createdAt;              // Profile creation timestamp
}
```

### Transaction

```solidity
struct Transaction {
    address from;                   // Sender address
    address to;                     // Recipient address
    uint256 amount;                 // Transaction amount in wei
    bytes32 txHash;                 // Transaction hash for reference
    uint256 timestamp;              // Block timestamp
    uint256 riskScore;              // Calculated risk score (0-100)
    RiskLevel riskLevel;            // Categorized risk level
    Action action;                  // Action taken by system
    string notes;                   // Additional context/reason
}
```

### AddressProfile (RiskEngine)

```solidity
struct AddressProfile {
    uint256 totalTransactions;      // Total transactions from address
    uint256 totalVolume;            // Total volume transacted
    uint256 lastTransactionTime;    // Last transaction timestamp
    uint256 hourlyTransactionCount; // Transactions in current hour
    uint256 hourlyResetTime;        // Hour window reset timestamp
    uint256 averageRiskScore;       // Historical average risk score
}
```

### RegulatoryData

```solidity
struct RegulatoryData {
    bool travelRuleRequired;        // FATF Travel Rule applies
    uint256 travelRuleThreshold;    // Threshold amount for Travel Rule
    bool sanctioned;                // Entity on sanctions list
    string jurisdiction;            // Legal jurisdiction
    string[] applicableRegulations; // List of applicable regulations
}
```

### Storage Mappings

```solidity
// AutoComply.sol
mapping(address => WalletProfile) public walletProfiles;
mapping(bytes32 => Transaction) public transactionHistory;
address[] public authorizedRegulators;
mapping(address => bool) public hasRole; // Role-based access control

// RiskEngine.sol
mapping(address => AddressProfile) public addressProfiles;
mapping(address => mapping(address => uint256)) public pairTransactionCounts;

// RegulatorOracle.sol
mapping(address => bool) public sanctionsList;
mapping(bytes32 => SuspiciousActivityReport) public reports;

// WhitelistManager.sol
mapping(address => Entity) public entities;
mapping(string => address[]) public jurisdictionEntities;
```



## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

After reviewing all testable acceptance criteria, the following properties have been identified as providing unique validation value. Redundant properties have been consolidated to avoid duplicate testing.

### Core Transaction Assessment Properties

**Property 1: Transaction assessment completeness**
*For any* valid transaction parameters (from, to, amount, txHash), the AutoComply System should return both a RiskLevel and an Action
**Validates: Requirements 1.1**

**Property 2: Transaction assessment event emission**
*For any* transaction assessment, the system should emit a TransactionAssessed event containing the transaction hash, RiskLevel, and Action
**Validates: Requirements 1.3**

**Property 3: Transaction storage round-trip**
*For any* transaction assessed, querying the transactionHistory mapping with the transaction hash should return the complete Transaction record
**Validates: Requirements 1.4**

**Property 4: Wallet profile updates**
*For any* transaction assessed, both the sender and recipient WalletProfile records should have their totalTransactions count increased and lastAssessmentTime updated
**Validates: Requirements 1.5**

### Risk Engine Properties

**Property 5: Risk score bounds**
*For any* transaction parameters, the RiskEngine should return a risk score between 0 and 100 inclusive
**Validates: Requirements 2.6**

**Property 6: Amount threshold detection**
*For any* transaction where the amount exceeds 10x the sender's average transaction volume, the risk score should be at least 60
**Validates: Requirements 2.1**

**Property 7: Velocity detection**
*For any* address that submits more than 10 transactions within a 1-hour window, the risk score for subsequent transactions should be at least 75
**Validates: Requirements 2.2**

**Property 8: Geographic risk integration**
*For any* transaction where the RegulatorOracle indicates high-risk jurisdiction, the risk score should be increased compared to the same transaction in a low-risk jurisdiction
**Validates: Requirements 2.3**

**Property 9: Counterparty risk accumulation**
*For any* address pair (from, to) with more than 10 previous transactions, the risk score should be at least 60
**Validates: Requirements 2.4**

**Property 10: Behavioral anomaly detection for new accounts**
*For any* address with zero previous transactions, the risk score should be at least 50
**Validates: Requirements 2.5**

### Risk Level Classification Properties

**Property 11: Risk level mapping consistency**
*For any* risk score in range [0, 30], the system should classify as LOW and return ALLOW action; for [31, 70] as MEDIUM and FLAG; for [71, 90] as HIGH and BLOCK; for [91, 100] as CRITICAL and FREEZE_AND_REPORT
**Validates: Requirements 3.1, 3.2, 3.3, 3.4**

**Property 12: Critical risk automatic actions**
*For any* transaction classified as CRITICAL risk, the system should invoke both freezeWallet for the sender and reportToRegulator
**Validates: Requirements 3.5, 5.5**

### Wallet Freeze Properties

**Property 13: Wallet freeze state persistence**
*For any* wallet address and reason string, invoking freezeWallet should set the frozen flag to true in the WalletProfile
**Validates: Requirements 4.1**

**Property 14: Wallet freeze event emission**
*For any* successful wallet freeze operation, the system should emit a WalletFrozen event containing the wallet address and reason
**Validates: Requirements 4.2**

**Property 15: Frozen wallet override**
*For any* wallet marked as frozen, all transactions involving that wallet (as sender or recipient) should be classified as CRITICAL risk regardless of other risk factors
**Validates: Requirements 4.4**

**Property 16: Freeze authorization enforcement**
*For any* address without Admin role, invoking freezeWallet should revert the transaction
**Validates: Requirements 4.5**

### Regulatory Reporting Properties

**Property 17: Regulator alert event emission**
*For any* authorized regulator, invoking reportToRegulator should emit a RegulatorAlert event containing the regulator address and transaction hash
**Validates: Requirements 5.1**

**Property 18: Regulator authorization check**
*For any* address not in the authorizedRegulators list, invoking reportToRegulator should return false without emitting an event
**Validates: Requirements 5.2**

### Risk Model Update Properties

**Property 19: Risk model update authorization**
*For any* address without Admin role, invoking updateRiskModel should revert the transaction
**Validates: Requirements 6.1**

**Property 20: Risk model update application**
*For any* valid risk model parameters, after updateRiskModel is invoked by an Admin, subsequent risk calculations should use the new parameters
**Validates: Requirements 6.2**

**Property 21: Risk model time-lock**
*For any* risk model update, the new model should not take effect until the time-lock period has elapsed
**Validates: Requirements 6.5**

### Oracle Properties

**Property 22: Travel rule data retrieval**
*For any* address, querying the RegulatorOracle for travel rule requirements should return a boolean and threshold value
**Validates: Requirements 7.1**

**Property 23: Sanctions list lookup**
*For any* address, querying the RegulatorOracle for sanctions status should return a boolean indicating whether the address is sanctioned
**Validates: Requirements 7.2**

**Property 24: Jurisdiction requirements retrieval**
*For any* address, querying the RegulatorOracle for jurisdiction requirements should return RegulatoryData including jurisdiction string and applicable regulations
**Validates: Requirements 7.3**

**Property 25: Oracle update authorization**
*For any* address without Regulator role, attempting to update oracle data should revert the transaction
**Validates: Requirements 7.4**

### Role-Based Access Control Properties

**Property 26: Admin role permissions**
*For any* administrative function (freezeWallet, updateRiskModel, emergency shutdown), addresses with Admin role should be able to execute successfully
**Validates: Requirements 8.2**

**Property 27: Regulator role permissions**
*For any* regulatory function (reportToRegulator, update oracle data), addresses with Regulator role should be able to execute successfully
**Validates: Requirements 8.3**

**Property 28: Monitor role permissions**
*For any* read-only query function, addresses with Monitor role should be able to retrieve data successfully
**Validates: Requirements 8.4**

**Property 29: Unauthorized access rejection**
*For any* restricted function, addresses without the appropriate role should have their transaction reverted
**Validates: Requirements 8.5**

### Emergency Shutdown Properties

**Property 30: Emergency shutdown activation**
*For any* Admin address, invoking emergency shutdown should set the system to paused state
**Validates: Requirements 9.1**

**Property 31: Paused state transaction blocking**
*For any* transaction assessment while the system is paused, the system should return BLOCK action
**Validates: Requirements 9.2**

**Property 32: Paused state query allowance**
*For any* read-only query function, the system should return data successfully even when paused
**Validates: Requirements 9.3**

**Property 33: Emergency shutdown round-trip**
*For any* system state, invoking emergency shutdown followed by resume should restore normal transaction assessment functionality
**Validates: Requirements 9.4**

**Property 34: Emergency shutdown event emission**
*For any* emergency shutdown activation, the system should emit an EmergencyShutdown event with timestamp and reason
**Validates: Requirements 9.5**

### Audit Trail Properties

**Property 35: State change event emission**
*For any* state-changing operation (transaction assessment, wallet freeze, report generation), the system should emit an appropriate event with indexed parameters
**Validates: Requirements 10.1**

**Property 36: Transaction record completeness**
*For any* assessed transaction, the stored Transaction record should contain all required fields: from, to, amount, txHash, timestamp, riskScore, riskLevel, action
**Validates: Requirements 10.2**

**Property 37: Freeze history tracking**
*For any* wallet freeze or unfreeze operation, the system should store the operation with timestamp and reason in the wallet's history
**Validates: Requirements 10.3**

**Property 38: Report metadata storage**
*For any* regulatory report generated, the system should store the report metadata including txHash, riskScore, timestamp, and reportedBy address
**Validates: Requirements 10.4**

### Upgradeability Properties

**Property 39: Upgrade data preservation**
*For any* contract upgrade, all existing WalletProfile and Transaction data should remain accessible and unchanged after the upgrade
**Validates: Requirements 12.2**

**Property 40: Upgrade time-lock enforcement**
*For any* proposed contract upgrade, the upgrade should not become active until the time-lock period has elapsed
**Validates: Requirements 12.3**

**Property 41: Upgrade event emission**
*For any* contract upgrade execution, the system should emit a ContractUpgraded event with version information
**Validates: Requirements 12.4**

## Error Handling

### Input Validation

**Invalid Transaction Parameters:**
- Zero addresses (address(0)) for from or to parameters → Revert with "Invalid address"
- Zero amount → Revert with "Amount must be greater than zero"
- Empty transaction hash → Revert with "Invalid transaction hash"

**Invalid Wallet Operations:**
- Attempting to freeze address(0) → Revert with "Cannot freeze zero address"
- Attempting to freeze already frozen wallet → Revert with "Wallet already frozen"
- Empty freeze reason → Revert with "Freeze reason required"

**Invalid Risk Model Updates:**
- Model parameters that would cause division by zero → Revert with "Invalid model parameters"
- Weight values exceeding 100 or below 0 → Revert with "Weight must be between 0 and 100"

### Authorization Errors

**Role-Based Access Control:**
- Unauthorized freeze attempt → Revert with "Caller does not have Admin role"
- Unauthorized risk model update → Revert with "Caller does not have Admin role"
- Unauthorized oracle update → Revert with "Caller does not have Regulator role"
- Unauthorized emergency shutdown → Revert with "Caller does not have Admin role"

### State Errors

**System State Violations:**
- Transaction assessment during paused state → Return (CRITICAL, BLOCK) without reverting
- Query operations during paused state → Execute normally (read-only operations allowed)
- Attempting to resume when not paused → Revert with "System is not paused"
- Attempting to pause when already paused → Revert with "System is already paused"

### Oracle Errors

**External Data Failures:**
- Oracle unavailable or timeout → Use cached data with warning flag
- Malformed oracle response → Default to conservative risk assessment (increase risk score by 20)
- Sanctions list update with empty array → Revert with "Cannot update with empty list"

### Overflow/Underflow Protection

**Arithmetic Safety:**
- All arithmetic operations use Solidity 0.8+ built-in overflow protection
- Risk score calculations capped at 100 (no overflow possible)
- Transaction counts use uint256 (practically unlimited)
- Time calculations checked for block.timestamp overflow (not possible until year 2106)

### Gas Limit Considerations

**Large Data Operations:**
- Batch operations limited to 100 items per transaction to prevent gas limit issues
- Regulator notification loops limited to 10 authorized regulators maximum
- Historical data queries paginated with maximum 100 records per call

### Recovery Mechanisms

**Emergency Procedures:**
- Emergency shutdown immediately halts all transaction assessments
- Admin can manually unfreeze wallets in case of false positives
- Risk model can be rolled back to previous version via updateRiskModel
- Oracle data can be manually corrected by authorized regulators

## Testing Strategy

### Unit Testing

The system will use **Hardhat** with **Chai** assertions for unit testing Solidity smart contracts. Unit tests will focus on:

**Specific Examples:**
- Transaction assessment with known risk scores (e.g., 25 → LOW/ALLOW, 50 → MEDIUM/FLAG)
- Wallet freeze and unfreeze operations with specific addresses
- Role assignment and permission checks for specific accounts
- Emergency shutdown and resume with specific state transitions

**Edge Cases:**
- Empty or zero-value inputs (address(0), amount = 0)
- Boundary values for risk score thresholds (exactly 30, 31, 70, 71, 90, 91, 100)
- First transaction for new addresses (no historical data)
- Maximum values (uint256 max for amounts, very large transaction counts)

**Error Conditions:**
- Unauthorized access attempts from non-privileged accounts
- Invalid parameter combinations
- State violations (e.g., operations during paused state)
- Oracle failures and timeout scenarios

**Integration Points:**
- AutoComply ↔ RiskEngine interaction
- AutoComply ↔ RegulatorOracle interaction
- AutoComply ↔ WhitelistManager interaction
- Event emission verification across contract boundaries

Unit tests will be co-located with contracts in the `tests/` directory using the `.test.js` suffix.

### Property-Based Testing

The system will use **fast-check** (JavaScript property-based testing library) integrated with Hardhat for property-based testing. This approach complements unit tests by verifying universal properties across randomly generated inputs.

**Property-Based Testing Configuration:**
- Library: fast-check (npm package: fast-check)
- Minimum iterations per property: 100 runs
- Integration: fast-check assertions within Hardhat test files
- Tagging format: Each property test must include a comment: `// Feature: autocomply-compliance-system, Property X: [property description]`

**Property Test Implementation Guidelines:**
- Each correctness property from the design document must be implemented as a single property-based test
- Tests should generate random but valid inputs (addresses, amounts, transaction sequences)
- Smart generators should constrain inputs to valid ranges (e.g., risk scores 0-100, non-zero addresses)
- Properties should verify invariants, round-trip consistency, and behavioral rules
- Failed property tests should provide minimal counterexamples for debugging

**Example Property Test Structure:**
```javascript
const fc = require('fast-check');

describe('Property-Based Tests', () => {
  it('Property 1: Transaction assessment completeness', async () => {
    // Feature: autocomply-compliance-system, Property 1: Transaction assessment completeness
    await fc.assert(
      fc.asyncProperty(
        fc.address(), // from
        fc.address(), // to
        fc.bigUint(), // amount
        fc.bytes32(), // txHash
        async (from, to, amount, txHash) => {
          const result = await autoComply.assessTransaction(from, to, amount, txHash);
          expect(result.riskLevel).to.be.oneOf([0, 1, 2, 3]); // LOW, MEDIUM, HIGH, CRITICAL
          expect(result.action).to.be.oneOf([0, 1, 2, 3]); // ALLOW, FLAG, BLOCK, FREEZE_AND_REPORT
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

**Property Test Coverage:**
- All 41 correctness properties must have corresponding property-based tests
- Properties testing invariants (e.g., risk score bounds) are high priority
- Properties testing round-trip consistency (e.g., storage/retrieval) verify data integrity
- Properties testing role-based access control ensure security guarantees
- Properties testing state transitions verify system behavior correctness

**Test Execution:**
- Property tests run alongside unit tests via `npx hardhat test`
- Failed properties provide counterexamples for reproduction
- Shrinking algorithm minimizes failing inputs for easier debugging
- Test results logged with property numbers for traceability to design document

### Testing Workflow

1. **Implementation-First Development**: Implement features before writing tests
2. **Unit Test Creation**: Write unit tests for specific examples and edge cases
3. **Property Test Creation**: Write property-based tests for universal properties
4. **Test Execution**: Run all tests to verify correctness
5. **Debugging**: Use counterexamples from failed property tests to identify bugs
6. **Iteration**: Fix bugs and re-run tests until all pass

### Test Organization

```
tests/
├── AutoComply.test.js           # Unit tests for AutoComply contract
├── RiskEngine.test.js           # Unit tests for RiskEngine contract
├── RegulatorOracle.test.js      # Unit tests for RegulatorOracle contract
├── WhitelistManager.test.js     # Unit tests for WhitelistManager contract
├── properties/
│   ├── assessment.properties.js  # Property tests for transaction assessment
│   ├── risk.properties.js        # Property tests for risk engine
│   ├── freeze.properties.js      # Property tests for wallet freezing
│   ├── reporting.properties.js   # Property tests for regulatory reporting
│   ├── rbac.properties.js        # Property tests for role-based access control
│   └── upgrade.properties.js     # Property tests for upgradeability
└── integration/
    └── end-to-end.test.js       # Integration tests for complete workflows
```

### Success Criteria

- All unit tests pass (100% of specific examples and edge cases)
- All property-based tests pass with 100 iterations each (4,100 total property test runs)
- Code coverage > 90% for all smart contracts
- Gas profiling shows transaction assessment < 500,000 gas
- No critical or high severity issues from Slither static analysis

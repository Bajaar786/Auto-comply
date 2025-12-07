// Auto-Comply Dashboard
let provider, signer, autoComply;
let transactions = [];
let stats = { total: 0, approved: 0, blocked: 0, flagged: 0 };

// Contract ABIs (simplified for demo)
const AUTO_COMPLY_ABI = [
    "function assessTransaction(address from, address to, uint256 amount) external returns (bool approved, uint256 txId)",
    "function getTransaction(uint256 txId) external view returns (tuple(address from, address to, uint256 amount, uint256 timestamp, uint256 riskScore, uint8 status, string reason))",
    "function getStats() external view returns (uint256 total, uint256 blocked, uint256 flagged, uint256 blockRate)",
    "event TransactionAssessed(uint256 indexed txId, address indexed from, address indexed to, uint256 amount, uint256 riskScore, uint8 status)"
];

// Initialize
async function init() {
    try {
        // Check if MetaMask is installed
        if (typeof window.ethereum !== 'undefined') {
            provider = new ethers.providers.Web3Provider(window.ethereum);
            await provider.send("eth_requestAccounts", []);
            signer = provider.getSigner();
            
            // Load contract addresses
            const response = await fetch('addresses.json');
            const addresses = await response.json();
            
            autoComply = new ethers.Contract(addresses.autoComply, AUTO_COMPLY_ABI, signer);
            
            updateConnectionStatus(true);
            await loadStats();
            setupEventListeners();
            
            console.log("✅ Connected to Auto-Comply");
        } else {
            console.log("⚠️ Running in demo mode (MetaMask not detected)");
            updateConnectionStatus(false);
            enableDemoMode();
        }
    } catch (error) {
        console.error("Initialization error:", error);
        enableDemoMode();
    }
}

function updateConnectionStatus(connected) {
    const statusEl = document.getElementById('connectionStatus');
    if (connected) {
        statusEl.classList.add('connected');
        statusEl.querySelector('span:last-child').textContent = 'Connected to Qubic';
    } else {
        statusEl.classList.remove('connected');
        statusEl.querySelector('span:last-child').textContent = 'Demo Mode';
    }
}

async function loadStats() {
    try {
        const result = await autoComply.getStats();
        stats = {
            total: result.total.toNumber(),
            blocked: result.blocked.toNumber(),
            flagged: result.flagged.toNumber(),
            approved: result.total.toNumber() - result.blocked.toNumber() - result.flagged.toNumber()
        };
        updateStatsDisplay();
    } catch (error) {
        console.error("Error loading stats:", error);
    }
}

function updateStatsDisplay() {
    document.getElementById('totalTx').textContent = stats.total;
    document.getElementById('approvedTx').textContent = stats.approved;
    document.getElementById('blockedTx').textContent = stats.blocked;
    document.getElementById('flaggedTx').textContent = stats.flagged;
}

function setupEventListeners() {
    document.getElementById('txForm').addEventListener('submit', handleTransactionSubmit);
    
    // Listen for blockchain events
    if (autoComply) {
        autoComply.on("TransactionAssessed", (txId, from, to, amount, riskScore, status) => {
            console.log("New transaction assessed:", txId.toString());
            loadStats();
        });
    }
}

async function handleTransactionSubmit(e) {
    e.preventDefault();
    
    const fromAddress = document.getElementById('fromAddress').value;
    const toAddress = document.getElementById('toAddress').value;
    const amount = document.getElementById('amount').value;
    
    const startTime = Date.now();
    
    try {
        if (autoComply) {
            // Real blockchain transaction
            const tx = await autoComply.assessTransaction(
                fromAddress,
                toAddress,
                ethers.utils.parseEther(amount)
            );
            
            const receipt = await tx.wait();
            const assessmentTime = Date.now() - startTime;
            
            const event = receipt.events.find(e => e.event === 'TransactionAssessed');
            const txId = event.args.txId.toNumber();
            const riskScore = event.args.riskScore.toNumber();
            const status = event.args.status;
            
            displayResult({
                txId,
                from: fromAddress,
                to: toAddress,
                amount,
                riskScore,
                status,
                assessmentTime
            });
            
            await loadStats();
        } else {
            // Demo mode
            simulateAssessment(fromAddress, toAddress, amount, startTime);
        }
    } catch (error) {
        console.error("Transaction error:", error);
        alert("Error assessing transaction: " + error.message);
    }
}

function simulateAssessment(from, to, amount, startTime) {
    // Simulate risk calculation
    let riskScore = 20;
    
    // Large amount increases risk
    if (parseFloat(amount) > 100) riskScore += 40;
    else if (parseFloat(amount) > 50) riskScore += 25;
    
    // Random factors
    riskScore += Math.floor(Math.random() * 20);
    
    // Determine status
    let status;
    if (riskScore >= 75) status = 2; // BLOCKED
    else if (riskScore >= 50) status = 3; // FLAGGED
    else status = 1; // APPROVED
    
    const assessmentTime = Date.now() - startTime + Math.random() * 500;
    
    displayResult({
        txId: stats.total,
        from,
        to,
        amount,
        riskScore,
        status,
        assessmentTime
    });
    
    // Update stats
    stats.total++;
    if (status === 1) stats.approved++;
    else if (status === 2) stats.blocked++;
    else if (status === 3) stats.flagged++;
    
    updateStatsDisplay();
}

function displayResult(result) {
    const resultBox = document.getElementById('assessmentResult');
    const resultContent = document.getElementById('resultContent');
    
    const statusText = ['PENDING', 'APPROVED', 'BLOCKED', 'FLAGGED'][result.status];
    const statusClass = ['', 'approved', 'blocked', 'flagged'][result.status];
    
    resultContent.innerHTML = `
        <div class="result-item">
            <span class="result-label">Transaction ID:</span>
            <span class="result-value">#${result.txId}</span>
        </div>
        <div class="result-item">
            <span class="result-label">Status:</span>
            <span class="status-badge status-${statusClass}">${statusText}</span>
        </div>
        <div class="result-item">
            <span class="result-label">Risk Score:</span>
            <span class="result-value">${result.riskScore}/100</span>
        </div>
        <div class="result-item">
            <span class="result-label">Assessment Time:</span>
            <span class="result-value">${result.assessmentTime.toFixed(0)}ms</span>
        </div>
        <div class="result-item">
            <span class="result-label">Amount:</span>
            <span class="result-value">${result.amount} ETH</span>
        </div>
    `;
    
    resultBox.style.display = 'block';
    
    // Add to transaction list
    addTransactionToList(result, statusText, statusClass);
    
    // Update performance metrics
    document.getElementById('assessmentTime').textContent = `${result.assessmentTime.toFixed(0)}ms`;
}

function addTransactionToList(result, statusText, statusClass) {
    const listEl = document.getElementById('transactionList');
    
    // Remove empty state
    const emptyState = listEl.querySelector('.empty-state');
    if (emptyState) emptyState.remove();
    
    const txItem = document.createElement('div');
    txItem.className = `transaction-item ${statusClass}`;
    txItem.innerHTML = `
        <div class="tx-header">
            <span class="tx-id">TX #${result.txId}</span>
            <span class="status-badge status-${statusClass}">${statusText}</span>
        </div>
        <div class="tx-details">
            <div>From: ${result.from.substring(0, 10)}...</div>
            <div>To: ${result.to.substring(0, 10)}...</div>
            <div>Amount: ${result.amount} ETH | Risk: ${result.riskScore}/100</div>
        </div>
    `;
    
    listEl.insertBefore(txItem, listEl.firstChild);
    
    // Keep only last 10 transactions
    while (listEl.children.length > 10) {
        listEl.removeChild(listEl.lastChild);
    }
}

function enableDemoMode() {
    console.log("🎮 Demo mode enabled");
    updateConnectionStatus(false);
    setupEventListeners();
    
    // Populate with sample addresses
    document.getElementById('fromAddress').value = '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb';
    document.getElementById('toAddress').value = '0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed';
    document.getElementById('amount').value = '1.5';
}

// Initialize on page load
window.addEventListener('load', init);

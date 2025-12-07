# 🚀 Qubic Testnet Deployment Guide

## Quick Start (TL;DR)

```bash
# 1. Install dependencies
npm install

# 2. Setup environment
cp .env.example .env
# Edit .env and add your PRIVATE_KEY

# 3. Deploy to Qubic testnet
npm run deploy

# 4. Verify contracts
npm run verify

# 5. Setup Nostromo
npm run nostromo:setup
```

That's it! Your contracts are live on Qubic testnet.

---

## Detailed Setup

### Step 1: Install Dependencies

```bash
npm install
```

This installs:
- Hardhat (Ethereum development environment)
- Ethers.js (Blockchain interaction library)
- Hardhat plugins (Waffle, Etherscan)
- Dotenv (Environment variables)
- Axios (HTTP requests for Nostromo)

### Step 2: Get Qubic Testnet Tokens

1. **Create a wallet** (if you don't have one):
   - Use MetaMask, Trust Wallet, or any EVM-compatible wallet
   - Export your private key (keep it secure!)

2. **Get testnet tokens:**
   - Visit Qubic Faucet: `https://faucet.qubic-testnet.org`
   - Enter your wallet address
   - Request tokens (usually 1-10 test tokens)
   - Wait for confirmation (~30 seconds)

3. **Verify balance:**
   ```bash
   # Check your balance on explorer
   https://explorer.qubic-testnet.org/address/YOUR_ADDRESS
   ```

### Step 3: Configure Environment

1. **Copy environment template:**
   ```bash
   cp .env.example .env
   ```

2. **Edit .env file:**
   ```bash
   # Open .env in your editor
   notepad .env  # Windows
   nano .env     # Linux/Mac
   ```

3. **Add your private key:**
   ```env
   PRIVATE_KEY=your_private_key_here_without_0x_prefix
   ```

   **⚠️ IMPORTANT:**
   - Remove the `0x` prefix from your private key
   - Never commit .env to git
   - Keep your private key secure

4. **Optional: Customize RPC URL**
   ```env
   QUBIC_RPC_URL=https://rpc.qubic-testnet.org
   QUBIC_CHAIN_ID=9000
   ```

### Step 4: Deploy Contracts

```bash
npm run deploy
```

**What happens:**
1. Compiles all Solidity contracts
2. Connects to Qubic testnet
3. Deploys 4 contracts in order:
   - RiskEngine (ML-based risk scoring)
   - WhitelistManager (KYC/AML verification)
   - RegulatorOracle (Sanctions and reporting)
   - AutoComply (Main compliance engine)
4. Sets up demo data (whitelisted user, sanctioned address)
5. Saves deployment info to:
   - `deployments/qubic-testnet-{timestamp}.json`
   - `frontend/addresses.json`
   - `nostromo/project.json`

**Expected output:**
```
🚀 Deploying Auto-Comply System to Qubic Testnet...
============================================================
📡 Network: qubic-testnet (Chain ID: 9000)
👤 Deployer: 0x1234...5678
💰 Balance: 10.0 ETH
============================================================

📊 Deploying RiskEngine...
✅ RiskEngine deployed to: 0xABCD...1234
   Transaction: 0x9876...5432

👥 Deploying WhitelistManager...
✅ WhitelistManager deployed to: 0xEFGH...5678
   Transaction: 0x8765...4321

🏛️  Deploying RegulatorOracle...
✅ RegulatorOracle deployed to: 0xIJKL...9012
   Transaction: 0x7654...3210

🛡️  Deploying AutoComply...
✅ AutoComply deployed to: 0xMNOP...3456
   Transaction: 0x6543...2109

🔧 Setting up demo data...
   ✅ User1 whitelisted
   ✅ Sanctioned address added

============================================================
🎉 DEPLOYMENT COMPLETE!
============================================================

📋 Contract Addresses:
   AutoComply:         0xMNOP...3456
   RiskEngine:         0xABCD...1234
   WhitelistManager:   0xEFGH...5678
   RegulatorOracle:    0xIJKL...9012

🔗 Explorer Links:
   AutoComply:        https://explorer.qubic-testnet.org/address/0xMNOP...3456
   ...

💡 Next Steps:
   1. Verify contracts: npm run verify
   2. Setup Nostromo: npm run nostromo:setup
   3. Test transactions: node scripts/test-tx.js
   4. Open dashboard: frontend/index.html

🎊 Your Auto-Comply system is live on Qubic!
```

**Deployment time:** ~2-5 minutes

### Step 5: Verify Contracts

```bash
npm run verify
```

**What happens:**
1. Reads latest deployment data
2. Submits source code to Qubic Explorer
3. Verifies each contract:
   - RiskEngine
   - WhitelistManager
   - RegulatorOracle
   - AutoComply (with constructor arguments)

**Expected output:**
```
🔍 Verifying Auto-Comply Contracts on Qubic Explorer...

📄 Using deployment: qubic-testnet-1234567890.json
📡 Network: qubic-testnet (Chain ID: 9000)

🔍 Verifying RiskEngine...
✅ RiskEngine verified

🔍 Verifying WhitelistManager...
✅ WhitelistManager verified

🔍 Verifying RegulatorOracle...
✅ RegulatorOracle verified

🔍 Verifying AutoComply...
✅ AutoComply verified

============================================================
🎉 VERIFICATION COMPLETE!
============================================================

🔗 View verified contracts:
   AutoComply:        https://explorer.qubic-testnet.org/address/0x...#code
   ...
```

**Verification time:** ~1-2 minutes

### Step 6: Setup Nostromo Integration

```bash
npm run nostromo:setup
```

**What happens:**
1. Reads deployment configuration
2. Creates Nostromo metadata files:
   - `nostromo/project.json` - Project configuration
   - `nostromo/metadata.json` - Detailed metadata
   - `nostromo/README.md` - Documentation
   - `nostromo/SUBMISSION_CHECKLIST.md` - Submission guide

**Expected output:**
```
🚀 Setting up Nostromo Launchpad Integration...

📋 Project Configuration:
   Name: Auto-Comply
   ID: autocomply
   Network: qubic-testnet (Chain ID: 9000)
   Main Contract: 0xMNOP...3456

✅ Metadata created: nostromo/metadata.json
✅ README created: nostromo/README.md
✅ Checklist created: nostromo/SUBMISSION_CHECKLIST.md

============================================================
🎉 NOSTROMO SETUP COMPLETE!
============================================================

📁 Files created in nostromo/ directory:
   • project.json - Project configuration
   • metadata.json - Detailed metadata
   • README.md - Project documentation
   • SUBMISSION_CHECKLIST.md - Submission guide

💡 Next Steps:
   1. Add logo.png (256x256) to nostromo/
   2. Add banner.png (1200x400) to nostromo/
   3. Update social media links in metadata.json
   4. Review SUBMISSION_CHECKLIST.md
   5. Submit to Nostromo Launchpad

🔗 Nostromo Launchpad:
   https://nostromo.io/submit
```

---

## Testing Your Deployment

### Test Transactions

```bash
node scripts/test-tx.js
```

This runs 4 test scenarios:
1. Normal transaction → Approved
2. Large transaction → Flagged
3. Rapid velocity → Risk increases
4. Sanctioned entity → Blocked

### Open Dashboard

```bash
# Windows
start frontend/index.html

# Mac
open frontend/index.html

# Linux
xdg-open frontend/index.html
```

The dashboard will connect to your deployed contracts on Qubic testnet.

---

## Nostromo Launchpad Submission

### Prepare Assets

1. **Create logo** (256x256 PNG):
   - Professional design
   - Transparent background
   - Save as `nostromo/logo.png`

2. **Create banner** (1200x400 PNG):
   - Eye-catching design
   - Include project name
   - Save as `nostromo/banner.png`

### Update Metadata

Edit `nostromo/metadata.json`:

```json
{
  "website": "https://your-actual-website.com",
  "github": "https://github.com/your-username/autocomply",
  "twitter": "https://twitter.com/your-handle",
  "telegram": "https://t.me/your-channel",
  "discord": "https://discord.gg/your-server"
}
```

### Submit to Nostromo

1. Visit: `https://nostromo.io/submit`
2. Connect your wallet (same one used for deployment)
3. Upload files:
   - `nostromo/project.json`
   - `nostromo/metadata.json`
   - `nostromo/logo.png`
   - `nostromo/banner.png`
4. Review and submit
5. Wait for approval (usually 24-48 hours)

---

## Troubleshooting

### "Insufficient funds" error

**Problem:** Not enough testnet tokens

**Solution:**
```bash
# Get more tokens from faucet
https://faucet.qubic-testnet.org
```

### "Network not found" error

**Problem:** Wrong network configuration

**Solution:**
```bash
# Check .env file
QUBIC_RPC_URL=https://rpc.qubic-testnet.org
QUBIC_CHAIN_ID=9000

# Or use default by removing these lines
```

### "Private key invalid" error

**Problem:** Wrong private key format

**Solution:**
```bash
# Remove 0x prefix from private key
# Wrong: PRIVATE_KEY=0x1234567890abcdef...
# Right: PRIVATE_KEY=1234567890abcdef...
```

### "Contract already deployed" error

**Problem:** Trying to deploy twice

**Solution:**
```bash
# This is actually fine! Your contracts are already deployed
# Check deployments/ directory for addresses
```

### "Verification failed" error

**Problem:** Explorer API issues

**Solution:**
```bash
# Wait a few minutes and try again
npm run verify

# Or verify manually on explorer
https://explorer.qubic-testnet.org
```

---

## Network Information

### Qubic Testnet

- **RPC URL:** `https://rpc.qubic-testnet.org`
- **Chain ID:** `9000`
- **Explorer:** `https://explorer.qubic-testnet.org`
- **Faucet:** `https://faucet.qubic-testnet.org`
- **Symbol:** `QUBIC`

### Qubic Mainnet (Future)

- **RPC URL:** `https://rpc.qubic.org`
- **Chain ID:** `9001`
- **Explorer:** `https://explorer.qubic.org`
- **Symbol:** `QUBIC`

---

## File Structure After Deployment

```
autocomply/
├── contracts/              # Solidity contracts
├── deployments/            # Deployment records
│   └── qubic-testnet-*.json
├── frontend/
│   └── addresses.json      # Contract addresses for UI
├── nostromo/               # Nostromo integration
│   ├── project.json
│   ├── metadata.json
│   ├── README.md
│   ├── SUBMISSION_CHECKLIST.md
│   ├── logo.png           # Add this
│   └── banner.png         # Add this
├── scripts/
│   ├── deploy-qubic.js    # Main deployment script
│   ├── verify.js          # Verification script
│   └── nostromo-setup.js  # Nostromo setup
├── .env                   # Your private key (DO NOT COMMIT)
└── hardhat.config.js      # Network configuration
```

---

## Security Best Practices

### Private Key Security

- ✅ Never commit .env to git
- ✅ Use different keys for testnet and mainnet
- ✅ Store mainnet keys in hardware wallet
- ✅ Rotate keys periodically
- ❌ Never share your private key
- ❌ Never paste private key in public channels

### Contract Security

- ✅ Test thoroughly on testnet first
- ✅ Get security audit before mainnet
- ✅ Use multi-sig for admin functions
- ✅ Implement emergency pause mechanism
- ✅ Monitor contract activity

---

## Support

### Documentation
- **README.md** - Project overview
- **QUICKSTART.md** - Quick setup guide
- **PRESENTATION.md** - Pitch guide
- **STATUS.md** - Current status

### Community
- **GitHub Issues:** Report bugs and request features
- **Telegram:** Join community discussions
- **Discord:** Get technical support

### Contact
- **Email:** support@autocomply.io
- **Twitter:** @autocomply
- **Website:** https://autocomply.io

---

## Next Steps After Deployment

1. ✅ **Test thoroughly** - Run all test scenarios
2. ✅ **Monitor contracts** - Watch for any issues
3. ✅ **Prepare for mainnet** - Get security audit
4. ✅ **Build community** - Announce on social media
5. ✅ **Partner with exchanges** - Start integration talks
6. ✅ **Iterate and improve** - Gather feedback

---

**🎉 Congratulations! Your Auto-Comply system is live on Qubic!**

**Ready to revolutionize blockchain compliance! 🚀**

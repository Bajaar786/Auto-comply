# 🎯 Quick Command Reference

## 🚀 Deployment Commands

```bash
# Deploy to Polygon Mumbai (Recommended)
npm run deploy

# Deploy to Arbitrum Sepolia
npm run deploy:arbitrum

# Deploy to Base Sepolia
npm run deploy:base

# Deploy locally (for testing)
npm run deploy:local
```

## 🧪 Testing Commands

```bash
# Run all tests
npm test

# Compile contracts
npm run compile

# Test deployed contracts
node scripts/test-tx.js
```

## 🔍 Verification Commands

```bash
# Verify contracts on explorer
npm run verify
```

## 🎨 Frontend Commands

```bash
# Serve frontend dashboard
npm run serve

# Open dashboard (Windows)
start frontend/index.html

# Open dashboard (Mac)
open frontend/index.html
```

## 📦 Setup Commands

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env

# Complete setup and deploy
npm run setup
```

## 🔗 Useful Links

### Polygon Mumbai
- **Faucet:** https://faucet.polygon.technology/
- **Explorer:** https://mumbai.polygonscan.com
- **RPC:** https://rpc-mumbai.maticvigil.com

### Arbitrum Sepolia
- **Faucet:** https://faucet.quicknode.com/arbitrum/sepolia
- **Explorer:** https://sepolia.arbiscan.io
- **RPC:** https://sepolia-rollup.arbitrum.io/rpc

### Base Sepolia
- **Faucet:** https://www.coinbase.com/faucets/base-ethereum-goerli-faucet
- **Explorer:** https://sepolia.basescan.org
- **RPC:** https://sepolia.base.org

## 📝 File Locations

```
.env                    # Your private key (DO NOT COMMIT)
deployments/            # Deployment records
frontend/addresses.json # Contract addresses for UI
nostromo/              # Nostromo integration files
```

## 🎯 Typical Workflow

```bash
# 1. Get testnet tokens from faucet
# 2. Setup environment
cp .env.example .env
# Edit .env and add PRIVATE_KEY

# 3. Deploy
npm run deploy

# 4. Test
node scripts/test-tx.js

# 5. Open dashboard
start frontend/index.html
```

## ⚡ One-Line Deploy

```bash
npm install && npm run deploy
```

(After setting up .env)

## 🆘 Troubleshooting Commands

```bash
# Clean and recompile
npx hardhat clean
npx hardhat compile

# Check network connection
curl https://rpc-mumbai.maticvigil.com

# View deployment logs
cat deployments/*.json
```

## 📚 Documentation

- **READY_TO_DEPLOY.md** - Start here!
- **DEPLOY_POLYGON.md** - Polygon guide
- **DEPLOYMENT_GUIDE.md** - Full guide
- **README.md** - Project overview

# 🚀 Deploy to Qubic Testnet NOW

## Super Simple 3-Step Process

### Step 1: Get Testnet Tokens (2 minutes)

1. Go to: **https://faucet.qubic-testnet.org**
2. Enter your wallet address
3. Click "Request Tokens"
4. Wait 30 seconds

### Step 2: Setup Environment (1 minute)

```bash
# Copy environment template
cp .env.example .env

# Edit .env and add your private key
notepad .env  # Windows
nano .env     # Mac/Linux
```

**In .env file, replace:**
```
PRIVATE_KEY=your_private_key_here
```

**With your actual private key (without 0x prefix):**
```
PRIVATE_KEY=1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
```

### Step 3: Deploy Everything (5 minutes)

```bash
npm run setup
```

**That's it!** This single command will:
- ✅ Install all dependencies
- ✅ Compile contracts
- ✅ Run tests
- ✅ Deploy to Qubic testnet
- ✅ Verify contracts
- ✅ Setup Nostromo integration

---

## Alternative: Manual Step-by-Step

If you prefer to run each step manually:

```bash
# 1. Install dependencies
npm install

# 2. Compile contracts
npm run compile

# 3. Run tests
npm test

# 4. Deploy to Qubic testnet
npm run deploy

# 5. Verify contracts
npm run verify

# 6. Setup Nostromo
npm run nostromo:setup
```

---

## After Deployment

### Test Your Contracts

```bash
node scripts/test-tx.js
```

### Open Dashboard

```bash
start frontend/index.html  # Windows
open frontend/index.html   # Mac
```

### Submit to Nostromo

1. Add `logo.png` (256x256) to `nostromo/` folder
2. Add `banner.png` (1200x400) to `nostromo/` folder
3. Visit: **https://nostromo.io/submit**
4. Upload files from `nostromo/` folder

---

## Troubleshooting

### "Insufficient funds"
→ Get more tokens from faucet: https://faucet.qubic-testnet.org

### "Invalid private key"
→ Remove `0x` prefix from your private key in .env

### "Network error"
→ Check your internet connection and try again

### "Already deployed"
→ That's fine! Check `deployments/` folder for addresses

---

## Quick Reference

### Commands
- `npm run setup` - Complete setup and deployment
- `npm run deploy` - Deploy to testnet
- `npm run verify` - Verify contracts
- `npm test` - Run tests
- `npm run nostromo:setup` - Setup Nostromo

### Files
- `.env` - Your private key (keep secret!)
- `deployments/` - Deployment records
- `frontend/addresses.json` - Contract addresses
- `nostromo/` - Nostromo integration files

### Links
- **Faucet:** https://faucet.qubic-testnet.org
- **Explorer:** https://explorer.qubic-testnet.org
- **Nostromo:** https://nostromo.io/submit

---

## Need Help?

Read the detailed guide: **DEPLOYMENT_GUIDE.md**

---

**🎉 You're 3 steps away from deploying to Qubic!**

**Let's go! 🚀**

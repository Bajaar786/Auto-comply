# ✅ Qubic Deployment Checklist

## Before You Start

- [ ] Node.js installed (v16 or higher)
- [ ] npm installed
- [ ] Git installed (optional)
- [ ] MetaMask or similar wallet
- [ ] Text editor (VS Code, Notepad++, etc.)

---

## Step 1: Get Testnet Tokens (5 minutes)

- [ ] Create/have an EVM wallet (MetaMask, Trust Wallet, etc.)
- [ ] Copy your wallet address
- [ ] Visit: https://faucet.qubic-testnet.org
- [ ] Paste your address and request tokens
- [ ] Wait for confirmation (~30 seconds)
- [ ] Verify balance on: https://explorer.qubic-testnet.org

**Expected:** 1-10 test QUBIC tokens

---

## Step 2: Setup Environment (2 minutes)

- [ ] Clone/download the project
- [ ] Open terminal in project directory
- [ ] Run: `cp .env.example .env`
- [ ] Open .env in text editor
- [ ] Export private key from your wallet
- [ ] Remove `0x` prefix from private key
- [ ] Paste private key in .env file
- [ ] Save .env file

**Example .env:**
```
PRIVATE_KEY=1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
```

⚠️ **IMPORTANT:** Never share or commit your private key!

---

## Step 3: Deploy (5-10 minutes)

### Option A: One Command (Easiest)

- [ ] Run: `npm run setup`
- [ ] Wait for completion
- [ ] Check for success messages

### Option B: Step by Step

- [ ] Run: `npm install`
- [ ] Run: `npm run compile`
- [ ] Run: `npm test`
- [ ] Run: `npm run deploy`
- [ ] Run: `npm run verify`
- [ ] Run: `npm run nostromo:setup`

**Expected output:**
```
🎉 DEPLOYMENT COMPLETE!
📋 Contract Addresses:
   AutoComply:         0x...
   RiskEngine:         0x...
   WhitelistManager:   0x...
   RegulatorOracle:    0x...
```

---

## Step 4: Verify Deployment (2 minutes)

- [ ] Check `deployments/` folder exists
- [ ] Check `frontend/addresses.json` exists
- [ ] Check `nostromo/` folder exists
- [ ] Open explorer link from deployment output
- [ ] Verify contracts are visible on explorer

**Explorer:** https://explorer.qubic-testnet.org

---

## Step 5: Test Deployment (3 minutes)

- [ ] Run: `node scripts/test-tx.js`
- [ ] Verify all 4 test scenarios pass:
  - [ ] Normal transaction → Approved
  - [ ] Large transaction → Flagged
  - [ ] Velocity attack → Risk increases
  - [ ] Sanctioned entity → Blocked

**Expected:** All tests complete successfully

---

## Step 6: Test Dashboard (2 minutes)

- [ ] Open: `frontend/index.html` in browser
- [ ] Check connection status (should show "Demo Mode" or "Connected")
- [ ] Enter test addresses
- [ ] Enter amount (try 1, 50, 150 ETH)
- [ ] Click "Assess Transaction"
- [ ] Verify results display correctly

**Expected:** Dashboard shows risk scores and transaction status

---

## Step 7: Nostromo Preparation (10 minutes)

- [ ] Create logo (256x256 PNG)
- [ ] Save as: `nostromo/logo.png`
- [ ] Create banner (1200x400 PNG)
- [ ] Save as: `nostromo/banner.png`
- [ ] Open: `nostromo/metadata.json`
- [ ] Update website URL
- [ ] Update GitHub URL
- [ ] Update Twitter handle
- [ ] Update Telegram link
- [ ] Update Discord link
- [ ] Save metadata.json

---

## Step 8: Nostromo Submission (5 minutes)

- [ ] Visit: https://nostromo.io/submit
- [ ] Connect wallet (same one used for deployment)
- [ ] Upload: `nostromo/project.json`
- [ ] Upload: `nostromo/metadata.json`
- [ ] Upload: `nostromo/logo.png`
- [ ] Upload: `nostromo/banner.png`
- [ ] Review submission
- [ ] Submit for approval
- [ ] Save submission confirmation

**Expected:** Submission confirmation and review timeline

---

## Troubleshooting

### Issue: "Insufficient funds"
- [ ] Check balance on explorer
- [ ] Get more tokens from faucet
- [ ] Wait for faucet cooldown (usually 24 hours)

### Issue: "Invalid private key"
- [ ] Check private key format in .env
- [ ] Remove `0x` prefix
- [ ] Ensure no spaces or quotes
- [ ] Try exporting key again from wallet

### Issue: "Network error"
- [ ] Check internet connection
- [ ] Verify RPC URL in .env
- [ ] Try again in a few minutes
- [ ] Check Qubic network status

### Issue: "Compilation failed"
- [ ] Run: `npm install`
- [ ] Run: `npx hardhat clean`
- [ ] Run: `npx hardhat compile`
- [ ] Check for error messages

### Issue: "Verification failed"
- [ ] Wait 2-3 minutes
- [ ] Run: `npm run verify` again
- [ ] Check explorer manually
- [ ] Verification is optional

---

## Success Criteria

Your deployment is successful when:

✅ All contracts deployed (4 contracts)
✅ Deployment files created in `deployments/`
✅ Frontend addresses.json updated
✅ Nostromo files generated
✅ Test transactions work
✅ Dashboard displays correctly
✅ No errors in console

---

## Files to Check

After successful deployment, these files should exist:

```
✅ .env (your private key)
✅ deployments/qubic-testnet-*.json
✅ frontend/addresses.json
✅ nostromo/project.json
✅ nostromo/metadata.json
✅ nostromo/README.md
✅ nostromo/SUBMISSION_CHECKLIST.md
```

---

## Next Steps After Deployment

### Immediate
- [ ] Announce on Twitter
- [ ] Share in Discord/Telegram
- [ ] Update project README
- [ ] Add to portfolio

### This Week
- [ ] Submit to Nostromo
- [ ] Create demo video
- [ ] Write blog post
- [ ] Reach out to potential users

### This Month
- [ ] Get security audit
- [ ] Build community
- [ ] Partner with exchanges
- [ ] Prepare for mainnet

---

## Important Links

### Qubic Network
- **Testnet RPC:** https://rpc.qubic-testnet.org
- **Explorer:** https://explorer.qubic-testnet.org
- **Faucet:** https://faucet.qubic-testnet.org

### Nostromo
- **Website:** https://nostromo.io
- **Submit:** https://nostromo.io/submit
- **Docs:** https://docs.nostromo.io

### Documentation
- **Quick Deploy:** DEPLOY_NOW.md
- **Full Guide:** DEPLOYMENT_GUIDE.md
- **Summary:** QUBIC_DEPLOYMENT_SUMMARY.md

---

## Time Estimate

- **Setup:** 10 minutes
- **Deployment:** 10 minutes
- **Testing:** 5 minutes
- **Nostromo Prep:** 15 minutes
- **Submission:** 5 minutes

**Total:** ~45 minutes

---

## Support

### Documentation
- Read: DEPLOYMENT_GUIDE.md
- Check: QUBIC_DEPLOYMENT_SUMMARY.md
- Review: README.md

### Community
- GitHub Issues
- Telegram
- Discord

### Contact
- Email: support@autocomply.io
- Twitter: @autocomply

---

## Final Check

Before considering deployment complete:

- [ ] All contracts deployed successfully
- [ ] Contracts verified on explorer
- [ ] Test transactions working
- [ ] Dashboard functional
- [ ] Nostromo files ready
- [ ] No errors in logs
- [ ] Contract addresses saved
- [ ] Backup of deployment data

---

**🎉 Congratulations! You're ready to deploy to Qubic!**

**Follow this checklist step by step and you'll be live in ~45 minutes!**

**Let's go! 🚀**

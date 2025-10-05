# ⚡ Quick Start Guide

Get your SSI system running in 5 minutes!

## 🎯 Step 1: Deploy Contract (2 minutes)

1. Open [Remix IDE](https://remix.ethereum.org)
2. Create `SSIRegistry.sol` → Copy from `contracts/SSIRegistry.sol`
3. Compile with Solidity 0.8.20+
4. Deploy to Sepolia (MetaMask → Injected Provider)
5. **Copy contract address** 📋

## 💻 Step 2: Setup Frontend (2 minutes)

```bash
# 1. Update contract address in src/App.js
const contractAddress = "YOUR_ADDRESS_HERE";

# 2. Install and run
npm install
npm start
```

## 🧪 Step 3: Test (1 minute)

### Quick Test Flow:
```
Account 1 (Issuer):
  → Register as Issuer
  → Create Schema: "Test Certificate"
  
Account 2 (Holder):
  → Register as Holder
  → Share address with Account 1

Account 1:
  → Issue credential to Account 2
  
Account 2:
  → View credential
  → Copy hash

Anyone:
  → Verify credential hash
  → ✅ Valid!
```

## 📋 What You Need

- ✅ MetaMask installed
- ✅ 3 MetaMask accounts
- ✅ 0.01 Sepolia ETH per account ([Get from faucet](https://sepoliafaucet.com/))

## 🎨 Pages Overview

| Page | Who | Purpose |
|------|-----|---------|
| 🏢 Issuer | Organizations | Issue & manage credentials |
| 👤 Holder | Individuals | Receive & share credentials |
| 🔍 Verify | Anyone | Verify credentials (no login!) |

## 🚨 Common First-Time Issues

**"Contract address not set"**
→ Update `contractAddress` in `src/App.js`

**"Insufficient funds"**
→ Get Sepolia ETH from faucet

**"Already registered"**
→ Use different MetaMask account

**"Schema does not exist"**
→ Schema name must match EXACTLY

## 📞 Full Documentation

- Detailed deployment: `DEPLOYMENT_GUIDE.md`
- Complete features: `README.md`
- Contract code: `contracts/SSIRegistry.sol`

## ✅ Success Checklist

- [ ] Contract deployed on Sepolia
- [ ] Contract address updated in App.js
- [ ] App running on localhost:3000
- [ ] Issuer registered successfully
- [ ] Schema created
- [ ] Holder registered
- [ ] Credential issued
- [ ] Credential verified

**All checked? You're ready to go! 🚀**

---

Need help? Check `DEPLOYMENT_GUIDE.md` for detailed troubleshooting!


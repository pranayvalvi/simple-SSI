# 🚀 Deployment Guide - Remix IDE

Complete step-by-step guide to deploy and test your Enhanced SSI System using Remix IDE.

## 📋 Prerequisites

1. **MetaMask Wallet** installed in your browser
2. **Sepolia Testnet ETH** (get from [Sepolia Faucet](https://sepoliafaucet.com/))
3. **At least 3 MetaMask accounts** for testing (Issuer, Holder, Verifier)

## 🔧 Part 1: Deploy Smart Contract on Remix

### Step 1: Open Remix IDE

1. Go to [https://remix.ethereum.org](https://remix.ethereum.org)
2. You'll see the Remix IDE interface with a file explorer on the left

### Step 2: Create Contract File

1. In the File Explorer (left sidebar), click the "+" icon or right-click
2. Create a new file: `SSIRegistry.sol`
3. Copy the entire content from `contracts/SSIRegistry.sol` in your project
4. Paste it into the Remix editor

### Step 3: Compile the Contract

1. Click on the **"Solidity Compiler"** icon (3rd icon on the left sidebar)
2. Select compiler version: **`0.8.20` or higher**
3. Enable **"Auto compile"** (optional but recommended)
4. Click **"Compile SSIRegistry.sol"** button
5. ✅ You should see a green checkmark if compilation succeeds

**Troubleshooting:**
- If you see errors, ensure you copied the entire contract
- Check that the compiler version is 0.8.20 or higher

### Step 4: Connect MetaMask

1. Open MetaMask extension
2. Switch to **Sepolia Test Network**
3. Make sure you have Sepolia ETH (minimum 0.01 ETH recommended)
4. If you need testnet ETH:
   - Go to [Sepolia Faucet](https://sepoliafaucet.com/)
   - Or [Alchemy Sepolia Faucet](https://sepoliafaucet.com/)
   - Or [Infura Sepolia Faucet](https://www.infura.io/faucet/sepolia)

### Step 5: Deploy the Contract

1. Click on **"Deploy & Run Transactions"** icon (4th icon on left sidebar)
2. Select **Environment**: `Injected Provider - MetaMask`
3. Confirm MetaMask connection when prompted
4. Verify **Account** shows your MetaMask address
5. Verify **Network** shows "Sepolia (11155111) network"
6. Find **"SSIRegistry"** in the contract dropdown
7. Click **"Deploy"** button (orange button)
8. **Confirm transaction** in MetaMask popup
9. Wait for transaction to be mined (10-30 seconds)

### Step 6: Copy Contract Address

1. After deployment, look in **"Deployed Contracts"** section (bottom of right panel)
2. You'll see `SSIREGISTRY AT 0x...`
3. **Click the copy icon** next to the address
4. **Save this address** - you'll need it for the frontend!

Example: `0x1234567890abcdef1234567890abcdef12345678`

### Step 7: Verify Deployment (Optional but Recommended)

1. Click on your deployed contract in "Deployed Contracts" section
2. It will expand showing all contract functions
3. Try calling a read function like `getDID`:
   - Enter your MetaMask address
   - Click "call"
   - Should return `exists: false` (since no DID registered yet)

## 💻 Part 2: Setup Frontend

### Step 1: Update Contract Address

1. Open your project in VS Code (or your editor)
2. Navigate to `src/App.js`
3. Find this line (around line 19):
   ```javascript
   const contractAddress = "0x0000000000000000000000000000000000000000";
   ```
4. Replace it with your deployed contract address:
   ```javascript
   const contractAddress = "0x1234567890abcdef1234567890abcdef12345678";
   ```
5. **Save the file**

### Step 2: Install Dependencies

Open terminal in your project directory:

```bash
npm install
```

### Step 3: Start the Application

```bash
npm start
```

The application will open at [http://localhost:3000](http://localhost:3000)

## 🧪 Part 3: Test the Complete System

### Test Scenario: University Issues Degree to Student

#### **Account Setup**

1. **Account 1 (Issuer)**: University
2. **Account 2 (Holder)**: Student
3. **Account 3 (Verifier)**: Employer

### **Step 1: Register Issuer (University)**

1. Connect MetaMask with **Account 1**
2. Open the app at http://localhost:3000
3. Click **"Connect Wallet"** in navbar
4. Navigate to **"🏢 Issuer"** page
5. On **"1. Register DID"** tab:
   ```
   Public Key: university-public-key-123
   DID Document: (leave empty for auto-generation)
   ```
6. Click **"Register as Issuer"**
7. Confirm transaction in MetaMask
8. Wait for confirmation (green success message)
9. ✅ You should see "✓ Registered as Issuer" badge

### **Step 2: Create Schema (University)**

1. Still on Issuer page with Account 1
2. Click **"2. Create Schemas"** tab
3. Fill in:
   ```
   Schema Name: University Degree
   Description: Official degree certification for university graduates
   ```
4. Click **"Register Schema"**
5. Confirm transaction
6. ✅ Schema created successfully

### **Step 3: Register Holder (Student)**

1. **Switch MetaMask to Account 2**
2. The app will automatically reconnect
3. Navigate to **"👤 Holder"** page
4. Fill in registration:
   ```
   Public Key: student-public-key-456
   DID Document: (leave empty)
   ```
5. Click **"Register as Holder"**
6. Confirm transaction
7. ✅ You should see "✓ Registered as Holder"
8. **Copy your DID address** (your MetaMask address)

### **Step 4: Issue Credential (University to Student)**

1. **Switch back to Account 1** (University)
2. Send the **Account 2 address** to Account 1 (in real scenario)
3. Navigate to **"🏢 Issuer"** page
4. Click **"3. Issue Credentials"** tab
5. Fill in the form:
   ```
   Holder Address: [paste Account 2 address]
   Schema Name: University Degree
   Credential Data:
   {
     "name": "John Doe",
     "degree": "Bachelor of Science",
     "major": "Computer Science",
     "university": "Massachusetts Institute of Technology",
     "graduationYear": 2024,
     "gpa": 3.85,
     "honors": "Summa Cum Laude"
   }
   Expiry (Days): 0 (never expires) or set to 1825 (5 years)
   ```
6. Click **"Issue Credential"**
7. Confirm transaction
8. ✅ Credential issued!
9. Note the **credential hash** shown

### **Step 5: View Credential (Student)**

1. **Switch to Account 2** (Student)
2. Navigate to **"👤 Holder"** page
3. Click **"🔄 Refresh"** button
4. You should see your credential card:
   - Shows credential type: "University Degree"
   - Status: "✓ Valid"
   - Issued by: [Account 1 address]
   - Issuance date
5. Click **"📤 Share"** button
6. **Copy the credential hash**
7. This hash can be shared with verifiers

### **Step 6: Verify Credential (Employer)**

1. **Switch to Account 3** (or any account - verification is public!)
2. Navigate to **"🔍 Verify"** page
3. **Method 1 - Using Hash:**
   - Paste the credential hash from Step 5
   - Click **"Verify Credential"**
4. **Method 2 - Using Data:**
   - Paste the same JSON data used in Step 4
   - Click **"Generate Hash"**
   - Then click **"Verify Credential"**
5. Review verification results:
   - ✅ Credential Valid
   - Credential Type: "University Degree"
   - Description shown
   - Issuer address (University)
   - Holder address (Student)
   - Issuance date
   - Expiration date
6. ✅ Verification successful!

### **Step 7: Test Revocation (Optional)**

1. **Switch back to Account 1** (Issuer)
2. Navigate to **"🏢 Issuer"** → **"4. Manage Issued"**
3. Find the credential you issued
4. Click **"Revoke Credential"**
5. Confirm the action
6. **Switch to Account 2** (Holder)
7. Refresh credentials
8. Credential now shows "❌ Revoked"
9. **Switch to Account 3** (Verifier)
10. Verify the credential hash again
11. Now shows "Credential Revoked" ❌

## ✅ Verification Checklist

After deployment, verify these work:

- [ ] Contract deploys successfully on Remix
- [ ] Contract address copied and updated in App.js
- [ ] Frontend starts without errors
- [ ] Wallet connects successfully
- [ ] Issuer can register DID
- [ ] Issuer can create schemas
- [ ] Holder can register DID
- [ ] Issuer can issue credentials to holder
- [ ] Holder can view credentials
- [ ] Anyone can verify credentials
- [ ] Issuer can revoke credentials
- [ ] Revoked credentials show as invalid
- [ ] Export credential feature works
- [ ] Share credential modal works

## 🐛 Common Issues & Solutions

### Issue 1: "User denied transaction"
**Solution**: Click "Confirm" in MetaMask popup. Rejection is normal if you cancelled.

### Issue 2: "Insufficient funds"
**Solution**: Get more Sepolia ETH from faucet. Need ~0.01 ETH for all operations.

### Issue 3: "Contract address not set"
**Solution**: Update `contractAddress` in `src/App.js` with your deployed address.

### Issue 4: "Already registered"
**Solution**: Each address can only register once. Use a different MetaMask account.

### Issue 5: "Caller must be an Issuer"
**Solution**: Ensure your DID is registered with role "Issuer" (role 1).

### Issue 6: "Schema does not exist"
**Solution**: Schema name must EXACTLY match. Check spelling and capitalization.

### Issue 7: "MetaMask not connecting"
**Solution**:
- Refresh page
- Disconnect and reconnect wallet
- Check you're on Sepolia network

### Issue 8: Transaction pending forever
**Solution**:
- Check Sepolia testnet status
- Try increasing gas in MetaMask
- Wait 1-2 minutes (Sepolia can be slow)
- Check [Sepolia Etherscan](https://sepolia.etherscan.io/)

## 📊 Gas Cost Estimates (Sepolia)

| Operation | Estimated Gas | Approx. Cost (ETH) |
|-----------|--------------|-------------------|
| Deploy Contract | ~3,000,000 | 0.003 - 0.01 |
| Register DID | ~150,000 | 0.0002 - 0.001 |
| Register Schema | ~120,000 | 0.0002 - 0.001 |
| Issue Credential | ~180,000 | 0.0002 - 0.001 |
| Revoke Credential | ~50,000 | 0.00005 - 0.0003 |
| Verify Credential | ~60,000 | 0.00006 - 0.0003 |

**Total for full test**: ~0.005 - 0.02 Sepolia ETH

## 🎓 Additional Testing Ideas

1. **Multiple Schemas**: Create different credential types
2. **Expiration Testing**: Set short expiry (1 day) and test expired credentials
3. **Multiple Credentials**: Issue multiple credentials to same holder
4. **Role Switching**: Change DID role using `updateDIDRole`
5. **Batch Testing**: Issue credentials to multiple holders

## 📞 Need Help?

- Check browser console for detailed errors (F12)
- Verify transaction status on [Sepolia Etherscan](https://sepolia.etherscan.io/)
- Ensure contract functions are visible in Remix after deployment
- Test contract functions directly in Remix before using frontend

## 🎉 Success!

If all tests pass, you now have a fully functional SSI system with:
- ✅ Issuers who can create schemas and issue credentials
- ✅ Holders who can receive and manage credentials
- ✅ Verifiers who can check credential validity
- ✅ Full lifecycle management (issue, verify, revoke)
- ✅ Privacy-preserving design with on-chain hashes

**Your SSI system is ready to use!** 🚀


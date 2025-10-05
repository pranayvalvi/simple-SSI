# Enhanced SSI System - Self-Sovereign Identity

A comprehensive Self-Sovereign Identity (SSI) system with proper **Issuer**, **Holder**, and **Verifier** roles built with Solidity smart contracts and React frontend.

## 🌟 Key Features

### **Three Distinct Roles:**
- **🏢 Issuer**: Organizations that issue verifiable credentials
- **👤 Holder**: Individuals who receive and manage credentials
- **🔍 Verifier**: Anyone who can verify credential authenticity

### **Core Functionality:**
- ✅ Role-based DID registration (Issuer, Holder, Verifier)
- ✅ Schema creation and management (Issuer only)
- ✅ Credential issuance with expiration support
- ✅ Credential verification with detailed status
- ✅ Credential revocation by issuers
- ✅ Holder credential wallet and management
- ✅ Export and share credentials
- ✅ Privacy-preserving (only hashes on-chain)

## 🚀 Quick Start

### 1. Deploy Smart Contract (Remix IDE)

1. Open [Remix IDE](https://remix.ethereum.org)
2. Create a new file `SSIRegistry.sol`
3. Copy and paste the contract code from `contracts/SSIRegistry.sol`
4. **Compile:**
   - Select Solidity Compiler (Ctrl+S)
   - Choose compiler version `0.8.20+`
   - Click "Compile SSIRegistry.sol"
5. **Deploy:**
   - Go to "Deploy & Run Transactions"
   - Select Environment: "Injected Provider - MetaMask"
   - Connect to **Sepolia Testnet** in MetaMask
   - Click "Deploy"
   - Confirm transaction in MetaMask
6. **Copy the deployed contract address** from Remix console

### 2. Setup Frontend

1. **Update Contract Address:**
   ```bash
   # Open src/App.js
   # Update line with contract address:
   const contractAddress = "YOUR_DEPLOYED_CONTRACT_ADDRESS_HERE";
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Start the Application:**
   ```bash
   npm start
   ```

4. **Access the App:**
   - Open [http://localhost:3000](http://localhost:3000)
   - Connect MetaMask to Sepolia testnet
   - Get Sepolia ETH from [faucet](https://sepoliafaucet.com/)

## 📋 Usage Workflows

### **As an Issuer (e.g., University, Company)**

1. **Register DID**
   - Navigate to "🏢 Issuer" page
   - Register your DID with role "Issuer"
   - Provide public key and optional DID document

2. **Create Schemas**
   - Go to "Create Schemas" tab
   - Define credential types (e.g., "University Degree", "Employment Certificate")
   - Add descriptions

3. **Issue Credentials**
   - Go to "Issue Credentials" tab
   - Enter holder's wallet address
   - Select schema
   - Enter credential data (JSON format)
   - Set expiration (optional)
   - Issue credential

4. **Manage Issued Credentials**
   - View all credentials you've issued
   - Revoke credentials if needed
   - Track credential status

### **As a Holder (e.g., Student, Employee)**

1. **Register DID**
   - Navigate to "👤 Holder" page
   - Register your DID with role "Holder"
   - Provide public key

2. **Share Your Address**
   - Copy your DID address
   - Share with issuers to receive credentials

3. **Manage Credentials**
   - View all your credentials
   - See credential status (valid, expired, revoked)
   - Export credentials as JSON
   - Share credential hashes with verifiers

4. **Present Credentials**
   - Click "Share" on any credential
   - Copy credential hash
   - Provide to verifiers

### **As a Verifier (e.g., HR, Admissions Officer)**

1. **No Registration Required!**
   - Navigate to "🔍 Verify" page
   - Verification is public - no DID needed

2. **Verify Credentials**
   - **Method 1:** Enter credential hash directly
   - **Method 2:** Paste credential JSON data to generate hash
   - Click "Verify Credential"

3. **Review Results**
   - See credential status (valid/revoked/expired)
   - View issuer and holder information
   - Check credential type and description
   - See issuance and expiration dates

## 🏗️ Architecture

### **Smart Contract (Solidity)**
```
SSIRegistry.sol
├── DID Management
│   ├── registerDID(publicKey, didDocument, role)
│   ├── updateDIDRole(newRole)
│   └── getDID(owner)
├── Schema Management (Issuer Only)
│   ├── registerSchema(schemaHash, name, description)
│   └── getSchema(schemaHash)
├── Credential Issuance (Issuer Only)
│   ├── issueCredential(holder, schemaHash, credentialHash, expiresAt)
│   └── revokeCredential(credentialHash)
└── Verification (Public)
    ├── verifyCredential(credentialHash)
    ├── getCredential(credentialHash)
    ├── getHolderCredentials(holder)
    └── getIssuerCredentials(issuer)
```

### **Frontend (React)**
```
src/
├── App.js              # Main application with role detection
├── contractABI.js      # Enhanced contract ABI
├── components/
│   ├── Issuer.js       # Issuer dashboard (4 tabs)
│   ├── Holder.js       # Holder wallet and management
│   ├── Verify.js       # Public verification interface
│   ├── Navbar.js       # Role-based navigation
│   ├── Home.js         # Landing page
│   └── About.js        # Documentation
└── App.css             # Complete styling
```

## 🔐 Security Features

- **Access Control**: Role-based permissions enforced on-chain
- **Privacy**: Only credential hashes stored on blockchain
- **Tamper-Proof**: Cryptographic verification using Keccak256
- **Revocation**: Issuers can revoke compromised credentials
- **Expiration**: Time-based credential validity
- **Event Logging**: All actions emit blockchain events

## 🎯 Role Permissions Matrix

| Action | Issuer | Holder | Verifier | Public |
|--------|:------:|:------:|:--------:|:------:|
| Register DID | ✅ | ✅ | ✅ | ❌ |
| Create Schema | ✅ | ❌ | ❌ | ❌ |
| Issue Credential | ✅ | ❌ | ❌ | ❌ |
| Revoke Credential | ✅ | ❌ | ❌ | ❌ |
| View Own Credentials | ✅ | ✅ | ❌ | ❌ |
| Verify Credentials | ✅ | ✅ | ✅ | ✅ |
| Export Credentials | ❌ | ✅ | ❌ | ❌ |

## 📊 Data Structure

### **Credential Example**
```json
{
  "name": "John Doe",
  "degree": "Bachelor of Science",
  "major": "Computer Science",
  "university": "MIT",
  "graduationYear": 2024,
  "gpa": 3.8
}
```

### **Schema Example**
```json
{
  "name": "University Degree",
  "description": "Official university degree certification for graduates",
  "fields": ["name", "degree", "major", "university", "graduationYear"]
}
```

## 🔧 Technical Stack

- **Blockchain**: Ethereum Sepolia Testnet
- **Smart Contract**: Solidity ^0.8.20
- **Frontend**: React 18.2.0
- **Web3**: Ethers.js 6.8.0
- **Wallet**: MetaMask
- **Development**: Remix IDE
- **Hashing**: Keccak256 (ethers.js)

## 📝 Contract Events

```solidity
event DIDRegistered(address indexed owner, Role role, string publicKey);
event DIDRoleUpdated(address indexed owner, Role oldRole, Role newRole);
event SchemaRegistered(bytes32 indexed schemaHash, address indexed issuer, string name);
event CredentialIssued(bytes32 indexed credentialHash, address indexed issuer, address indexed holder);
event CredentialRevoked(bytes32 indexed credentialHash, address indexed issuer, uint256 revokedAt);
event CredentialVerified(bytes32 indexed credentialHash, address indexed verifier, bool isValid);
```

## 🌐 Use Cases

### **Education**
- Universities issue digital diplomas
- Students manage their credentials
- Employers verify degrees instantly

### **Employment**
- Companies issue employment certificates
- Employees share verified work history
- Background checks without contacting previous employers

### **Healthcare**
- Medical boards issue professional licenses
- Healthcare providers manage certifications
- Patients verify doctor credentials

### **Government**
- Issue digital IDs and licenses
- Citizens control their identity
- Service providers verify credentials

## 🛠️ Development

### **Testing the System**

1. **Create Three MetaMask Accounts:**
   - Account 1: Issuer (e.g., University)
   - Account 2: Holder (e.g., Student)
   - Account 3: Verifier (anyone)

2. **Test Workflow:**
   ```
   1. Account 1 → Register as Issuer
   2. Account 1 → Create Schema ("Degree")
   3. Account 2 → Register as Holder
   4. Account 2 → Share address with Account 1
   5. Account 1 → Issue credential to Account 2
   6. Account 2 → View and share credential hash
   7. Account 3 → Verify credential (no registration needed)
   ```

### **Debugging**

- Check browser console for errors
- Verify MetaMask is on Sepolia testnet
- Ensure sufficient Sepolia ETH for gas
- Check contract address is correctly set
- Verify transactions on [Sepolia Etherscan](https://sepolia.etherscan.io/)

## 🎨 UI Features

- **Modern Dark Theme**: Professional gradient design
- **Responsive Layout**: Works on desktop and mobile
- **Real-time Updates**: Automatic credential list refresh
- **Status Indicators**: Visual feedback for all actions
- **Role Badges**: Clear role identification
- **Export Functionality**: Download credentials as JSON
- **Modal Dialogs**: Smooth sharing interface
- **Copy to Clipboard**: Easy credential hash sharing

## 📄 License

MIT License - Feel free to use and modify

## 🤝 Contributing

This is an educational project demonstrating SSI concepts. Contributions welcome!

## ⚠️ Important Notes

- **Testnet Only**: This system is designed for Sepolia testnet
- **Educational Purpose**: Not audited for production use
- **Gas Costs**: Keep some Sepolia ETH for transactions
- **Privacy**: Credential data should be stored off-chain by holders
- **Backup**: Export and backup your credentials regularly

## 📚 Learn More

- [W3C DID Specification](https://www.w3.org/TR/did-core/)
- [Verifiable Credentials](https://www.w3.org/TR/vc-data-model/)
- [Ethereum Documentation](https://ethereum.org/en/developers/docs/)
- [Solidity Documentation](https://docs.soliditylang.org/)

---

**Built with ❤️ for decentralized identity**

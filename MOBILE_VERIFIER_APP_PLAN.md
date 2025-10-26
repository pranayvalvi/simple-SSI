# 📱 Mobile Credential Verifier App - Development Plan

## 🎯 Project Overview
A standalone mobile application that allows users to scan QR codes or manually enter credential hashes to verify credentials on the SSI blockchain network.

**Key Features:**
- QR Code Scanner for credential verification
- Manual hash input
- Real-time blockchain verification
- Clean, modern UI
- Works without requiring wallet connection
- Offline viewing of previously verified credentials

---

## 🛠️ Technology Stack

### Frontend Framework Options:
1. **React Native** (Recommended)
   - Pros: Cross-platform (iOS/Android), large community, reusable code
   - Cons: Native modules needed for camera
   
2. **Flutter**
   - Pros: Excellent performance, single codebase
   - Cons: Different language learning curve

3. **Ionic/React**
   - Pros: Web technologies, capacitor plugins
   - Cons: Less native feel

**Recommendation:** React Native + Expo (for easy QR scanning)

### Required Libraries:
- `expo-camera` or `react-native-qrcode-scanner` - QR code scanning
- `ethers.js` or `web3.js` - Blockchain interaction
- `@react-navigation/native` - Navigation
- `AsyncStorage` - Local credential storage
- `expo-linear-gradient` - UI gradients
- `axios` - HTTP requests

---

## 📁 Project Structure

```
mobile-verifier-app/
├── src/
│   ├── screens/
│   │   ├── HomeScreen.js
│   │   ├── ScannerScreen.js
│   │   ├── ManualInputScreen.js
│   │   ├── VerifyScreen.js
│   │   ├── HistoryScreen.js
│   │   └── DetailScreen.js
│   ├── components/
│   │   ├── QRScanner.js
│   │   ├── HashInput.js
│   │   ├── CredentialCard.js
│   │   ├── StatusBadge.js
│   │   └── LoadingIndicator.js
│   ├── services/
│   │   ├── blockchainService.js
│   │   ├── credentialService.js
│   │   └── storageService.js
│   ├── utils/
│   │   ├── helpers.js
│   │   ├── validation.js
│   │   └── formatters.js
│   ├── styles/
│   │   ├── colors.js
│   │   └── typography.js
│   └── config/
│       └── blockchainConfig.js
├── App.js
├── package.json
└── README.md
```

---

## 🎨 App Screens Design

### 1. **Home Screen** (Main Landing)
```
┌─────────────────────────┐
│   🔍 Verifier App       │
│                         │
│   Welcome!              │
│   Verify credentials    │
│   from anywhere         │
│                         │
│   ┌─────────────────┐   │
│   │  📷 Scan QR Code │   │
│   └─────────────────┘   │
│                         │
│   ┌─────────────────┐   │
│   │  ✏️ Enter Hash   │   │
│   └─────────────────┘   │
│                         │
│   ┌─────────────────┐   │
│   │  📋 View History│   │
│   └─────────────────┘   │
│                         │
└─────────────────────────┘
```

### 2. **Scanner Screen**
```
┌─────────────────────────┐
│  [Back]  📷 Scan QR     │
├─────────────────────────┤
│                         │
│      Camera View        │
│    ┌─────────────┐     │
│    │             │     │
│    │   📷        │     │
│    │             │     │
│    │   +---+     │     │
│    │   |   |     │     │
│    │   +---+     │     │
│    │             │     │
│    └─────────────┘     │
│                         │
│  Position QR code      │
│  in the frame          │
│                         │
└─────────────────────────┘
```

### 3. **Manual Input Screen**
```
┌─────────────────────────┐
│  [Back]  ✏️ Enter Hash  │
├─────────────────────────┤
│                         │
│  Credential Hash        │
│  ┌───────────────────┐ │
│  │ 0x123abc...xyz    │ │
│  └───────────────────┘ │
│                         │
│  ┌─────────────────┐   │
│  │  🔍 Verify       │   │
│  └─────────────────┘   │
│                         │
│  Supported formats:     │
│  • QR Code Link        │
│  • Full Hash           │
│                         │
└─────────────────────────┘
```

### 4. **Verification Result Screen**
```
┌─────────────────────────┐
│  [Back]  [Share]        │
├─────────────────────────┤
│                         │
│     ✅ VALID            │
│                         │
│  ┌───────────────────┐ │
│  │ 🎓 Academic       │ │
│  │ Credentials       │ │
│  │                    │ │
│  │ Student: John Doe │ │
│  │ Degree: MSc       │ │
│  │ University: MIT   │ │
│  │                    │ │
│  │ Issued: 2024-01-01│ │
│  │ Status: Valid ✓   │ │
│  └───────────────────┘ │
│                         │
└─────────────────────────┘
```

### 5. **History Screen**
```
┌─────────────────────────┐
│  [Back]  📋 History     │
├─────────────────────────┤
│                         │
│  ┌───────────────────┐ │
│  │ ✅ John Doe      │ │
│  │ Academic Credential│ │
│  │ Verified 2h ago   │ │
│  └───────────────────┘ │
│                         │
│  ┌───────────────────┐ │
│  │ ✅ Jane Smith    │ │
│  │ Professional Cert│ │
│  │ Verified 1d ago   │ │
│  └───────────────────┘ │
│                         │
└─────────────────────────┘
```

---

## 💻 Core Functionality Implementation Plan

### 1. **Blockchain Service** (`blockchainService.js`)
```javascript
// Pseudo-code structure

class BlockchainService {
  constructor() {
    // Connect to Sepolia or Mumbai testnet
    this.provider = new ethers.JsonRpcProvider(RPC_URL);
    this.contractAddress = '0x...'; // Your deployed contract
    this.contractABI = [...];
  }

  async verifyCredential(hash) {
    // Call verifyCredential on contract
    // Returns: { isValid, issuer, holder, issuedAt, expiresAt, isRevoked }
  }

  async getCredential(hash) {
    // Get full credential details
    // Returns: { exists, holder, issuer, issuedAt, expiresAt, ... }
  }

  async getSchema(schemaHash) {
    // Get schema information
    // Returns: { name, description }
  }
}
```

### 2. **QR Scanner Component** (`QRScanner.js`)
```javascript
// Pseudo-code

import { Camera } from 'expo-camera';
import { BarCodeScanner } from 'expo-barcode-scanner';

function QRScanner({ onScan }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanning, setScanning] = useState(true);

  const handleBarCodeScanned = ({ data }) => {
    if (scanning) {
      setScanning(false);
      // Extract hash from URL or direct QR data
      const hash = extractHashFromQR(data);
      onScan(hash);
    }
  };

  // Camera UI with overlay frame
  return (
    <Camera
      onBarCodeScanned={scanning ? handleBarCodeScanned : undefined}
    />
  );
}
```

### 3. **Main Verification Logic**
```javascript
// verifyCredential function flow

async function verifyCredential(hash) {
  1. Extract hash from QR code URL or use direct hash
  2. Call blockchainService.verifyCredential(hash)
  3. Get schema information
  4. Check if IPFS CID exists, retrieve full data
  5. Validate W3C format if present
  6. Display result to user
  7. Save to local history
}
```

---

## 🔗 Integration with Current Project

### API Endpoints Needed (Add to existing backend):
```javascript
// In backend/server.js

app.get('/api/verify/:hash', async (req, res) => {
  // Verify credential on blockchain
  // Return: { isValid, credential, schema }
});

app.get('/api/credential/:hash', async (req, res) => {
  // Get full credential details
});

app.get('/api/schema/:schemaHash', async (req, res) => {
  // Get schema info
});
```

### OR Direct Blockchain Connection:
The mobile app can connect directly to the blockchain using:
- Infura Alchemy public RPC endpoints
- The deployed contract address
- No backend needed!

---

## 📊 Data Flow

```
User Opens App
    ↓
Choose: Scan QR or Manual Input
    ↓
If QR: Camera reads QR → Extract hash from URL
If Manual: User types hash
    ↓
Send hash to blockchain via RPC
    ↓
Contract returns verification result
    ↓
Display result to user
    ↓
Save to AsyncStorage (local history)
```

---

## 🎨 UI/UX Design Principles

### Color Scheme:
- Primary: Cyan (#61dafb) - Match web app
- Success: Green (#4ade80)
- Error: Red (#ef4444)
- Background: Dark navy (#0f0f23)
- Cards: Dark gray (#282c34)

### Typography:
- Headings: Bold, 18-24px
- Body: Regular, 14-16px
- Monospace: For hashes (13px)

### Components:
- Card-based UI with shadows
- Gradient buttons
- Animated status badges
- Loading spinners during verification
- Toast notifications for feedback

---

## 📦 Development Steps

### Phase 1: Setup (Week 1)
1. Create React Native project with Expo
2. Install dependencies
3. Setup project structure
4. Configure blockchain connection
5. Create basic navigation

### Phase 2: Core Features (Week 2-3)
1. Implement QR scanner
2. Add manual hash input
3. Connect to blockchain
4. Implement verification logic
5. Create result display screen

### Phase 3: Polish (Week 4)
1. Add history functionality
2. Implement local storage
3. Add share functionality
4. Improve UI/UX
5. Add animations

### Phase 4: Testing (Week 5)
1. Test on iOS device
2. Test on Android device
3. Test QR code scanning
4. Test with various credential types
5. Bug fixes

---

## 🔧 Configuration Files Needed

### `config/blockchainConfig.js`
```javascript
export const CONFIG = {
  RPC_URL: 'https://sepolia.infura.io/v3/YOUR_KEY',
  CONTRACT_ADDRESS: '0x...',
  CHAIN_ID: 11155111, // Sepolia
  NETWORK_NAME: 'sepolia'
};
```

### `services/blockchainService.js`
```javascript
import { ethers } from 'ethers';
import { CONTRACT_ABI } from '../contracts/SSIRegistry_v3_Advanced.json';
import { CONFIG } from '../config/blockchainConfig';

class BlockchainService {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(CONFIG.RPC_URL);
    this.contract = new ethers.Contract(
      CONFIG.CONTRACT_ADDRESS,
      CONTRACT_ABI,
      this.provider
    );
  }

  async verifyCredential(hash) {
    return await this.contract.verifyCredential(hash);
  }

  // ... other methods
}
```

---

## 📱 Deployment Plan

### iOS:
1. Create Apple Developer account
2. Build with Expo Build Service
3. Submit to App Store
4. Beta test with TestFlight

### Android:
1. Create Google Play Developer account
2. Build APK or AAB
3. Upload to Play Store
4. Beta test with Play Console

---

## 💡 Key Features to Implement

1. **Offline Mode**: Cache verified credentials locally
2. **Share Credential**: Share verification link with others
3. **Export as PDF**: Generate PDF certificate
4. **Dark Theme**: Already dark, but allow customization
5. **Search History**: Filter and search past verifications
6. **Batch Verification**: Scan multiple credentials at once
7. **History Sync**: (Optional) Cloud sync across devices

---

## 🚀 Quick Start Commands

```bash
# Create new React Native project
npx create-expo-app mobile-verifier

# Install dependencies
npm install ethers expo-camera expo-barcode-scanner @react-navigation/native

# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android

# Build for production
eas build --platform ios
eas build --platform android
```

---

## 📝 Notes

- **No Wallet Needed**: Mobile app only reads from blockchain
- **Public RPC**: Use public Infura/Alchemy endpoints
- **IPFS Support**: Load full credential data from IPFS if available
- **Offline Storage**: Use AsyncStorage for history
- **QR Format**: Use format like `https://yourdomain.com/verify?hash=0x...`

---

## 🎯 Success Metrics

- Fast verification (< 3 seconds)
- High QR scan accuracy (> 95%)
- Smooth UI/UX
- Works offline for cached credentials
- No crashes or bugs
- Good user ratings (4.5+)

---

## 📚 Useful Resources

- [Expo Camera Docs](https://docs.expo.dev/versions/latest/sdk/camera/)
- [Ethers.js Docs](https://docs.ethers.io/)
- [React Navigation](https://reactnavigation.org/)
- [Your Contract ABI](contracts/SSIRegistry_v3_Advanced.sol)

---

This plan provides a complete roadmap for building the mobile credential verifier app separately from your main project!


# SSI (Self-Sovereign Identity) System - How It Works

## Complete System Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           SSI SYSTEM ARCHITECTURE                               |
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   ISSUER        │    │    HOLDER       │    │   VERIFIER      │
│ (Organization)  │    │   (Individual)  │    │   (Anyone)      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           BLOCKCHAIN LAYER                                      |
│                    (Ethereum Smart Contract)                                    |
│                                                                                 │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐                  |
│  │   DID Registry  │  │ Schema Registry │  │Credential Store │                  |
│  │                 │  │                 │  │                 │                  |
│  │ • Issuer DID    │  │ • University    │  │ • Credential    │                  |
│  │ • Holder DID    │  │   Degree        │  │   Hash          │                  |
│  │ • Verifier DID  │  │ • Professional  │  │ • Issuer        │                  |
│  │ • Roles         │  │   Cert          │  │ • Holder        │                  |
│  │ • Public Keys   │  │ • Employment    │  │ • Status        │                  |
│  └─────────────────┘  └─────────────────┘  └─────────────────┘                  |
└─────────────────────────────────────────────────────────────────────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                        IPFS STORAGE LAYER                                       │
│                    (Decentralized Storage)                                      │
│                                                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────────┐|
│  │                    Full Credential Data                                     |│
│  │                                                                             ││
│  │  {                                                                          ││
│  │    "@context": "https://www.w3.org/2018/credentials/v1",                    │|
│  │    "type": ["VerifiableCredential", "UniversityDegreeCredential"],          ││
│  │    "issuer": "did:eth:0x123...",                                            ||
│  │    "credentialSubject": {                                                   ||
│  │      "id": "did:eth:0x456...",                                              ||
│  │      "studentName": "John Doe",                                             ||
│  │      "degree": "Bachelor of Science",                                       ||
│  │      "university": "MIT",                                                   ||
│  │      "graduationDate": "2024-05-15"                                         ||
│  │    }                                                                        │|
│  │  }                                                                          │|
│  └─────────────────────────────────────────────────────────────────────────────┘|
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Step-by-Step Process Flow

### 1. INITIAL SETUP PHASE
```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                                SETUP PHASE                                      │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   ISSUER    │    │   HOLDER    │    │  VERIFIER   │
│             │    │             │    │             │
│ 1. Connect  │    │ 1. Connect  │    │ 1. Connect  │
│    MetaMask │    │    MetaMask │    │    MetaMask │
│             │    │             │    │             │
│ 2. Register │    │ 2. Register │    │ 2. No       │
│    DID      │    │    DID      │    │    Registration│
│    (Role=1) │    │    (Role=2) │    │    Needed   │
│             │    │             │    │             │
│ 3. Create   │    │ 3. Receive  │    │ 3. Verify   │
│    Schemas  │    │    Address  │    │    Credentials│
└─────────────┘    └─────────────┘    └─────────────┘
```

### 2. CREDENTIAL ISSUANCE FLOW
```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           CREDENTIAL ISSUANCE                                   │
└─────────────────────────────────────────────────────────────────────────────────┘

ISSUER SIDE:                    BLOCKCHAIN:                    HOLDER SIDE:
┌─────────────┐                 ┌─────────────┐                 ┌─────────────┐
│ 1. Select   │                 │             │                 │             │
│    Template │                 │             │                 │             │
│             │                 │             │                 │             │
│ 2. Fill     │                 │             │                 │             │
│    Form     │                 │             │                 │             │
│             │                 │             │                 │             │
│ 3. Enter    │                 │             │                 │             │
│    Holder   │                 │             │                 │             │
│    Address  │                 │             │                 │             │
│             │                 │             │                 │             │
│ 4. Generate │────────────────▶│ 5. Create   │                 │             │
│    W3C VC   │                 │    Hash     │                 │             │
│             │                 │             │                 │             │
│ 6. Store on │────────────────▶│ 7. Store    │                 │             │
│    IPFS     │                 │    Hash     │                 │             │
│             │                 │             │                 │             │
│ 8. Issue    │────────────────▶│ 9. Record  │────────────────▶│10. Receive  │
│    Credential│                │    on      │                 │    Credential│
│             │                │    Chain    │                 │             │
└─────────────┘                 └─────────────┘                 └─────────────┘
```

### 3. CREDENTIAL VERIFICATION FLOW
```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           CREDENTIAL VERIFICATION                               │
└─────────────────────────────────────────────────────────────────────────────────┘

VERIFIER SIDE:                   BLOCKCHAIN:                    IPFS:
┌─────────────┐                 ┌─────────────┐                 ┌─────────────┐
│ 1. Enter    │                 │             │                 │             │
│    Hash     │                 │             │                 │             │
│             │                 │             │                 │             │
│ 2. Verify   │────────────────▶│ 3. Check    │                 │             │
│    Request  │                 │    Hash     │                 │             │
│             │                 │             │                 │             │
│ 4. Receive  │◀───────────────│ 5. Return   │                 │             │
│    Status   │                 │    Status   │                 │             │
│             │                 │             │                 │             │
│ 6. Get      │────────────────▶│ 7. Return   │────────────────▶│ 8. Return   │
│    Full     │                 │    IPFS    │                 │    Full     │
│    Data     │                 │    CID      │                 │    Data     │
│             │                 │             │                 │             │
│ 9. Display  │◀───────────────│             │◀───────────────│10. Send     │
│    Results  │                 │             │                 │    Data     │
└─────────────┘                 └─────────────┘                 └─────────────┘
```

## Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              DATA FLOW                                          │
└─────────────────────────────────────────────────────────────────────────────────┘

ISSUER CREATES CREDENTIAL:
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Form     │───▶│   W3C VC    │───▶│   IPFS      │───▶│ Blockchain  │
│   Data     │    │   Format    │    │   Storage   │    │   Hash      │
│            │    │            │    │            │    │            │
│ • Name     │    │ • @context │    │ • Full     │    │ • 0xabc... │
│ • Degree   │    │ • type     │    │   Data     │    │ • Status    │
│ • University│    │ • issuer   │    │ • CID      │    │ • Timestamp │
│ • Date     │    │ • subject   │    │ • Metadata │    │ • Expiry   │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘

VERIFIER CHECKS CREDENTIAL:
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Hash     │───▶│ Blockchain  │───▶│   IPFS      │───▶│   Full      │
│   Input    │    │   Check     │    │   Retrieve  │    │   Data      │
│            │    │            │    │            │    │            │
│ • 0xabc... │    │ • Valid?   │    │ • CID      │    │ • All       │
│ • QR Code  │    │ • Revoked? │    │ • Gateway  │    │   Fields    │
│ • Link     │    │ • Expired? │    │ • JSON     │    │ • Verified  │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
```

## Security & Privacy Features

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                        SECURITY & PRIVACY                                        │
└─────────────────────────────────────────────────────────────────────────────────┘

PRIVACY LAYERS:
┌─────────────────────────────────────────────────────────────────────────────────┐
│  Layer 1: Blockchain (Public)                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │ • Only credential hashes (not actual data)                                 │ │
│  │ • DID addresses (pseudonymous)                                             │ │
│  │ • Timestamps and status                                                    │ │
│  │ • Schema information (public)                                              │ │
│  └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│  Layer 2: IPFS (Decentralized Storage)                                        │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │ • Full credential data                                                     │ │
│  │ • W3C compliant format                                                     │ │
│  │ • Accessible via CID                                                       │ │
│  │ • Can be encrypted (optional)                                             │ │
│  └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│  Layer 3: User Control                                                          │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │ • Selective disclosure                                                     │ │
│  │ • Credential sharing via QR/link                                           │ │
│  │ • Export/import capabilities                                               │ │
│  │ • Revocation control (for issuers)                                         │ │
│  └─────────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Key Benefits Illustrated

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              KEY BENEFITS                                       │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   PRIVACY   │    │   SECURITY  │    │   CONTROL   │    │   TRUST     │
│             │    │             │    │             │    │             │
│ • Only      │    │ • Blockchain│    │ • User owns │    │ • Cryptographic│
│   hashes    │    │   immutability│    │   data     │    │   proof     │
│   on-chain  │    │             │    │             │    │             │
│             │    │ • Digital    │    │ • Selective │    │ • Instant   │
│ • Full data │    │   signatures│    │   sharing   │    │   verification│
│   on IPFS   │    │             │    │             │    │             │
│             │    │ • Tamper    │    │ • Revocation│    │ • No third  │
│ • Selective │    │   proof     │    │   control   │    │   parties   │
│   disclosure│    │             │    │             │    │             │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
```

## Technology Stack

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                            TECHNOLOGY STACK                                     │
└─────────────────────────────────────────────────────────────────────────────────┘

FRONTEND:                        BACKEND:                        STORAGE:
┌─────────────┐                 ┌─────────────┐                 ┌─────────────┐
│ • React.js  │                 │ • Ethereum  │                 │ • IPFS      │
│ • MetaMask  │                 │ • Solidity  │                 │ • Pinata    │
│ • Web3.js   │                 │ • Smart     │                 │ • Decentralized│
│ • Ethers.js │                 │   Contracts │                 │             │
│ • QR Codes  │                 │ • EIP-712   │                 │ • CID      │
│ • Tailwind  │                 │   Signatures│                 │   Storage  │
└─────────────┘                 └─────────────┘                 └─────────────┘

STANDARDS:                       SECURITY:                       UX/UI:
┌─────────────┐                 ┌─────────────┐                 ┌─────────────┐
│ • W3C VC    │                 │ • ECDSA     │                 │ • Responsive│
│ • DID       │                 │   Signatures│                 │   Design    │
│ • Verifiable│                 │ • Keccak256 │                 │ • Intuitive │
│   Credentials│                 │   Hashing   │                 │   Interface │
│ • JSON-LD   │                 │ • Public    │                 │ • Error     │
│             │                 │   Key       │                 │   Handling  │
│ • EIP-712   │                 │   Cryptography│               │ • Loading   │
└─────────────┘                 └─────────────┘                 └─────────────┘
```

This diagram shows the complete SSI system architecture, data flow, security layers, and technology stack used in your project. The system follows a three-layer approach: blockchain for verification, IPFS for storage, and user control for privacy.

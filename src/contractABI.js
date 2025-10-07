// Enhanced SSI Registry Contract ABI
export const contractABI = [
  {
    "inputs": [
      {"internalType": "string", "name": "_publicKey", "type": "string"},
      {"internalType": "string", "name": "_didDocument", "type": "string"},
      {"internalType": "uint8", "name": "_role", "type": "uint8"}
    ],
    "name": "registerDID",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "uint8", "name": "_newRole", "type": "uint8"}],
    "name": "updateDIDRole",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address", "name": "_owner", "type": "address"}],
    "name": "getDID",
    "outputs": [
      {"internalType": "address", "name": "owner", "type": "address"},
      {"internalType": "string", "name": "publicKey", "type": "string"},
      {"internalType": "string", "name": "didDocument", "type": "string"},
      {"internalType": "uint8", "name": "role", "type": "uint8"},
      {"internalType": "uint256", "name": "registeredAt", "type": "uint256"},
      {"internalType": "bool", "name": "exists", "type": "bool"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "bytes32", "name": "_schemaHash", "type": "bytes32"},
      {"internalType": "string", "name": "_name", "type": "string"},
      {"internalType": "string", "name": "_description", "type": "string"}
    ],
    "name": "registerSchema",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "bytes32", "name": "_schemaHash", "type": "bytes32"}],
    "name": "getSchema",
    "outputs": [
      {"internalType": "string", "name": "name", "type": "string"},
      {"internalType": "string", "name": "description", "type": "string"},
      {"internalType": "address", "name": "issuer", "type": "address"},
      {"internalType": "uint256", "name": "createdAt", "type": "uint256"},
      {"internalType": "bool", "name": "exists", "type": "bool"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "_holder", "type": "address"},
      {"internalType": "bytes32", "name": "_schemaHash", "type": "bytes32"},
      {"internalType": "bytes32", "name": "_credentialHash", "type": "bytes32"},
      {"internalType": "uint256", "name": "_expiresAt", "type": "uint256"}
    ],
    "name": "issueCredential",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "bytes32", "name": "_credentialHash", "type": "bytes32"}],
    "name": "revokeCredential",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "bytes32", "name": "_credentialHash", "type": "bytes32"}],
    "name": "verifyCredential",
    "outputs": [
      {"internalType": "bool", "name": "isValid", "type": "bool"},
      {"internalType": "address", "name": "issuer", "type": "address"},
      {"internalType": "address", "name": "holder", "type": "address"},
      {"internalType": "uint256", "name": "issuedAt", "type": "uint256"},
      {"internalType": "uint256", "name": "expiresAt", "type": "uint256"},
      {"internalType": "bool", "name": "isRevoked", "type": "bool"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "bytes32", "name": "_credentialHash", "type": "bytes32"}],
    "name": "logVerification",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "bytes32", "name": "_credentialHash", "type": "bytes32"}],
    "name": "getCredential",
    "outputs": [
      {"internalType": "bytes32", "name": "schemaHash", "type": "bytes32"},
      {"internalType": "address", "name": "issuer", "type": "address"},
      {"internalType": "address", "name": "holder", "type": "address"},
      {"internalType": "uint256", "name": "issuedAt", "type": "uint256"},
      {"internalType": "uint256", "name": "expiresAt", "type": "uint256"},
      {"internalType": "bool", "name": "isRevoked", "type": "bool"},
      {"internalType": "uint256", "name": "revokedAt", "type": "uint256"},
      {"internalType": "bool", "name": "exists", "type": "bool"},
      {"internalType": "string", "name": "ipfsCID", "type": "string"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "_holder", "type": "address"},
      {"internalType": "bytes32", "name": "_schemaHash", "type": "bytes32"},
      {"internalType": "bytes32", "name": "_credentialHash", "type": "bytes32"},
      {"internalType": "uint256", "name": "_expiresAt", "type": "uint256"},
      {"internalType": "string", "name": "_ipfsCID", "type": "string"},
      {"internalType": "bytes", "name": "_signature", "type": "bytes"}
    ],
    "name": "issueCredentialWithIPFS",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "string", "name": "_ipfsCID", "type": "string"}],
    "name": "getCredentialByIPFS",
    "outputs": [{"internalType": "bytes32", "name": "", "type": "bytes32"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address", "name": "_issuer", "type": "address"}],
    "name": "getIssuerStats",
    "outputs": [
      {"internalType": "uint256", "name": "totalIssued", "type": "uint256"},
      {"internalType": "uint256", "name": "totalRevoked", "type": "uint256"},
      {"internalType": "uint256", "name": "activeCredentials", "type": "uint256"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address", "name": "_issuer", "type": "address"}],
    "name": "getActiveRate",
    "outputs": [{"internalType": "uint256", "name": "percentage", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address", "name": "_holder", "type": "address"}],
    "name": "getHolderCredentials",
    "outputs": [{"internalType": "bytes32[]", "name": "", "type": "bytes32[]"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address", "name": "_issuer", "type": "address"}],
    "name": "getIssuerCredentials",
    "outputs": [{"internalType": "bytes32[]", "name": "", "type": "bytes32[]"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "bytes32", "name": "_schemaHash", "type": "bytes32"}],
    "name": "getSchemaCredentials",
    "outputs": [{"internalType": "bytes32[]", "name": "", "type": "bytes32[]"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address", "name": "_holder", "type": "address"}],
    "name": "getHolderCredentialCount",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "address", "name": "owner", "type": "address"},
      {"indexed": false, "internalType": "uint8", "name": "role", "type": "uint8"},
      {"indexed": false, "internalType": "string", "name": "publicKey", "type": "string"}
    ],
    "name": "DIDRegistered",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "address", "name": "owner", "type": "address"},
      {"indexed": false, "internalType": "uint8", "name": "oldRole", "type": "uint8"},
      {"indexed": false, "internalType": "uint8", "name": "newRole", "type": "uint8"}
    ],
    "name": "DIDRoleUpdated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "bytes32", "name": "schemaHash", "type": "bytes32"},
      {"indexed": true, "internalType": "address", "name": "issuer", "type": "address"},
      {"indexed": false, "internalType": "string", "name": "name", "type": "string"}
    ],
    "name": "SchemaRegistered",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "bytes32", "name": "credentialHash", "type": "bytes32"},
      {"indexed": true, "internalType": "address", "name": "issuer", "type": "address"},
      {"indexed": true, "internalType": "address", "name": "holder", "type": "address"}
    ],
    "name": "CredentialIssued",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "bytes32", "name": "credentialHash", "type": "bytes32"},
      {"indexed": true, "internalType": "address", "name": "issuer", "type": "address"},
      {"indexed": false, "internalType": "uint256", "name": "revokedAt", "type": "uint256"}
    ],
    "name": "CredentialRevoked",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "bytes32", "name": "credentialHash", "type": "bytes32"},
      {"indexed": true, "internalType": "address", "name": "verifier", "type": "address"},
      {"indexed": false, "internalType": "bool", "name": "isValid", "type": "bool"}
    ],
    "name": "CredentialVerified",
    "type": "event"
  }
];


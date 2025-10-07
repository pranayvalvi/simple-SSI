/**
 * W3C DID Resolver Integration
 * Resolves DIDs to DID Documents following W3C standards
 */

import { Resolver } from 'did-resolver';
import { getResolver } from 'ethr-did-resolver';

let resolver = null;

/**
 * Initialize DID resolver
 */
function getDidResolver() {
  if (!resolver) {
    const providerConfig = {
      networks: [
        {
          name: 'sepolia',
          rpcUrl: process.env.REACT_APP_RPC_URL || 'https://sepolia.infura.io/v3/YOUR_KEY',
          registry: process.env.REACT_APP_CONTRACT_ADDRESS
        },
        {
          name: 'polygon',
          rpcUrl: 'https://polygon-rpc.com',
          registry: process.env.REACT_APP_CONTRACT_ADDRESS_POLYGON
        },
        {
          name: 'mumbai',
          rpcUrl: 'https://rpc-mumbai.maticvigil.com',
          registry: process.env.REACT_APP_CONTRACT_ADDRESS_MUMBAI
        }
      ]
    };

    resolver = new Resolver(getResolver(providerConfig));
    console.log('✅ DID Resolver initialized');
  }
  return resolver;
}

/**
 * Create W3C compliant DID from Ethereum address
 * @param {string} address Ethereum address
 * @param {string} network Network name (sepolia, polygon, etc.)
 * @returns {string} W3C DID
 */
export function createDID(address, network = 'sepolia') {
  // W3C DID format: did:ethr:network:address
  return `did:ethr:${network}:${address}`;
}

/**
 * Resolve DID to DID Document
 * @param {string} did W3C DID string
 * @returns {Promise<Object>} DID Document
 */
export async function resolveDID(did) {
  try {
    const resolver = getDidResolver();
    const result = await resolver.resolve(did);
    
    if (result.didDocument) {
      console.log('✅ DID resolved:', did);
      return result.didDocument;
    } else {
      throw new Error('DID not found');
    }
  } catch (error) {
    console.error('DID resolution error:', error);
    throw error;
  }
}

/**
 * Create DID Document for registration
 * @param {string} address Owner address
 * @param {string} publicKey Public key
 * @param {string} network Network name
 * @returns {Object} W3C compliant DID Document
 */
export function createDIDDocument(address, publicKey, network = 'sepolia') {
  const did = createDID(address, network);
  
  return {
    "@context": [
      "https://www.w3.org/ns/did/v1",
      "https://w3id.org/security/suites/secp256k1-2019/v1"
    ],
    "id": did,
    "verificationMethod": [
      {
        "id": `${did}#controller`,
        "type": "EcdsaSecp256k1VerificationKey2019",
        "controller": did,
        "publicKeyHex": publicKey
      }
    ],
    "authentication": [`${did}#controller`],
    "assertionMethod": [`${did}#controller`],
    "service": [
      {
        "id": `${did}#credential-service`,
        "type": "CredentialRegistry",
        "serviceEndpoint": window.location.origin
      }
    ]
  };
}

/**
 * Extract address from DID
 * @param {string} did W3C DID
 * @returns {string} Ethereum address
 */
export function extractAddressFromDID(did) {
  // did:ethr:sepolia:0x123... → 0x123...
  const parts = did.split(':');
  return parts[parts.length - 1];
}

/**
 * Validate DID format
 * @param {string} did DID string
 * @returns {boolean} True if valid
 */
export function isValidDID(did) {
  // did:ethr:network:0x...
  const didRegex = /^did:ethr:[a-z]+:0x[a-fA-F0-9]{40}$/;
  return didRegex.test(did);
}

export default {
  createDID,
  resolveDID,
  createDIDDocument,
  extractAddressFromDID,
  isValidDID
};


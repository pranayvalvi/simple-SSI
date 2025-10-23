/**
 * IPFS Integration Service with Pinata
 * Handles off-chain credential storage
 */

import { ethers } from 'ethers';

// Pinata API endpoints
const PINATA_API = 'https://api.pinata.cloud';
const PINATA_GATEWAY = 'https://gateway.pinata.cloud/ipfs/';

/**
 * Upload to Pinata using their API (no ipfs-http-client needed!)
 */
async function uploadToPinata(data) {
  const apiKey = process.env.REACT_APP_PINATA_API_KEY;
  const apiSecret = process.env.REACT_APP_PINATA_API_SECRET;
  
  if (!apiKey || !apiSecret) {
    throw new Error('Pinata credentials not configured');
  }

  const url = `${PINATA_API}/pinning/pinJSONToIPFS`;
  
  const body = {
    pinataContent: data,
    pinataMetadata: {
      name: `Credential-${Date.now()}`,
      keyvalues: {
        type: 'verifiable-credential',
        timestamp: new Date().toISOString()
      }
    }
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'pinata_api_key': apiKey,
      'pinata_secret_api_key': apiSecret
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Pinata upload failed: ${error}`);
  }

  const result = await response.json();
  return result.IpfsHash;
}

/**
 * Encrypt data before storing (simple XOR encryption - use AES in production)
 */
async function encryptData(data, publicKey) {
  // Simple encryption (in production, use Web Crypto API with AES-GCM)
  const dataStr = JSON.stringify(data);
  const encrypted = btoa(dataStr); // Base64 encoding (replace with real encryption)
  
  return {
    encrypted,
    publicKey,
    algorithm: 'base64' // In production: 'AES-256-GCM'
  };
}

/**
 * Decrypt data after retrieval
 */
async function decryptData(encryptedData, privateKey) {
  try {
    // Simple decryption (in production, use Web Crypto API)
    const decrypted = atob(encryptedData.encrypted);
    return JSON.parse(decrypted);
  } catch (error) {
    throw new Error('Failed to decrypt credential data');
  }
}

/**
 * Store credential data on IPFS via Pinata
 * @param {Object} credentialData The credential data to store
 * @param {string} holderPublicKey Public key for encryption (optional)
 * @returns {Promise<string>} IPFS CID
 */
export async function storeCredentialOnIPFS(credentialData, holderPublicKey = null) {
  try {
    console.log('📦 Starting Pinata IPFS upload...');
    console.log('🌍 Environment check:');
    console.log('  - Pinata API Key:', !!process.env.REACT_APP_PINATA_API_KEY);
    console.log('  - Pinata Secret:', !!process.env.REACT_APP_PINATA_API_SECRET);
    
    // Optionally encrypt before storing
    const dataToStore = holderPublicKey 
      ? await encryptData(credentialData, holderPublicKey)
      : credentialData;
    
    console.log('📊 Data to store:', dataToStore);
    
    // Upload to Pinata
    const cid = await uploadToPinata(dataToStore);
    
    console.log('✅ Stored on IPFS via Pinata:', cid);
    console.log('🔗 View at:', PINATA_GATEWAY + cid);
    console.log('🔗 Or at: https://ipfs.io/ipfs/' + cid);
    
    return cid;
  } catch (error) {
    console.error('❌ Pinata upload error:', error);
    console.error('📊 Error details:', {
      message: error.message,
      stack: error.stack,
      hasPinataKey: !!process.env.REACT_APP_PINATA_API_KEY,
      hasPinataSecret: !!process.env.REACT_APP_PINATA_API_SECRET
    });
    throw new Error('Failed to store on Pinata: ' + error.message);
  }
}

/**
 * Retrieve credential data from IPFS via Pinata gateway
 * @param {string} cid IPFS Content Identifier
 * @param {string} privateKey Private key for decryption (optional)
 * @returns {Promise<Object>} Credential data
 */
export async function retrieveCredentialFromIPFS(cid, privateKey = null) {
  try {
    console.log('🔍 Retrieving from IPFS with CID:', cid);
    console.log('🌍 Environment check:');
    console.log('  - Pinata API Key:', !!process.env.REACT_APP_PINATA_API_KEY);
    console.log('  - Pinata Secret:', !!process.env.REACT_APP_PINATA_API_SECRET);
    
    // Try multiple IPFS gateways in order of preference
    const gateways = [
      `https://ipfs.io/ipfs/${cid}`,           // Public IPFS gateway
      `https://cloudflare-ipfs.com/ipfs/${cid}`, // Cloudflare gateway
      `https://gateway.pinata.cloud/ipfs/${cid}`, // Pinata gateway (may have CORS issues)
      `https://dweb.link/ipfs/${cid}`,         // Protocol Labs gateway
      `https://ipfs.fleek.co/ipfs/${cid}`       // Fleek gateway
    ];
    
    let lastError = null;
    
    for (let i = 0; i < gateways.length; i++) {
      const gateway = gateways[i];
      console.log(`📦 Trying gateway ${i + 1}/${gateways.length}: ${gateway}`);
      
      try {
        const response = await fetch(gateway, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
          // Add timeout
          signal: AbortSignal.timeout(10000) // 10 second timeout
        });
        
        if (response.ok) {
          const data = await response.json();
          console.log(`✅ Successfully retrieved data from gateway ${i + 1}:`, data);
          
          // Decrypt if encrypted
          if (data.encrypted && privateKey) {
            return await decryptData(data, privateKey);
          }
          
          return data;
        } else {
          console.log(`❌ Gateway ${i + 1} failed with status:`, response.status);
          lastError = new Error(`Gateway ${i + 1} failed with status ${response.status}`);
        }
      } catch (error) {
        console.log(`❌ Gateway ${i + 1} error:`, error.message);
        lastError = error;
        
        // If it's a CORS error, try next gateway immediately
        if (error.message.includes('CORS') || error.message.includes('blocked')) {
          console.log('🔄 CORS error detected, trying next gateway...');
          continue;
        }
        
        // If it's a timeout, try next gateway
        if (error.name === 'TimeoutError') {
          console.log('🔄 Timeout error detected, trying next gateway...');
          continue;
        }
      }
    }
    
    // All gateways failed
    console.error('❌ All IPFS gateways failed');
    console.error('📊 Last error:', lastError);
    throw new Error(`Failed to retrieve from all IPFS gateways. Last error: ${lastError?.message || 'Unknown error'}`);
    
  } catch (error) {
    console.error('❌ IPFS retrieval error:', error);
    console.error('📊 Error details:', {
      message: error.message,
      stack: error.stack,
      cid: cid,
      hasPinataKey: !!process.env.REACT_APP_PINATA_API_KEY,
      hasPinataSecret: !!process.env.REACT_APP_PINATA_API_SECRET
    });
    throw new Error('Failed to retrieve credential from IPFS: ' + error.message);
  }
}

/**
 * Store and get CID hash for blockchain
 * @param {Object} credentialData Credential data
 * @returns {Promise<{cid: string, cidHash: string}>}
 */
export async function storeAndGetCIDHash(credentialData) {
  const cid = await storeCredentialOnIPFS(credentialData);
  const cidHash = ethers.id(cid); // Keccak256 hash of CID
  
  return {
    cid,
    cidHash
  };
}

/**
 * Check if Pinata is configured
 */
export function isIPFSConfigured() {
  const hasApiKey = !!process.env.REACT_APP_PINATA_API_KEY;
  const hasSecret = !!process.env.REACT_APP_PINATA_API_SECRET;
  
  if (hasApiKey && !hasSecret) {
    console.warn('⚠️ Pinata API Key found but missing Secret');
    return false;
  }
  
  if (!hasApiKey && hasSecret) {
    console.warn('⚠️ Pinata Secret found but missing API Key');
    return false;
  }
  
  if (hasApiKey && hasSecret) {
    console.log('✅ Pinata IPFS fully configured');
    return true;
  }
  
  console.log('ℹ️ Pinata not configured (optional)');
  return false;
}

/**
 * Get IPFS gateway URL for viewing
 */
export function getIPFSGatewayURL(cid) {
  return PINATA_GATEWAY + cid;
}

export default {
  storeCredentialOnIPFS,
  retrieveCredentialFromIPFS,
  storeAndGetCIDHash,
  isIPFSConfigured,
  getIPFSGatewayURL
};


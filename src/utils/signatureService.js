/**
 * EIP-712 Signature Service
 * Handles cryptographic signing of credentials
 */

import { ethers } from 'ethers';

/**
 * EIP-712 Domain for SSI Registry
 */
const getDomain = (contractAddress, chainId) => ({
  name: 'SSI Registry',
  version: '3',
  chainId: chainId,
  verifyingContract: contractAddress
});

/**
 * EIP-712 Types for Credential
 */
const credentialTypes = {
  Credential: [
    { name: 'holder', type: 'address' },
    { name: 'credentialHash', type: 'bytes32' },
    { name: 'schemaHash', type: 'bytes32' },
    { name: 'issuedAt', type: 'uint256' },
    { name: 'expiresAt', type: 'uint256' }
  ]
};

/**
 * Sign a credential using EIP-712
 * @param {Object} signer Ethers signer
 * @param {string} contractAddress Contract address
 * @param {number} chainId Chain ID
 * @param {Object} credentialData Credential data to sign
 * @returns {Promise<string>} Signature
 */
export async function signCredential(signer, contractAddress, chainId, credentialData) {
  try {
    const domain = getDomain(contractAddress, chainId);
    
    const value = {
      holder: credentialData.holder,
      credentialHash: credentialData.credentialHash,
      schemaHash: credentialData.schemaHash,
      issuedAt: credentialData.issuedAt,
      expiresAt: credentialData.expiresAt
    };

    // Sign using EIP-712
    const signature = await signer.signTypedData(domain, credentialTypes, value);
    
    console.log('Credential signed:', signature);
    return signature;
  } catch (error) {
    console.error('Signing error:', error);
    throw new Error('Failed to sign credential: ' + error.message);
  }
}

/**
 * Verify a credential signature
 * @param {string} signature The signature to verify
 * @param {string} contractAddress Contract address
 * @param {number} chainId Chain ID
 * @param {Object} credentialData Credential data
 * @returns {string} Recovered signer address
 */
export function verifyCredentialSignature(signature, contractAddress, chainId, credentialData) {
  try {
    const domain = getDomain(contractAddress, chainId);
    
    const value = {
      holder: credentialData.holder,
      credentialHash: credentialData.credentialHash,
      schemaHash: credentialData.schemaHash,
      issuedAt: credentialData.issuedAt,
      expiresAt: credentialData.expiresAt
    };

    // Recover signer address
    const recoveredAddress = ethers.verifyTypedData(
      domain,
      credentialTypes,
      value,
      signature
    );

    console.log('Signature verified, signer:', recoveredAddress);
    return recoveredAddress;
  } catch (error) {
    console.error('Verification error:', error);
    throw new Error('Failed to verify signature: ' + error.message);
  }
}

/**
 * Prepare credential data for signing
 * @param {string} holder Holder address
 * @param {string} credentialHash Credential hash
 * @param {string} schemaHash Schema hash
 * @param {number} expiresAt Expiration timestamp
 * @returns {Object} Formatted credential data
 */
export function prepareCredentialForSigning(holder, credentialHash, schemaHash, expiresAt) {
  return {
    holder,
    credentialHash,
    schemaHash,
    issuedAt: Math.floor(Date.now() / 1000),
    expiresAt: expiresAt || 0
  };
}

/**
 * Check if signature is valid for a credential
 * @param {Object} contract Smart contract instance
 * @param {string} holder Holder address
 * @param {string} credentialHash Credential hash
 * @param {string} schemaHash Schema hash
 * @param {number} issuedAt Issuance timestamp
 * @param {number} expiresAt Expiration timestamp
 * @param {string} signature Signature to verify
 * @returns {Promise<boolean>} True if valid
 */
export async function isSignatureValid(
  contract,
  holder,
  credentialHash,
  schemaHash,
  issuedAt,
  expiresAt,
  signature
) {
  try {
    const isValid = await contract.verifyCredentialSignature(
      holder,
      credentialHash,
      schemaHash,
      issuedAt,
      expiresAt,
      signature
    );
    return isValid;
  } catch (error) {
    console.error('Contract verification error:', error);
    return false;
  }
}

export default {
  signCredential,
  verifyCredentialSignature,
  prepareCredentialForSigning,
  isSignatureValid
};


/**
 * W3C Verifiable Credentials Service
 * Creates and validates credentials following W3C VC Data Model
 */

import { ethers } from 'ethers';
import { createDID } from './didResolver';

/**
 * Generate unique credential ID
 */
function generateCredentialId() {
  // Use UUID-like format
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 15);
  return `urn:uuid:${timestamp}-${random}`;
}

/**
 * Create W3C Verifiable Credential
 * @param {Object} params Credential parameters
 * @returns {Object} W3C compliant Verifiable Credential
 */
export function createVerifiableCredential({
  issuerAddress,
  holderAddress,
  credentialSubject,
  credentialType,
  expirationDate = null,
  network = 'sepolia'
}) {
  const issuerDID = createDID(issuerAddress, network);
  const holderDID = createDID(holderAddress, network);
  const credentialId = generateCredentialId();
  const issuanceDate = new Date().toISOString();

  const vc = {
    "@context": [
      "https://www.w3.org/2018/credentials/v1",
      "https://www.w3.org/2018/credentials/examples/v1"
    ],
    "id": credentialId,
    "type": ["VerifiableCredential", credentialType || "CustomCredential"],
    "issuer": {
      "id": issuerDID,
      "name": credentialSubject.issuingOrganization || "Unknown Issuer"
    },
    "issuanceDate": issuanceDate,
    "credentialSubject": {
      "id": holderDID,
      ...credentialSubject
    }
  };

  // Add expiration if provided
  if (expirationDate) {
    vc.expirationDate = expirationDate;
  }

  return vc;
}

/**
 * Add proof to Verifiable Credential
 * @param {Object} credential The credential to sign
 * @param {string} signature The signature
 * @param {string} issuerDID Issuer DID
 * @returns {Object} Credential with proof
 */
export function addProofToCredential(credential, signature, issuerDID) {
  return {
    ...credential,
    "proof": {
      "type": "EthereumEip712Signature2021",
      "created": new Date().toISOString(),
      "proofPurpose": "assertionMethod",
      "verificationMethod": `${issuerDID}#controller`,
      "proofValue": signature
    }
  };
}

/**
 * Create credential from template data (W3C compliant)
 * @param {string} templateName Template name
 * @param {Object} formData Form data from template
 * @param {string} issuerAddress Issuer address
 * @param {string} holderAddress Holder address
 * @param {number} expiryDays Days until expiry (0 for never)
 * @returns {Object} W3C Verifiable Credential
 */
export function createCredentialFromTemplate(
  templateName,
  formData,
  issuerAddress,
  holderAddress,
  expiryDays = 0
) {
  // Determine credential type from template
  const typeMap = {
    'University Degree': 'UniversityDegreeCredential',
    'Professional Certification': 'ProfessionalCertificationCredential',
    'Employment Verification': 'EmploymentCredential',
    'Medical License': 'MedicalLicenseCredential',
    'Identity Verification': 'IdentityCredential',
    'Training Certificate': 'TrainingCertificateCredential'
  };

  const credentialType = typeMap[templateName] || 'CustomCredential';

  // Calculate expiration date
  let expirationDate = null;
  if (expiryDays > 0) {
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + expiryDays);
    expirationDate = expiry.toISOString();
  }

  // Create W3C VC
  const vc = createVerifiableCredential({
    issuerAddress,
    holderAddress,
    credentialSubject: formData,
    credentialType,
    expirationDate
  });

  return vc;
}

/**
 * Validate W3C Verifiable Credential structure
 * @param {Object} vc Verifiable Credential
 * @returns {Object} Validation result
 */
export function validateVerifiableCredential(vc) {
  const errors = [];

  // Check required fields
  if (!vc['@context']) errors.push('Missing @context');
  if (!vc.id) errors.push('Missing id');
  if (!vc.type || !Array.isArray(vc.type)) errors.push('Invalid type');
  if (!vc.issuer) errors.push('Missing issuer');
  if (!vc.issuanceDate) errors.push('Missing issuanceDate');
  if (!vc.credentialSubject) errors.push('Missing credentialSubject');

  // Check type includes VerifiableCredential
  if (vc.type && !vc.type.includes('VerifiableCredential')) {
    errors.push('Type must include VerifiableCredential');
  }

  // Check dates are valid ISO 8601
  if (vc.issuanceDate && isNaN(Date.parse(vc.issuanceDate))) {
    errors.push('Invalid issuanceDate format');
  }

  if (vc.expirationDate && isNaN(Date.parse(vc.expirationDate))) {
    errors.push('Invalid expirationDate format');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Check if credential is expired
 * @param {Object} vc Verifiable Credential
 * @returns {boolean} True if expired
 */
export function isCredentialExpired(vc) {
  if (!vc.expirationDate) return false;
  return new Date(vc.expirationDate) < new Date();
}

/**
 * Get credential hash for blockchain storage
 * @param {Object} vc Verifiable Credential
 * @returns {string} Keccak256 hash
 */
export function getCredentialHash(vc) {
  // Hash the entire credential (minus proof if present)
  const { proof, ...credentialWithoutProof } = vc;
  const credentialString = JSON.stringify(credentialWithoutProof);
  return ethers.id(credentialString);
}

/**
 * Present credential for verification
 * @param {Object} vc Verifiable Credential
 * @returns {Object} Verifiable Presentation
 */
export function createVerifiablePresentation(vc, holderDID) {
  return {
    "@context": [
      "https://www.w3.org/2018/credentials/v1"
    ],
    "type": "VerifiablePresentation",
    "verifiableCredential": [vc],
    "holder": holderDID,
    "created": new Date().toISOString()
  };
}

export default {
  createVerifiableCredential,
  addProofToCredential,
  createCredentialFromTemplate,
  validateVerifiableCredential,
  isCredentialExpired,
  getCredentialHash,
  createVerifiablePresentation
};


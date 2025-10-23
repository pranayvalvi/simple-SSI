/**
 * Registration Service
 * Handles user registration data, IPFS storage, and verification status
 */

import { storeCredentialOnIPFS, retrieveCredentialFromIPFS } from './ipfsService';

/**
 * Registration status enum
 */
export const RegistrationStatus = {
  PENDING: 'pending',
  EMAIL_VERIFIED: 'email_verified',
  PHONE_VERIFIED: 'phone_verified',
  KYC_VERIFIED: 'kyc_verified',
  APPROVED: 'approved',
  REJECTED: 'rejected'
};

/**
 * User type enum
 */
export const UserType = {
  ISSUER: 'issuer',
  HOLDER: 'holder'
};

/**
 * Create Issuer Profile Data Structure
 */
export function createIssuerProfile(formData) {
  return {
    userType: UserType.ISSUER,
    organizationName: formData.organizationName || '',
    businessType: formData.businessType || '',
    country: formData.country || '',
    email: formData.email || '',
    phone: formData.phone || '',
    website: formData.website || '',
    businessRegistrationNumber: formData.businessRegistrationNumber || '',
    taxId: formData.taxId || '',
    description: formData.description || '',
    verifications: {
      email: false,
      phone: false,
      kyc: false
    },
    status: RegistrationStatus.PENDING,
    registeredAt: new Date().toISOString(),
    didAddress: formData.didAddress || null,
    publicKey: formData.publicKey || null
  };
}

/**
 * Create Holder Profile Data Structure
 */
export function createHolderProfile(formData) {
  return {
    userType: UserType.HOLDER,
    fullName: formData.fullName || '',
    dateOfBirth: formData.dateOfBirth || '',
    country: formData.country || '',
    email: formData.email || '',
    phone: formData.phone || '',
    nationality: formData.nationality || '',
    verifications: {
      email: false,
      phone: false
    },
    status: RegistrationStatus.PENDING,
    registeredAt: new Date().toISOString(),
    didAddress: formData.didAddress || null,
    publicKey: formData.publicKey || null
  };
}

/**
 * Store registration profile on IPFS
 * @param {Object} profileData - Complete profile data
 * @returns {Promise<string>} IPFS CID or fallback identifier
 */
export async function storeProfileOnIPFS(profileData) {
  console.log('🔄 Starting profile storage process...');
  console.log('Profile data:', profileData);
  
  // Check if Pinata is configured
  const hasPinataKey = !!process.env.REACT_APP_PINATA_API_KEY;
  const hasPinataSecret = !!process.env.REACT_APP_PINATA_API_SECRET;
  
  console.log('🌍 Pinata configuration check:');
  console.log('  - API Key:', hasPinataKey);
  console.log('  - Secret:', hasPinataSecret);
  
  if (!hasPinataKey || !hasPinataSecret) {
    const error = 'Pinata credentials not configured. Please set REACT_APP_PINATA_API_KEY and REACT_APP_PINATA_API_SECRET in your .env file.';
    console.error('❌', error);
    throw new Error(error);
  }
  
  try {
    console.log('📦 Attempting to store on IPFS via Pinata...');
    const cid = await storeCredentialOnIPFS(profileData);
    console.log('✅ Profile stored on IPFS:', cid);
    console.log('🔗 View at: https://gateway.pinata.cloud/ipfs/' + cid);
    return cid;
  } catch (error) {
    console.error('❌ Error storing profile on IPFS:', error);
    throw new Error('Failed to store profile on Pinata IPFS: ' + error.message);
  }
}

/**
 * Retrieve registration profile from IPFS or localStorage fallback
 * @param {string} ipfsCID - IPFS Content Identifier or fallback ID
 * @returns {Promise<Object>} Profile data
 */
export async function retrieveProfileFromIPFS(ipfsCID) {
  console.log('🔍 Retrieving profile with CID:', ipfsCID);
  
  try {
    // Only retrieve from IPFS - no localStorage fallback
    console.log('📦 Retrieving profile from IPFS:', ipfsCID);
    const profileData = await retrieveCredentialFromIPFS(ipfsCID);
    console.log('✅ Profile retrieved from IPFS:', profileData);
    return profileData;
  } catch (error) {
    console.error('❌ Error retrieving profile from IPFS:', error);
    throw new Error('Failed to retrieve profile from IPFS: ' + error.message);
  }
}

/**
 * Update verification status in profile
 * @param {Object} profileData - Existing profile data
 * @param {string} verificationType - Type of verification (email, phone, kyc)
 * @param {boolean} status - Verification status
 * @returns {Object} Updated profile data
 */
export function updateVerificationStatus(profileData, verificationType, status) {
  const updatedProfile = {
    ...profileData,
    verifications: {
      ...profileData.verifications,
      [verificationType]: status
    }
  };

  // Auto-update overall status based on verifications
  const verifications = updatedProfile.verifications;
  
  if (profileData.userType === UserType.ISSUER) {
    if (verifications.email && verifications.phone && verifications.kyc) {
      updatedProfile.status = RegistrationStatus.APPROVED;
    } else if (verifications.kyc) {
      updatedProfile.status = RegistrationStatus.KYC_VERIFIED;
    } else if (verifications.phone) {
      updatedProfile.status = RegistrationStatus.PHONE_VERIFIED;
    } else if (verifications.email) {
      updatedProfile.status = RegistrationStatus.EMAIL_VERIFIED;
    }
  } else if (profileData.userType === UserType.HOLDER) {
    if (verifications.email && verifications.phone) {
      updatedProfile.status = RegistrationStatus.APPROVED;
    } else if (verifications.phone) {
      updatedProfile.status = RegistrationStatus.PHONE_VERIFIED;
    } else if (verifications.email) {
      updatedProfile.status = RegistrationStatus.EMAIL_VERIFIED;
    }
  }

  return updatedProfile;
}

/**
 * Validate Issuer profile data
 * @param {Object} profileData - Profile data to validate
 * @returns {Object} Validation result {valid: boolean, errors: string[]}
 */
export function validateIssuerProfile(profileData) {
  const errors = [];

  // Required fields validation
  if (!profileData.organizationName || profileData.organizationName.trim() === '') {
    errors.push('Organization name is required');
  }

  if (!profileData.businessType || profileData.businessType.trim() === '') {
    errors.push('Business type is required');
  }

  if (!profileData.country || profileData.country.trim() === '') {
    errors.push('Country is required');
  }

  if (!profileData.email || !isValidEmail(profileData.email)) {
    errors.push('Valid email is required');
  }

  if (!profileData.phone || profileData.phone.trim() === '') {
    errors.push('Phone number is required');
  }

  if (!profileData.businessRegistrationNumber || profileData.businessRegistrationNumber.trim() === '') {
    errors.push('Business registration number is required');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Validate Holder profile data
 * @param {Object} profileData - Profile data to validate
 * @returns {Object} Validation result {valid: boolean, errors: string[]}
 */
export function validateHolderProfile(profileData) {
  const errors = [];

  // Required fields validation
  if (!profileData.fullName || profileData.fullName.trim() === '') {
    errors.push('Full name is required');
  }

  if (!profileData.dateOfBirth || profileData.dateOfBirth.trim() === '') {
    errors.push('Date of birth is required');
  }

  if (!profileData.country || profileData.country.trim() === '') {
    errors.push('Country is required');
  }

  if (!profileData.email || !isValidEmail(profileData.email)) {
    errors.push('Valid email is required');
  }

  if (!profileData.phone || profileData.phone.trim() === '') {
    errors.push('Phone number is required');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Email validation helper
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Store profile CID mapping in localStorage
 * @param {string} address - User wallet address
 * @param {string} ipfsCID - IPFS CID of the profile
 */
export function storeProfileCIDMapping(address, ipfsCID) {
  console.log('💾 Storing CID mapping:', { address, ipfsCID });
  
  try {
    const mappings = JSON.parse(localStorage.getItem('profile_cid_mappings') || '{}');
    mappings[address.toLowerCase()] = ipfsCID;
    localStorage.setItem('profile_cid_mappings', JSON.stringify(mappings));
    
    console.log('✅ CID mapping stored successfully');
    console.log('📊 All CID mappings:', mappings);
  } catch (error) {
    console.error('❌ Error storing profile CID mapping:', error);
  }
}

/**
 * Retrieve profile CID from localStorage
 * @param {string} address - User wallet address
 * @returns {string|null} IPFS CID or null
 */
export function getProfileCIDMapping(address) {
  console.log('🔍 Getting CID mapping for address:', address);
  
  try {
    const mappings = JSON.parse(localStorage.getItem('profile_cid_mappings') || '{}');
    console.log('📊 All CID mappings:', mappings);
    
    const cid = mappings[address.toLowerCase()] || null;
    console.log('🎯 CID found for address:', cid);
    
    return cid;
  } catch (error) {
    console.error('❌ Error retrieving profile CID mapping:', error);
    return null;
  }
}

/**
 * Check if user has completed registration
 * @param {string} address - User wallet address
 * @returns {Promise<Object|null>} Profile data or null
 */
export async function getRegistrationProfile(address) {
  console.log('🔍 Getting registration profile for address:', address);
  
  try {
    const ipfsCID = getProfileCIDMapping(address);
    console.log('📋 CID mapping for address:', ipfsCID);
    
    if (!ipfsCID) {
      console.log('❌ No CID mapping found for address');
      return null;
    }
    
    console.log('🔍 CID found, retrieving profile data from IPFS...');
    const profileData = await retrieveProfileFromIPFS(ipfsCID);
    console.log('✅ Profile data retrieved from IPFS:', profileData);
    return profileData;
  } catch (error) {
    console.error('❌ Error getting registration profile:', error);
    return null;
  }
}

/**
 * Get verification progress percentage
 * @param {Object} profileData - Profile data
 * @returns {number} Progress percentage (0-100)
 */
export function getVerificationProgress(profileData) {
  if (!profileData || !profileData.verifications) return 0;

  const verifications = profileData.verifications;
  const verificationsNeeded = profileData.userType === UserType.ISSUER ? 3 : 2;
  
  let completedVerifications = 0;
  if (verifications.email) completedVerifications++;
  if (verifications.phone) completedVerifications++;
  if (profileData.userType === UserType.ISSUER && verifications.kyc) completedVerifications++;

  return Math.round((completedVerifications / verificationsNeeded) * 100);
}

export default {
  RegistrationStatus,
  UserType,
  createIssuerProfile,
  createHolderProfile,
  storeProfileOnIPFS,
  retrieveProfileFromIPFS,
  updateVerificationStatus,
  validateIssuerProfile,
  validateHolderProfile,
  storeProfileCIDMapping,
  getProfileCIDMapping,
  getRegistrationProfile,
  getVerificationProgress
};


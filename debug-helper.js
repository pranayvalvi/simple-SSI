// Debug Helper Functions for SSI Profile Storage
// Run these in your browser console to debug profile storage issues

console.log('🔧 SSI Profile Debug Helper Loaded');

// Function to check current localStorage state
window.debugSSIStorage = function() {
  console.log('🔍 === SSI Storage Debug ===');
  
  // Check CID mappings
  const cidMappings = JSON.parse(localStorage.getItem('profile_cid_mappings') || '{}');
  console.log('📋 CID Mappings:', cidMappings);
  
  // Check local profiles
  const localProfiles = JSON.parse(localStorage.getItem('local_profiles') || '{}');
  console.log('📱 Local Profiles:', localProfiles);
  
  // Check IPFS credentials (if any)
  const ipfsCredentials = JSON.parse(localStorage.getItem('ipfs_credentials') || '{}');
  console.log('📦 IPFS Credentials:', ipfsCredentials);
  
  // Check environment variables
  console.log('🌍 Environment Check:');
  console.log('  - Pinata API Key:', !!process.env.REACT_APP_PINATA_API_KEY);
  console.log('  - Pinata Secret:', !!process.env.REACT_APP_PINATA_API_SECRET);
  
  return {
    cidMappings,
    localProfiles,
    ipfsCredentials,
    hasPinataKey: !!process.env.REACT_APP_PINATA_API_KEY,
    hasPinataSecret: !!process.env.REACT_APP_PINATA_API_SECRET
  };
};

// Function to clear all SSI storage
window.clearSSIStorage = function() {
  console.log('🗑️ Clearing all SSI storage...');
  localStorage.removeItem('profile_cid_mappings');
  localStorage.removeItem('local_profiles');
  localStorage.removeItem('ipfs_credentials');
  console.log('✅ SSI storage cleared');
};

// Function to simulate profile storage
window.testProfileStorage = function(profileData) {
  console.log('🧪 Testing profile storage...');
  
  const testProfile = profileData || {
    userType: 'issuer',
    organizationName: 'Test Organization',
    businessType: 'Technology',
    country: 'US',
    email: 'test@example.com',
    phone: '+1234567890',
    website: 'https://test.com',
    businessRegistrationNumber: 'TEST123',
    taxId: 'TAX123',
    description: 'Test organization for debugging',
    verifications: {
      email: false,
      phone: false,
      kyc: false
    },
    status: 'pending',
    registeredAt: new Date().toISOString(),
    didAddress: '0x1234567890123456789012345678901234567890',
    publicKey: '0x1234567890123456789012345678901234567890'
  };
  
  // Test localStorage fallback
  const fallbackId = `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const profiles = JSON.parse(localStorage.getItem('local_profiles') || '{}');
  profiles[fallbackId] = testProfile;
  localStorage.setItem('local_profiles', JSON.stringify(profiles));
  
  // Test CID mapping
  const mappings = JSON.parse(localStorage.getItem('profile_cid_mappings') || '{}');
  mappings['0x1234567890123456789012345678901234567890'] = fallbackId;
  localStorage.setItem('profile_cid_mappings', JSON.stringify(mappings));
  
  console.log('✅ Test profile stored with ID:', fallbackId);
  return fallbackId;
};

// Function to check specific address
window.checkAddressProfile = function(address) {
  console.log('🔍 Checking profile for address:', address);
  
  const mappings = JSON.parse(localStorage.getItem('profile_cid_mappings') || '{}');
  const cid = mappings[address.toLowerCase()];
  
  if (!cid) {
    console.log('❌ No CID mapping found for address');
    return null;
  }
  
  console.log('📋 CID found:', cid);
  
  if (cid.startsWith('local_')) {
    const profiles = JSON.parse(localStorage.getItem('local_profiles') || '{}');
    const profile = profiles[cid];
    
    if (profile) {
      console.log('✅ Profile found in localStorage:', profile);
      return profile;
    } else {
      console.log('❌ Profile not found in localStorage');
      return null;
    }
  } else {
    console.log('📦 CID is IPFS hash, would need to fetch from IPFS');
    return cid;
  }
};

console.log('📖 Available functions:');
console.log('  - debugSSIStorage() - Check all storage');
console.log('  - clearSSIStorage() - Clear all storage');
console.log('  - testProfileStorage(data) - Test storage with sample data');
console.log('  - checkAddressProfile(address) - Check specific address');

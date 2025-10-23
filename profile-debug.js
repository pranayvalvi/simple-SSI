// Comprehensive Profile Debug Tool
// Run this in your browser console to debug profile issues

console.log('🔧 Profile Debug Tool Loaded');

// Function to debug the entire profile flow
window.debugProfileFlow = async function(address) {
  console.log('🔍 === PROFILE DEBUG FLOW ===');
  console.log('📍 Address:', address);
  
  if (!address) {
    console.error('❌ No address provided');
    return;
  }
  
  try {
    // Step 1: Check CID mappings
    console.log('\n📋 Step 1: Checking CID Mappings');
    const mappings = JSON.parse(localStorage.getItem('profile_cid_mappings') || '{}');
    console.log('📊 All CID mappings:', mappings);
    
    const cid = mappings[address.toLowerCase()];
    console.log('🎯 CID for address:', cid);
    
    if (!cid) {
      console.log('❌ No CID mapping found for address');
      
      // Check if there are any local profiles
      console.log('\n🔍 Checking for any local profiles...');
      const localProfiles = JSON.parse(localStorage.getItem('local_profiles') || '{}');
      console.log('📱 Local profiles:', localProfiles);
      
      // Look for profiles with matching address
      for (const [profileId, profileData] of Object.entries(localProfiles)) {
        if (profileData.didAddress === address) {
          console.log('✅ Found local profile with matching address:', profileId);
          console.log('📊 Profile data:', profileData);
          return profileData;
        }
      }
      
      console.log('❌ No local profile found with matching address');
      return null;
    }
    
    // Step 2: Check if CID is local or IPFS
    console.log('\n📋 Step 2: Analyzing CID Type');
    if (cid.startsWith('local_')) {
      console.log('📱 CID is local fallback');
      
      // Step 3: Retrieve from localStorage
      console.log('\n📋 Step 3: Retrieving from localStorage');
      const localProfiles = JSON.parse(localStorage.getItem('local_profiles') || '{}');
      const profileData = localProfiles[cid];
      
      if (profileData) {
        console.log('✅ Profile retrieved from localStorage:', profileData);
        return profileData;
      } else {
        console.log('❌ Profile not found in localStorage for CID:', cid);
        return null;
      }
    } else {
      console.log('📦 CID is IPFS hash');
      
      // Step 3: Test IPFS retrieval
      console.log('\n📋 Step 3: Testing IPFS Retrieval');
      console.log('🔗 Pinata URL:', `https://gateway.pinata.cloud/ipfs/${cid}`);
      console.log('🔗 Public URL:', `https://ipfs.io/ipfs/${cid}`);
      
      try {
        // Try Pinata gateway first
        console.log('📦 Trying Pinata gateway...');
        let response = await fetch(`https://gateway.pinata.cloud/ipfs/${cid}`);
        
        if (!response.ok) {
          console.log('❌ Pinata gateway failed, trying public gateway...');
          response = await fetch(`https://ipfs.io/ipfs/${cid}`);
        }
        
        if (response.ok) {
          const data = await response.json();
          console.log('✅ Profile retrieved from IPFS:', data);
          return data;
        } else {
          console.log('❌ All IPFS gateways failed');
          console.log('📊 Response status:', response.status);
          return null;
        }
      } catch (error) {
        console.log('❌ IPFS retrieval error:', error);
        return null;
      }
    }
  } catch (error) {
    console.error('❌ Debug flow error:', error);
    return null;
  }
};

// Function to check registration status
window.checkRegistrationStatus = async function(address) {
  console.log('🔍 === REGISTRATION STATUS CHECK ===');
  console.log('📍 Address:', address);
  
  // Check if DID is registered on blockchain
  console.log('\n📋 Checking blockchain registration...');
  try {
    // This would need the contract instance
    console.log('ℹ️ To check blockchain registration, you need the contract instance');
    console.log('ℹ️ You can check this in the Issuer/Holder component');
  } catch (error) {
    console.error('❌ Blockchain check error:', error);
  }
  
  // Check local storage
  console.log('\n📋 Checking local storage...');
  const mappings = JSON.parse(localStorage.getItem('profile_cid_mappings') || '{}');
  const localProfiles = JSON.parse(localStorage.getItem('local_profiles') || '{}');
  
  console.log('📊 CID mappings:', mappings);
  console.log('📊 Local profiles:', localProfiles);
  
  const hasMapping = !!mappings[address.toLowerCase()];
  const hasLocalProfile = Object.values(localProfiles).some(profile => profile.didAddress === address);
  
  console.log('📋 Summary:');
  console.log('  - Has CID mapping:', hasMapping);
  console.log('  - Has local profile:', hasLocalProfile);
  console.log('  - Registration status:', hasMapping || hasLocalProfile ? 'REGISTERED' : 'NOT REGISTERED');
  
  return {
    hasMapping,
    hasLocalProfile,
    isRegistered: hasMapping || hasLocalProfile
  };
};

// Function to fix corrupted mappings
window.fixProfileMappings = function(address) {
  console.log('🔧 === FIXING PROFILE MAPPINGS ===');
  console.log('📍 Address:', address);
  
  const mappings = JSON.parse(localStorage.getItem('profile_cid_mappings') || '{}');
  const localProfiles = JSON.parse(localStorage.getItem('local_profiles') || '{}');
  
  // Look for local profile with matching address
  for (const [profileId, profileData] of Object.entries(localProfiles)) {
    if (profileData.didAddress === address && !mappings[address.toLowerCase()]) {
      console.log('🔧 Found orphaned local profile, creating mapping...');
      mappings[address.toLowerCase()] = profileId;
      localStorage.setItem('profile_cid_mappings', JSON.stringify(mappings));
      console.log('✅ Mapping created:', { address: address.toLowerCase(), cid: profileId });
      return true;
    }
  }
  
  console.log('ℹ️ No orphaned profiles found to fix');
  return false;
};

// Function to clear all profile data
window.clearAllProfileData = function() {
  console.log('🗑️ === CLEARING ALL PROFILE DATA ===');
  localStorage.removeItem('profile_cid_mappings');
  localStorage.removeItem('local_profiles');
  console.log('✅ All profile data cleared');
};

console.log('📖 Available debug functions:');
console.log('  - debugProfileFlow(address) - Debug entire profile flow');
console.log('  - checkRegistrationStatus(address) - Check registration status');
console.log('  - fixProfileMappings(address) - Fix corrupted mappings');
console.log('  - clearAllProfileData() - Clear all profile data');

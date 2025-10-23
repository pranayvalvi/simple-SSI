// Pinata Test Script
// Run this in your browser console to test Pinata connectivity

console.log('🧪 Testing Pinata IPFS Configuration...');

// Test 1: Check environment variables
console.log('📋 Environment Variables:');
console.log('  - REACT_APP_PINATA_API_KEY:', process.env.REACT_APP_PINATA_API_KEY ? '✅ Set' : '❌ Missing');
console.log('  - REACT_APP_PINATA_API_SECRET:', process.env.REACT_APP_PINATA_API_SECRET ? '✅ Set' : '❌ Missing');

// Test 2: Test Pinata API directly
async function testPinataAPI() {
  const apiKey = process.env.REACT_APP_PINATA_API_KEY;
  const apiSecret = process.env.REACT_APP_PINATA_API_SECRET;
  
  if (!apiKey || !apiSecret) {
    console.error('❌ Pinata credentials not configured');
    return false;
  }
  
  try {
    console.log('🔍 Testing Pinata API connectivity...');
    
    const response = await fetch('https://api.pinata.cloud/data/testAuthentication', {
      method: 'GET',
      headers: {
        'pinata_api_key': apiKey,
        'pinata_secret_api_key': apiSecret
      }
    });
    
    if (response.ok) {
      const result = await response.json();
      console.log('✅ Pinata API test successful:', result);
      return true;
    } else {
      console.error('❌ Pinata API test failed:', response.status, await response.text());
      return false;
    }
  } catch (error) {
    console.error('❌ Pinata API test error:', error);
    return false;
  }
}

// Test 3: Test IPFS upload
async function testIPFSUpload() {
  try {
    console.log('📦 Testing IPFS upload...');
    
    const testData = {
      test: true,
      timestamp: new Date().toISOString(),
      message: 'This is a test upload to verify Pinata connectivity'
    };
    
    const apiKey = process.env.REACT_APP_PINATA_API_KEY;
    const apiSecret = process.env.REACT_APP_PINATA_API_SECRET;
    
    const response = await fetch('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'pinata_api_key': apiKey,
        'pinata_secret_api_key': apiSecret
      },
      body: JSON.stringify({
        pinataContent: testData,
        pinataMetadata: {
          name: `Test-${Date.now()}`,
          keyvalues: {
            type: 'test',
            timestamp: new Date().toISOString()
          }
        }
      })
    });
    
    if (response.ok) {
      const result = await response.json();
      console.log('✅ IPFS upload test successful:', result);
      
      // Test retrieval
      console.log('🔍 Testing IPFS retrieval...');
      const retrieveResponse = await fetch(`https://gateway.pinata.cloud/ipfs/${result.IpfsHash}`);
      
      if (retrieveResponse.ok) {
        const retrievedData = await retrieveResponse.json();
        console.log('✅ IPFS retrieval test successful:', retrievedData);
        return result.IpfsHash;
      } else {
        console.error('❌ IPFS retrieval test failed:', retrieveResponse.status);
        return null;
      }
    } else {
      console.error('❌ IPFS upload test failed:', response.status, await response.text());
      return null;
    }
  } catch (error) {
    console.error('❌ IPFS upload test error:', error);
    return null;
  }
}

// Run all tests
async function runAllTests() {
  console.log('🚀 Starting Pinata tests...');
  
  const apiTest = await testPinataAPI();
  if (apiTest) {
    const uploadTest = await testIPFSUpload();
    if (uploadTest) {
      console.log('🎉 All Pinata tests passed! IPFS is working correctly.');
      console.log('📋 Test CID:', uploadTest);
      console.log('🔗 View at: https://gateway.pinata.cloud/ipfs/' + uploadTest);
    } else {
      console.error('❌ IPFS upload/retrieval test failed');
    }
  } else {
    console.error('❌ Pinata API test failed');
  }
}

// Export functions for manual testing
window.testPinataAPI = testPinataAPI;
window.testIPFSUpload = testIPFSUpload;
window.runAllTests = runAllTests;

console.log('📖 Available test functions:');
console.log('  - runAllTests() - Run all Pinata tests');
console.log('  - testPinataAPI() - Test API connectivity only');
console.log('  - testIPFSUpload() - Test upload/retrieval only');

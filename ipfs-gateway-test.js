// IPFS Gateway Test Tool
// Run this in your browser console to test IPFS gateways

console.log('🔧 IPFS Gateway Test Tool Loaded');

// Function to test a specific CID
window.testIPFSCID = async function(cid) {
  console.log('🧪 Testing IPFS CID:', cid);
  
  const gateways = [
    `https://ipfs.io/ipfs/${cid}`,
    `https://cloudflare-ipfs.com/ipfs/${cid}`,
    `https://gateway.pinata.cloud/ipfs/${cid}`,
    `https://dweb.link/ipfs/${cid}`,
    `https://ipfs.fleek.co/ipfs/${cid}`
  ];
  
  const results = [];
  
  for (let i = 0; i < gateways.length; i++) {
    const gateway = gateways[i];
    console.log(`\n📦 Testing gateway ${i + 1}: ${gateway}`);
    
    try {
      const startTime = Date.now();
      const response = await fetch(gateway, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
        signal: AbortSignal.timeout(10000)
      });
      
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      if (response.ok) {
        const data = await response.json();
        console.log(`✅ Gateway ${i + 1} SUCCESS (${responseTime}ms):`, data);
        results.push({
          gateway: gateway,
          status: 'SUCCESS',
          responseTime: responseTime,
          data: data
        });
      } else {
        console.log(`❌ Gateway ${i + 1} FAILED (${responseTime}ms): Status ${response.status}`);
        results.push({
          gateway: gateway,
          status: 'FAILED',
          responseTime: responseTime,
          error: `Status ${response.status}`
        });
      }
    } catch (error) {
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      console.log(`❌ Gateway ${i + 1} ERROR (${responseTime}ms):`, error.message);
      results.push({
        gateway: gateway,
        status: 'ERROR',
        responseTime: responseTime,
        error: error.message
      });
    }
  }
  
  console.log('\n📊 Summary:');
  results.forEach((result, index) => {
    console.log(`Gateway ${index + 1}: ${result.status} (${result.responseTime}ms)`);
  });
  
  const successfulGateways = results.filter(r => r.status === 'SUCCESS');
  if (successfulGateways.length > 0) {
    console.log(`\n✅ ${successfulGateways.length} gateway(s) working successfully`);
    return successfulGateways[0].data;
  } else {
    console.log('\n❌ No gateways working');
    return null;
  }
};

// Function to test your specific CID
window.testMyCID = function() {
  const cid = 'QmfQGHx4ez2npgzHXk8x3G1Vv8vPueY9kNqXcBQi3YU6cu';
  return testIPFSCID(cid);
};

console.log('📖 Available functions:');
console.log('  - testIPFSCID(cid) - Test specific CID');
console.log('  - testMyCID() - Test your current CID');

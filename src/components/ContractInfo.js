import React from 'react';

function ContractInfo() {
  return (
    <div className="contract-info">
      <div className="info-card">
        <h3>⚠️ Contract Setup Required</h3>
        <p>To use this application, you need to:</p>
        <ol>
          <li>Deploy the SSIRegistry.sol contract to Sepolia testnet</li>
          <li>Copy the deployed contract address</li>
          <li>Replace the address in src/App.js</li>
          <li>Restart the application</li>
        </ol>
        <div className="code-example">
          <p>Update this line in App.js:</p>
          <code>const contractAddress = "0x1234..."; // Your contract address</code>
        </div>
      </div>
    </div>
  );
}

export default ContractInfo;
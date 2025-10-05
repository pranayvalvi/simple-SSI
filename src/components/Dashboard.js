import React, { useState } from 'react';
import { ethers } from 'ethers';

function Dashboard({ contract, account }) {
  const [activeTab, setActiveTab] = useState('did');
  const [message, setMessage] = useState('');
  
  // Form states
  const [publicKey, setPublicKey] = useState('');
  const [schemaName, setSchemaName] = useState('');
  const [holderAddress, setHolderAddress] = useState('');
  const [credentialData, setCredentialData] = useState('');
  const [revokeHash, setRevokeHash] = useState('');

  const showMessage = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 5000);
  };

  const registerDID = async () => {
    if (!contract || !publicKey) return;
    try {
      setMessage('Registering DID...');
      const tx = await contract.registerDID(publicKey);
      await tx.wait();
      showMessage('DID registered successfully!');
      setPublicKey('');
    } catch (error) {
      showMessage('Error: ' + error.message);
    }
  };

  const registerSchema = async () => {
    if (!contract || !schemaName) return;
    try {
      const schemaHash = ethers.id(schemaName);
      setMessage('Registering schema...');
      const tx = await contract.registerSchema(schemaHash, schemaName);
      await tx.wait();
      showMessage(`Schema "${schemaName}" registered successfully!`);
      setSchemaName('');
    } catch (error) {
      showMessage('Error: ' + error.message);
    }
  };

  const issueCredential = async () => {
    if (!contract || !holderAddress || !schemaName || !credentialData) return;
    try {
      const schemaHash = ethers.id(schemaName);
      const credentialHash = ethers.id(credentialData);
      setMessage('Issuing credential...');
      const tx = await contract.issueCredential(holderAddress, schemaHash, credentialHash);
      await tx.wait();
      showMessage('Credential issued successfully!');
      setHolderAddress('');
      setCredentialData('');
    } catch (error) {
      showMessage('Error: ' + error.message);
    }
  };

  const revokeCredential = async () => {
    if (!contract || !revokeHash) return;
    try {
      setMessage('Revoking credential...');
      const tx = await contract.revokeCredential(revokeHash);
      await tx.wait();
      showMessage('Credential revoked successfully!');
      setRevokeHash('');
    } catch (error) {
      showMessage('Error: ' + error.message);
    }
  };

  if (!account) {
    return (
      <div className="dashboard-empty">
        <div className="empty-state">
          <h2>Connect Your Wallet</h2>
          <p>Please connect your MetaMask wallet to access the dashboard</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Manage your decentralized identity and credentials</p>
      </div>

      {message && <div className="message-box">{message}</div>}

      <div className="dashboard-tabs">
        <button 
          className={activeTab === 'did' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('did')}
        >
          DID Management
        </button>
        <button 
          className={activeTab === 'schema' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('schema')}
        >
          Schema Registry
        </button>
        <button 
          className={activeTab === 'issue' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('issue')}
        >
          Issue Credentials
        </button>
        <button 
          className={activeTab === 'manage' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('manage')}
        >
          Manage Credentials
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'did' && (
          <div className="tab-content">
            <h2>Register Decentralized Identifier</h2>
            <p>Create your unique DID on the blockchain to start issuing credentials.</p>
            <div className="form-group">
              <label>Public Key or Metadata</label>
              <input
                type="text"
                value={publicKey}
                onChange={(e) => setPublicKey(e.target.value)}
                placeholder="Enter your public key or metadata"
              />
            </div>
            <button onClick={registerDID} disabled={!contract}>
              Register DID
            </button>
          </div>
        )}

        {activeTab === 'schema' && (
          <div className="tab-content">
            <h2>Register Credential Schema</h2>
            <p>Define the structure and type of credentials you want to issue.</p>
            <div className="form-group">
              <label>Schema Name</label>
              <input
                type="text"
                value={schemaName}
                onChange={(e) => setSchemaName(e.target.value)}
                placeholder="e.g., University Degree, Employment Certificate"
              />
            </div>
            <button onClick={registerSchema} disabled={!contract}>
              Register Schema
            </button>
          </div>
        )}

        {activeTab === 'issue' && (
          <div className="tab-content">
            <h2>Issue Verifiable Credential</h2>
            <p>Issue a credential to a holder using a registered schema.</p>
            <div className="form-group">
              <label>Holder Address</label>
              <input
                type="text"
                value={holderAddress}
                onChange={(e) => setHolderAddress(e.target.value)}
                placeholder="0x..."
              />
            </div>
            <div className="form-group">
              <label>Schema Name</label>
              <input
                type="text"
                value={schemaName}
                onChange={(e) => setSchemaName(e.target.value)}
                placeholder="Must match registered schema"
              />
            </div>
            <div className="form-group">
              <label>Credential Data (JSON)</label>
              <textarea
                value={credentialData}
                onChange={(e) => setCredentialData(e.target.value)}
                placeholder='{"name": "John Doe", "degree": "Computer Science", "university": "MIT"}'
                rows="4"
              />
              {credentialData && (
                <small>Hash: {ethers.id(credentialData)}</small>
              )}
            </div>
            <button onClick={issueCredential} disabled={!contract}>
              Issue Credential
            </button>
          </div>
        )}

        {activeTab === 'manage' && (
          <div className="tab-content">
            <h2>Manage Credentials</h2>
            <p>Revoke credentials that are no longer valid.</p>
            <div className="form-group">
              <label>Credential Hash</label>
              <input
                type="text"
                value={revokeHash}
                onChange={(e) => setRevokeHash(e.target.value)}
                placeholder="Enter credential hash to revoke"
              />
            </div>
            <button onClick={revokeCredential} disabled={!contract} className="danger-btn">
              Revoke Credential
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
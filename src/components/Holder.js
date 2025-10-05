import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';

function Holder({ contract, account }) {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  
  // DID Registration
  const [publicKey, setPublicKey] = useState('');
  const [didDocument, setDidDocument] = useState('');
  const [isDIDRegistered, setIsDIDRegistered] = useState(false);
  
  // Credentials
  const [myCredentials, setMyCredentials] = useState([]);
  const [selectedCredential, setSelectedCredential] = useState(null);

  useEffect(() => {
    if (contract && account) {
      checkDIDStatus();
      loadHolderCredentials();
    }
  }, [contract, account]);

  const showMessage = (msg, isError = false) => {
    setMessage({ text: msg, isError });
    setTimeout(() => setMessage(''), 5000);
  };

  const checkDIDStatus = async () => {
    try {
      const did = await contract.getDID(account);
      setIsDIDRegistered(did.exists);
      if (did.exists && did.role !== 2) { // Role 2 = HOLDER
        showMessage('Warning: Your DID is not registered as a Holder. Please update your role.', true);
      }
    } catch (error) {
      console.error('Error checking DID:', error);
    }
  };

  const loadHolderCredentials = async () => {
    try {
      const credentialHashes = await contract.getHolderCredentials(account);
      const credentials = [];
      
      for (let hash of credentialHashes) {
        try {
          const cred = await contract.getCredential(hash);
          const schema = await contract.getSchema(cred.schemaHash);
          
          // Check if expired
          const isExpired = cred.expiresAt > 0 && Date.now() / 1000 > Number(cred.expiresAt);
          
          credentials.push({
            hash: hash,
            issuer: cred.issuer,
            schemaHash: cred.schemaHash,
            schemaName: schema.name,
            schemaDescription: schema.description,
            issuedAt: new Date(Number(cred.issuedAt) * 1000).toLocaleString(),
            expiresAt: cred.expiresAt > 0 ? new Date(Number(cred.expiresAt) * 1000).toLocaleString() : 'Never',
            isRevoked: cred.isRevoked,
            isExpired: isExpired,
            isValid: !cred.isRevoked && !isExpired
          });
        } catch (err) {
          console.error('Error loading credential:', err);
        }
      }
      
      setMyCredentials(credentials);
    } catch (error) {
      console.error('Error loading holder credentials:', error);
    }
  };

  const registerDID = async () => {
    if (!contract || !publicKey) {
      showMessage('Please fill in all required fields', true);
      return;
    }
    
    setLoading(true);
    try {
      const didDoc = didDocument || JSON.stringify({
        "@context": "https://www.w3.org/ns/did/v1",
        "id": `did:eth:${account}`,
        "publicKey": publicKey,
        "authentication": [publicKey]
      });
      
      setMessage({ text: 'Registering DID as Holder...', isError: false });
      const tx = await contract.registerDID(publicKey, didDoc, 2); // Role 2 = HOLDER
      await tx.wait();
      
      showMessage('✅ DID registered successfully as Holder!');
      setIsDIDRegistered(true);
      setPublicKey('');
      setDidDocument('');
    } catch (error) {
      showMessage('Error: ' + (error.reason || error.message), true);
    }
    setLoading(false);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    showMessage('Copied to clipboard!');
  };

  const exportCredential = (credential) => {
    const exportData = {
      credentialHash: credential.hash,
      holder: account,
      issuer: credential.issuer,
      schema: credential.schemaName,
      issuedAt: credential.issuedAt,
      expiresAt: credential.expiresAt,
      status: credential.isValid ? 'Valid' : (credential.isRevoked ? 'Revoked' : 'Expired')
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `credential-${credential.schemaName.replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    showMessage('Credential exported successfully!');
  };

  const shareCredential = (credential) => {
    setSelectedCredential(credential);
  };

  if (!account) {
    return (
      <div className="holder-empty">
        <div className="empty-state">
          <h2>👤 Holder Portal</h2>
          <p>Please connect your MetaMask wallet to access the Holder dashboard</p>
        </div>
      </div>
    );
  }

  return (
    <div className="holder">
      <div className="holder-header">
        <h1>👤 Holder Dashboard</h1>
        <p>Manage and share your verifiable credentials</p>
        {isDIDRegistered && (
          <div className="status-badge success">
            ✓ Registered as Holder
          </div>
        )}
      </div>

      {message && (
        <div className={`message-box ${message.isError ? 'error' : 'success'}`}>
          {message.text}
        </div>
      )}

      {!isDIDRegistered ? (
        <div className="holder-content">
          <div className="registration-section">
            <h2>Register as Holder</h2>
            <p>Create your Holder DID to receive and manage credentials</p>
            
            <div className="form-group">
              <label>Public Key *</label>
              <input
                type="text"
                value={publicKey}
                onChange={(e) => setPublicKey(e.target.value)}
                placeholder="Your public key or identifier"
              />
            </div>

            <div className="form-group">
              <label>DID Document (Optional - Auto-generated if empty)</label>
              <textarea
                value={didDocument}
                onChange={(e) => setDidDocument(e.target.value)}
                placeholder='{"@context": "https://www.w3.org/ns/did/v1", ...}'
                rows="6"
              />
            </div>

            <button 
              onClick={registerDID} 
              disabled={!contract || loading}
              className="primary-btn"
            >
              {loading ? 'Registering...' : 'Register as Holder'}
            </button>
          </div>
        </div>
      ) : (
        <div className="holder-content">
          <div className="holder-info">
            <div className="info-card">
              <h3>Your DID Address</h3>
              <div className="did-display">
                <code>{account}</code>
                <button onClick={() => copyToClipboard(account)} className="copy-btn">
                  📋 Copy
                </button>
              </div>
              <p className="info-text">
                Share this address with issuers to receive credentials
              </p>
            </div>

            <div className="stats-card">
              <div className="stat">
                <div className="stat-value">{myCredentials.length}</div>
                <div className="stat-label">Total Credentials</div>
              </div>
              <div className="stat">
                <div className="stat-value">{myCredentials.filter(c => c.isValid).length}</div>
                <div className="stat-label">Valid</div>
              </div>
              <div className="stat">
                <div className="stat-value">{myCredentials.filter(c => c.isRevoked).length}</div>
                <div className="stat-label">Revoked</div>
              </div>
              <div className="stat">
                <div className="stat-value">{myCredentials.filter(c => c.isExpired).length}</div>
                <div className="stat-label">Expired</div>
              </div>
            </div>
          </div>

          <div className="credentials-section">
            <div className="section-header">
              <h2>My Credentials</h2>
              <button onClick={loadHolderCredentials} disabled={loading} className="refresh-btn">
                🔄 Refresh
              </button>
            </div>

            {myCredentials.length === 0 ? (
              <div className="empty-state">
                <h3>No Credentials Yet</h3>
                <p>You haven't received any credentials yet. Share your DID address with issuers to get started.</p>
              </div>
            ) : (
              <div className="credentials-grid">
                {myCredentials.map((cred, idx) => (
                  <div key={idx} className={`credential-card ${cred.isValid ? 'valid' : 'invalid'}`}>
                    <div className="credential-header">
                      <h3>{cred.schemaName}</h3>
                      <span className={`status-badge ${cred.isValid ? 'valid' : 'invalid'}`}>
                        {cred.isValid ? '✓ Valid' : (cred.isRevoked ? '❌ Revoked' : '⏰ Expired')}
                      </span>
                    </div>
                    
                    <p className="credential-description">{cred.schemaDescription}</p>
                    
                    <div className="credential-details">
                      <div className="detail-row">
                        <label>Issued By:</label>
                        <span className="address">{cred.issuer.substring(0, 10)}...{cred.issuer.substring(cred.issuer.length - 8)}</span>
                      </div>
                      <div className="detail-row">
                        <label>Issued:</label>
                        <span>{cred.issuedAt}</span>
                      </div>
                      <div className="detail-row">
                        <label>Expires:</label>
                        <span>{cred.expiresAt}</span>
                      </div>
                    </div>

                    <div className="credential-actions">
                      <button 
                        onClick={() => shareCredential(cred)}
                        className="action-btn primary"
                      >
                        📤 Share
                      </button>
                      <button 
                        onClick={() => exportCredential(cred)}
                        className="action-btn secondary"
                      >
                        💾 Export
                      </button>
                      <button 
                        onClick={() => copyToClipboard(cred.hash)}
                        className="action-btn secondary"
                      >
                        📋 Copy Hash
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedCredential && (
            <div className="modal-overlay" onClick={() => setSelectedCredential(null)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h2>Share Credential</h2>
                  <button onClick={() => setSelectedCredential(null)} className="close-btn">×</button>
                </div>
                <div className="modal-body">
                  <p>Share this credential hash with verifiers:</p>
                  <div className="share-hash">
                    <code>{selectedCredential.hash}</code>
                    <button onClick={() => copyToClipboard(selectedCredential.hash)} className="copy-btn">
                      📋 Copy
                    </button>
                  </div>
                  <div className="share-info">
                    <h3>Verification Details</h3>
                    <p><strong>Schema:</strong> {selectedCredential.schemaName}</p>
                    <p><strong>Status:</strong> {selectedCredential.isValid ? 'Valid ✓' : 'Invalid ✗'}</p>
                    <p><strong>Issued:</strong> {selectedCredential.issuedAt}</p>
                    <p><strong>Expires:</strong> {selectedCredential.expiresAt}</p>
                  </div>
                </div>
                <div className="modal-footer">
                  <button onClick={() => setSelectedCredential(null)} className="secondary-btn">
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Holder;


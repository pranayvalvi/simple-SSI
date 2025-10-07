import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { QRCodeSVG } from 'qrcode.react';
import { parseBlockchainError } from '../utils/errorHandler';
import { formatAddress, formatDate, getTimeUntilExpiry, copyToClipboard as copyText } from '../utils/helpers';
import { retrieveCredentialFromIPFS, isIPFSConfigured } from '../utils/ipfsService';
import { createDID } from '../utils/didResolver';
import { createVerifiablePresentation } from '../utils/verifiableCredentials';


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
  
  // W3C & IPFS
  const [viewingCredentialData, setViewingCredentialData] = useState(null);
  const [loadingIPFS, setLoadingIPFS] = useState(false);

  useEffect(() => {
    if (contract && account) {
      checkDIDStatus();
      loadHolderCredentials();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      showMessage(parseBlockchainError(error), true);
    }
    setLoading(false);
  };

  const copyToClipboard = async (text) => {
    const success = await copyText(text);
    if (success) {
      showMessage('✅ Copied to clipboard!');
    } else {
      showMessage('Failed to copy. Please copy manually.', true);
    }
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


  const viewFullCredential = async (credential) => {
    setLoadingIPFS(true);
    try {
      let ipfsCID = null;
      
      // Try to get IPFS CID from contract (v3)
      try {
        const credResult = await contract.getCredential(credential.hash);
        console.log('Contract getCredential result:', credResult);
        
        // v3 contract returns array with ipfsCID at index 8
        // Also accessible as credResult.ipfsCID or credResult[8]
        if (credResult && credResult.length >= 9) {
          ipfsCID = credResult[8]; // ipfsCID is the 9th return value (index 8)
        } else if (credResult.ipfsCID) {
          ipfsCID = credResult.ipfsCID;
        }
        
        console.log('IPFS CID from contract:', ipfsCID);
      } catch (error) {
        console.log('Error getting ipfsCID from contract:', error);
      }
      
      // Fallback: Check localStorage for CID (same browser that issued)
      if (!ipfsCID || ipfsCID === '') {
        const cidMapping = JSON.parse(localStorage.getItem('ipfs_credentials') || '{}');
        ipfsCID = cidMapping[credential.hash];
        console.log('IPFS CID from localStorage:', ipfsCID);
      }
      
      // Retrieve from IPFS
      if (ipfsCID && ipfsCID !== '') {
        setMessage({ text: '📦 Retrieving from IPFS...', isError: false });
        console.log('Fetching from IPFS:', ipfsCID);
        
        const fullData = await retrieveCredentialFromIPFS(ipfsCID);
        console.log('Retrieved data:', fullData);
        
        setViewingCredentialData({
          ...credential,
          fullData: fullData,
          ipfsCID: ipfsCID
        });
        
        showMessage('✅ Retrieved from IPFS!');
      } else {
        console.error('No IPFS CID found for credential:', credential.hash);
        showMessage('⚠️ This credential was not stored on IPFS.\n\nMake sure to enable the IPFS checkbox when issuing credentials.', true);
      }
    } catch (error) {
      console.error('IPFS retrieval error:', error);
      showMessage('Error: ' + error.message, true);
    }
    setLoadingIPFS(false);
  };

  const createPresentation = (credential) => {
    try {
      const holderDID = createDID(account, 'sepolia');
      
      // Create W3C Verifiable Presentation
      const presentation = createVerifiablePresentation(
        credential.fullData || credential,
        holderDID
      );
      
      // Download as JSON
      const blob = new Blob([JSON.stringify(presentation, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `presentation-${credential.schemaName.replace(/\s+/g, '-')}.json`;
      a.click();
      URL.revokeObjectURL(url);
      
      showMessage('✅ Verifiable Presentation created!');
    } catch (error) {
      showMessage('Error creating presentation: ' + error.message, true);
    }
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
            
            {/* IPFS Info */}
            {isIPFSConfigured() && (
              <div className="ipfs-info-banner">
                <p>💡 <strong>Tip:</strong> Click "📦 View IPFS" on any credential to see full details stored on decentralized storage</p>
              </div>
            )}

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
                        <span 
                          className="address clickable" 
                          onClick={() => copyToClipboard(cred.issuer)}
                          title="Click to copy full address"
                        >
                          {formatAddress(cred.issuer)}
                        </span>
                      </div>
                      <div className="detail-row">
                        <label>Issued:</label>
                        <span>{cred.issuedAt}</span>
                      </div>
                      <div className="detail-row">
                        <label>Expires:</label>
                        <span>
                          {cred.expiresAt}
                          {!cred.isExpired && !cred.isRevoked && cred.expiresAt !== 'Never' && (
                            <small className="expiry-countdown"> ({getTimeUntilExpiry(cred.expiresAt)})</small>
                          )}
                        </span>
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
                      <button 
                        onClick={() => viewFullCredential(cred)}
                        className="action-btn secondary"
                        disabled={loadingIPFS}
                        title="View full credential data from IPFS"
                      >
                        {loadingIPFS ? '⏳ Loading...' : '📦 View Full Data'}
                      </button>
                      <button 
                        onClick={() => createPresentation(cred)}
                        className="action-btn secondary"
                        title="Create W3C Verifiable Presentation"
                      >
                        📄 Create VP
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* View Full Credential Modal */}
          {viewingCredentialData && (
            <div className="modal-overlay" onClick={() => setViewingCredentialData(null)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h2>📄 Full Credential Data</h2>
                  <button onClick={() => setViewingCredentialData(null)} className="close-btn">×</button>
                </div>
                <div className="modal-body">
                  <h3>W3C Verifiable Credential:</h3>
                  <pre className="vc-display">
                    {JSON.stringify(viewingCredentialData.fullData, null, 2)}
                  </pre>
                  <div className="ipfs-info">
                    <p><strong>IPFS CID:</strong> {viewingCredentialData.ipfsCID}</p>
                    <p>
                      <a 
                        href={`https://gateway.pinata.cloud/ipfs/${viewingCredentialData.ipfsCID}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        🔗 View on Pinata Gateway
                      </a>
                    </p>
                  </div>
                </div>
                <div className="modal-footer">
                  <button onClick={() => setViewingCredentialData(null)} className="secondary-btn">
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {selectedCredential && (
            <div className="modal-overlay" onClick={() => setSelectedCredential(null)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h2>📤 Share Credential</h2>
                  <button onClick={() => setSelectedCredential(null)} className="close-btn">×</button>
                </div>
                <div className="modal-body">
                  <p className="modal-intro">Share this credential with verifiers using any method below:</p>
                  
                  {/* QR Code Section */}
                  <div className="qr-code-section">
                    <h3>📱 Scan QR Code</h3>
                    <div className="qr-code-container">
                      <QRCodeSVG 
                        value={`${window.location.origin}/verify?hash=${selectedCredential.hash}`}
                        size={200}
                        level="H"
                        bgColor="#ffffff"
                        fgColor="#000000"
                        includeMargin={true}
                      />
                      <p className="qr-help">📲 Scan with mobile device to verify instantly</p>
                    </div>
                  </div>

                  {/* Shareable Link Section */}
                  <div className="share-link-section">
                    <h3>🔗 Shareable Link</h3>
                    <div className="share-link">
                      <input 
                        readOnly 
                        value={`${window.location.origin}/verify?hash=${selectedCredential.hash}`}
                        className="share-input"
                        onClick={(e) => e.target.select()}
                      />
                      <button 
                        onClick={() => {
                          copyToClipboard(`${window.location.origin}/verify?hash=${selectedCredential.hash}`);
                          showMessage('Link copied to clipboard!');
                        }}
                        className="copy-btn"
                      >
                        🔗 Copy Link
                      </button>
                    </div>
                  </div>

                  {/* Credential Hash Section */}
                  <div className="share-hash-section">
                    <h3>🔐 Credential Hash</h3>
                    <div className="share-hash">
                      <code>{selectedCredential.hash}</code>
                      <button onClick={() => {
                        copyToClipboard(selectedCredential.hash);
                        showMessage('Hash copied to clipboard!');
                      }} className="copy-btn">
                        📋 Copy Hash
                      </button>
                    </div>
                  </div>
                  
                  {/* Credential Info */}
                  <div className="share-info">
                    <h3>ℹ️ Credential Details</h3>
                    <div className="info-grid">
                      <div className="info-item">
                        <label>Type:</label>
                        <span>{selectedCredential.schemaName}</span>
                      </div>
                      <div className="info-item">
                        <label>Status:</label>
                        <span className={selectedCredential.isValid ? 'status-valid' : 'status-invalid'}>
                          {selectedCredential.isValid ? '✓ Valid' : '✗ Invalid'}
                        </span>
                      </div>
                      <div className="info-item">
                        <label>Issued:</label>
                        <span>{selectedCredential.issuedAt}</span>
                      </div>
                      <div className="info-item">
                        <label>Expires:</label>
                        <span>{selectedCredential.expiresAt}</span>
                      </div>
                    </div>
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


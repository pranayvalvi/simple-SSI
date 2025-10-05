import React, { useState } from 'react';
import { ethers } from 'ethers';

function Verify({ contract, account }) {
  const [credentialHash, setCredentialHash] = useState('');
  const [verificationResult, setVerificationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [credentialData, setCredentialData] = useState('');
  const [schemaInfo, setSchemaInfo] = useState(null);

  const verifyCredential = async () => {
    if (!contract || !credentialHash) return;
    
    setLoading(true);
    try {
      // Call verifyCredential which emits event and checks validity
      const tx = await contract.verifyCredential(credentialHash);
      const receipt = await tx.wait();
      
      // Get full credential details
      const cred = await contract.getCredential(credentialHash);
      
      // Get schema information
      let schema = null;
      if (cred.exists) {
        schema = await contract.getSchema(cred.schemaHash);
      }
      
      // Check if expired
      const isExpired = cred.expiresAt > 0 && Date.now() / 1000 > Number(cred.expiresAt);
      const isValid = cred.exists && !cred.isRevoked && !isExpired;
      
      setVerificationResult({
        isValid,
        issuer: cred.issuer,
        holder: cred.holder,
        issuedAt: cred.issuedAt > 0 ? new Date(Number(cred.issuedAt) * 1000).toLocaleString() : 'N/A',
        expiresAt: cred.expiresAt > 0 ? new Date(Number(cred.expiresAt) * 1000).toLocaleString() : 'Never',
        isRevoked: cred.isRevoked,
        revokedAt: cred.revokedAt > 0 ? new Date(Number(cred.revokedAt) * 1000).toLocaleString() : 'N/A',
        isExpired,
        exists: cred.exists,
        hash: credentialHash
      });
      
      setSchemaInfo(schema);
    } catch (error) {
      setVerificationResult({
        isValid: false,
        exists: false,
        error: error.message
      });
      setSchemaInfo(null);
    }
    setLoading(false);
  };

  const generateHashFromData = () => {
    if (credentialData) {
      const hash = ethers.id(credentialData);
      setCredentialHash(hash);
    }
  };

  const reset = () => {
    setCredentialHash('');
    setVerificationResult(null);
    setCredentialData('');
    setSchemaInfo(null);
  };

  return (
    <div className="verify">
      <div className="verify-header">
        <h1>🔍 Credential Verification</h1>
        <p>Verify the authenticity and status of any credential on the blockchain</p>
        <p className="sub-info">Anyone can verify credentials - no registration required</p>
      </div>

      <div className="verify-container">
        <div className="verify-input">
          <div className="input-methods">
            <div className="method-card">
              <h3>Method 1: Direct Hash Verification</h3>
              <p>If you have the credential hash, enter it directly:</p>
              <div className="form-group">
                <label>Credential Hash</label>
                <input
                  type="text"
                  value={credentialHash}
                  onChange={(e) => setCredentialHash(e.target.value)}
                  placeholder="0x..."
                />
              </div>
            </div>

            <div className="method-divider">OR</div>

            <div className="method-card">
              <h3>Method 2: Generate Hash from Data</h3>
              <p>Paste the credential JSON data to generate its hash:</p>
              <div className="form-group">
                <label>Credential Data (JSON)</label>
                <textarea
                  value={credentialData}
                  onChange={(e) => setCredentialData(e.target.value)}
                  placeholder='{"name": "John Doe", "degree": "Computer Science"}'
                  rows="4"
                />
              </div>
              <button onClick={generateHashFromData} className="secondary-btn">
                Generate Hash
              </button>
              {credentialData && (
                <div className="generated-hash">
                  <small>Generated Hash: {ethers.id(credentialData)}</small>
                </div>
              )}
            </div>
          </div>

          <div className="verify-actions">
            <button 
              onClick={verifyCredential} 
              disabled={!contract || !credentialHash || loading}
              className="verify-btn"
            >
              {loading ? 'Verifying...' : 'Verify Credential'}
            </button>
            <button onClick={reset} className="reset-btn">
              Reset
            </button>
          </div>
        </div>

        {verificationResult && (
          <div className="verification-result">
            <div className={`result-card ${verificationResult.isValid ? 'valid' : 'invalid'}`}>
              <div className="result-header">
                <div className="result-icon">
                  {verificationResult.isValid ? '✅' : '❌'}
                </div>
                <h3>
                  {verificationResult.isValid ? 'Credential Valid' : 
                   verificationResult.exists ? (verificationResult.isRevoked ? 'Credential Revoked' : 'Credential Expired') : 
                   'Credential Not Found'}
                </h3>
              </div>
              
              <div className="result-details">
                {verificationResult.exists ? (
                  <>
                    {schemaInfo && schemaInfo.exists && (
                      <>
                        <div className="detail-item">
                          <label>Credential Type:</label>
                          <span className="highlight">{schemaInfo.name}</span>
                        </div>
                        <div className="detail-item">
                          <label>Description:</label>
                          <span>{schemaInfo.description}</span>
                        </div>
                      </>
                    )}
                    <div className="detail-item">
                      <label>Status:</label>
                      <span className={`status-${verificationResult.isValid ? 'valid' : 'invalid'}`}>
                        {verificationResult.isValid ? '✓ Active & Verified' : 
                         verificationResult.isRevoked ? '❌ Revoked' : '⏰ Expired'}
                      </span>
                    </div>
                    <div className="detail-item">
                      <label>Issuer:</label>
                      <span className="address">{verificationResult.issuer}</span>
                    </div>
                    <div className="detail-item">
                      <label>Holder:</label>
                      <span className="address">{verificationResult.holder}</span>
                    </div>
                    <div className="detail-item">
                      <label>Issued At:</label>
                      <span>{verificationResult.issuedAt}</span>
                    </div>
                    <div className="detail-item">
                      <label>Expires At:</label>
                      <span>{verificationResult.expiresAt}</span>
                    </div>
                    {verificationResult.isRevoked && (
                      <div className="detail-item">
                        <label>Revoked At:</label>
                        <span>{verificationResult.revokedAt}</span>
                      </div>
                    )}
                    <div className="detail-item">
                      <label>Credential Hash:</label>
                      <span className="hash">{verificationResult.hash}</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="detail-item">
                      <label>Status:</label>
                      <span className="status-invalid">Not Found</span>
                    </div>
                    <div className="detail-item">
                      <label>Reason:</label>
                      <span>This credential does not exist on the blockchain</span>
                    </div>
                    {verificationResult.error && (
                      <div className="detail-item">
                        <label>Error:</label>
                        <span className="error-text">{verificationResult.error}</span>
                      </div>
                    )}
                  </>
                )}
              </div>
              
              {verificationResult.isValid && (
                <div className="verification-badge">
                  <div className="badge-icon">✓</div>
                  <div className="badge-text">
                    <strong>Verification Successful</strong>
                    <p>This credential is valid and has been verified on the blockchain</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="verification-info">
        <h2>How Verification Works</h2>
        <div className="info-grid">
          <div className="info-item">
            <div className="info-icon">🔍</div>
            <h4>Hash-Based Verification</h4>
            <p>Credentials are verified using cryptographic hashes stored on the blockchain</p>
          </div>
          <div className="info-item">
            <div className="info-icon">⚡</div>
            <h4>Instant Results</h4>
            <p>Verification happens instantly without contacting the issuer</p>
          </div>
          <div className="info-item">
            <div className="info-icon">🔒</div>
            <h4>Privacy Preserved</h4>
            <p>Only the hash is checked, keeping credential data private</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Verify;
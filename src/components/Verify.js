import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { parseBlockchainError } from '../utils/errorHandler';
import { formatAddress, formatDate } from '../utils/helpers';
import { retrieveCredentialFromIPFS, isIPFSConfigured } from '../utils/ipfsService';
import { validateVerifiableCredential, isCredentialExpired } from '../utils/verifiableCredentials';
import { createDID } from '../utils/didResolver';

function Verify({ contract, account }) {
  const [credentialHash, setCredentialHash] = useState('');
  const [verificationResult, setVerificationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [credentialData, setCredentialData] = useState('');
  const [schemaInfo, setSchemaInfo] = useState(null);
  
  // W3C VC support
  const [fullCredentialData, setFullCredentialData] = useState(null);
  const [w3cValidation, setW3cValidation] = useState(null);

  // Auto-fill credential hash from URL parameter
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hashParam = params.get('hash');
    if (hashParam) {
      setCredentialHash(hashParam);
      // Auto-verify if hash is in URL
      if (contract && hashParam.startsWith('0x')) {
        setTimeout(() => verifyCredentialFromHash(hashParam), 500);
      }
    }
  }, [contract]);

  const verifyCredentialFromHash = async (hash) => {
    const hashToVerify = hash || credentialHash;
    if (!contract || !hashToVerify) return;
    
    setLoading(true);
    try {
      // Call NEW view function - completely FREE!
      const result = await contract.verifyCredential(hashToVerify);
      
      // Get full credential details
      const cred = await contract.getCredential(hashToVerify);
      
      // Get schema information
      let schema = null;
      if (cred.exists) {
        try {
          schema = await contract.getSchema(cred.schemaHash);
        } catch (err) {
          console.error('Error loading schema:', err);
        }
      }
      
      // Check if expired
      const isExpired = cred.expiresAt > 0 && Date.now() / 1000 > Number(cred.expiresAt);
      
      setVerificationResult({
        isValid: result.isValid,
        issuer: result.issuer,
        holder: result.holder,
        issuedAt: result.issuedAt > 0 ? new Date(Number(result.issuedAt) * 1000).toLocaleString() : 'N/A',
        expiresAt: result.expiresAt > 0 ? new Date(Number(result.expiresAt) * 1000).toLocaleString() : 'Never',
        isRevoked: result.isRevoked,
        revokedAt: cred.revokedAt > 0 ? new Date(Number(cred.revokedAt) * 1000).toLocaleString() : 'N/A',
        isExpired,
        exists: cred.exists,
        hash: hashToVerify,
        ipfsCID: cred.ipfsCID || '' // Get IPFS CID if available
      });
      
      setSchemaInfo(schema);
      
      // Try to load full credential from IPFS if available
      if (cred.ipfsCID && cred.ipfsCID !== '' && isIPFSConfigured()) {
        try {
          const fullData = await retrieveCredentialFromIPFS(cred.ipfsCID);
          setFullCredentialData(fullData);
          
          // Validate W3C format if it looks like a VC
          if (fullData['@context'] && fullData.type) {
            const validation = validateVerifiableCredential(fullData);
            setW3cValidation(validation);
            console.log('W3C VC Validation:', validation);
          }
        } catch (err) {
          console.log('Could not retrieve from IPFS:', err);
        }
      }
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

  const verifyCredential = () => verifyCredentialFromHash();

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
                      <span className="address" title={verificationResult.issuer}>
                        {formatAddress(verificationResult.issuer, 10, 8)}
                      </span>
                    </div>
                    <div className="detail-item">
                      <label>Holder:</label>
                      <span className="address" title={verificationResult.holder}>
                        {formatAddress(verificationResult.holder, 10, 8)}
                      </span>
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
                    
                    {/* W3C DID Display */}
                    <div className="detail-item">
                      <label>Issuer DID:</label>
                      <span className="did">{createDID(verificationResult.issuer, 'sepolia')}</span>
                    </div>
                    <div className="detail-item">
                      <label>Holder DID:</label>
                      <span className="did">{createDID(verificationResult.holder, 'sepolia')}</span>
                    </div>

                    {/* Show IPFS data if available */}
                    {verificationResult.ipfsCID && verificationResult.ipfsCID !== '' && (
                      <div className="detail-item">
                        <label>IPFS Storage:</label>
                        <a 
                          href={`https://gateway.pinata.cloud/ipfs/${verificationResult.ipfsCID}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ipfs-link"
                        >
                          📦 View on IPFS
                        </a>
                      </div>
                    )}

                    {/* User Credentials Card */}
                    {fullCredentialData && fullCredentialData.credentialSubject && (
                      <div className="user-credentials-section">
                        <h4>📋 User Credentials</h4>
                        <div className="credentials-card">
                          <div className="credentials-header">
                            <div className="credential-icon">
                              {fullCredentialData.type && fullCredentialData.type.includes('IdentityCredential') ? '🆔' :
                               fullCredentialData.type && fullCredentialData.type.includes('UniversityDegreeCredential') ? '🎓' :
                               fullCredentialData.type && fullCredentialData.type.includes('ProfessionalCertificationCredential') ? '📜' :
                               fullCredentialData.type && fullCredentialData.type.includes('EmploymentCredential') ? '💼' :
                               fullCredentialData.type && fullCredentialData.type.includes('MedicalLicenseCredential') ? '⚕️' :
                               fullCredentialData.type && fullCredentialData.type.includes('TrainingCertificateCredential') ? '📖' :
                               '📋'}
                            </div>
                            <h5>
                              {fullCredentialData.type && fullCredentialData.type.includes('IdentityCredential') ? 'Identity Information' :
                               fullCredentialData.type && fullCredentialData.type.includes('UniversityDegreeCredential') ? 'Academic Credentials' :
                               fullCredentialData.type && fullCredentialData.type.includes('ProfessionalCertificationCredential') ? 'Professional Certification' :
                               fullCredentialData.type && fullCredentialData.type.includes('EmploymentCredential') ? 'Employment Information' :
                               fullCredentialData.type && fullCredentialData.type.includes('MedicalLicenseCredential') ? 'Medical License' :
                               fullCredentialData.type && fullCredentialData.type.includes('TrainingCertificateCredential') ? 'Training Certificate' :
                               'Credential Information'}
                            </h5>
                          </div>
                          <div className="credentials-content">
                            {Object.entries(fullCredentialData.credentialSubject)
                              .filter(([key]) => key !== 'id') // Exclude the DID id
                              .map(([key, value]) => {
                                // Format field names to be more user-friendly
                                const formatFieldName = (fieldName) => {
                                  const fieldNameMap = {
                                    'fullName': 'Full Name',
                                    'dateOfBirth': 'Date of Birth',
                                    'nationality': 'Nationality',
                                    'idType': 'ID Type',
                                    'idNumber': 'ID Number',
                                    'issuingCountry': 'Issuing Country',
                                    'issueDate': 'Issue Date',
                                    'expiryDate': 'Expiry Date',
                                    'studentName': 'Student Name',
                                    'studentId': 'Student ID',
                                    'degree': 'Degree',
                                    'major': 'Major',
                                    'university': 'University',
                                    'graduationDate': 'Graduation Date',
                                    'gpa': 'GPA',
                                    'honors': 'Honors',
                                    'holderName': 'Holder Name',
                                    'certificationType': 'Certification Type',
                                    'certificationId': 'Certification ID',
                                    'issuingOrganization': 'Issuing Organization',
                                    'level': 'Level',
                                    'employeeName': 'Employee Name',
                                    'employeeId': 'Employee ID',
                                    'companyName': 'Company Name',
                                    'position': 'Position',
                                    'department': 'Department',
                                    'startDate': 'Start Date',
                                    'endDate': 'End Date',
                                    'employmentType': 'Employment Type',
                                    'salary': 'Salary',
                                    'physicianName': 'Physician Name',
                                    'licenseNumber': 'License Number',
                                    'licenseType': 'License Type',
                                    'specialization': 'Specialization',
                                    'issuingBoard': 'Issuing Board',
                                    'boardCertified': 'Board Certified',
                                    'participantName': 'Participant Name',
                                    'courseName': 'Course Name',
                                    'courseCode': 'Course Code',
                                    'trainingProvider': 'Training Provider',
                                    'completionDate': 'Completion Date',
                                    'duration': 'Duration',
                                    'score': 'Score',
                                    'status': 'Status'
                                  };
                                  
                                  return fieldNameMap[fieldName] || 
                                         fieldName.replace(/([A-Z])/g, ' $1')
                                                  .replace(/^./, str => str.toUpperCase());
                                };

                                return (
                                  <div key={key} className="credential-field">
                                    <label className="field-label">
                                      {formatFieldName(key)}
                                    </label>
                                    <span className="field-value">{value}</span>
                                  </div>
                                );
                              })}
                          </div>
                        </div>
                        
                        {/* W3C Validation Status */}
                        {w3cValidation && (
                          <div className={`w3c-validation ${w3cValidation.valid ? 'valid' : 'invalid'}`}>
                            {w3cValidation.valid ? (
                              <span>✅ Valid </span>
                            ) : (
                              <>
                                <span>❌ Invalid </span>
                                <ul>
                                  {w3cValidation.errors.map((err, i) => (
                                    <li key={i}>{err}</li>
                                  ))}
                                </ul>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    )}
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
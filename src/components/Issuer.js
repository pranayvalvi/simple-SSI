import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { useNavigate } from 'react-router-dom';
import TemplateBuilder from './TemplateBuilder';
import { parseBlockchainError, validateInput } from '../utils/errorHandler';
import { storeCredentialOnIPFS, isIPFSConfigured } from '../utils/ipfsService';
import { createCredentialFromTemplate, getCredentialHash } from '../utils/verifiableCredentials';
import { createDID } from '../utils/didResolver';
import { getRegistrationProfile } from '../utils/registrationService';

function Issuer({ contract, account }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('schema');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Registration status
  const [isDIDRegistered, setIsDIDRegistered] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);
  const [profileData, setProfileData] = useState(null);
  
  // Schema Registration
  const [schemaName, setSchemaName] = useState('');
  const [schemaDescription, setSchemaDescription] = useState('');
  const [registeredSchemas, setRegisteredSchemas] = useState([]);
  
  // Credential Issuance
  const [holderAddress, setHolderAddress] = useState('');
  const [selectedSchema, setSelectedSchema] = useState('');
  const [credentialData, setCredentialData] = useState('');
  const [expiryDays, setExpiryDays] = useState('0');
  const [issuedCredentials, setIssuedCredentials] = useState([]);
  
  // Template mode
  const [useTemplates, setUseTemplates] = useState(true);
  
  // IPFS support
  const [useIPFS, setUseIPFS] = useState(isIPFSConfigured());
  const [ipfsStatus, setIpfsStatus] = useState('');
  
  // W3C VC format
  const [useW3CFormat, setUseW3CFormat] = useState(true);
  const [generatedVC, setGeneratedVC] = useState(null);

  useEffect(() => {
    if (contract && account) {
      checkRegistrationStatus();
      loadIssuerData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contract, account]);

  const showMessage = (msg, isError = false) => {
    setMessage({ text: msg, isError });
    setTimeout(() => setMessage(''), 5000);
  };

  const checkRegistrationStatus = async () => {
    try {
      const did = await contract.getDID(account);
      setIsDIDRegistered(did.exists);
      
      if (did.exists && did.role !== 1) { // Role 1 = ISSUER
        showMessage('Warning: Your DID is not registered as an Issuer. Please update your role.', true);
        return;
      }
      
      // Check if user has completed registration profile
      const profile = await getRegistrationProfile(account);
      setHasProfile(!!profile);
      setProfileData(profile);
      
      // If DID exists but no profile, they need to complete registration
      if (did.exists && !profile) {
        showMessage('Please complete your registration profile to access all features.', true);
      }
    } catch (error) {
      console.error('Error checking registration status:', error);
    }
  };

  const loadIssuerData = async () => {
    try {
      const credentialHashes = await contract.getIssuerCredentials(account);
      const credentials = [];
      
      for (let hash of credentialHashes) {
        try {
          const cred = await contract.getCredential(hash);
          credentials.push({
            hash: hash,
            holder: cred.holder,
            issuedAt: new Date(Number(cred.issuedAt) * 1000).toLocaleString(),
            expiresAt: cred.expiresAt > 0 ? new Date(Number(cred.expiresAt) * 1000).toLocaleString() : 'Never',
            isRevoked: cred.isRevoked,
            schemaHash: cred.schemaHash
          });
        } catch (err) {
          console.error('Error loading credential:', err);
        }
      }
      
      setIssuedCredentials(credentials);
    } catch (error) {
      console.error('Error loading issuer data:', error);
    }
  };


  const registerSchema = async () => {
    if (!contract || !schemaName || !schemaDescription) {
      showMessage('Please fill in all required fields', true);
      return;
    }
    
    // Additional security check: Ensure user is registered as Issuer
    if (!isDIDRegistered) {
      showMessage('You must be registered as an Issuer to create schemas', true);
      return;
    }
    
    setLoading(true);
    try {
      const schemaHash = ethers.id(schemaName);
      setMessage({ text: 'Registering schema...', isError: false });
      
      const tx = await contract.registerSchema(schemaHash, schemaName, schemaDescription);
      await tx.wait();
      
      showMessage(`✅ Schema "${schemaName}" registered successfully!`);
      setRegisteredSchemas([...registeredSchemas, { name: schemaName, hash: schemaHash, description: schemaDescription }]);
      setSchemaName('');
      setSchemaDescription('');
    } catch (error) {
      showMessage(parseBlockchainError(error), true);
    }
    setLoading(false);
  };

  const issueCredential = async () => {
    if (!contract || !holderAddress || !selectedSchema || !credentialData) {
      showMessage('Please fill in all required fields', true);
      return;
    }
    
    // Additional security check: Ensure user is registered as Issuer
    if (!isDIDRegistered) {
      showMessage('You must be registered as an Issuer to issue credentials', true);
      return;
    }
    
    setLoading(true);
    try {
      // Validate holder address
      if (!ethers.isAddress(holderAddress)) {
        showMessage('Invalid holder address', true);
        setLoading(false);
        return;
      }

      let finalCredentialData = credentialData;
      let verifiableCredential = null;

      // Create W3C Verifiable Credential if enabled
      if (useW3CFormat && useTemplates) {
        setMessage({ text: '📄 Creating W3C Verifiable Credential...', isError: false });
        
        const credData = JSON.parse(credentialData);
        const expiryDaysNum = parseInt(expiryDays) || 0;
        
        verifiableCredential = createCredentialFromTemplate(
          selectedSchema,
          credData,
          account,
          holderAddress,
          expiryDaysNum
        );
        
        setGeneratedVC(verifiableCredential);
        finalCredentialData = JSON.stringify(verifiableCredential);
        console.log('📄 W3C VC Created:', verifiableCredential);
      }

      const schemaHash = ethers.id(selectedSchema);
      const credentialHash = useW3CFormat && verifiableCredential 
        ? getCredentialHash(verifiableCredential)
        : ethers.id(finalCredentialData);
      
      // Calculate expiration timestamp
      let expiresAt = 0;
      if (expiryDays && parseInt(expiryDays) > 0) {
        expiresAt = Math.floor(Date.now() / 1000) + (parseInt(expiryDays) * 24 * 60 * 60);
      }
      
      // Store on IPFS if enabled
      let ipfsCID = '';
      if (useIPFS && isIPFSConfigured()) {
        try {
          setMessage({ text: '📦 Storing on IPFS (Pinata)...', isError: false });
          const dataToStore = useW3CFormat && verifiableCredential 
            ? verifiableCredential 
            : JSON.parse(finalCredentialData);
          
          ipfsCID = await storeCredentialOnIPFS(dataToStore);
          setIpfsStatus(`✅ Stored on IPFS: ${ipfsCID.substring(0, 20)}...`);
          console.log('📦 IPFS CID:', ipfsCID);
          console.log('🔗 Pinata: https://gateway.pinata.cloud/ipfs/' + ipfsCID);
          console.log('🔗 Public: https://ipfs.io/ipfs/' + ipfsCID);
          
          // Store CID mapping locally (workaround for v2 contract)
          const cidMapping = JSON.parse(localStorage.getItem('ipfs_credentials') || '{}');
          cidMapping[credentialHash] = ipfsCID;
          localStorage.setItem('ipfs_credentials', JSON.stringify(cidMapping));
        } catch (error) {
          console.error('IPFS storage failed:', error);
          setIpfsStatus('⚠️ IPFS storage failed, continuing without it');
        }
      }
      
      setMessage({ text: '⛓️ Issuing credential on blockchain...', isError: false });
      
      // Use v3 function if IPFS CID exists
      let tx;
      if (ipfsCID && ipfsCID !== '') {
        console.log('Using issueCredentialWithIPFS (v3 contract)');
        // v3 contract function requires signature - for now use empty bytes
        const emptySignature = '0x';
        tx = await contract.issueCredentialWithIPFS(
          holderAddress, 
          schemaHash, 
          credentialHash, 
          expiresAt,
          ipfsCID,
          emptySignature
        );
      } else {
        console.log('Using standard issueCredential');
        tx = await contract.issueCredential(holderAddress, schemaHash, credentialHash, expiresAt);
      }
      
      await tx.wait();
      
      const successMsg = '✅ Credential issued!' + 
        (useW3CFormat ? ' (W3C compliant)' : '') +
        (ipfsCID ? ' (Stored on IPFS)' : '');
      
      showMessage(successMsg);
      setHolderAddress('');
      setCredentialData('');
      setExpiryDays('0');
      setIpfsStatus('');
      setGeneratedVC(null);
      
      // Reload issued credentials
      await loadIssuerData();
    } catch (error) {
      showMessage(parseBlockchainError(error), true);
      setIpfsStatus('');
    }
    setLoading(false);
  };

  const revokeCredential = async (credentialHash) => {
    if (!window.confirm('Are you sure you want to revoke this credential?')) {
      return;
    }
    
    // Additional security check: Ensure user is registered as Issuer
    if (!isDIDRegistered) {
      showMessage('You must be registered as an Issuer to revoke credentials', true);
      return;
    }
    
    setLoading(true);
    try {
      setMessage({ text: 'Revoking credential...', isError: false });
      const tx = await contract.revokeCredential(credentialHash);
      await tx.wait();
      
      showMessage('✅ Credential revoked successfully!');
      await loadIssuerData();
    } catch (error) {
      showMessage(parseBlockchainError(error), true);
    }
    setLoading(false);
  };

  if (!account) {
    return (
      <div className="issuer-empty">
        <div className="empty-state">
          <h2>🔐 Issuer Portal</h2>
          <p>Please connect your MetaMask wallet to access the Issuer dashboard</p>
        </div>
      </div>
    );
  }

  return (
    <div className="issuer">
      <div className="issuer-header">
        <h1>🏢 Issuer Dashboard</h1>
        <p>Issue and manage verifiable credentials for your organization</p>
        {isDIDRegistered && (
          <div className="status-badge success">
            ✓ Registered as Issuer
          </div>
        )}
      </div>

      {message && (
        <div className={`message-box ${message.isError ? 'error' : 'success'}`}>
          {message.text}
        </div>
      )}

      {!isDIDRegistered ? (
        <div className="registration-prompt">
          <div className="prompt-card">
            <h2>🚀 Complete Your Registration</h2>
            <p>To start issuing verifiable credentials, you need to complete your organization registration.</p>
            <div className="prompt-actions">
              <button 
                onClick={() => navigate('/register/issuer')}
                className="primary-btn"
              >
                Start Registration
              </button>
              <button 
                onClick={() => navigate('/profile')}
                className="secondary-btn"
              >
                View Profile
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="issuer-tabs">
          <button 
            className={activeTab === 'schema' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('schema')}
          >
            1. Create Schemas
          </button>
          <button 
            className={activeTab === 'issue' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('issue')}
          >
            2. Issue Credentials
          </button>
          <button 
            className={activeTab === 'manage' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('manage')}
          >
            3. Manage Issued
          </button>
        </div>
      )}

      <div className="issuer-content">
        {activeTab === 'schema' && (
          <div className="tab-content">
            <h2>Create Credential Schema</h2>
            <p>Define the type of credentials you will issue</p>
            
            {!isDIDRegistered && (
              <div className="security-warning">
                <h3>🔒 Issuer Registration Required</h3>
                <p>You must complete your Issuer registration before creating schemas.</p>
                <button 
                  onClick={() => navigate('/register/issuer')}
                  className="primary-btn"
                >
                  Complete Registration
                </button>
              </div>
            )}
            
            <div className="form-group">
              <label>Schema Name *</label>
              <input
                type="text"
                value={schemaName}
                onChange={(e) => setSchemaName(e.target.value)}
                placeholder="e.g., University Degree, Professional Certification"
              />
            </div>

            <div className="form-group">
              <label>Description *</label>
              <textarea
                value={schemaDescription}
                onChange={(e) => setSchemaDescription(e.target.value)}
                placeholder="Detailed description of this credential type..."
                rows="4"
              />
            </div>

            <button 
              onClick={registerSchema} 
              disabled={!contract || loading}
              className="primary-btn"
            >
              {loading ? 'Registering...' : 'Register Schema'}
            </button>

            {registeredSchemas.length > 0 && (
              <div className="schemas-list">
                <h3>Registered Schemas</h3>
                {registeredSchemas.map((schema, idx) => (
                  <div key={idx} className="schema-card">
                    <h4>{schema.name}</h4>
                    <p>{schema.description}</p>
                    <small>Hash: {schema.hash}</small>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'issue' && (
          <div className="tab-content">
            <h2>Issue Verifiable Credential</h2>
            <p>Issue a credential to a holder's DID address</p>
            
            {!isDIDRegistered && (
              <div className="security-warning">
                <h3>🔒 Issuer Registration Required</h3>
                <p>You must complete your Issuer registration before issuing credentials.</p>
                <button 
                  onClick={() => navigate('/register/issuer')}
                  className="primary-btn"
                >
                  Complete Registration
                </button>
              </div>
            )}
            
            {/* Mode Toggle */}
            <div className="mode-toggle">
              <button 
                className={useTemplates ? 'active' : ''}
                onClick={() => setUseTemplates(true)}
              >
                📋 Use Template (Recommended)
              </button>
              <button 
                className={!useTemplates ? 'active' : ''}
                onClick={() => setUseTemplates(false)}
              >
                ✍️ Manual Entry
              </button>
            </div>

            {useTemplates ? (
              <>
                <div className="template-info-box">
                  <h4>🎯 Professional Templates</h4>
                  <p>Select a template below to create credentials with pre-built forms and validation</p>
                </div>
                <TemplateBuilder 
                  onCredentialGenerated={(data) => {
                    setCredentialData(data.credentialData);
                    setSelectedSchema(data.templateName);
                    setExpiryDays(data.expiryDays.toString());
                    showMessage(`Template "${data.templateName}" loaded! Add holder address and issue.`);
                  }}
                />
              </>
            ) : (
              <>
                <div className="form-group">
                  <label>Schema Name *</label>
                  <input
                    type="text"
                    value={selectedSchema}
                    onChange={(e) => setSelectedSchema(e.target.value)}
                    placeholder="Must match a registered schema name"
                  />
                  <small>Enter the exact schema name you registered</small>
                </div>

                <div className="form-group">
                  <label>Credential Data (JSON) *</label>
                  <textarea
                    value={credentialData}
                    onChange={(e) => setCredentialData(e.target.value)}
                    placeholder='{"name": "John Doe", "degree": "Bachelor of Science", "university": "MIT", "graduationYear": 2024}'
                    rows="6"
                  />
                  {credentialData && (
                    <div className="hash-preview">
                      <small>Credential Hash: {ethers.id(credentialData)}</small>
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label>Expiry (Days from now, 0 for no expiry)</label>
                  <input
                    type="number"
                    value={expiryDays}
                    onChange={(e) => setExpiryDays(e.target.value)}
                    placeholder="0"
                    min="0"
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label>Holder Address *</label>
              <input
                type="text"
                value={holderAddress}
                onChange={(e) => setHolderAddress(e.target.value)}
                placeholder="0x..."
              />
              <small>The wallet address of the credential recipient</small>
            </div>

            {/* W3C VC Format Toggle */}
            {useTemplates && (
              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={useW3CFormat}
                    onChange={(e) => setUseW3CFormat(e.target.checked)}
                  />
                  <span>📋 Use W3C Verifiable Credential format (standards compliant)</span>
                </label>
                <small>Creates credentials following W3C VC Data Model for interoperability</small>
              </div>
            )}

            {/* IPFS Toggle */}
            {isIPFSConfigured() && (
              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={useIPFS}
                    onChange={(e) => setUseIPFS(e.target.checked)}
                  />
                  <span>📦 Store full credential data on IPFS via Pinata</span>
                </label>
                <small>Permanent decentralized storage - viewable at gateway.pinata.cloud</small>
              </div>
            )}

            {ipfsStatus && (
              <div className="ipfs-status">
                {ipfsStatus}
              </div>
            )}

            {/* Show generated W3C VC preview */}
            {generatedVC && (
              <div className="vc-preview">
                <h4>📄 W3C Verifiable Credential Preview:</h4>
                <pre>{JSON.stringify(generatedVC, null, 2)}</pre>
              </div>
            )}

            <button 
              onClick={issueCredential} 
              disabled={!contract || loading || !credentialData || !holderAddress}
              className="primary-btn"
            >
              {loading ? 'Issuing...' : '🚀 Issue Credential'}
            </button>
          </div>
        )}

        {activeTab === 'manage' && (
          <div className="tab-content">
            <h2>Manage Issued Credentials</h2>
            <p>View and revoke credentials you have issued</p>
            
            {issuedCredentials.length === 0 ? (
              <div className="empty-state">
                <p>No credentials issued yet</p>
              </div>
            ) : (
              <div className="credentials-list">
                {issuedCredentials.map((cred, idx) => (
                  <div key={idx} className={`credential-card ${cred.isRevoked ? 'revoked' : 'active'}`}>
                    <div className="credential-header">
                      <h4>Credential #{idx + 1}</h4>
                      <span className={`status-badge ${cred.isRevoked ? 'revoked' : 'active'}`}>
                        {cred.isRevoked ? '❌ Revoked' : '✓ Active'}
                      </span>
                    </div>
                    <div className="credential-details">
                      <div className="detail-row">
                        <label>Holder:</label>
                        <span className="address">{cred.holder}</span>
                      </div>
                      <div className="detail-row">
                        <label>Issued:</label>
                        <span>{cred.issuedAt}</span>
                      </div>
                      <div className="detail-row">
                        <label>Expires:</label>
                        <span>{cred.expiresAt}</span>
                      </div>
                      <div className="detail-row">
                        <label>Hash:</label>
                        <span className="hash">{cred.hash}</span>
                      </div>
                    </div>
                    {!cred.isRevoked && (
                      <button 
                        onClick={() => revokeCredential(cred.hash)}
                        disabled={loading}
                        className="danger-btn"
                      >
                        Revoke Credential
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Issuer;


import React from 'react';

function About() {
  return (
    <div className="about">
      <div className="about-header">
        <h1>About SSI System</h1>
        <p>Understanding Self-Sovereign Identity and blockchain-based credentials</p>
      </div>

      <div className="about-content">
        <section className="about-section">
          <h2>What is Self-Sovereign Identity?</h2>
          <p>
            Self-Sovereign Identity (SSI) is a digital identity model that gives individuals 
            complete control over their personal data and credentials. Unlike traditional 
            identity systems controlled by governments or corporations, SSI puts you in 
            charge of your own identity.
          </p>
        </section>

        <section className="about-section">
          <h2>How Our System Works</h2>
          <div className="architecture-diagram">
            <div className="arch-component">
              <h4>🔐 Smart Contract</h4>
              <p>Manages DIDs, schemas, and credential status on Ethereum</p>
            </div>
            <div className="arch-arrow">→</div>
            <div className="arch-component">
              <h4>🌐 Frontend App</h4>
              <p>User interface for issuing and verifying credentials</p>
            </div>
            <div className="arch-arrow">→</div>
            <div className="arch-component">
              <h4>📱 MetaMask</h4>
              <p>Wallet integration for blockchain interactions</p>
            </div>
          </div>
        </section>

        <section className="about-section">
          <h2>Key Benefits</h2>
          <div className="benefits-grid">
            <div className="benefit-item">
              <h4>🔒 Privacy by Design</h4>
              <p>Only credential hashes are stored on-chain, keeping your data private</p>
            </div>
            <div className="benefit-item">
              <h4>🌍 Global Interoperability</h4>
              <p>Credentials work across borders and organizations</p>
            </div>
            <div className="benefit-item">
              <h4>⚡ Instant Verification</h4>
              <p>No need to contact issuers for credential verification</p>
            </div>
            <div className="benefit-item">
              <h4>🛡️ Tamper Proof</h4>
              <p>Blockchain ensures credentials cannot be forged</p>
            </div>
          </div>
        </section>

        <section className="about-section">
          <h2>Technical Architecture</h2>
          <div className="tech-details">
            <div className="tech-item">
              <h4>Blockchain Layer</h4>
              <ul>
                <li>Ethereum Sepolia Testnet</li>
                <li>Solidity Smart Contracts</li>
                <li>Gas-optimized operations</li>
              </ul>
            </div>
            <div className="tech-item">
              <h4>Frontend Layer</h4>
              <ul>
                <li>React.js Application</li>
                <li>Ethers.js Web3 Integration</li>
                <li>Responsive Design</li>
              </ul>
            </div>
            <div className="tech-item">
              <h4>Security Features</h4>
              <ul>
                <li>Keccak256 Hashing</li>
                <li>Access Control</li>
                <li>Revocation Support</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="about-section">
          <h2>Use Cases</h2>
          <div className="use-cases">
            <div className="use-case">
              <h4>🎓 Education</h4>
              <p>Universities can issue tamper-proof digital diplomas and certificates</p>
            </div>
            <div className="use-case">
              <h4>💼 Employment</h4>
              <p>Companies can verify employee credentials without contacting previous employers</p>
            </div>
            <div className="use-case">
              <h4>🏥 Healthcare</h4>
              <p>Medical professionals can share verifiable qualifications and certifications</p>
            </div>
            <div className="use-case">
              <h4>🏛️ Government</h4>
              <p>Citizens can hold digital versions of official documents and licenses</p>
            </div>
          </div>
        </section>

        <section className="about-section">
          <h2>Getting Started</h2>
          <div className="getting-started">
            <div className="step-guide">
              <div className="guide-step">
                <span className="step-num">1</span>
                <div>
                  <h4>Install MetaMask</h4>
                  <p>Download and set up MetaMask wallet extension</p>
                </div>
              </div>
              <div className="guide-step">
                <span className="step-num">2</span>
                <div>
                  <h4>Get Test ETH</h4>
                  <p>Obtain Sepolia testnet ETH from a faucet</p>
                </div>
              </div>
              <div className="guide-step">
                <span className="step-num">3</span>
                <div>
                  <h4>Connect Wallet</h4>
                  <p>Connect your MetaMask to the application</p>
                </div>
              </div>
              <div className="guide-step">
                <span className="step-num">4</span>
                <div>
                  <h4>Start Using SSI</h4>
                  <p>Register your DID and begin issuing credentials</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default About;
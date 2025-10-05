import React from 'react';
import { Link } from 'react-router-dom';

function Home({ account }) {
  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content">
          <h1>Self-Sovereign Identity</h1>
          <p className="hero-subtitle">
            Take control of your digital identity with blockchain-powered credentials
          </p>
          <p className="hero-description">
            Issue, verify, and manage verifiable credentials on the Ethereum blockchain. 
            Built with privacy, security, and decentralization at its core.
          </p>
          
          {account ? (
            <Link to="/dashboard" className="cta-button">
              Go to Dashboard
            </Link>
          ) : (
            <div className="cta-section">
              <p className="connect-prompt">Connect your wallet to get started</p>
            </div>
          )}
        </div>
        
        <div className="hero-visual">
          <div className="identity-card">
            <div className="card-header">
              <div className="card-icon">🆔</div>
              <h3>Digital Identity</h3>
            </div>
            <div className="card-content">
              <div className="credential-item">
                <span className="credential-type">Education</span>
                <span className="credential-status verified">✓ Verified</span>
              </div>
              <div className="credential-item">
                <span className="credential-type">Employment</span>
                <span className="credential-status verified">✓ Verified</span>
              </div>
              <div className="credential-item">
                <span className="credential-type">Certification</span>
                <span className="credential-status verified">✓ Verified</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="features">
        <h2>Why Choose SSI?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🔒</div>
            <h3>Privacy First</h3>
            <p>Your credentials remain private. Only hashes are stored on-chain for verification.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Instant Verification</h3>
            <p>Verify credentials instantly without contacting the issuer or third parties.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">🌐</div>
            <h3>Decentralized</h3>
            <p>No central authority controls your identity. You own your credentials.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">🛡️</div>
            <h3>Tamper Proof</h3>
            <p>Blockchain technology ensures credentials cannot be forged or altered.</p>
          </div>
        </div>
      </section>

      <section className="how-it-works">
        <h2>How It Works</h2>
        <div className="steps">
          <div className="step">
            <div className="step-number">1</div>
            <h3>Register DID</h3>
            <p>Create your decentralized identifier on the blockchain</p>
          </div>
          
          <div className="step">
            <div className="step-number">2</div>
            <h3>Create Schema</h3>
            <p>Define credential types and structures for issuance</p>
          </div>
          
          <div className="step">
            <div className="step-number">3</div>
            <h3>Issue Credentials</h3>
            <p>Issue verifiable credentials to holders with cryptographic proof</p>
          </div>
          
          <div className="step">
            <div className="step-number">4</div>
            <h3>Verify Instantly</h3>
            <p>Anyone can verify credential authenticity using the blockchain</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
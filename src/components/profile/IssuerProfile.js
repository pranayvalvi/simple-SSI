import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import ProfileCard from './ProfileCard';
import { 
  getRegistrationProfile, 
  getVerificationProgress,
  UserType 
} from '../../utils/registrationService';
import { formatAddress, formatDate } from '../../utils/helpers';

function IssuerProfile({ contract, account }) {
  const [profileData, setProfileData] = useState(null);
  const [issuerStats, setIssuerStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (contract && account) {
      loadProfileData();
      loadIssuerStats();
    }
  }, [contract, account]);

  const loadProfileData = async () => {
    console.log('🔄 Loading issuer profile data for account:', account);
    try {
      const profile = await getRegistrationProfile(account);
      console.log('📊 Profile data received:', profile);
      setProfileData(profile);
      
      if (!profile) {
        console.log('⚠️ No profile data found - user may need to complete registration');
        setMessage('No profile data found. Please complete registration first.');
      } else {
        console.log('✅ Profile data loaded successfully');
        setMessage('');
      }
    } catch (error) {
      console.error('❌ Error loading profile:', error);
      setMessage('Failed to load profile data: ' + error.message);
    }
  };

  const loadIssuerStats = async () => {
    try {
      const stats = await contract.getIssuerStats(account);
      const activeRate = await contract.getActiveRate(account);
      
      setIssuerStats({
        totalIssued: Number(stats.totalIssued),
        totalRevoked: Number(stats.totalRevoked),
        activeCredentials: Number(stats.activeCredentials),
        activeRate: Number(activeRate)
      });
    } catch (error) {
      console.error('Error loading issuer stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage('Copied to clipboard!');
      setTimeout(() => setMessage(''), 2000);
    } catch (error) {
      setMessage('Failed to copy');
      setTimeout(() => setMessage(''), 2000);
    }
  };

  const getVerificationBadges = () => {
    if (!profileData || !profileData.verifications) return null;

    const verifications = profileData.verifications;
    const badges = [];

    if (verifications.email) {
      badges.push(
        <span key="email" className="verification-badge verified">
          ✓ Email Verified
        </span>
      );
    }

    if (verifications.phone) {
      badges.push(
        <span key="phone" className="verification-badge verified">
          ✓ Phone Verified
        </span>
      );
    }

    if (verifications.kyc) {
      badges.push(
        <span key="kyc" className="verification-badge verified">
          ✓ KYC Verified
        </span>
      );
    }

    return badges;
  };

  const getStatusBadge = () => {
    if (!profileData) return null;

    const status = profileData.status;
    const progress = getVerificationProgress(profileData);

    switch (status) {
      case 'approved':
        return <span className="status-badge success">✓ Fully Verified</span>;
      case 'kyc_verified':
        return <span className="status-badge warning">⚠️ KYC Verified ({progress}%)</span>;
      case 'phone_verified':
        return <span className="status-badge warning">⚠️ Phone Verified ({progress}%)</span>;
      case 'email_verified':
        return <span className="status-badge warning">⚠️ Email Verified ({progress}%)</span>;
      case 'pending':
        return <span className="status-badge warning">⏳ Pending Verification ({progress}%)</span>;
      default:
        return <span className="status-badge error">❌ Verification Required</span>;
    }
  };

  if (loading) {
    return (
      <div className="issuer-profile">
        <div className="profile-header">
          <h1>🏢 Issuer Profile</h1>
          <p>Loading profile information...</p>
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="issuer-profile">
        <div className="profile-header">
          <h1>🏢 Issuer Profile</h1>
          <p>No profile data found. Please complete registration first.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="issuer-profile">
      <div className="profile-header">
        <h1>🏢 Issuer Profile</h1>
        <p>Your organization's profile and statistics</p>
        {message && (
          <div className={`message-box ${message.includes('Failed') ? 'error' : 'success'}`}>
            {message}
          </div>
        )}
      </div>

      <div className="profile-content">
        {/* Organization Information */}
        <ProfileCard 
          title="Organization Information" 
          icon="🏢"
          className="info"
        >
          <div className="profile-info-grid">
            <div className="info-item">
              <label>Organization Name:</label>
              <span>{profileData.organizationName}</span>
            </div>
            <div className="info-item">
              <label>Business Type:</label>
              <span>{profileData.businessType}</span>
            </div>
            <div className="info-item">
              <label>Country:</label>
              <span>{profileData.country}</span>
            </div>
            <div className="info-item">
              <label>Registration Date:</label>
              <span>{formatDate(profileData.registeredAt)}</span>
            </div>
            {profileData.description && (
              <div className="info-item full-width">
                <label>Description:</label>
                <span>{profileData.description}</span>
              </div>
            )}
          </div>
        </ProfileCard>

        {/* Contact Information */}
        <ProfileCard 
          title="Contact Information" 
          icon="📞"
        >
          <div className="profile-info-grid">
            <div className="info-item">
              <label>Email:</label>
              <span>{profileData.email}</span>
            </div>
            <div className="info-item">
              <label>Phone:</label>
              <span>{profileData.phone}</span>
            </div>
            {profileData.website && (
              <div className="info-item">
                <label>Website:</label>
                <span>
                  <a href={profileData.website} target="_blank" rel="noopener noreferrer">
                    {profileData.website}
                  </a>
                </span>
              </div>
            )}
          </div>
        </ProfileCard>

        {/* Business Verification */}
        <ProfileCard 
          title="Business Verification" 
          icon="🔍"
        >
          <div className="profile-info-grid">
            <div className="info-item">
              <label>Business Registration:</label>
              <span>{profileData.businessRegistrationNumber}</span>
            </div>
            <div className="info-item">
              <label>Tax ID:</label>
              <span>{profileData.taxId}</span>
            </div>
          </div>
        </ProfileCard>

        {/* Verification Status */}
        <ProfileCard 
          title="Verification Status" 
          icon="✅"
          className={profileData.status === 'approved' ? 'success' : 'warning'}
        >
          <div className="verification-section">
            <div className="verification-status">
              {getStatusBadge()}
            </div>
            <div className="verification-badges">
              {getVerificationBadges()}
            </div>
            <div className="verification-progress">
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ width: `${getVerificationProgress(profileData)}%` }}
                />
              </div>
              <span className="progress-text">
                {getVerificationProgress(profileData)}% Complete
              </span>
            </div>
          </div>
        </ProfileCard>

        {/* DID Information */}
        <ProfileCard 
          title="DID Information" 
          icon="🔐"
          actions={
            <button 
              onClick={() => copyToClipboard(account)}
              className="copy-btn"
            >
              📋 Copy
            </button>
          }
        >
          <div className="profile-info-grid">
            <div className="info-item">
              <label>DID Address:</label>
              <span className="address">{formatAddress(account)}</span>
            </div>
            <div className="info-item">
              <label>Public Key:</label>
              <span className="address">{formatAddress(profileData.publicKey)}</span>
            </div>
            <div className="info-item">
              <label>Role:</label>
              <span className="role-badge">Issuer</span>
            </div>
          </div>
        </ProfileCard>

        {/* Statistics */}
        {issuerStats && (
          <ProfileCard 
            title="Issuer Statistics" 
            icon="📊"
            className="stats"
          >
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-value">{issuerStats.totalIssued}</div>
                <div className="stat-label">Total Issued</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{issuerStats.activeCredentials}</div>
                <div className="stat-label">Active</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{issuerStats.totalRevoked}</div>
                <div className="stat-label">Revoked</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{issuerStats.activeRate}%</div>
                <div className="stat-label">Active Rate</div>
              </div>
            </div>
          </ProfileCard>
        )}

        {/* IPFS Profile Link */}
        <ProfileCard 
          title="Profile Data" 
          icon="📦"
          className="compact"
        >
          <p className="ipfs-info">
            Your complete profile data is stored on IPFS for decentralized access.
            <br />
            <small>Profile data includes all registration information and verification status.</small>
          </p>
        </ProfileCard>
      </div>
    </div>
  );
}

export default IssuerProfile;

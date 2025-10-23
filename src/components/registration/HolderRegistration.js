import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { useNavigate } from 'react-router-dom';
import RegistrationStepper from './RegistrationStepper';
import { 
  createHolderProfile, 
  storeProfileOnIPFS, 
  storeProfileCIDMapping,
  validateHolderProfile,
  RegistrationStatus 
} from '../../utils/registrationService';
import { 
  sendEmailVerification, 
  sendPhoneVerification, 
  verifyOTP, 
  isValidEmail,
  isValidPhone,
  formatPhoneNumber 
} from '../../utils/twilioOTPService';
import { parseBlockchainError } from '../../utils/errorHandler';

function HolderRegistration({ contract, account }) {
  const navigate = useNavigate();
  
  // Registration state
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  // Form data
  const [formData, setFormData] = useState({
    fullName: '',
    dateOfBirth: '',
    country: '',
    nationality: '',
    email: '',
    phone: '',
    publicKey: '',
    didDocument: ''
  });
  
  // Verification state
  const [emailOTP, setEmailOTP] = useState('');
  const [phoneOTP, setPhoneOTP] = useState('');
  const [emailVerified, setEmailVerified] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [sendingOTP, setSendingOTP] = useState({ email: false, phone: false });

  // Registration steps
  const steps = [
    {
      title: 'Personal Information',
      description: 'Your basic personal details'
    },
    {
      title: 'Contact Details',
      description: 'Email and phone number'
    },
    {
      title: 'Email Verification',
      description: 'Verify your email address'
    },
    {
      title: 'Phone Verification',
      description: 'Verify your phone number'
    },
    {
      title: 'Review & Submit',
      description: 'Review and complete registration'
    }
  ];

  useEffect(() => {
    if (!account) {
      navigate('/holder');
    }
  }, [account, navigate]);

  const showMessage = (msg, isError = false) => {
    setMessage({ text: msg, isError });
    setTimeout(() => setMessage(''), 5000);
  };

  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const goToStep = (stepIndex) => {
    setCurrentStep(stepIndex);
  };

  const validateCurrentStep = () => {
    switch (currentStep) {
      case 0: // Personal Information
        if (!formData.fullName.trim() || !formData.dateOfBirth || !formData.country.trim()) {
          showMessage('Please fill in all required fields', true);
          return false;
        }
        // Validate date of birth
        const birthDate = new Date(formData.dateOfBirth);
        const today = new Date();
        if (birthDate >= today) {
          showMessage('Date of birth must be in the past', true);
          return false;
        }
        break;
      case 1: // Contact Details
        if (!formData.email.trim() || !formData.phone.trim()) {
          showMessage('Please fill in email and phone number', true);
          return false;
        }
        if (!isValidEmail(formData.email)) {
          showMessage('Please enter a valid email address', true);
          return false;
        }
        if (!isValidPhone(formData.phone)) {
          showMessage('Please enter a valid phone number', true);
          return false;
        }
        break;
      case 2: // Email Verification
        if (!emailVerified) {
          showMessage('Please verify your email address first', true);
          return false;
        }
        break;
      case 3: // Phone Verification
        if (!phoneVerified) {
          showMessage('Please verify your phone number first', true);
          return false;
        }
        break;
    }
    return true;
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      if (!completedSteps.includes(currentStep)) {
        setCompletedSteps([...completedSteps, currentStep]);
      }
      nextStep();
    }
  };

  const sendEmailOTP = async () => {
    setSendingOTP(prev => ({ ...prev, email: true }));
    try {
      const result = await sendEmailVerification(formData.email);
      if (result.success) {
        showMessage(result.message);
      } else {
        showMessage(result.message, true);
      }
    } catch (error) {
      showMessage('Failed to send email verification', true);
    }
    setSendingOTP(prev => ({ ...prev, email: false }));
  };

  const sendPhoneOTP = async () => {
    setSendingOTP(prev => ({ ...prev, phone: true }));
    try {
      const result = await sendPhoneVerification(formData.phone);
      if (result.success) {
        showMessage(result.message);
      } else {
        showMessage(result.message, true);
      }
    } catch (error) {
      showMessage('Failed to send phone verification', true);
    }
    setSendingOTP(prev => ({ ...prev, phone: false }));
  };

  const verifyEmailOTP = () => {
    const result = verifyOTP('email', formData.email, emailOTP);
    if (result.valid) {
      setEmailVerified(true);
      showMessage('Email verified successfully!');
      if (!completedSteps.includes(currentStep)) {
        setCompletedSteps([...completedSteps, currentStep]);
      }
    } else {
      showMessage(result.message, true);
    }
  };

  const verifyPhoneOTP = () => {
    const result = verifyOTP('phone', formData.phone, phoneOTP);
    if (result.valid) {
      setPhoneVerified(true);
      showMessage('Phone verified successfully!');
      if (!completedSteps.includes(currentStep)) {
        setCompletedSteps([...completedSteps, currentStep]);
      }
    } else {
      showMessage(result.message, true);
    }
  };

  const completeRegistration = async () => {
    if (!contract) {
      showMessage('Contract not available', true);
      return;
    }

    setLoading(true);
    try {
      // Validate all data
      const profileData = createHolderProfile({
        ...formData,
        didAddress: account,
        publicKey: formData.publicKey || account // Use account as public key if not provided
      });

      const validation = validateHolderProfile(profileData);
      if (!validation.valid) {
        showMessage(`Validation failed: ${validation.errors.join(', ')}`, true);
        setLoading(false);
        return;
      }

      // Store profile on IPFS via Pinata
      showMessage('Storing profile on Pinata IPFS...', false);
      const ipfsCID = await storeProfileOnIPFS(profileData);
      
      // Store CID mapping
      storeProfileCIDMapping(account, ipfsCID);
      
      showMessage('✅ Profile stored on Pinata IPFS successfully', false);

      // Create DID document with IPFS CID
      const didDocument = JSON.stringify({
        "@context": "https://www.w3.org/ns/did/v1",
        "id": `did:eth:${account}`,
        "publicKey": formData.publicKey || account,
        "authentication": [formData.publicKey || account],
        "service": [
          {
            "id": `did:eth:${account}#profile`,
            "type": "ProfileService",
            "serviceEndpoint": `ipfs://${ipfsCID}`
          }
        ]
      });

      // Register DID on blockchain
      showMessage('Registering DID on blockchain...', false);
      const tx = await contract.registerDID(
        formData.publicKey || account,
        didDocument,
        2 // Role.HOLDER
      );
      await tx.wait();

      showMessage('✅ Registration completed successfully!');
      
      // Redirect to holder dashboard
      setTimeout(() => {
        navigate('/holder');
      }, 2000);

    } catch (error) {
      showMessage(parseBlockchainError(error), true);
    }
    setLoading(false);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0: // Personal Information
        return (
          <div className="step-content">
            <h2>Personal Information</h2>
            <p>Tell us about yourself</p>
            
            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => updateFormData('fullName', e.target.value)}
                placeholder="John Michael Doe"
              />
            </div>

            <div className="form-group">
              <label>Date of Birth *</label>
              <input
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => updateFormData('dateOfBirth', e.target.value)}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className="form-group">
              <label>Country *</label>
              <input
                type="text"
                value={formData.country}
                onChange={(e) => updateFormData('country', e.target.value)}
                placeholder="e.g., United States, Canada"
              />
            </div>

            <div className="form-group">
              <label>Nationality (Optional)</label>
              <input
                type="text"
                value={formData.nationality}
                onChange={(e) => updateFormData('nationality', e.target.value)}
                placeholder="e.g., American, Canadian"
              />
            </div>
          </div>
        );

      case 1: // Contact Details
        return (
          <div className="step-content">
            <h2>Contact Information</h2>
            <p>How can we reach you?</p>
            
            <div className="form-group">
              <label>Email Address *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => updateFormData('email', e.target.value)}
                placeholder="john.doe@email.com"
              />
            </div>

            <div className="form-group">
              <label>Phone Number *</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => updateFormData('phone', e.target.value)}
                placeholder="+1 (555) 123-4567"
              />
              <small>Include country code (e.g., +1 for US)</small>
            </div>
          </div>
        );

      case 2: // Email Verification
        return (
          <div className="step-content">
            <h2>Email Verification</h2>
            <p>Verify your email address: <strong>{formData.email}</strong></p>
            
            <div className="verification-section">
              <div className="form-group">
                <label>Verification Code</label>
                <div className="otp-input-group">
                  <input
                    type="text"
                    value={emailOTP}
                    onChange={(e) => setEmailOTP(e.target.value)}
                    placeholder="Enter 6-digit code"
                    maxLength="6"
                    className="otp-input"
                  />
                  <button 
                    onClick={sendEmailOTP}
                    disabled={sendingOTP.email}
                    className="send-otp-btn"
                  >
                    {sendingOTP.email ? 'Sending...' : 'Send Code'}
                  </button>
                </div>
              </div>

              <button 
                onClick={verifyEmailOTP}
                disabled={!emailOTP || emailVerified}
                className={`primary-btn ${emailVerified ? 'success' : ''}`}
              >
                {emailVerified ? '✓ Email Verified' : 'Verify Email'}
              </button>
            </div>
          </div>
        );

      case 3: // Phone Verification
        return (
          <div className="step-content">
            <h2>Phone Verification</h2>
            <p>Verify your phone number: <strong>{formatPhoneNumber(formData.phone)}</strong></p>
            
            <div className="verification-section">
              <div className="form-group">
                <label>Verification Code</label>
                <div className="otp-input-group">
                  <input
                    type="text"
                    value={phoneOTP}
                    onChange={(e) => setPhoneOTP(e.target.value)}
                    placeholder="Enter 6-digit code"
                    maxLength="6"
                    className="otp-input"
                  />
                  <button 
                    onClick={sendPhoneOTP}
                    disabled={sendingOTP.phone}
                    className="send-otp-btn"
                  >
                    {sendingOTP.phone ? 'Sending...' : 'Send Code'}
                  </button>
                </div>
              </div>

              <button 
                onClick={verifyPhoneOTP}
                disabled={!phoneOTP || phoneVerified}
                className={`primary-btn ${phoneVerified ? 'success' : ''}`}
              >
                {phoneVerified ? '✓ Phone Verified' : 'Verify Phone'}
              </button>
            </div>
          </div>
        );

      case 4: // Review & Submit
        return (
          <div className="step-content">
            <h2>Review & Submit</h2>
            <p>Review your information before completing registration</p>
            
            <div className="review-section">
              <h3>Personal Details</h3>
              <div className="review-grid">
                <div className="review-item">
                  <label>Full Name:</label>
                  <span>{formData.fullName}</span>
                </div>
                <div className="review-item">
                  <label>Date of Birth:</label>
                  <span>{new Date(formData.dateOfBirth).toLocaleDateString()}</span>
                </div>
                <div className="review-item">
                  <label>Country:</label>
                  <span>{formData.country}</span>
                </div>
                <div className="review-item">
                  <label>Nationality:</label>
                  <span>{formData.nationality || 'Not provided'}</span>
                </div>
                <div className="review-item">
                  <label>Email:</label>
                  <span>{formData.email} {emailVerified && <span className="verified-badge">✓</span>}</span>
                </div>
                <div className="review-item">
                  <label>Phone:</label>
                  <span>{formatPhoneNumber(formData.phone)} {phoneVerified && <span className="verified-badge">✓</span>}</span>
                </div>
              </div>

              <div className="verification-summary">
                <h3>Verification Status</h3>
                <div className="verification-badges">
                  <div className={`verification-badge ${emailVerified ? 'verified' : 'pending'}`}>
                    {emailVerified ? '✓' : '⏳'} Email Verified
                  </div>
                  <div className={`verification-badge ${phoneVerified ? 'verified' : 'pending'}`}>
                    {phoneVerified ? '✓' : '⏳'} Phone Verified
                  </div>
                </div>
              </div>
            </div>

            <button 
              onClick={completeRegistration}
              disabled={loading || !emailVerified || !phoneVerified}
              className="primary-btn submit-btn"
            >
              {loading ? 'Completing Registration...' : 'Complete Registration'}
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  if (!account) {
    return (
      <div className="registration-empty">
        <div className="empty-state">
          <h2>👤 Holder Registration</h2>
          <p>Please connect your MetaMask wallet to start registration</p>
        </div>
      </div>
    );
  }

  return (
    <div className="holder-registration">
      <div className="registration-header">
        <h1>👤 Holder Registration</h1>
        <p>Complete your personal registration to receive verifiable credentials</p>
      </div>

      {message && (
        <div className={`message-box ${message.isError ? 'error' : 'success'}`}>
          {message.text}
        </div>
      )}

      <RegistrationStepper 
        steps={steps}
        currentStep={currentStep}
        completedSteps={completedSteps}
        onStepClick={goToStep}
      />

      <div className="registration-content">
        {renderStepContent()}
        
        <div className="step-navigation">
          <button 
            onClick={prevStep}
            disabled={currentStep === 0}
            className="secondary-btn"
          >
            ← Previous
          </button>
          
          {currentStep < steps.length - 1 ? (
            <button 
              onClick={handleNext}
              className="primary-btn"
            >
              Next →
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default HolderRegistration;

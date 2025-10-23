/**
 * Verification Service
 * Handles email/phone verification, KYC validation, and OTP generation
 */

/**
 * Verification type enum
 */
export const VerificationType = {
  EMAIL: 'email',
  PHONE: 'phone',
  KYC: 'kyc'
};

/**
 * Generate OTP code (for demo purposes)
 * In production, this would integrate with real SMS/Email services
 */
export function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Store OTP in localStorage with expiration
 * @param {string} type - Verification type (email/phone)
 * @param {string} identifier - Email or phone number
 * @param {string} otp - OTP code
 */
export function storeOTP(type, identifier, otp) {
  try {
    const otps = JSON.parse(localStorage.getItem('verification_otps') || '{}');
    const key = `${type}_${identifier}`;
    
    otps[key] = {
      code: otp,
      timestamp: Date.now(),
      attempts: 0,
      maxAttempts: 3
    };
    
    localStorage.setItem('verification_otps', JSON.stringify(otps));
  } catch (error) {
    console.error('Error storing OTP:', error);
  }
}

/**
 * Verify OTP code
 * @param {string} type - Verification type (email/phone)
 * @param {string} identifier - Email or phone number
 * @param {string} inputOTP - User input OTP
 * @returns {Object} Verification result {valid: boolean, message: string, attemptsLeft: number}
 */
export function verifyOTP(type, identifier, inputOTP) {
  try {
    const otps = JSON.parse(localStorage.getItem('verification_otps') || '{}');
    const key = `${type}_${identifier}`;
    const storedOTP = otps[key];

    if (!storedOTP) {
      return {
        valid: false,
        message: 'No verification code found. Please request a new one.',
        attemptsLeft: 0
      };
    }

    // Check if OTP has expired (10 minutes)
    const expirationTime = 10 * 60 * 1000; // 10 minutes in milliseconds
    if (Date.now() - storedOTP.timestamp > expirationTime) {
      delete otps[key];
      localStorage.setItem('verification_otps', JSON.stringify(otps));
      return {
        valid: false,
        message: 'Verification code has expired. Please request a new one.',
        attemptsLeft: 0
      };
    }

    // Check attempts limit
    if (storedOTP.attempts >= storedOTP.maxAttempts) {
      delete otps[key];
      localStorage.setItem('verification_otps', JSON.stringify(otps));
      return {
        valid: false,
        message: 'Too many failed attempts. Please request a new verification code.',
        attemptsLeft: 0
      };
    }

    // Verify OTP
    if (storedOTP.code === inputOTP) {
      // Success - remove OTP
      delete otps[key];
      localStorage.setItem('verification_otps', JSON.stringify(otps));
      return {
        valid: true,
        message: 'Verification successful!',
        attemptsLeft: 0
      };
    } else {
      // Failed attempt
      storedOTP.attempts++;
      otps[key] = storedOTP;
      localStorage.setItem('verification_otps', JSON.stringify(otps));
      
      return {
        valid: false,
        message: `Invalid verification code. ${storedOTP.maxAttempts - storedOTP.attempts} attempts remaining.`,
        attemptsLeft: storedOTP.maxAttempts - storedOTP.attempts
      };
    }
  } catch (error) {
    console.error('Error verifying OTP:', error);
    return {
      valid: false,
      message: 'Error verifying code. Please try again.',
      attemptsLeft: 0
    };
  }
}

/**
 * Send email verification (mock implementation)
 * @param {string} email - Email address
 * @returns {Promise<Object>} Result {success: boolean, message: string, otp?: string}
 */
export async function sendEmailVerification(email) {
  try {
    // Mock email sending - in production, integrate with SendGrid, AWS SES, etc.
    const otp = generateOTP();
    storeOTP(VerificationType.EMAIL, email, otp);
    
    console.log(`📧 Mock Email Verification sent to ${email}: ${otp}`);
    
    // For demo purposes, also show in console
    console.log(`🔍 DEMO: Email verification code for ${email} is: ${otp}`);
    
    return {
      success: true,
      message: `Verification code sent to ${email}`,
      otp: otp // Only for demo - remove in production
    };
  } catch (error) {
    console.error('Error sending email verification:', error);
    return {
      success: false,
      message: 'Failed to send email verification. Please try again.'
    };
  }
}

/**
 * Send phone verification (mock implementation)
 * @param {string} phone - Phone number
 * @returns {Promise<Object>} Result {success: boolean, message: string, otp?: string}
 */
export async function sendPhoneVerification(phone) {
  try {
    // Mock SMS sending - in production, integrate with Twilio, AWS SNS, etc.
    const otp = generateOTP();
    storeOTP(VerificationType.PHONE, phone, otp);
    
    console.log(`📱 Mock SMS Verification sent to ${phone}: ${otp}`);
    
    // For demo purposes, also show in console
    console.log(`🔍 DEMO: SMS verification code for ${phone} is: ${otp}`);
    
    return {
      success: true,
      message: `Verification code sent to ${phone}`,
      otp: otp // Only for demo - remove in production
    };
  } catch (error) {
    console.error('Error sending phone verification:', error);
    return {
      success: false,
      message: 'Failed to send phone verification. Please try again.'
    };
  }
}

/**
 * Validate email format
 * @param {string} email - Email address
 * @returns {boolean} Valid email format
 */
export function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate phone number format (basic validation)
 * @param {string} phone - Phone number
 * @returns {boolean} Valid phone format
 */
export function isValidPhone(phone) {
  // Basic phone validation - accepts international format
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
}

/**
 * Format phone number for display
 * @param {string} phone - Raw phone number
 * @returns {string} Formatted phone number
 */
export function formatPhoneNumber(phone) {
  const cleaned = phone.replace(/\D/g, '');
  
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  } else if (cleaned.length === 11 && cleaned[0] === '1') {
    return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
  }
  
  return phone; // Return original if can't format
}

/**
 * Mock KYC verification (for demo purposes)
 * @param {Object} kycData - KYC data (business registration, tax ID, etc.)
 * @returns {Promise<Object>} Result {success: boolean, message: string}
 */
export async function performKYCVerification(kycData) {
  try {
    // Mock KYC verification - in production, integrate with KYC providers like Jumio, Onfido, etc.
    console.log('🔍 Mock KYC Verification:', kycData);
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock validation logic
    const isValid = kycData.businessRegistrationNumber && 
                   kycData.businessRegistrationNumber.length >= 5 &&
                   kycData.taxId && 
                   kycData.taxId.length >= 5;
    
    if (isValid) {
      return {
        success: true,
        message: 'KYC verification completed successfully!'
      };
    } else {
      return {
        success: false,
        message: 'KYC verification failed. Please check your business information.'
      };
    }
  } catch (error) {
    console.error('Error performing KYC verification:', error);
    return {
      success: false,
      message: 'KYC verification failed. Please try again.'
    };
  }
}

/**
 * Get verification status for a user
 * @param {string} address - User wallet address
 * @returns {Object} Verification status
 */
export function getVerificationStatus(address) {
  try {
    const status = JSON.parse(localStorage.getItem(`verification_status_${address.toLowerCase()}`) || '{}');
    return status;
  } catch (error) {
    console.error('Error getting verification status:', error);
    return {};
  }
}

/**
 * Update verification status for a user
 * @param {string} address - User wallet address
 * @param {string} type - Verification type
 * @param {boolean} verified - Verification status
 */
export function updateVerificationStatus(address, type, verified) {
  try {
    const status = getVerificationStatus(address);
    status[type] = verified;
    status[`${type}_timestamp`] = Date.now();
    
    localStorage.setItem(`verification_status_${address.toLowerCase()}`, JSON.stringify(status));
  } catch (error) {
    console.error('Error updating verification status:', error);
  }
}

/**
 * Clear all verification data for a user
 * @param {string} address - User wallet address
 */
export function clearVerificationData(address) {
  try {
    localStorage.removeItem(`verification_status_${address.toLowerCase()}`);
    
    // Clear any pending OTPs for this user
    const otps = JSON.parse(localStorage.getItem('verification_otps') || '{}');
    Object.keys(otps).forEach(key => {
      if (key.includes(address.toLowerCase())) {
        delete otps[key];
      }
    });
    localStorage.setItem('verification_otps', JSON.stringify(otps));
  } catch (error) {
    console.error('Error clearing verification data:', error);
  }
}

export default {
  VerificationType,
  generateOTP,
  storeOTP,
  verifyOTP,
  sendEmailVerification,
  sendPhoneVerification,
  isValidEmail,
  isValidPhone,
  formatPhoneNumber,
  performKYCVerification,
  getVerificationStatus,
  updateVerificationStatus,
  clearVerificationData
};


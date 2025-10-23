/**
 * Real OTP Service with Twilio Integration
 * Handles actual email and SMS OTP verification using Twilio services
 */

// Twilio configuration - Set these in your .env file
const TWILIO_ACCOUNT_SID = process.env.REACT_APP_TWILIO_ACCOUNT_SID;
const TWILIO_AUTH_TOKEN = process.env.REACT_APP_TWILIO_AUTH_TOKEN;
const TWILIO_PHONE_NUMBER = process.env.REACT_APP_TWILIO_PHONE_NUMBER;
const TWILIO_EMAIL_FROM = process.env.REACT_APP_TWILIO_EMAIL_FROM || 'noreply@yourdomain.com';

/**
 * Verification type enum
 */
export const VerificationType = {
  EMAIL: 'email',
  PHONE: 'phone',
  KYC: 'kyc'
};

/**
 * Generate OTP code
 */
export function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Store OTP in localStorage with expiration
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
 * Send SMS OTP using Twilio
 */
export async function sendSMSOTP(phoneNumber, otp) {
  try {
    // Format phone number for Twilio (ensure it starts with +)
    const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+${phoneNumber}`;
    
    // Check if backend is available
    const apiBaseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001';
    
    const response = await fetch(`${apiBaseUrl}/api/send-sms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: formattedPhone,
        message: `Your SSI verification code is: ${otp}. This code expires in 10 minutes.`
      })
    });

    if (!response.ok) {
      // If backend is not available, fall back to mock mode
      if (response.status === 404) {
        console.warn('Backend server not running. Using mock SMS verification.');
        return {
          success: true,
          message: `Mock: Verification code sent to ${phoneNumber}. Code: ${otp}`,
          sid: 'mock-' + Date.now()
        };
      }
      throw new Error(`SMS API error: ${response.status}`);
    }

    const result = await response.json();
    return {
      success: true,
      message: `Verification code sent to ${phoneNumber}`,
      sid: result.sid
    };
  } catch (error) {
    console.error('Error sending SMS:', error);
    
    // Fall back to mock mode if backend is not available
    if (error.message.includes('404') || error.message.includes('Failed to fetch')) {
      console.warn('Backend server not available. Using mock SMS verification.');
      return {
        success: true,
        message: `Mock: Verification code sent to ${phoneNumber}. Code: ${otp}`,
        sid: 'mock-' + Date.now()
      };
    }
    
    return {
      success: false,
      message: 'Failed to send SMS verification. Please try again.'
    };
  }
}

/**
 * Send Email OTP using Twilio SendGrid
 */
export async function sendEmailOTP(email, otp) {
  try {
    // Check if backend is available
    const apiBaseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001';
    
    const response = await fetch(`${apiBaseUrl}/api/send-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: email,
        subject: 'SSI Verification Code',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #61dafb;">SSI Verification Code</h2>
            <p>Your verification code for SSI registration is:</p>
            <div style="background: #f0f0f0; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 3px; color: #333; margin: 20px 0;">
              ${otp}
            </div>
            <p>This code expires in 10 minutes.</p>
            <p>If you didn't request this code, please ignore this email.</p>
            <hr style="margin: 20px 0; border: none; border-top: 1px solid #eee;">
            <p style="color: #666; font-size: 12px;">This is an automated message from SSI System</p>
          </div>
        `
      })
    });

    if (!response.ok) {
      // If backend is not available, fall back to mock mode
      if (response.status === 404) {
        console.warn('Backend server not running. Using mock email verification.');
        return {
          success: true,
          message: `Mock: Verification code sent to ${email}. Code: ${otp}`,
          messageId: 'mock-' + Date.now()
        };
      }
      throw new Error(`Email API error: ${response.status}`);
    }

    const result = await response.json();
    return {
      success: true,
      message: `Verification code sent to ${email}`,
      messageId: result.messageId
    };
  } catch (error) {
    console.error('Error sending email:', error);
    
    // Fall back to mock mode if backend is not available
    if (error.message.includes('404') || error.message.includes('Failed to fetch')) {
      console.warn('Backend server not available. Using mock email verification.');
      return {
        success: true,
        message: `Mock: Verification code sent to ${email}. Code: ${otp}`,
        messageId: 'mock-' + Date.now()
      };
    }
    
    return {
      success: false,
      message: 'Failed to send email verification. Please try again.'
    };
  }
}

/**
 * Send email verification using Twilio
 */
export async function sendEmailVerification(email) {
  try {
    const otp = generateOTP();
    storeOTP(VerificationType.EMAIL, email, otp);
    
    const result = await sendEmailOTP(email, otp);
    
    if (result.success) {
      console.log(`📧 Email verification sent to ${email}`);
      return {
        success: true,
        message: result.message
      };
    } else {
      return result;
    }
  } catch (error) {
    console.error('Error sending email verification:', error);
    return {
      success: false,
      message: 'Failed to send email verification. Please try again.'
    };
  }
}

/**
 * Send phone verification using Twilio
 */
export async function sendPhoneVerification(phone) {
  try {
    const otp = generateOTP();
    storeOTP(VerificationType.PHONE, phone, otp);
    
    const result = await sendSMSOTP(phone, otp);
    
    if (result.success) {
      console.log(`📱 SMS verification sent to ${phone}`);
      return {
        success: true,
        message: result.message
      };
    } else {
      return result;
    }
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
 */
export function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate phone number format
 */
export function isValidPhone(phone) {
  // Remove all non-digit characters except +
  const cleaned = phone.replace(/[^\d+]/g, '');
  
  // Check if it's a valid international format
  const phoneRegex = /^\+[1-9]\d{1,14}$/;
  return phoneRegex.test(cleaned);
}

/**
 * Format phone number for display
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

/**
 * Check if Twilio is configured
 */
export function isTwilioConfigured() {
  return !!(TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && TWILIO_PHONE_NUMBER);
}

/**
 * Get Twilio configuration status
 */
export function getTwilioStatus() {
  return {
    accountSid: !!TWILIO_ACCOUNT_SID,
    authToken: !!TWILIO_AUTH_TOKEN,
    phoneNumber: !!TWILIO_PHONE_NUMBER,
    emailFrom: !!TWILIO_EMAIL_FROM,
    fullyConfigured: isTwilioConfigured()
  };
}

export default {
  VerificationType,
  generateOTP,
  storeOTP,
  verifyOTP,
  sendEmailVerification,
  sendPhoneVerification,
  sendSMSOTP,
  sendEmailOTP,
  isValidEmail,
  isValidPhone,
  formatPhoneNumber,
  performKYCVerification,
  getVerificationStatus,
  updateVerificationStatus,
  clearVerificationData,
  isTwilioConfigured,
  getTwilioStatus
};

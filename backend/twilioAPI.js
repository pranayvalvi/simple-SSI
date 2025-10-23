/**
 * Backend API endpoints for Twilio OTP services
 * This should be implemented in your backend server (Node.js/Express)
 */

const twilio = require('twilio');
const sgMail = require('@sendgrid/mail');

// Twilio configuration
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

// SendGrid configuration
const sendGridApiKey = process.env.SENDGRID_API_KEY;

// Initialize Twilio client (only if credentials are available)
let client = null;
if (accountSid && authToken) {
  client = twilio(accountSid, authToken);
}

// Initialize SendGrid (only if API key is available)
if (sendGridApiKey) {
  sgMail.setApiKey(sendGridApiKey);
}

/**
 * SMS OTP Endpoint
 * POST /api/send-sms
 */
async function sendSMS(req, res) {
  try {
    console.log('📱 SMS Request received:', req.body);
    
    const { to, message } = req.body;

    if (!to || !message) {
      console.log('❌ Missing required fields');
      return res.status(400).json({
        success: false,
        error: 'Phone number and message are required'
      });
    }

    // Check if Twilio is configured
    if (!accountSid || !authToken || !twilioPhoneNumber) {
      console.warn('Twilio not configured. Using mock SMS mode.');
      const mockResult = {
        success: true,
        sid: 'mock-' + Date.now(),
        message: `Mock SMS sent to ${to}: ${message}`
      };
      console.log('📱 Mock SMS result:', mockResult);
      return res.json(mockResult);
    }

    // Validate phone number format
    const phoneRegex = /^\+[1-9]\d{1,14}$/;
    if (!phoneRegex.test(to)) {
      console.log('❌ Invalid phone format:', to);
      return res.status(400).json({
        success: false,
        error: 'Invalid phone number format. Use international format (+1234567890)'
      });
    }

    console.log('📱 Sending real SMS via Twilio...');
    // Send SMS using Twilio
    const messageResult = await client.messages.create({
      body: message,
      from: twilioPhoneNumber,
      to: to
    });

    console.log(`✅ SMS sent successfully to ${to}. SID: ${messageResult.sid}`);

    res.json({
      success: true,
      sid: messageResult.sid,
      message: 'SMS sent successfully'
    });

  } catch (error) {
    console.error('❌ Error sending SMS:', error);
    
    // If Twilio fails, fall back to mock mode
    if (error.code === 20003 || error.message.includes('Authentication Error') || error.message.includes('Forbidden')) {
      console.warn('Twilio authentication failed. Falling back to mock SMS mode.');
      const mockResult = {
        success: true,
        sid: 'mock-' + Date.now(),
        message: `Mock SMS sent to ${req.body.to}: ${req.body.message}`
      };
      console.log('📱 Mock SMS fallback result:', mockResult);
      return res.json(mockResult);
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to send SMS',
      details: error.message
    });
  }
}

/**
 * Email OTP Endpoint
 * POST /api/send-email
 */
async function sendEmail(req, res) {
  try {
    console.log('📧 Email Request received:', req.body);
    
    const { to, subject, html } = req.body;

    if (!to || !subject || !html) {
      console.log('❌ Missing required fields');
      return res.status(400).json({
        success: false,
        error: 'Email, subject, and content are required'
      });
    }

    // Check if SendGrid is configured
    if (!sendGridApiKey) {
      console.warn('SendGrid not configured. Using mock email mode.');
      const mockResult = {
        success: true,
        messageId: 'mock-' + Date.now(),
        message: `Mock email sent to ${to}: ${subject}`
      };
      console.log('📧 Mock email result:', mockResult);
      return res.json(mockResult);
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(to)) {
      console.log('❌ Invalid email format:', to);
      return res.status(400).json({
        success: false,
        error: 'Invalid email format'
      });
    }

    console.log('📧 Sending real email via SendGrid...');
    // Send email using SendGrid
    const msg = {
      to: to,
      from: process.env.TWILIO_EMAIL_FROM || 'noreply@yourdomain.com',
      subject: subject,
      html: html
    };

    const result = await sgMail.send(msg);

    console.log(`✅ Email sent successfully to ${to}. Message ID: ${result[0].headers['x-message-id']}`);

    res.json({
      success: true,
      messageId: result[0].headers['x-message-id'],
      message: 'Email sent successfully'
    });

  } catch (error) {
    console.error('❌ Error sending email:', error);
    
    // If SendGrid fails, fall back to mock mode
    if (error.code === 403 || error.message.includes('Forbidden') || error.message.includes('Unauthorized')) {
      console.warn('SendGrid authentication failed. Falling back to mock email mode.');
      const mockResult = {
        success: true,
        messageId: 'mock-' + Date.now(),
        message: `Mock email sent to ${req.body.to}: ${req.body.subject}`
      };
      console.log('📧 Mock email fallback result:', mockResult);
      return res.json(mockResult);
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to send email',
      details: error.message
    });
  }
}

/**
 * Health check endpoint
 * GET /api/twilio-status
 */
async function getTwilioStatus(req, res) {
  try {
    const status = {
      twilio: {
        configured: !!(accountSid && authToken && twilioPhoneNumber),
        accountSid: !!accountSid,
        authToken: !!authToken,
        phoneNumber: !!twilioPhoneNumber
      },
      sendgrid: {
        configured: !!sendGridApiKey,
        apiKey: !!sendGridApiKey
      }
    };

    res.json({
      success: true,
      status: status
    });

  } catch (error) {
    console.error('Error checking Twilio status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check status'
    });
  }
}

module.exports = {
  sendSMS,
  sendEmail,
  getTwilioStatus
};

/**
 * Express.js route setup example:
 * 
 * const express = require('express');
 * const { sendSMS, sendEmail, getTwilioStatus } = require('./twilioAPI');
 * 
 * const app = express();
 * app.use(express.json());
 * 
 * app.post('/api/send-sms', sendSMS);
 * app.post('/api/send-email', sendEmail);
 * app.get('/api/twilio-status', getTwilioStatus);
 * 
 * app.listen(3001, () => {
 *   console.log('Twilio API server running on port 3001');
 * });
 */

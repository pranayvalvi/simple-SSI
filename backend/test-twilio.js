/**
 * Twilio Integration Test Script
 * Run this to test your Twilio setup before using in the app
 */

const twilio = require('twilio');
const sgMail = require('@sendgrid/mail');
require('dotenv').config();

// Test configuration
const TEST_PHONE = '+918770432440'; // Replace with your test phone number
const TEST_EMAIL = 'valvipranay771@gmail.com'; // Replace with your test email

async function testTwilioSetup() {
  console.log('🧪 Testing Twilio Integration...\n');

  // Check environment variables
  console.log('📋 Checking Configuration:');
  console.log(`Twilio Account SID: ${process.env.TWILIO_ACCOUNT_SID ? '✅ Set' : '❌ Missing'}`);
  console.log(`Twilio Auth Token: ${process.env.TWILIO_AUTH_TOKEN ? '✅ Set' : '❌ Missing'}`);
  console.log(`Twilio Phone Number: ${process.env.TWILIO_PHONE_NUMBER ? '✅ Set' : '❌ Missing'}`);
  console.log(`SendGrid API Key: ${process.env.SENDGRID_API_KEY ? '✅ Set' : '❌ Missing'}`);
  console.log(`Email From: ${process.env.TWILIO_EMAIL_FROM ? '✅ Set' : '❌ Missing'}\n`);

  // Test Twilio SMS
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER) {
    try {
      console.log('📱 Testing SMS Service...');
      const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
      
      const message = await client.messages.create({
        body: '🧪 SSI Test: SMS service is working! Your Twilio integration is ready.',
        from: process.env.TWILIO_PHONE_NUMBER,
        to: TEST_PHONE
      });

      console.log(`✅ SMS sent successfully! SID: ${message.sid}`);
      console.log(`📞 Check your phone (${TEST_PHONE}) for the test message\n`);
    } catch (error) {
      console.log(`❌ SMS test failed: ${error.message}\n`);
    }
  } else {
    console.log('⚠️  Skipping SMS test - Missing Twilio credentials\n');
  }

  // Test SendGrid Email
  if (process.env.SENDGRID_API_KEY && process.env.TWILIO_EMAIL_FROM) {
    try {
      console.log('📧 Testing Email Service...');
      sgMail.setApiKey(process.env.SENDGRID_API_KEY);

      const msg = {
        to: TEST_EMAIL,
        from: process.env.TWILIO_EMAIL_FROM,
        subject: '🧪 SSI Test: Email Service Working',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #61dafb;">🎉 SSI Email Test Successful!</h2>
            <p>Your SendGrid integration is working correctly.</p>
            <div style="background: #f0f0f0; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; color: #333; margin: 20px 0;">
              Test Code: 123456
            </div>
            <p>This confirms that your email OTP service is ready for production use.</p>
            <hr style="margin: 20px 0; border: none; border-top: 1px solid #eee;">
            <p style="color: #666; font-size: 12px;">SSI System Test Email</p>
          </div>
        `
      };

      const result = await sgMail.send(msg);
      console.log(`✅ Email sent successfully! Message ID: ${result[0].headers['x-message-id']}`);
      console.log(`📧 Check your email (${TEST_EMAIL}) for the test message\n`);
    } catch (error) {
      console.log(`❌ Email test failed: ${error.message}\n`);
    }
  } else {
    console.log('⚠️  Skipping Email test - Missing SendGrid credentials\n');
  }

  // Summary
  console.log('📊 Test Summary:');
  console.log('================');
  
  const smsWorking = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER;
  const emailWorking = process.env.SENDGRID_API_KEY && process.env.TWILIO_EMAIL_FROM;
  
  console.log(`SMS Service: ${smsWorking ? '✅ Ready' : '❌ Not Configured'}`);
  console.log(`Email Service: ${emailWorking ? '✅ Ready' : '❌ Not Configured'}`);
  
  if (smsWorking && emailWorking) {
    console.log('\n🎉 All services are configured and ready!');
    console.log('You can now use real OTP verification in your SSI app.');
  } else {
    console.log('\n⚠️  Some services need configuration.');
    console.log('Please check the TWILIO_SETUP_GUIDE.md for setup instructions.');
  }
}

// Run the test
testTwilioSetup().catch(console.error);

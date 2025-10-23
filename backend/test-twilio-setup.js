/**
 * Test script to verify Twilio SMS setup
 * Run this after configuring your Twilio credentials
 */

require('dotenv').config();
const twilio = require('twilio');

async function testTwilioSetup() {
  console.log('🧪 Testing Twilio SMS Setup...\n');

  // Check environment variables
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const phoneNumber = process.env.TWILIO_PHONE_NUMBER;

  console.log('📋 Configuration Check:');
  console.log(`   Account SID: ${accountSid ? '✅ Set' : '❌ Missing'}`);
  console.log(`   Auth Token: ${authToken ? '✅ Set' : '❌ Missing'}`);
  console.log(`   Phone Number: ${phoneNumber ? '✅ Set' : '❌ Missing'}\n`);

  if (!accountSid || !authToken || !phoneNumber) {
    console.log('❌ Missing Twilio credentials. Please check your .env file.');
    console.log('Required variables:');
    console.log('   TWILIO_ACCOUNT_SID=your_account_sid');
    console.log('   TWILIO_AUTH_TOKEN=your_auth_token');
    console.log('   TWILIO_PHONE_NUMBER=+1234567890');
    return;
  }

  try {
    // Initialize Twilio client
    const client = twilio(accountSid, authToken);
    console.log('✅ Twilio client initialized successfully');

    // Test sending SMS
    console.log('\n📱 Testing SMS sending...');
    const testMessage = await client.messages.create({
      body: 'Test SMS from SSI System - OTP: 123456',
      from: phoneNumber,
      to: '+918788496158' // Replace with your actual phone number for testing
    });

    console.log(`✅ SMS sent successfully!`);
    console.log(`   Message SID: ${testMessage.sid}`);
    console.log(`   Status: ${testMessage.status}`);
    console.log(`   To: ${testMessage.to}`);
    console.log(`   From: ${testMessage.from}`);

  } catch (error) {
    console.log('❌ Twilio test failed:');
    console.log(`   Error: ${error.message}`);
    console.log(`   Code: ${error.code}`);
    
    if (error.code === 20003) {
      console.log('\n💡 Authentication Error - Check your Account SID and Auth Token');
    } else if (error.code === 21211) {
      console.log('\n💡 Invalid Phone Number - Check your TWILIO_PHONE_NUMBER format');
    } else if (error.code === 21610) {
      console.log('\n💡 Phone Number Not Verified - Verify your phone number in Twilio console');
    }
  }
}

// Run the test
testTwilioSetup().catch(console.error);

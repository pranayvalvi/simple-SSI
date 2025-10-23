# SSI Twilio Backend API

Backend server for real OTP verification using Twilio SMS and SendGrid email services.

## 🚀 Quick Start

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Configure Environment:**
   ```bash
   cp env.example .env
   # Edit .env with your Twilio and SendGrid credentials
   ```

3. **Test Configuration:**
   ```bash
   npm run test-twilio
   ```

4. **Start Server:**
   ```bash
   npm start
   ```

## 📋 API Endpoints

### `POST /api/send-sms`
Send SMS OTP to a phone number.

**Request Body:**
```json
{
  "to": "+1234567890",
  "message": "Your verification code is: 123456"
}
```

**Response:**
```json
{
  "success": true,
  "sid": "SMxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
  "message": "SMS sent successfully"
}
```

### `POST /api/send-email`
Send email OTP to an email address.

**Request Body:**
```json
{
  "to": "user@example.com",
  "subject": "Verification Code",
  "html": "<h1>Your code is: 123456</h1>"
}
```

**Response:**
```json
{
  "success": true,
  "messageId": "xxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
  "message": "Email sent successfully"
}
```

### `GET /api/twilio-status`
Check Twilio and SendGrid configuration status.

**Response:**
```json
{
  "success": true,
  "status": {
    "twilio": {
      "configured": true,
      "accountSid": true,
      "authToken": true,
      "phoneNumber": true
    },
    "sendgrid": {
      "configured": true,
      "apiKey": true
    }
  }
}
```

### `GET /health`
Health check endpoint.

**Response:**
```json
{
  "success": true,
  "message": "SSI Twilio API Server is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `TWILIO_ACCOUNT_SID` | Twilio Account SID | Yes |
| `TWILIO_AUTH_TOKEN` | Twilio Auth Token | Yes |
| `TWILIO_PHONE_NUMBER` | Twilio Phone Number | Yes |
| `SENDGRID_API_KEY` | SendGrid API Key | Yes |
| `TWILIO_EMAIL_FROM` | Sender Email Address | Yes |
| `PORT` | Server Port | No (default: 3001) |
| `NODE_ENV` | Environment | No (default: development) |
| `FRONTEND_URL` | CORS Origin | No (default: http://localhost:3000) |

### Rate Limiting

- **Window:** 15 minutes
- **Max Requests:** 10 per IP
- **Headers:** `X-RateLimit-*`

## 🧪 Testing

### Test Twilio Integration
```bash
npm run test-twilio
```

This will:
- Check configuration
- Send test SMS to your phone
- Send test email to your email
- Verify both services are working

### Manual Testing

1. **Start the server:**
   ```bash
   npm start
   ```

2. **Test SMS endpoint:**
   ```bash
   curl -X POST http://localhost:3001/api/send-sms \
     -H "Content-Type: application/json" \
     -d '{"to": "+1234567890", "message": "Test SMS"}'
   ```

3. **Test Email endpoint:**
   ```bash
   curl -X POST http://localhost:3001/api/send-email \
     -H "Content-Type: application/json" \
     -d '{"to": "test@example.com", "subject": "Test", "html": "<h1>Test Email</h1>"}'
   ```

## 🔒 Security Features

- **CORS Protection:** Only allows requests from configured frontend
- **Rate Limiting:** Prevents abuse and spam
- **Input Validation:** Validates phone numbers and email addresses
- **Error Handling:** Secure error messages (no sensitive data leaked)
- **Helmet:** Security headers for Express

## 📊 Monitoring

### Logs
- All API requests are logged
- Failed deliveries are logged with error details
- Rate limit violations are logged

### Health Checks
- `/health` endpoint for monitoring
- `/api/twilio-status` for service status

## 🚨 Troubleshooting

### Common Issues

1. **SMS not sending:**
   - Check Twilio account balance
   - Verify phone number format (+1234567890)
   - Check Twilio console for errors

2. **Email not sending:**
   - Check SendGrid sender authentication
   - Verify email format
   - Check SendGrid activity logs

3. **CORS errors:**
   - Update `FRONTEND_URL` in `.env`
   - Restart server after changes

4. **Rate limit errors:**
   - Wait 15 minutes or adjust limits
   - Check IP address restrictions

### Debug Mode
Set `NODE_ENV=development` for detailed error messages.

## 📞 Support

- **Twilio:** [support.twilio.com](https://support.twilio.com)
- **SendGrid:** [support.sendgrid.com](https://support.sendgrid.com)
- **Documentation:** Check service-specific docs

## 🔄 Integration with React App

The React app automatically uses this backend when:
1. Backend server is running on port 3001
2. Environment variables are configured
3. Frontend makes API calls to `/api/send-sms` and `/api/send-email`

No additional configuration needed in the React app - it will automatically detect and use the real OTP services!

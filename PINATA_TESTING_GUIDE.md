# 🔧 Pinata IPFS Configuration & Testing Guide

## Current Status

✅ **Pinata credentials are configured** in your `.env` file:
- API Key: `b1da44a066afb59c5858`
- API Secret: `40bf70cfa4392cfe648410ef04f2b40f9be6dc4e437e6269df413632c002ebf7`

✅ **Application has been restarted** to pick up environment variables

✅ **Enhanced debugging** has been added to IPFS service

## Testing Steps

### Step 1: Test Pinata Connectivity

1. **Open your browser console** (F12)
2. **Load the test script:**
   ```javascript
   // Load the Pinata test script
   const script = document.createElement('script');
   script.src = './pinata-test.js';
   document.head.appendChild(script);
   ```

3. **Run the tests:**
   ```javascript
   // Run all tests
   runAllTests();
   
   // Or test individually:
   testPinataAPI();      // Test API connectivity
   testIPFSUpload();     // Test upload/retrieval
   ```

### Step 2: Test Registration Flow

1. **Clear existing storage:**
   ```javascript
   localStorage.clear();
   ```

2. **Try registering a new issuer/holder**

3. **Check console for these messages:**
   ```
   📦 Starting Pinata IPFS upload...
   🌍 Environment check:
     - Pinata API Key: true
     - Pinata Secret: true
   ✅ Stored on IPFS via Pinata: QmXxx...
   ```

### Step 3: Test Profile Retrieval

1. **After registration, check profile page**

2. **Look for these console messages:**
   ```
   🔍 Retrieving from IPFS with CID: QmXxx...
   🌍 Environment check:
     - Pinata API Key: true
     - Pinata Secret: true
   📦 Trying Pinata gateway...
   ✅ Successfully retrieved data from IPFS: {...}
   ```

## Expected Behavior

### ✅ With Pinata Working
- **Registration:** Profile stored on IPFS with real CID (starts with `Qm`)
- **Retrieval:** Profile data fetched from Pinata gateway
- **Profile Page:** Shows all information correctly

### ❌ If Still Failing
Check console for specific error messages:

1. **"Pinata credentials not configured"**
   - Environment variables not loaded
   - Restart the application

2. **"Failed to fetch from IPFS"**
   - Network connectivity issue
   - CID doesn't exist on IPFS
   - Pinata gateway down

3. **"Authentication failed"**
   - Invalid API credentials
   - Check `.env` file

## Troubleshooting Commands

### Check Environment Variables
```javascript
console.log('API Key:', process.env.REACT_APP_PINATA_API_KEY);
console.log('Secret:', process.env.REACT_APP_PINATA_API_SECRET);
```

### Check Storage State
```javascript
console.log('CID Mappings:', JSON.parse(localStorage.getItem('profile_cid_mappings') || '{}'));
console.log('Local Profiles:', JSON.parse(localStorage.getItem('local_profiles') || '{}'));
```

### Manual IPFS Test
```javascript
// Test direct IPFS access
fetch('https://gateway.pinata.cloud/ipfs/YOUR_CID_HERE')
  .then(response => response.json())
  .then(data => console.log('IPFS Data:', data))
  .catch(error => console.error('IPFS Error:', error));
```

## Common Issues & Solutions

### Issue 1: Environment Variables Not Loading
**Solution:** Restart the React application
```bash
# Stop the current process (Ctrl+C)
npm start
```

### Issue 2: CORS Errors
**Solution:** Pinata gateway should handle CORS automatically. If issues persist, try:
```javascript
// Use public gateway as fallback
fetch(`https://ipfs.io/ipfs/${cid}`)
```

### Issue 3: Invalid CID
**Solution:** Check if the CID exists:
```javascript
// Test if CID is accessible
fetch(`https://gateway.pinata.cloud/ipfs/${cid}`)
  .then(response => {
    if (response.ok) {
      console.log('✅ CID is valid');
    } else {
      console.log('❌ CID is invalid or not found');
    }
  });
```

## Next Steps

1. **Test Pinata connectivity** using the test script
2. **Try registration** and check console output
3. **Verify profile retrieval** works correctly
4. **Report any specific error messages** you see

The enhanced debugging will show exactly where the process is failing, making it easy to identify and fix any remaining issues!

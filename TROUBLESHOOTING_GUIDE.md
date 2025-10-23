# 🔧 Troubleshooting: Profile Page Shows No Info After Registration

## Quick Diagnosis

You're right that the issue is related to Pinata (IPFS) not being configured. Here's how to diagnose and fix it:

### Step 1: Check Browser Console

1. **Open your browser's Developer Tools** (F12)
2. **Go to Console tab**
3. **Try registering a new issuer**
4. **Look for these debug messages:**

```
🔄 Starting profile storage process...
📦 Attempting to store on IPFS...
❌ Error storing profile on IPFS: Pinata credentials not configured
🔄 Using localStorage fallback for profile storage
✅ Profile stored locally with ID: local_1234567890_abc123
💾 Storing CID mapping: { address: "0x...", ipfsCID: "local_1234567890_abc123" }
✅ CID mapping stored successfully
```

### Step 2: Use Debug Helper

I've created a debug helper. In your browser console, run:

```javascript
// Load the debug helper
const script = document.createElement('script');
script.src = './debug-helper.js';
document.head.appendChild(script);

// Then run these commands:
debugSSIStorage(); // Check current storage state
checkAddressProfile('YOUR_WALLET_ADDRESS'); // Check specific address
```

### Step 3: Verify Storage

After registration, check if data is stored:

```javascript
// In browser console:
console.log('CID Mappings:', JSON.parse(localStorage.getItem('profile_cid_mappings') || '{}'));
console.log('Local Profiles:', JSON.parse(localStorage.getItem('local_profiles') || '{}'));
```

## Expected Behavior

### ✅ With Fallback Mechanism (Current State)
1. **Registration completes successfully**
2. **Profile data stored in localStorage** with ID like `local_1234567890_abc123`
3. **CID mapping created** linking your address to the local ID
4. **Profile page should show all information**

### ❌ If Still Not Working
The issue might be:

1. **Registration not completing** - Check for blockchain errors
2. **Profile data not being stored** - Check console for storage errors
3. **CID mapping not created** - Check localStorage for `profile_cid_mappings`
4. **Profile retrieval failing** - Check console for retrieval errors

## Quick Fixes

### Fix 1: Clear Storage and Retry
```javascript
// In browser console:
localStorage.clear();
// Then try registration again
```

### Fix 2: Manual Profile Test
```javascript
// Test if storage works manually:
testProfileStorage();
debugSSIStorage();
```

### Fix 3: Check Specific Address
```javascript
// Replace with your actual wallet address:
checkAddressProfile('0xYourWalletAddress');
```

## Root Cause Analysis

The issue occurs because:

1. **No `.env` file** with Pinata credentials
2. **IPFS storage fails** during registration
3. **Fallback mechanism should work** but might have issues

## Next Steps

1. **Check browser console** during registration
2. **Verify localStorage** has the data
3. **Test profile retrieval** manually
4. **Report specific error messages** if any

## If You Want IPFS (Optional)

To enable proper IPFS storage:

1. **Get Pinata API keys** from [pinata.cloud](https://pinata.cloud/)
2. **Create `.env` file** with:
   ```env
   REACT_APP_PINATA_API_KEY=your-api-key
   REACT_APP_PINATA_API_SECRET=your-secret
   ```
3. **Restart the application**

But the fallback should work without this!

## Debug Output Expected

When working correctly, you should see:

```
🔄 Starting profile storage process...
Profile data: { userType: "issuer", organizationName: "...", ... }
📦 Attempting to store on IPFS...
❌ Error storing profile on IPFS: Pinata credentials not configured
🔄 Using localStorage fallback for profile storage
✅ Profile stored locally with ID: local_1703123456789_abc123def
📊 Local profiles after storage: { "local_1703123456789_abc123def": { ... } }
💾 Storing CID mapping: { address: "0x...", ipfsCID: "local_1703123456789_abc123def" }
✅ CID mapping stored successfully
📊 All CID mappings: { "0x...": "local_1703123456789_abc123def" }
```

If you see this output, the profile should work! If not, there's another issue to investigate.

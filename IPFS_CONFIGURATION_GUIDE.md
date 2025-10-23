# IPFS Configuration Guide

## Problem: Profile Page Shows No Info After Registration

### Root Cause
The SSI system relies on IPFS (via Pinata) to store profile data. When Pinata credentials are not configured:

1. ✅ Profile data is created correctly during registration
2. ❌ **IPFS storage fails** because Pinata credentials are missing
3. ❌ **No CID is generated** for the profile
4. ❌ **No localStorage mapping** is created
5. ❌ **Profile retrieval returns null** because there's no CID to fetch from

### Solution: Fallback Mechanism

I've implemented a fallback mechanism that automatically stores profile data in localStorage when IPFS is not available.

## Configuration Options

### Option 1: Configure Pinata IPFS (Recommended)

1. **Get Pinata API Keys:**
   - Visit [Pinata Cloud](https://pinata.cloud/)
   - Sign up for a free account
   - Go to API Keys section
   - Create new API key and secret

2. **Create .env file:**
   ```bash
   # Copy example.env to .env
   cp example.env .env
   ```

3. **Add Pinata credentials to .env:**
   ```env
   REACT_APP_PINATA_API_KEY=your-actual-api-key
   REACT_APP_PINATA_API_SECRET=your-actual-api-secret
   ```

4. **Restart the application:**
   ```bash
   npm start
   ```

### Option 2: Use LocalStorage Fallback (Current Default)

The system now automatically falls back to localStorage when IPFS is not configured. This means:

- ✅ **Registration works** without IPFS configuration
- ✅ **Profile data is stored** in browser localStorage
- ✅ **Profile page displays** all information correctly
- ⚠️ **Data is not decentralized** (stored locally only)
- ⚠️ **Data is lost** if browser storage is cleared

## How It Works

### Registration Process
1. User completes registration form
2. System attempts to store profile on IPFS
3. If IPFS fails (no credentials), automatically stores in localStorage
4. Creates a fallback ID (e.g., `local_1234567890_abc123`)
5. Stores this ID in the CID mapping
6. Registration completes successfully

### Profile Retrieval Process
1. System looks up CID mapping for user's address
2. If CID starts with `local_`, retrieves from localStorage
3. If CID is a real IPFS hash, retrieves from IPFS
4. Profile data is displayed correctly

### Storage Locations

**IPFS Storage (when configured):**
- Data stored on Pinata IPFS network
- Decentralized and persistent
- Accessible from any device with the CID

**LocalStorage Fallback (when IPFS not configured):**
- Data stored in browser's localStorage
- Key: `local_profiles`
- Structure: `{ "local_1234567890_abc123": { profileData } }`

## Verification

### Check Current Configuration
Open browser console and run:
```javascript
// Check if IPFS is configured
console.log('IPFS Configured:', !!process.env.REACT_APP_PINATA_API_KEY);

// Check localStorage profiles
console.log('Local Profiles:', JSON.parse(localStorage.getItem('local_profiles') || '{}'));

// Check CID mappings
console.log('CID Mappings:', JSON.parse(localStorage.getItem('profile_cid_mappings') || '{}'));
```

### Test Registration Flow
1. Clear browser storage: `localStorage.clear()`
2. Register a new issuer/holder
3. Check profile page - should now show all information
4. Verify data is stored in localStorage

## Benefits of This Solution

1. **Immediate Fix:** Profile pages work without any configuration
2. **Graceful Degradation:** System works with or without IPFS
3. **User-Friendly:** Clear messages about storage method
4. **Future-Proof:** Easy to upgrade to IPFS when credentials are added
5. **No Breaking Changes:** Existing functionality remains intact

## Next Steps

1. **For Development:** Use localStorage fallback (current default)
2. **For Production:** Configure Pinata IPFS for decentralized storage
3. **For Testing:** Both methods work seamlessly

## Troubleshooting

### Profile Still Not Showing?
1. Check browser console for errors
2. Verify localStorage has profile data
3. Clear browser cache and try again
4. Check if CID mapping exists for your address

### Want to Switch to IPFS?
1. Add Pinata credentials to .env file
2. Restart the application
3. Re-register to store on IPFS (or migrate existing data)

The fallback mechanism ensures your SSI system works reliably regardless of IPFS configuration!

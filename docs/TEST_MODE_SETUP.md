# Test Mode Setup - Discovery Feed

## Overview
Test mode has been enabled to bypass all discovery filters and always show profiles for testing purposes.

## Configuration

### Environment Variable
Added `ENABLE_TEST_MODE=true` to `backend/.env`

### What Test Mode Does
When `ENABLE_TEST_MODE=true`:
- ✅ **Bypasses interaction filtering** - Shows profiles even if liked, passed, or gifted
- ✅ **Bypasses distance filtering** - Shows profiles regardless of location
- ✅ **Bypasses age range filtering** - Shows profiles regardless of age preferences
- ✅ **Bypasses gender preference filtering** - Shows all profiles
- ✅ **Only excludes self** - Current user won't see their own profile

### Code Changes

1. **`backend/src/routes/discover.ts`**
   - Added test mode check: `const TEST_MODE = process.env.ENABLE_TEST_MODE === 'true'`
   - Modified discovery endpoint to use `UserService.findAllForTesting()` when test mode is enabled
   - Returns `testMode: true` flag in API response for debugging

2. **`backend/src/services/userService.ts`**
   - Added new method: `findAllForTesting(excludeUserId, limit)`
   - Returns all users with completed onboarding, excluding only the current user
   - No filtering applied

3. **`backend/env.example`**
   - Added `ENABLE_TEST_MODE=false` with documentation

## Usage

### Enable Test Mode
```bash
# In backend/.env
ENABLE_TEST_MODE=true
```

### Disable Test Mode (Production)
```bash
# In backend/.env
ENABLE_TEST_MODE=false
```

### Restart Backend
After changing the environment variable:
```bash
cd backend
npm run dev
```

## API Response

When test mode is enabled, the API response includes:
```json
{
  "profiles": [...],
  "nextCursor": "...",
  "hasMore": true,
  "testMode": true  // Indicates test mode is active
}
```

## Testing

1. **Verify Test Mode is Active:**
   ```bash
   curl -X GET "http://localhost:5002/api/discover" \
     -H "Authorization: Bearer YOUR_TOKEN" | jq '.testMode'
   # Should return: true
   ```

2. **Check Profiles Returned:**
   ```bash
   curl -X GET "http://localhost:5002/api/discover" \
     -H "Authorization: Bearer YOUR_TOKEN" | jq '.profiles | length'
   # Should return number of profiles (should be > 0)
   ```

3. **Test After Interactions:**
   - Like a profile
   - Pass a profile
   - Send a gift
   - Refresh discovery feed
   - **Expected:** All profiles should still appear (including interacted ones)

## Notes

⚠️ **WARNING:** 
- Only enable test mode in development/testing environments
- Never enable in production
- Test mode bypasses all safety and preference filters

## Troubleshooting

### Profiles Still Not Showing
1. Check backend logs for test mode confirmation:
   ```
   🧪 TEST MODE ENABLED: Returning all profiles (bypassing filters)
   ```

2. Verify environment variable:
   ```bash
   cd backend
   grep ENABLE_TEST_MODE .env
   # Should show: ENABLE_TEST_MODE=true
   ```

3. Restart backend server after changing .env

4. Check API response for `testMode: true` flag

---

**Status:** ✅ Test mode enabled and configured
**Date:** December 31, 2025


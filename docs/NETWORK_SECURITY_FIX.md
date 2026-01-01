# Network Security Policy Fix

## Problem
Android 9+ blocks cleartext (HTTP) traffic by default for security. The error was:
```
CLEARTEXT communication to 10.0.2.2 not permitted by network security policy
```

## Solution
Created a network security configuration that allows cleartext traffic specifically for:
- `10.0.2.2` - Android emulator host IP
- `localhost` - For local development
- `127.0.0.1` - Localhost alternative

## Files Modified

### 1. Created Network Security Config
**File:** `frontend/android/app/src/main/res/xml/network_security_config.xml`
- Allows cleartext traffic to emulator and localhost
- Keeps HTTPS-only for production domains

### 2. Updated AndroidManifest.xml
**File:** `frontend/android/app/src/main/AndroidManifest.xml`
- Added `android:usesCleartextTraffic="true"` (for development)
- Added `android:networkSecurityConfig="@xml/network_security_config"` reference

## Testing
After rebuilding and installing the APK:
1. App should connect to `http://10.0.2.2:5002` without errors
2. Login/signup should work
3. Onboarding completion should work

## Note
For production builds, consider:
- Using HTTPS instead of HTTP
- Restricting cleartext to specific domains only
- Removing `usesCleartextTraffic="true"` if using proper network security config


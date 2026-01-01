# Network Error Fix

## Issue
The app was getting "Network Error" when trying to complete onboarding because:
1. The Android emulator couldn't reach `192.168.1.11:5002` (host machine IP)
2. The release APK was built with hardcoded IP addresses

## Solution Applied

### 1. Port Forwarding Setup
```bash
adb -s emulator-5554 reverse tcp:5002 tcp:5002
adb -s emulator-5554 reverse tcp:5003 tcp:5003
```
This allows the emulator to access `localhost:5002` which forwards to the host machine's port 5002.

### 2. Updated API Configuration
Modified `frontend/lib/api.ts` to:
- Use `localhost` for Android (works with port forwarding)
- Use `10.0.2.2` as fallback (Android emulator special IP for host machine)
- Detect platform automatically

### 3. Rebuilt APK
- Rebuilt release APK with updated API configuration
- New APK includes the fix

## Testing
1. ✅ Port forwarding is active
2. ✅ Backend is running on port 5002
3. ✅ APK rebuilt and installed
4. ⏳ Ready to test onboarding completion

## For Physical Devices
If testing on a physical Android device:
- Use the actual network IP (e.g., `192.168.1.11:5002`)
- Ensure device and computer are on the same network
- Or use `adb forward tcp:5002 tcp:5002` for USB debugging

## For iOS Simulator
- iOS simulator can use `localhost` directly
- Or use the Mac's network IP


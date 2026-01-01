# Testing Guide - Network Fix and UX Improvements

## Quick Start Testing

### 1. Setup Environment

```bash
# Ensure backend is running
cd backend
npm run dev

# In another terminal, set up port forwarding for Android emulator
adb -s emulator-5554 reverse tcp:5002 tcp:5002
adb -s emulator-5554 reverse tcp:5003 tcp:5003

# Install the latest APK
adb -s emulator-5554 install -r frontend/android/app/build/outputs/apk/release/app-release.apk
```

### 2. Verify Network Configuration

When the app launches, check logcat:
```bash
adb -s emulator-5554 logcat | grep "API_BASE_URL"
```

You should see:
```
API_BASE_URL: http://10.0.2.2:5002/api
SOCKET_URL: http://10.0.2.2:5003
```

### 3. Test Onboarding Flow

1. **Launch App** - Should show auth landing screen
2. **Click "Create account"** - Navigate to signup
3. **Fill Form:**
   - Email: `test@example.com`
   - Password: `password123`
   - Check Terms and Privacy checkboxes
4. **Click "Sign Up"** - Should navigate to Step 1 (Account)
5. **Complete Step 1:**
   - Name: `Test User`
   - Date of Birth: `1990-01-01`
   - Select Gender and Orientation
   - Click "Next"
6. **Continue through all steps** - Each step should have:
   - Haptic feedback on interactions
   - Loading states during API calls
   - Proper error messages if something fails
7. **Complete Step 6 (Interests)** - Click "Complete"
   - Should show loading overlay
   - Should complete successfully without network errors
   - Should navigate to main app

## What Was Fixed

### Network Issues ✅
- **Smart Network Detection**: Automatically detects Android emulator and uses `10.0.2.2`
- **Fallback Logic**: Falls back to network IP if emulator IP fails
- **Retry Logic**: Automatic retry with exponential backoff (3 retries)
- **Better Error Messages**: User-friendly messages instead of generic "Network Error"

### UX Improvements ✅
- **Loading States**: Loading overlay on Step 6 during onboarding completion
- **Haptic Feedback**: Added to button presses, selections, and interactions
- **Touch Targets**: All interactive elements meet 44x44pt minimum
- **Accessibility**: Added accessibility labels, roles, and hints
- **Error Handling**: Improved error messages with actionable feedback

## Testing Checklist

- [ ] App launches successfully
- [ ] API URL is correctly set to `10.0.2.2:5002` (check logcat)
- [ ] Signup form works
- [ ] Onboarding steps navigate correctly
- [ ] Haptic feedback works on button presses
- [ ] Loading overlay appears during API calls
- [ ] Onboarding completion succeeds without network errors
- [ ] Error messages are user-friendly
- [ ] Touch targets are large enough (44x44pt minimum)
- [ ] Screen readers can navigate (accessibility labels)

## Troubleshooting

### Network Error Still Appears
1. Check backend is running: `curl http://localhost:5002/health`
2. Verify port forwarding: `adb reverse --list`
3. Check logcat for actual API URL being used
4. Try restarting the app

### Connection Test Warning
The warning "Could not test connection, defaulting to emulator IP" is expected and safe. The app will default to `10.0.2.2` which is correct for Android emulator.

### APK Not Updating
1. Uninstall old version: `adb uninstall com.trish.datingapp`
2. Rebuild: `cd frontend/android && ./gradlew clean assembleRelease`
3. Reinstall: `adb install -r app/build/outputs/apk/release/app-release.apk`

## Files Modified

### Core Network Files
- `frontend/lib/api.ts` - Smart network detection, retry logic, error handling
- `frontend/utils/network.ts` - Network detection utilities
- `frontend/utils/haptics.ts` - Haptic feedback utilities

### UX Improvements
- `frontend/components/LoadingOverlay.tsx` - Reusable loading component
- `frontend/app/onboarding/step6-interests.tsx` - Loading states, haptics, accessibility
- `frontend/app/onboarding/step1-account.tsx` - Haptics, accessibility, touch targets
- `frontend/app/index.tsx` - API initialization on app start

### Dependencies Added
- `@react-native-community/netinfo` - Network connectivity detection
- `expo-haptics` - Haptic feedback

## Next Steps for Full Implementation

The following items from the plan are still pending:
- [ ] Add loading states to all onboarding screens
- [ ] Add progress indicators to onboarding
- [ ] Improve photo upload with compression
- [ ] Add animations and transitions
- [ ] Implement pull-to-refresh on list screens
- [ ] Add empty states
- [ ] Improve keyboard handling
- [ ] Add offline detection banner


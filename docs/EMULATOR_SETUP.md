# Emulator Setup Instructions

## Current Status
- ✅ Backend: Running on port 5002
- ✅ Metro Bundler: Running on port 8081
- ⚠️ Emulator: Not currently running

## To Start Emulator

### Option 1: Android Studio
1. Open Android Studio
2. Go to Tools → Device Manager
3. Click "Play" button on an emulator
4. Wait for it to boot

### Option 2: Command Line
```bash
# List available AVDs
emulator -list-avds

# Start an emulator (replace with your AVD name)
emulator -avd Pixel_5_API_35 &
```

### Option 3: Use Physical Device
```bash
# Enable USB debugging on your Android device
# Connect via USB
adb devices
```

## Once Emulator is Running

1. **Open Expo Go app** on the emulator
2. **Enter URL manually:**
   - Tap "Enter URL manually"
   - Type: `exp://192.168.1.11:8081`
   - Tap "Connect"

3. **Or scan QR code:**
   - Look at Metro bundler terminal
   - Scan QR code with Expo Go

## Test Gifting Feature

Once app loads:
1. Navigate to **Matches** tab
2. Tap on **Olivia Brown** match
3. Tap **gift button** (🎁) in chat
4. Select a gift (e.g., Virtual Hug - 5 pts)
5. Send gift
6. ✅ Should work without errors!

## Verify
- ✅ Gift sends successfully
- ✅ No "Internal server error"
- ✅ Wallet balance decreases
- ✅ Gift appears in chat
- ✅ Received gifts show in Wallet

---

**Backend & Metro are ready. Just need emulator to be running!**


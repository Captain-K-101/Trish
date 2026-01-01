# Network Configuration Guide

## Overview
The app uses environment variables to configure API and Socket.IO URLs, making it easy to switch between different network setups (emulator, simulator, physical device).

## Frontend Configuration

### Environment Variables
Create a `.env` file in the `frontend/` directory (copy from `env.example`):

```bash
# API Configuration
EXPO_PUBLIC_API_URL=http://10.0.2.2:5002
EXPO_PUBLIC_SOCKET_URL=http://10.0.2.2:5003
```

### IP Address Selection

**For Android Emulator:**
- Use `http://10.0.2.2:5002` (special IP that maps to host machine)
- This is the default and works automatically

**For iOS Simulator:**
- Use `http://127.0.0.1:5002` (localhost)
- Or use your computer's local IP if needed

**For Physical Device:**
- Use your computer's local IP address
- Find your IP:
  - **Mac/Linux**: `ifconfig | grep "inet " | grep -v 127.0.0.1`
  - **Windows**: `ipconfig` (look for IPv4 Address)
- Example: `http://192.168.1.5:5002` (replace with your actual IP)

### How It Works
1. The app first checks for `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_SOCKET_URL` environment variables
2. If not found, it falls back to platform-specific defaults:
   - Android: `10.0.2.2` (emulator)
   - iOS: `127.0.0.1` (simulator)
3. The app also tests connections and caches successful URLs

## Backend Configuration

### Server Binding
The backend server listens on `0.0.0.0` (all interfaces) by default, making it accessible from:
- localhost (`127.0.0.1`)
- Network IP (e.g., `192.168.1.5`)
- Android emulator (`10.0.2.2`)

### Port Configuration
- **API Port**: `5002` (configurable via `PORT` env var)
- **Socket.IO Port**: `5003` (configurable via `SOCKET_PORT` env var)

## Quick Setup

1. **Find your IP address:**
   ```bash
   # Mac/Linux
   ifconfig | grep "inet " | grep -v 127.0.0.1
   
   # Windows
   ipconfig
   ```

2. **Update frontend/.env:**
   ```bash
   EXPO_PUBLIC_API_URL=http://YOUR_IP:5002
   EXPO_PUBLIC_SOCKET_URL=http://YOUR_IP:5003
   ```

3. **Restart the app:**
   ```bash
   # Clear cache and restart
   npx expo start --clear
   ```

## Troubleshooting

### Connection Issues

1. **Check backend is running:**
   ```bash
   curl http://localhost:5002/health
   ```

2. **Check backend is accessible from network:**
   ```bash
   curl http://YOUR_IP:5002/health
   ```

3. **For Android emulator, verify port forwarding:**
   ```bash
   adb reverse tcp:5002 tcp:5002
   adb reverse tcp:5003 tcp:5003
   ```

4. **Check firewall settings:**
   - Ensure ports 5002 and 5003 are not blocked
   - On Mac, check System Preferences > Security & Privacy > Firewall

### Changing IP Address

If your network IP changes:
1. Update `frontend/.env` with the new IP
2. Restart the Expo development server
3. Reload the app

The app will automatically use the new IP from the environment variable.

## Notes

- Environment variables prefixed with `EXPO_PUBLIC_` are available in the app
- Changes to `.env` require restarting the Expo dev server
- The app caches successful connections for better performance
- Use `resetNetworkCache()` to clear cached URLs if needed

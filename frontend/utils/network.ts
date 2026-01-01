import { Platform } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import Constants from 'expo-constants';

// Network configuration - defaults
const EMULATOR_IP = '10.0.2.2';
const LOCALHOST_IP = '127.0.0.1';
const API_PORT = 5002;
const SOCKET_PORT = 5003;

// Get environment variables (Expo uses Constants.expoConfig.extra for env vars)
const getEnvVar = (key: string): string | undefined => {
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/59e28f88-f78f-4c38-8f07-38de8d438246',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'network.ts:getEnvVar',message:'Checking env var',data:{key,hasConstants:typeof Constants!=='undefined',hasExpoConfig:typeof Constants!=='undefined'&&!!Constants.expoConfig,hasExtra:typeof Constants!=='undefined'&&!!Constants.expoConfig?.extra,hasProcess:typeof process!=='undefined',processEnvValue:typeof process!=='undefined'?process.env?.[key]:undefined},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
  // #endregion
  // Try multiple ways to access env vars (Expo, React Native, Node)
  let value: string | undefined;
  if (typeof Constants !== 'undefined' && Constants.expoConfig?.extra?.[key]) {
    value = Constants.expoConfig.extra[key];
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/59e28f88-f78f-4c38-8f07-38de8d438246',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'network.ts:getEnvVar',message:'Found in Constants.expoConfig.extra',data:{key,value},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion
    return value;
  }
  if (typeof process !== 'undefined' && process.env?.[key]) {
    value = process.env[key];
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/59e28f88-f78f-4c38-8f07-38de8d438246',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'network.ts:getEnvVar',message:'Found in process.env',data:{key,value},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion
    return value;
  }
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/59e28f88-f78f-4c38-8f07-38de8d438246',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'network.ts:getEnvVar',message:'Env var not found',data:{key},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
  // #endregion
  return undefined;
};

// Get API URL from environment or construct from defaults
const getApiUrlFromEnv = (): string | null => {
  const apiUrl = getEnvVar('EXPO_PUBLIC_API_URL');
  if (apiUrl) {
    return apiUrl;
  }
  return null;
};

// Get Socket URL from environment or construct from defaults
const getSocketUrlFromEnv = (): string | null => {
  const socketUrl = getEnvVar('EXPO_PUBLIC_SOCKET_URL');
  if (socketUrl) {
    return socketUrl;
  }
  return null;
};

// Cache for successful connection
let cachedApiUrl: string | null = null;
let cachedSocketUrl: string | null = null;

/**
 * Test if a URL is reachable using axios
 */
async function testConnection(url: string, timeout: number = 2000): Promise<boolean> {
  try {
    // Use dynamic import to avoid circular dependencies
    const axios = (await import('axios')).default;
    const response = await axios.get(`${url}/health`, {
      timeout,
      validateStatus: (status: number) => status < 500, // Accept any status < 500
    });
    return response.status === 200;
  } catch (error) {
    // Silently fail - we'll default to emulator IP
    return false;
  }
}

/**
 * Get API URL with smart detection
 */
export async function getApiUrl(): Promise<string> {
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/59e28f88-f78f-4c38-8f07-38de8d438246',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'network.ts:getApiUrl',message:'getApiUrl called',data:{hasCached:cachedApiUrl!==null,cachedValue:cachedApiUrl},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
  // #endregion
  // Check if we have a cached successful URL
  if (cachedApiUrl) {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/59e28f88-f78f-4c38-8f07-38de8d438246',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'network.ts:getApiUrl',message:'Returning cached URL',data:{cachedUrl:cachedApiUrl},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    return cachedApiUrl;
  }

  // First, try to get URL from environment variable
  const envApiUrl = getApiUrlFromEnv();
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/59e28f88-f78f-4c38-8f07-38de8d438246',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'network.ts:getApiUrl',message:'Env URL check result',data:{envApiUrl,hasEnvUrl:envApiUrl!==null},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
  // #endregion
  if (envApiUrl) {
    console.log('Using API URL from environment:', envApiUrl);
    cachedApiUrl = envApiUrl;
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/59e28f88-f78f-4c38-8f07-38de8d438246',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'network.ts:getApiUrl',message:'Using env URL',data:{envApiUrl},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion
    return cachedApiUrl;
  }

  // Check network connectivity first
  const netInfo = await NetInfo.fetch();
  if (!netInfo.isConnected) {
    throw new Error('No internet connection. Please check your network settings.');
  }

  if (Platform.OS === 'android') {
    // Try emulator IP first (10.0.2.2)
    const emulatorUrl = `http://${EMULATOR_IP}:${API_PORT}`;
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/59e28f88-f78f-4c38-8f07-38de8d438246',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'network.ts:getApiUrl',message:'Testing emulator connection',data:{emulatorUrl},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
    const isEmulatorReachable = await testConnection(emulatorUrl);
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/59e28f88-f78f-4c38-8f07-38de8d438246',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'network.ts:getApiUrl',message:'Emulator connection test result',data:{emulatorUrl,isReachable:isEmulatorReachable},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
    if (isEmulatorReachable) {
      cachedApiUrl = emulatorUrl;
      console.log('Using Android emulator IP:', cachedApiUrl);
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/59e28f88-f78f-4c38-8f07-38de8d438246',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'network.ts:getApiUrl',message:'Using emulator URL',data:{emulatorUrl},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
      // #endregion
      return cachedApiUrl;
    }
    
    // If emulator IP doesn't work, default to it anyway (most common case)
    console.warn('Could not test connection, defaulting to emulator IP');
    cachedApiUrl = emulatorUrl;
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/59e28f88-f78f-4c38-8f07-38de8d438246',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'network.ts:getApiUrl',message:'Defaulting to emulator URL',data:{emulatorUrl},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
    return cachedApiUrl;
  } else {
    // iOS - use localhost for simulator
    const localhostUrl = `http://${LOCALHOST_IP}:${API_PORT}`;
    cachedApiUrl = localhostUrl;
    console.log('Using localhost for iOS simulator:', cachedApiUrl);
    return cachedApiUrl;
  }
}

/**
 * Get Socket URL with smart detection
 */
export async function getSocketUrl(): Promise<string> {
  if (cachedSocketUrl) {
    return cachedSocketUrl;
  }

  // First, try to get URL from environment variable
  const envSocketUrl = getSocketUrlFromEnv();
  if (envSocketUrl) {
    console.log('Using Socket URL from environment:', envSocketUrl);
    cachedSocketUrl = envSocketUrl;
    return cachedSocketUrl;
  }

  // Otherwise, derive from API URL
  const apiUrl = await getApiUrl();
  // Replace API port with socket port
  cachedSocketUrl = apiUrl.replace(`:${API_PORT}`, `:${SOCKET_PORT}`);
  return cachedSocketUrl;
}

/**
 * Reset cached URLs (useful for testing or when network changes)
 */
export function resetNetworkCache(): void {
  cachedApiUrl = null;
  cachedSocketUrl = null;
}

/**
 * Check if device is online
 */
export async function isOnline(): Promise<boolean> {
  const netInfo = await NetInfo.fetch();
  return netInfo.isConnected ?? false;
}

/**
 * Get network type
 */
export async function getNetworkType(): Promise<string> {
  const netInfo = await NetInfo.fetch();
  return netInfo.type || 'unknown';
}


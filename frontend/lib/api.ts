import axios, { AxiosError, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';
import { Platform } from 'react-native';
import { getApiUrl, getSocketUrl, isOnline, resetNetworkCache } from '../utils/network';

// Initialize API base URL (will be set dynamically)
let API_BASE_URL = '';
let SOCKET_URL = '';

// Get default URL for synchronous initialization
// Try to use environment variables first, then fallback to platform defaults
const getDefaultApiUrlSync = () => {
  // Platform-specific defaults - always use 10.0.2.2 for Android emulator
  // This is the special IP that Android emulator uses to reach the host machine
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5002';
  }
  return 'http://127.0.0.1:5002';
};

const getDefaultSocketUrlSync = () => {
  // Platform-specific defaults - always use 10.0.2.2 for Android emulator
  // This is the special IP that Android emulator uses to reach the host machine
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5003';
  }
  return 'http://127.0.0.1:5003';
};

// Initialize with default URLs (will be updated by initializeApiUrls)
API_BASE_URL = `${getDefaultApiUrlSync()}/api`;
SOCKET_URL = getDefaultSocketUrlSync();

// Initialize API client with default config
export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000, // Increased timeout for network detection
  headers: {
    'Content-Type': 'application/json',
  },
});

// Retry configuration
const MAX_RETRIES = 3;
const RETRY_DELAY_BASE = 1000; // 1 second base delay

/**
 * Exponential backoff delay calculation
 */
function getRetryDelay(retryCount: number): number {
  return RETRY_DELAY_BASE * Math.pow(2, retryCount);
}

/**
 * Check if error is retryable
 */
function isRetryableError(error: AxiosError): boolean {
  if (!error.response) {
    // Network errors are retryable
    return true;
  }
  
  // Retry on 5xx server errors and 408 timeout
  const status = error.response.status;
  return status >= 500 || status === 408;
}

/**
 * Get user-friendly error message
 */
export function getErrorMessage(error: any): string {
  if (!error.response) {
    // Network error
    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      return 'Request timed out. Please check your connection and try again.';
    }
    if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error')) {
      return 'Unable to connect. Please check your internet connection.';
    }
    return 'Network error. Please check your connection and try again.';
  }

  const status = error.response.status;
  const message = error.response.data?.message || error.response.data?.error;

  switch (status) {
    case 400:
      return message || 'Invalid request. Please check your input.';
    case 401:
      return 'Your session has expired. Please sign in again.';
    case 403:
      return 'You don\'t have permission to perform this action.';
    case 404:
      return 'The requested resource was not found.';
    case 408:
      return 'Request timed out. Please try again.';
    case 429:
      return 'Too many requests. Please wait a moment and try again.';
    case 500:
      return 'Server error. Please try again later.';
    case 502:
    case 503:
    case 504:
      return 'Server is temporarily unavailable. Please try again later.';
    default:
      return message || 'An error occurred. Please try again.';
  }
}

/**
 * Initialize API URLs with smart detection
 */
export async function initializeApiUrls(): Promise<void> {
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/59e28f88-f78f-4c38-8f07-38de8d438246',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'api.ts:initializeApiUrls',message:'initializeApiUrls called',data:{currentBaseURL:api.defaults.baseURL},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
  // #endregion
  try {
    // Check if online first
    const online = await isOnline();
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/59e28f88-f78f-4c38-8f07-38de8d438246',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'api.ts:initializeApiUrls',message:'Network online check',data:{online},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
    if (!online) {
      throw new Error('No internet connection. Please check your network settings.');
    }

    // Get API URL with smart detection
    const apiUrl = await getApiUrl();
    API_BASE_URL = `${apiUrl}/api`;
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/59e28f88-f78f-4c38-8f07-38de8d438246',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'api.ts:initializeApiUrls',message:'API URL resolved',data:{apiUrl,apiBaseUrl:API_BASE_URL},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    
    // Get Socket URL
    const socketUrl = await getSocketUrl();
    SOCKET_URL = socketUrl;

    // Update axios instance base URL
    api.defaults.baseURL = API_BASE_URL;
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/59e28f88-f78f-4c38-8f07-38de8d438246',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'api.ts:initializeApiUrls',message:'Axios baseURL updated',data:{newBaseURL:api.defaults.baseURL,socketUrl:SOCKET_URL},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion

    console.log('Platform:', Platform.OS);
    console.log('API_BASE_URL:', API_BASE_URL);
    console.log('SOCKET_URL:', SOCKET_URL);
  } catch (error) {
    console.error('Failed to initialize API URLs:', error);
    // Fallback to default URLs (from env or platform defaults)
    const defaultApiUrl = getDefaultApiUrlSync();
    API_BASE_URL = `${defaultApiUrl}/api`;
    SOCKET_URL = getDefaultSocketUrlSync();
    api.defaults.baseURL = API_BASE_URL;
  }
}

// Export SOCKET_URL getter
export function getSocketUrlSync(): string {
  return SOCKET_URL;
}

// Request interceptor to add auth token and retry logic
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    // Ensure API URL is initialized
    if (!api.defaults.baseURL) {
      await initializeApiUrls();
    }

    // Get token from defaults first
    let token = api.defaults.headers.common['Authorization'] as string;
    
    // If not in defaults, try AsyncStorage
    if (!token) {
      try {
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        const storedToken = await AsyncStorage.getItem('auth_token');
        if (storedToken) {
          token = `Bearer ${storedToken}`;
          api.defaults.headers.common['Authorization'] = token;
        }
      } catch (e) {
        console.error('Error reading token from AsyncStorage:', e);
      }
    }
    
    // Add token to request headers if available
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = token;
    }

    // Add retry count to config if not present
    if (!(config as any).__retryCount) {
      (config as any).__retryCount = 0;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors and retries
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error: AxiosError) => {
    const config = error.config as InternalAxiosRequestConfig & { __retryCount?: number };
    
    // Don't retry if config doesn't exist or max retries reached
    if (!config || (config.__retryCount ?? 0) >= MAX_RETRIES) {
      // Handle final error
      return handleFinalError(error);
    }

    // Check if error is retryable
    if (isRetryableError(error)) {
      const retryCount = config.__retryCount ?? 0;
      config.__retryCount = retryCount + 1;

      // Calculate delay with exponential backoff
      const delay = getRetryDelay(retryCount);

      console.log(`Retrying request (${config.__retryCount}/${MAX_RETRIES}) after ${delay}ms`);

      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay));

      // Check network connectivity before retry
      const online = await isOnline();
      if (!online) {
        return Promise.reject({
          ...error,
          message: 'No internet connection. Please check your network settings.',
          isNetworkError: true,
        });
      }

      // Reset network cache if it's a network error
      if (!error.response) {
        resetNetworkCache();
        await initializeApiUrls();
      }

      // Retry the request
      return api(config);
    }

    // Handle non-retryable errors
    return handleFinalError(error);
  }
);

/**
 * Handle final error (after all retries exhausted or non-retryable)
 */
async function handleFinalError(error: AxiosError): Promise<never> {
  if (error.response?.status === 401) {
    // Handle unauthorized access
    // Clear auth data and redirect to login
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    try {
      await AsyncStorage.removeItem('auth_token');
      await AsyncStorage.removeItem('auth_user');
      delete api.defaults.headers.common['Authorization'];
    } catch (e) {
      console.error('Error clearing auth on 401:', e);
    }
  }

  // Enhance error with user-friendly message
  const enhancedError = {
    ...error,
    userMessage: getErrorMessage(error),
    isNetworkError: !error.response,
  };

  return Promise.reject(enhancedError);
} 
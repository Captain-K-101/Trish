import * as FileSystem from 'expo-file-system';

/**
 * Convert a local file URI to base64 string
 */
export async function uriToBase64(uri: string): Promise<string> {
  try {
    // Read file as base64
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Determine MIME type from file extension or URI
    let mimeType = 'image/jpeg'; // default
    if (uri.toLowerCase().endsWith('.png')) {
      mimeType = 'image/png';
    } else if (uri.toLowerCase().endsWith('.webp')) {
      mimeType = 'image/webp';
    }

    // Return data URL format
    return `data:${mimeType};base64,${base64}`;
  } catch (error) {
    console.error('Error converting URI to base64:', error);
    throw new Error(`Failed to convert image to base64: ${error}`);
  }
}

/**
 * Convert multiple file URIs to base64 strings
 */
export async function urisToBase64(uris: string[]): Promise<string[]> {
  try {
    const base64Promises = uris.map(uri => uriToBase64(uri));
    return await Promise.all(base64Promises);
  } catch (error) {
    console.error('Error converting URIs to base64:', error);
    throw error;
  }
}

/**
 * Check if a URI is a local file path (file:// or content://)
 */
export function isLocalFile(uri: string): boolean {
  return uri.startsWith('file://') || uri.startsWith('content://') || uri.startsWith('ph://');
}

/**
 * Check if a URI is a remote URL (http:// or https://)
 */
export function isRemoteUrl(uri: string): boolean {
  return uri.startsWith('http://') || uri.startsWith('https://');
}


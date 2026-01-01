import { supabase } from '../config/supabase';
import { randomUUID } from 'crypto';

export interface UploadResult {
  url: string;
  path: string;
}

export class StorageService {
  private static readonly BUCKET_NAME = 'user-images';
  private static readonly MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

  /**
   * Initialize storage bucket (should be called once during setup)
   */
  static async initializeBucket(): Promise<void> {
    try {
      // Check if bucket exists
      const { data: buckets, error: listError } = await supabase.storage.listBuckets();
      
      if (listError) {
        console.error('Error listing buckets:', listError);
        throw listError;
      }

      const bucketExists = buckets?.some(bucket => bucket.name === this.BUCKET_NAME);
      
      if (!bucketExists) {
        // Create bucket if it doesn't exist
        const { error: createError } = await supabase.storage.createBucket(this.BUCKET_NAME, {
          public: true,
          fileSizeLimit: this.MAX_FILE_SIZE,
          allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'],
        });

        if (createError) {
          console.error('Error creating bucket:', createError);
          throw createError;
        }

        console.log(`✅ Created storage bucket: ${this.BUCKET_NAME}`);
      } else {
        console.log(`✅ Storage bucket already exists: ${this.BUCKET_NAME}`);
      }
    } catch (error: any) {
      console.error('Failed to initialize storage bucket:', error);
      throw error;
    }
  }

  /**
   * Upload image from base64 string
   */
  static async uploadBase64Image(
    base64Data: string,
    userId: string,
    fileName?: string
  ): Promise<UploadResult> {
    try {
      // Validate base64 data
      if (!base64Data || !base64Data.trim()) {
        throw new Error('Base64 data is required');
      }

      // Remove data URL prefix if present (e.g., "data:image/jpeg;base64,")
      const base64Match = base64Data.match(/^data:image\/(\w+);base64,(.+)$/);
      const imageData = base64Match ? base64Match[2] : base64Data;
      const mimeType = base64Match ? base64Match[1] : 'jpeg';

      // Validate file size (approximate)
      const fileSize = (imageData.length * 3) / 4;
      if (fileSize > this.MAX_FILE_SIZE) {
        throw new Error(`File size exceeds maximum allowed size of ${this.MAX_FILE_SIZE / 1024 / 1024}MB`);
      }

      // Convert base64 to buffer
      const buffer = Buffer.from(imageData, 'base64');

      // Generate unique filename
      const fileExtension = mimeType === 'png' ? 'png' : mimeType === 'webp' ? 'webp' : 'jpg';
      const uniqueFileName = fileName || `${userId}/${randomUUID()}.${fileExtension}`;
      const filePath = `uploads/${uniqueFileName}`;

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from(this.BUCKET_NAME)
        .upload(filePath, buffer, {
          contentType: `image/${mimeType}`,
          upsert: false, // Don't overwrite existing files
        });

      if (error) {
        console.error('Error uploading image:', error);
        throw new Error(`Failed to upload image: ${error.message}`);
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from(this.BUCKET_NAME)
        .getPublicUrl(filePath);

      if (!urlData?.publicUrl) {
        throw new Error('Failed to get public URL for uploaded image');
      }

      return {
        url: urlData.publicUrl,
        path: filePath,
      };
    } catch (error: any) {
      console.error('StorageService.uploadBase64Image error:', error);
      throw error;
    }
  }

  /**
   * Upload multiple images from base64 strings
   */
  static async uploadMultipleBase64Images(
    base64Images: string[],
    userId: string
  ): Promise<UploadResult[]> {
    try {
      const uploadPromises = base64Images.map((base64, index) =>
        this.uploadBase64Image(base64, userId, `${userId}/${randomUUID()}-${index}`)
      );

      const results = await Promise.all(uploadPromises);
      return results;
    } catch (error: any) {
      console.error('StorageService.uploadMultipleBase64Images error:', error);
      throw error;
    }
  }

  /**
   * Delete image from storage
   */
  static async deleteImage(filePath: string): Promise<void> {
    try {
      const { error } = await supabase.storage
        .from(this.BUCKET_NAME)
        .remove([filePath]);

      if (error) {
        console.error('Error deleting image:', error);
        throw new Error(`Failed to delete image: ${error.message}`);
      }
    } catch (error: any) {
      console.error('StorageService.deleteImage error:', error);
      throw error;
    }
  }

  /**
   * Delete multiple images
   */
  static async deleteMultipleImages(filePaths: string[]): Promise<void> {
    try {
      if (filePaths.length === 0) return;

      const { error } = await supabase.storage
        .from(this.BUCKET_NAME)
        .remove(filePaths);

      if (error) {
        console.error('Error deleting images:', error);
        throw new Error(`Failed to delete images: ${error.message}`);
      }
    } catch (error: any) {
      console.error('StorageService.deleteMultipleImages error:', error);
      throw error;
    }
  }
}


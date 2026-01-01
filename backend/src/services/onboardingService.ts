import { supabase } from '../config/supabase';
import { UserService } from './userService';
import { WalletService } from './walletService';
import { StorageService } from './storageService';
import { generateToken } from '../middleware/auth';
import { User } from '../types/supabase';

export interface OnboardingStep1Data {
  email: string;
  password: string;
  name: string;
  dateOfBirth: Date; // Will calculate age
  gender: 'male' | 'female' | 'non-binary' | 'prefer_not_to_say';
  orientation: 'straight' | 'gay' | 'lesbian' | 'bisexual' | 'pansexual' | 'asexual' | 'demisexual' | 'queer' | 'questioning' | 'other';
}

export interface OnboardingStep2Data {
  location: [number, number]; // [longitude, latitude]
}

export interface OnboardingStep3Data {
  images: string[]; // At least 1 required
}

export interface OnboardingStep4Data {
  ageRange: { min: number; max: number };
  maxDistance: number;
  genderPreference: ('male' | 'female' | 'non-binary' | 'all')[];
  relationshipGoals: 'casual' | 'serious' | 'marriage' | 'friendship' | 'not_sure';
}

export interface OnboardingStep5Data {
  bio?: string; // Optional, can skip
}

export interface OnboardingStep6Data {
  interests?: string[]; // Optional, can skip
}

export interface OnboardingStep7Data {
  prompts: Array<{
    promptId: string;
    promptText: string;
    answer: string;
    displayOrder: number;
  }>; // Required: minimum 4 prompts
}

export class OnboardingService {
  // Calculate age from date of birth
  static calculateAge(dateOfBirth: Date): number {
    const today = new Date();
    let age = today.getFullYear() - dateOfBirth.getFullYear();
    const monthDiff = today.getMonth() - dateOfBirth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dateOfBirth.getDate())) {
      age--;
    }
    return age;
  }

  // Validate onboarding data
  static validateOnboardingData(
    step1: OnboardingStep1Data,
    step2: OnboardingStep2Data,
    step3: OnboardingStep3Data,
    step4: OnboardingStep4Data,
    step7?: OnboardingStep7Data
  ): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Step 1 validation
    if (!step1.email || !step1.email.includes('@')) {
      errors.push('Valid email is required');
    }
    if (!step1.password || step1.password.length < 6) {
      errors.push('Password must be at least 6 characters');
    }
    if (!step1.name || step1.name.length < 2) {
      errors.push('Name must be at least 2 characters');
    }
    const age = this.calculateAge(step1.dateOfBirth);
    if (age < 18 || age > 100) {
      errors.push('You must be between 18 and 100 years old');
    }
    if (!step1.gender) {
      errors.push('Gender is required');
    }
    if (!step1.orientation) {
      errors.push('Orientation is required');
    }

    // Step 2 validation
    if (!step2.location || step2.location.length !== 2) {
      errors.push('Valid location is required');
    }

    // Step 3 validation
    if (!step3.images || step3.images.length < 6) {
      errors.push('At least 6 photos are required for a complete profile');
    }
    if (step3.images.length > 6) {
      errors.push('Maximum 6 photos allowed');
    }

    // Step 4 validation
    if (!step4.ageRange || step4.ageRange.min < 18 || step4.ageRange.max > 100) {
      errors.push('Age range must be between 18 and 100');
    }
    if (step4.ageRange.min > step4.ageRange.max) {
      errors.push('Minimum age cannot be greater than maximum age');
    }
    if (!step4.maxDistance || step4.maxDistance < 1 || step4.maxDistance > 100) {
      errors.push('Distance must be between 1 and 100 km');
    }
    if (!step4.relationshipGoals) {
      errors.push('Relationship goals are required');
    }

    // Step 7 validation (prompts) - optional parameter
    if (step7) {
      if (!step7.prompts || step7.prompts.length < 4) {
        errors.push('At least 4 prompts are required for a complete profile');
      }
      if (step7.prompts && step7.prompts.length > 6) {
        errors.push('Maximum 6 prompts allowed');
      }
    } else {
      errors.push('At least 4 prompts are required for a complete profile');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  // Complete onboarding
  static async completeOnboarding(
    step1: OnboardingStep1Data,
    step2: OnboardingStep2Data,
    step3: OnboardingStep3Data,
    step4: OnboardingStep4Data,
    step5?: OnboardingStep5Data,
    step6?: OnboardingStep6Data,
    step7?: OnboardingStep7Data
  ): Promise<{ user: User; token: string }> {
    // Validate required steps
    const validation = this.validateOnboardingData(step1, step2, step3, step4, step7);
    if (!validation.valid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
    }

    const age = this.calculateAge(step1.dateOfBirth);

    // Separate base64 images from URLs
    const base64Images: string[] = [];
    const urlImages: string[] = [];
    
    if (step3.images && step3.images.length > 0) {
      for (const image of step3.images) {
        if (typeof image === 'string' && image.startsWith('data:image/')) {
          base64Images.push(image);
        } else if (typeof image === 'string' && (image.startsWith('http://') || image.startsWith('https://'))) {
          urlImages.push(image);
        }
      }
    }

    // Create user first (needed for image uploads)
    const user = await UserService.create({
      email: step1.email,
      password: step1.password,
      name: step1.name,
      age,
      bio: step5?.bio || '',
      images: urlImages.length > 0 ? urlImages : ['https://via.placeholder.com/300'], // Temporary placeholder
      interests: step6?.interests || [],
      location: step2.location,
      preferences: {
        ageRange: step4.ageRange,
        maxDistance: step4.maxDistance,
        interests: step6?.interests || [],
      },
      gender: step1.gender,
      orientation: step1.orientation,
      dateOfBirth: step1.dateOfBirth,
      relationshipGoals: step4.relationshipGoals,
    });

    // Upload base64 images and update user with real URLs
    let finalImages: string[] = urlImages;
    
    if (base64Images.length > 0) {
      try {
        console.log(`Uploading ${base64Images.length} images for user ${user.id}...`);
        const uploadResults = await StorageService.uploadMultipleBase64Images(
          base64Images,
          user.id
        );
        
        const uploadedUrls = uploadResults.map(r => r.url);
        console.log(`Successfully uploaded ${uploadedUrls.length} images`);
        
        // Combine URL images and uploaded images
        finalImages = [...urlImages, ...uploadedUrls].slice(0, 6);
        
        // Update user with uploaded image URLs
        await UserService.update(user.id, {
          images: finalImages,
        });
        
        // Update user object for response
        user.images = finalImages;
      } catch (error: any) {
        console.error('Error uploading images after user creation:', error);
        // Keep placeholder images if upload fails
        finalImages = urlImages.length > 0 ? urlImages : ['https://via.placeholder.com/300'];
        await UserService.update(user.id, {
          images: finalImages,
        });
        user.images = finalImages;
      }
    } else {
      // No base64 images, just use URL images
      if (urlImages.length === 0) {
        finalImages = ['https://via.placeholder.com/300'];
        await UserService.update(user.id, {
          images: finalImages,
        });
        user.images = finalImages;
      }
    }

    // Save prompts if provided
    if (step7 && step7.prompts && step7.prompts.length > 0) {
      const promptsToInsert = step7.prompts.map((prompt) => ({
        user_id: user.id,
        prompt_id: prompt.promptId,
        prompt_text: prompt.promptText,
        answer: prompt.answer,
        display_order: prompt.displayOrder,
      }));

      const { error: promptsError } = await supabase
        .from('user_prompts')
        .insert(promptsToInsert);

      if (promptsError) {
        console.error('Error saving prompts:', promptsError);
        throw new Error(`Failed to save prompts: ${promptsError.message}`);
      }
    }

    // Mark onboarding as completed
    await UserService.update(user.id, {
      isOnboardingCompleted: true,
      lastActive: new Date(),
    });

    // Create wallet
    await WalletService.create(user.id, 100);

    // Generate token using auth middleware function
    const token = generateToken(user.id);

    return { user, token };
  }

  // Save onboarding progress (for multi-step flow)
  static async saveOnboardingProgress(
    userId: string,
    step: number,
    data: any
  ): Promise<void> {
    // Store progress in user_activity or a temporary storage
    // This allows users to resume onboarding if they leave
    await supabase
      .from('user_activity')
      .insert({
        user_id: userId,
        activity_type: 'onboarding_progress',
        activity_data: { step, data },
      });
  }

  // Get onboarding progress
  static async getOnboardingProgress(userId: string): Promise<number> {
    const { data } = await supabase
      .from('user_activity')
      .select('activity_data')
      .eq('user_id', userId)
      .eq('activity_type', 'onboarding_progress')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (data && data.activity_data) {
      return (data.activity_data as any).step || 0;
    }
    return 0;
  }

  // Check if user can skip step
  static canSkipStep(step: number): boolean {
    // Steps 1-4 are required, steps 5-6 can be skipped
    return step >= 5;
  }
}


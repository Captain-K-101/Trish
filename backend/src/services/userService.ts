import { supabase } from '../config/supabase';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { User } from '../types/supabase';

export class UserService {
  // Convert PostGIS point to coordinates array [longitude, latitude]
  static pointToCoordinates(point: string | null | undefined): [number, number] {
    if (!point) {
      return [0, 0]; // Default location
    }
    
    // PostGIS point format: "POINT(longitude latitude)" or geometry string
    const match = point.match(/POINT\(([^ ]+) ([^ ]+)\)/);
    if (match) {
      return [parseFloat(match[1]), parseFloat(match[2])];
    }
    
    // Try alternative format: "(longitude,latitude)" or "longitude,latitude"
    const altMatch = point.match(/\(?([-+]?[0-9]*\.?[0-9]+),([-+]?[0-9]*\.?[0-9]+)\)?/);
    if (altMatch) {
      return [parseFloat(altMatch[1]), parseFloat(altMatch[2])];
    }
    
    // If all else fails, return default
    console.warn('Invalid point format, using default:', point);
    return [0, 0];
  }

  // Convert coordinates array to PostGIS point string for Supabase
  static coordinatesToPoint(coordinates: [number, number]): string {
    // Supabase/PostGIS expects: ST_GeomFromText('POINT(longitude latitude)', 4326)
    // But we'll use the simpler format that Supabase accepts
    return `(${coordinates[0]},${coordinates[1]})`;
  }

  // Find user by email
  static async findByEmail(email: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email.toLowerCase())
      .single();

    if (error || !data) return null;
    return data as User;
  }

  // Find user by phone number
  static async findByPhone(countryCode: string, phoneNumber: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('phone_number', phoneNumber)
      .eq('country_code', countryCode)
      .single();

    if (error || !data) return null;
    return data as User;
  }

  // Find user by ID
  static async findById(id: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) return null;
    return data as User;
  }

  // Create new user
  static async create(userData: {
    email?: string;
    password?: string;
    name?: string;
    age?: number;
    bio?: string;
    images?: string[];
    interests?: string[];
    location?: [number, number]; // [longitude, latitude]
    preferences?: {
      ageRange: { min: number; max: number };
      maxDistance: number;
      interests?: string[];
    };
    gender?: 'male' | 'female' | 'non-binary' | 'prefer_not_to_say';
    orientation?: 'straight' | 'gay' | 'lesbian' | 'bisexual' | 'pansexual' | 'asexual' | 'demisexual' | 'queer' | 'questioning' | 'other';
    dateOfBirth?: Date;
    relationshipGoals?: 'casual' | 'serious' | 'marriage' | 'friendship' | 'not_sure';
    educationLevel?: string;
    occupation?: string;
    heightCm?: number;
    languages?: string[];
    lifestyle?: {
      drinking?: string;
      smoking?: string;
      exercise?: string;
      diet?: string;
      pets?: string;
      kids?: string;
    };
    // Phone auth fields
    phone_number?: string;
    country_code?: string;
    phone_verified?: boolean;
    terms_accepted_at?: Date | null;
    privacy_accepted_at?: Date | null;
    marketing_consent?: boolean;
    // Social auth fields
    social_provider?: string;
    social_provider_id?: string;
  }): Promise<User> {
    // Hash password (if provided)
    let hashedPassword = '';
    if (userData.password) {
      const salt = await bcrypt.genSalt(12);
      hashedPassword = await bcrypt.hash(userData.password, salt);
    } else {
      // Generate random password for phone auth users
      const salt = await bcrypt.genSalt(12);
      hashedPassword = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), salt);
    }

    const insertData: any = {
      password: hashedPassword,
      name: userData.name || 'User',
      age: userData.age || 18,
      bio: userData.bio || '',
      images: userData.images || [],
      interests: userData.interests || [],
      preferences: userData.preferences || {
        ageRange: { min: 18, max: 100 },
        maxDistance: 50,
        interests: [],
      },
    };

    // Email (required for email auth, optional for phone auth)
    if (userData.email) {
      insertData.email = userData.email.toLowerCase();
    }

    // Phone auth fields
    if (userData.phone_number) {
      insertData.phone_number = userData.phone_number;
    }
    if (userData.country_code) {
      insertData.country_code = userData.country_code;
    }
    if (userData.phone_verified !== undefined) {
      insertData.phone_verified = userData.phone_verified;
    }
    if (userData.terms_accepted_at !== undefined) {
      insertData.terms_accepted_at = userData.terms_accepted_at?.toISOString() || null;
    }
    if (userData.privacy_accepted_at !== undefined) {
      insertData.privacy_accepted_at = userData.privacy_accepted_at?.toISOString() || null;
    }
    if (userData.marketing_consent !== undefined) {
      insertData.marketing_consent = userData.marketing_consent;
    }
    // Social auth fields (added via update method, but include here for completeness)
    if ((userData as any).social_provider) {
      insertData.social_provider = (userData as any).social_provider;
    }
    if ((userData as any).social_provider_id) {
      insertData.social_provider_id = (userData as any).social_provider_id;
    }

    // Add optional fields if provided
    if (userData.gender) insertData.gender = userData.gender;
    if (userData.orientation) insertData.orientation = userData.orientation;
    if (userData.dateOfBirth) insertData.date_of_birth = userData.dateOfBirth.toISOString().split('T')[0];
    if (userData.relationshipGoals) insertData.relationship_goals = userData.relationshipGoals;
    if (userData.educationLevel) insertData.education_level = userData.educationLevel;
    if (userData.occupation) insertData.occupation = userData.occupation;
    if (userData.heightCm) insertData.height_cm = userData.heightCm;
    if (userData.languages) insertData.languages = userData.languages;
    if (userData.lifestyle) insertData.lifestyle = userData.lifestyle;

    // Handle location (optional for phone auth)
    const location = userData.location || [0, 0]; // Default to (0,0) if not provided

    // For PostGIS POINT in Supabase, we need to use database functions
    // Try using the RPC function first (if it exists)
    try {
      const { data: rpcResult, error: rpcError } = await supabase.rpc('create_user_with_location', {
        user_email: insertData.email || null,
        user_password: insertData.password,
        user_name: insertData.name,
        user_age: insertData.age,
        user_bio: insertData.bio,
        user_images: insertData.images,
        user_interests: insertData.interests,
        user_preferences: insertData.preferences,
        longitude: location[0],
        latitude: location[1],
        user_gender: insertData.gender || null,
        user_orientation: insertData.orientation || null,
        user_date_of_birth: insertData.date_of_birth || null,
        user_relationship_goals: insertData.relationship_goals || null,
        user_education_level: insertData.education_level || null,
        user_occupation: insertData.occupation || null,
        user_height_cm: insertData.height_cm || null,
        user_languages: insertData.languages || null,
        user_lifestyle: insertData.lifestyle || null
      });

      if (!rpcError && rpcResult) {
        return rpcResult as User;
      }
    } catch (rpcErr) {
      console.warn('RPC function not available, using fallback method:', rpcErr);
    }

    // Fallback: Use a workaround with PostGIS-compatible format
    // Try using the WKT format that PostGIS might accept
    // Note: This is a workaround - the proper solution is to run the migration
    const locationStr = `(${location[0]},${location[1]})`;
    
    const { data: newUser, error: insertError } = await supabase
      .from('users')
      .insert({ ...insertData, location: locationStr })
      .select()
      .single();

    if (insertError) {
      // If that fails, try with a default location and update later
      console.warn('Direct insert failed, trying with default location:', insertError);
      const defaultLocation = `(0,0)`;
      const { data: tempUser, error: tempError } = await supabase
        .from('users')
        .insert({ ...insertData, location: defaultLocation })
        .select()
        .single();

      if (tempError) {
        console.error('User insert failed completely:', tempError);
        throw new Error(`Failed to create user: ${tempError.message}. Please ensure PostGIS functions are created. See: backend/supabase/migrations/003_postgis_functions.sql`);
      }

      // Try to update location using RPC
      const { error: locationError } = await supabase.rpc('update_user_location', {
        user_id: tempUser.id,
        longitude: location[0],
        latitude: location[1]
      });

      if (locationError) {
        console.error('Location update failed. User created with default location (0,0):', locationError);
        // User is created but with wrong location - this is a data integrity issue
        throw new Error(`User created but location update failed. Please run migration: backend/supabase/migrations/003_postgis_functions.sql`);
      }

      const { data: finalUser, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('id', tempUser.id)
        .single();

      if (fetchError) throw fetchError;
      return finalUser as User;
    }

    // If direct insert worked, try to update location to ensure it's correct
    try {
      const { error: locationError } = await supabase.rpc('update_user_location', {
        user_id: newUser.id,
        longitude: location[0],
        latitude: location[1]
      });
      if (locationError) {
        console.warn('Location RPC update failed, but user was created:', locationError);
      }
    } catch (updateErr) {
      console.warn('Location update not available:', updateErr);
    }

    return newUser as User;
  }

  // Update user
  static async update(id: string, updateData: Partial<{
    name: string;
    age: number;
    bio: string;
    images: string[];
    interests: string[];
    location: [number, number];
    preferences: {
      ageRange: { min: number; max: number };
      maxDistance: number;
      interests: string[];
    };
    isOnline: boolean;
    lastSeen: Date;
    lastActive: Date;
    isVerified: boolean;
    isOnboardingCompleted: boolean;
    gender: 'male' | 'female' | 'non-binary' | 'prefer_not_to_say';
    orientation: 'straight' | 'gay' | 'lesbian' | 'bisexual' | 'pansexual' | 'asexual' | 'demisexual' | 'queer' | 'questioning' | 'other';
    dateOfBirth: Date;
    relationshipGoals: 'casual' | 'serious' | 'marriage' | 'friendship' | 'not_sure';
    educationLevel: string;
    occupation: string;
    heightCm: number;
    languages: string[];
    lifestyle: {
      drinking?: string;
      smoking?: string;
      exercise?: string;
      diet?: string;
      pets?: string;
      kids?: string;
    };
    verificationStatus: 'unverified' | 'email_verified' | 'photo_verified' | 'phone_verified' | 'id_verified';
    subscriptionTier: 'free' | 'premium' | 'premium_plus';
    emailVerified: boolean;
    phoneNumber: string;
    phoneVerified: boolean;
    isActive: boolean;
    password?: string; // Will be hashed before update
    passwordResetToken?: string | null;
    passwordResetExpires?: Date | null;
  }>): Promise<User> {
    const update: any = { ...updateData };
    
    // Convert location if provided
    if (updateData.location) {
      update.location = this.coordinatesToPoint(updateData.location);
    }

    // Convert Date to ISO string if provided
    if (updateData.lastSeen) {
      update.last_seen = updateData.lastSeen.toISOString();
      delete update.lastSeen;
    }
    if (updateData.lastActive) {
      update.last_active = updateData.lastActive.toISOString();
      delete update.lastActive;
    }
    if (updateData.dateOfBirth) {
      update.date_of_birth = updateData.dateOfBirth.toISOString().split('T')[0];
      delete update.dateOfBirth;
    }

    // Convert camelCase to snake_case
    if (update.isOnline !== undefined) {
      update.is_online = update.isOnline;
      delete update.isOnline;
    }
    if (update.isVerified !== undefined) {
      update.is_verified = update.isVerified;
      delete update.isVerified;
    }
    if (update.isOnboardingCompleted !== undefined) {
      update.is_onboarding_completed = update.isOnboardingCompleted;
      delete update.isOnboardingCompleted;
    }
    if (update.relationshipGoals !== undefined) {
      update.relationship_goals = update.relationshipGoals;
      delete update.relationshipGoals;
    }
    if (update.educationLevel !== undefined) {
      update.education_level = update.educationLevel;
      delete update.educationLevel;
    }
    if (update.heightCm !== undefined) {
      update.height_cm = update.heightCm;
      delete update.heightCm;
    }
    if (update.verificationStatus !== undefined) {
      update.verification_status = update.verificationStatus;
      delete update.verificationStatus;
    }
    if (update.subscriptionTier !== undefined) {
      update.subscription_tier = update.subscriptionTier;
      delete update.subscriptionTier;
    }
    if (update.emailVerified !== undefined) {
      update.email_verified = update.emailVerified;
      delete update.emailVerified;
    }
    if (update.phoneNumber !== undefined) {
      update.phone_number = update.phoneNumber;
      delete update.phoneNumber;
    }
    if (update.phoneVerified !== undefined) {
      update.phone_verified = update.phoneVerified;
      delete update.phoneVerified;
    }
    if (update.isActive !== undefined) {
      update.is_active = update.isActive;
      delete update.isActive;
    }

    // Handle password update (hash it)
    if (updateData.password) {
      update.password = await bcrypt.hash(updateData.password, 10);
      delete update.password; // Remove from updateData, we've set it in update
    }

    // Handle password reset fields
    if (updateData.passwordResetToken !== undefined) {
      update.password_reset_token = updateData.passwordResetToken;
      delete update.passwordResetToken;
    }
    if (updateData.passwordResetExpires !== undefined) {
      update.password_reset_expires = updateData.passwordResetExpires 
        ? updateData.passwordResetExpires.toISOString() 
        : null;
      delete update.passwordResetExpires;
    }

    const { data, error } = await supabase
      .from('users')
      .update(update)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    
    // Calculate and update profile completion percentage
    const updatedUser = data as User;
    const completionPercentage = await this.calculateProfileCompletion(updatedUser);
    if (completionPercentage !== updatedUser.profile_completion_percentage) {
      await supabase
        .from('users')
        .update({ profile_completion_percentage: completionPercentage })
        .eq('id', id);
      updatedUser.profile_completion_percentage = completionPercentage;
    }
    
    return updatedUser;
  }

  // Calculate profile completion percentage
  static async calculateProfileCompletion(user: User): Promise<number> {
    let score = 0;
    const maxScore = 100;
    
    // Required fields (6 photos = 30 points, 4 prompts = 20 points, bio = 10 points, basic info = 20 points)
    // Optional fields (detailed sections = 20 points)
    
    // Photos (30 points max: 5 points per photo, 6 photos required)
    const photoCount = (user.images || []).length;
    score += Math.min(photoCount * 5, 30);
    
    // Prompts (20 points max: 5 points per prompt, 4 prompts required)
    try {
      const prompts = await this.getUserPrompts(user.id);
      const promptCount = prompts.length;
      score += Math.min(promptCount * 5, 20);
    } catch (error) {
      console.warn('Error fetching prompts for completion calculation:', error);
      // Continue without prompts score
    }
    
    // Bio (10 points)
    if (user.bio && user.bio.trim().length > 0) {
      score += 10;
    }
    
    // Basic info (20 points: name, age, gender, orientation = 5 points each)
    if (user.name) score += 5;
    if (user.age) score += 5;
    if (user.gender) score += 5;
    if (user.orientation) score += 5;
    
    // Detailed sections (20 points: occupation, education, height, relationship goals = 5 points each)
    const userData = user as any;
    if (userData.occupation) score += 5;
    if (userData.education_level) score += 5;
    if (userData.height_cm) score += 5;
    if (userData.relationship_goals) score += 5;
    
    return Math.min(Math.round(score), maxScore);
  }

  // Compare password
  static async comparePassword(hashedPassword: string, candidatePassword: string): Promise<boolean> {
    return bcrypt.compare(candidatePassword, hashedPassword);
  }

  // Find all users for testing (bypasses all filters - only excludes self)
  static async findAllForTesting(excludeUserId: string, limit: number = 50): Promise<User[]> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .neq('id', excludeUserId)
      .eq('is_onboarding_completed', true)
      .limit(limit)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []) as User[];
  }

  // Find nearby users (geospatial query)
  static async findNearby(
    center: [number, number], // [longitude, latitude]
    maxDistance: number,
    excludeUserId?: string,
    ageRange?: { min: number; max: number },
    limit: number = 50
  ): Promise<User[]> {
    // Using PostGIS ST_DWithin for distance queries
    // Note: This requires a custom SQL function or using RPC
    // For now, we'll use a simpler approach with bounding box
    
    let query = supabase
      .from('users')
      .select('*')
      .limit(limit);

    if (excludeUserId) {
      query = query.neq('id', excludeUserId);
    }

    if (ageRange) {
      query = query.gte('age', ageRange.min).lte('age', ageRange.max);
    }

    // For proper geospatial queries, you'd need to create a PostGIS function
    // This is a simplified version - you may want to create a database function
    const { data, error } = await query;

    if (error) throw error;

    // Filter by distance in application (not ideal, but works)
    // In production, use PostGIS ST_DWithin in a database function
    const users = (data || []) as User[];
    return users.filter(user => {
      try {
        const coords = this.pointToCoordinates(user.location);
        // Simple distance calculation (Haversine would be better)
        const distance = Math.sqrt(
          Math.pow(coords[0] - center[0], 2) + Math.pow(coords[1] - center[1], 2)
        ) * 111; // Rough conversion to km
        return distance <= maxDistance;
      } catch {
        return false;
      }
    });
  }

  // Get user prompts
  static async getUserPrompts(userId: string) {
    const { data, error } = await supabase
      .from('user_prompts')
      .select('*')
      .eq('user_id', userId)
      .order('display_order', { ascending: true });

    if (error) {
      console.warn('Error fetching user prompts:', error);
      return [];
    }

    return (data || []) as Array<{
      id: string;
      user_id: string;
      prompt_id: string;
      prompt_text: string;
      answer: string;
      display_order: number;
      created_at: string;
      updated_at: string;
    }>;
  }

  // Format user for response (exclude password)
  static formatUser(user: User, includePrompts: boolean = false) {
    const { password, ...userWithoutPassword } = user;
    try {
      return {
        ...userWithoutPassword,
        location: this.pointToCoordinates(user.location as any),
      };
    } catch (error) {
      console.warn('Error formatting user location:', error);
      return {
        ...userWithoutPassword,
        location: [0, 0], // Default location on error
      };
    }
  }

  // Format user with prompts
  static async formatUserWithPrompts(user: User, currentUserLocation?: [number, number]) {
    const formatted = this.formatUser(user);
    const prompts = await this.getUserPrompts(user.id);
    
    // Calculate distance if current user location is provided
    let distance: number | undefined;
    if (currentUserLocation && formatted.location) {
      const userLocation = formatted.location as [number, number];
      // Simple distance calculation (Haversine would be better, but this works for now)
      const latDiff = userLocation[1] - currentUserLocation[1];
      const lonDiff = userLocation[0] - currentUserLocation[0];
      distance = Math.sqrt(latDiff * latDiff + lonDiff * lonDiff) * 111; // Rough conversion to km
    }
    
    // Extract vitals data
    const vitals = {
      age: formatted.age,
      gender: formatted.gender,
      orientation: formatted.orientation,
      location: formatted.location,
      distance,
      education: formatted.education_level,
      occupation: formatted.occupation,
      height: formatted.height_cm,
      relationshipGoals: formatted.relationship_goals,
      languages: formatted.languages,
      lifestyle: formatted.lifestyle,
    };
    
    return {
      ...formatted,
      distance,
      vitals,
      prompts: prompts.map(p => ({
        id: p.id,
        promptId: p.prompt_id,
        promptText: p.prompt_text,
        answer: p.answer,
        displayOrder: p.display_order,
      })),
    };
  }
}


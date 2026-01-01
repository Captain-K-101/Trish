import { supabase } from '../config/supabase';
import { UserVerification } from '../types/supabase';
import crypto from 'crypto';

export class VerificationService {
  // Generate verification code
  static generateVerificationCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Generate email verification token
  static generateEmailToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  // Create email verification
  static async createEmailVerification(
    userId: string,
    email: string
  ): Promise<{ token: string; expiresAt: Date }> {
    const token = this.generateEmailToken();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // 24 hours expiry

    // Store in user_verifications table
    const { data, error } = await supabase
      .from('user_verifications')
      .upsert({
        user_id: userId,
        verification_type: 'email',
        status: 'pending',
        verification_code: null,
        verification_data: { token, email },
        expires_at: expiresAt.toISOString(),
      }, {
        onConflict: 'user_id,verification_type',
      })
      .select()
      .single();

    if (error) throw error;

    // Also update users table
    await supabase
      .from('users')
      .update({
        email_verification_token: token,
        email_verification_expires: expiresAt.toISOString(),
      })
      .eq('id', userId);

    return { token, expiresAt };
  }

  // Verify email token
  static async verifyEmailToken(userId: string, token: string): Promise<boolean> {
    const { data: user } = await supabase
      .from('users')
      .select('email_verification_token, email_verification_expires')
      .eq('id', userId)
      .single();

    if (!user || user.email_verification_token !== token) {
      return false;
    }

    const expiresAt = new Date(user.email_verification_expires);
    if (expiresAt < new Date()) {
      return false; // Token expired
    }

    // Mark email as verified
    await supabase
      .from('users')
      .update({
        email_verified: true,
        verification_status: 'email_verified',
        email_verification_token: null,
        email_verification_expires: null,
      })
      .eq('id', userId);

    // Update verification record
    await supabase
      .from('user_verifications')
      .update({
        status: 'approved',
      })
      .eq('user_id', userId)
      .eq('verification_type', 'email');

    return true;
  }

  // Create photo verification request
  static async createPhotoVerification(
    userId: string,
    selfieUrl: string,
    profilePhotoUrl: string
  ): Promise<UserVerification> {
    const { data, error } = await supabase
      .from('user_verifications')
      .insert({
        user_id: userId,
        verification_type: 'photo',
        status: 'pending',
        verification_data: {
          selfie_url: selfieUrl,
          profile_photo_url: profilePhotoUrl,
        },
      })
      .select()
      .single();

    if (error) throw error;

    // TODO: Integrate with photo verification API (AWS Rekognition, Google Vision, etc.)
    // For now, this is a placeholder that requires manual review

    return data as UserVerification;
  }

  // Approve photo verification (admin action)
  static async approvePhotoVerification(
    userId: string,
    reviewedBy: string
  ): Promise<void> {
    await supabase
      .from('user_verifications')
      .update({
        status: 'approved',
        reviewed_by: reviewedBy,
        reviewed_at: new Date().toISOString(),
      })
      .eq('user_id', userId)
      .eq('verification_type', 'photo');

    // Update user verification status
    await supabase
      .from('users')
      .update({
        verification_status: 'photo_verified',
      })
      .eq('id', userId);
  }

  // Reject photo verification
  static async rejectPhotoVerification(
    userId: string,
    reason: string,
    reviewedBy: string
  ): Promise<void> {
    // Get current attempts first
    const { data: current } = await supabase
      .from('user_verifications')
      .select('attempts')
      .eq('user_id', userId)
      .eq('verification_type', 'photo')
      .single();

    await supabase
      .from('user_verifications')
      .update({
        status: 'rejected',
        rejection_reason: reason,
        reviewed_by: reviewedBy,
        reviewed_at: new Date().toISOString(),
        attempts: (current?.attempts || 0) + 1,
      })
      .eq('user_id', userId)
      .eq('verification_type', 'photo');
  }

  // Create phone verification
  static async createPhoneVerification(
    userId: string,
    phoneNumber: string
  ): Promise<{ code: string; expiresAt: Date }> {
    const code = this.generateVerificationCode();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10); // 10 minutes expiry

    const { data, error } = await supabase
      .from('user_verifications')
      .upsert({
        user_id: userId,
        verification_type: 'phone',
        status: 'pending',
        verification_code: code,
        verification_data: { phone_number: phoneNumber },
        expires_at: expiresAt.toISOString(),
        attempts: 0,
      }, {
        onConflict: 'user_id,verification_type',
      })
      .select()
      .single();

    if (error) throw error;

    // TODO: Send SMS via Twilio, AWS SNS, etc.
    // For now, return code (in production, send via SMS service)

    return { code, expiresAt };
  }

  // Verify phone code
  static async verifyPhoneCode(
    userId: string,
    code: string
  ): Promise<boolean> {
    const { data, error } = await supabase
      .from('user_verifications')
      .select('*')
      .eq('user_id', userId)
      .eq('verification_type', 'phone')
      .eq('status', 'pending')
      .single();

    if (error || !data) return false;

    // Check if expired
    if (data.expires_at && new Date(data.expires_at) < new Date()) {
      await supabase
        .from('user_verifications')
        .update({ status: 'expired' })
        .eq('id', data.id);
      return false;
    }

    // Check attempts
    if (data.attempts >= 5) {
      return false; // Too many attempts
    }

    // Verify code
    if (data.verification_code !== code) {
      await supabase
        .from('user_verifications')
        .update({ attempts: data.attempts + 1 })
        .eq('id', data.id);
      return false;
    }

    // Code is correct - approve verification
    await supabase
      .from('user_verifications')
      .update({
        status: 'approved',
      })
      .eq('id', data.id);

    // Update user
    await supabase
      .from('users')
      .update({
        phone_verified: true,
        verification_status: 'phone_verified',
      })
      .eq('id', userId);

    return true;
  }

  // Get verification status for user
  static async getVerificationStatus(userId: string): Promise<{
    email: boolean;
    photo: boolean;
    phone: boolean;
    id: boolean;
  }> {
    const { data } = await supabase
      .from('user_verifications')
      .select('verification_type, status')
      .eq('user_id', userId)
      .eq('status', 'approved');

    const verifications = data || [];
    
    return {
      email: verifications.some(v => v.verification_type === 'email'),
      photo: verifications.some(v => v.verification_type === 'photo'),
      phone: verifications.some(v => v.verification_type === 'phone'),
      id: verifications.some(v => v.verification_type === 'id'),
    };
  }
}


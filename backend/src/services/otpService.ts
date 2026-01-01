import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import twilio from 'twilio';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Twilio configuration (optional - can use AWS SNS instead)
const twilioAccountSid = process.env.TWILIO_ACCOUNT_SID;
const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

let twilioClient: twilio.Twilio | null = null;
if (twilioAccountSid && twilioAuthToken) {
  twilioClient = twilio(twilioAccountSid, twilioAuthToken);
}

export class OTPService {
  // Generate 6-digit OTP
  static generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Send OTP via SMS
  static async sendSMS(phoneNumber: string, code: string): Promise<boolean> {
    try {
      if (twilioClient && twilioPhoneNumber) {
        // Use Twilio
        await twilioClient.messages.create({
          body: `Your Trish verification code is: ${code}. Valid for 10 minutes.`,
          from: twilioPhoneNumber,
          to: phoneNumber,
        });
        return true;
      } else {
        // In development, log the code instead
        console.log(`[DEV] OTP for ${phoneNumber}: ${code}`);
        return true;
      }
    } catch (error) {
      console.error('SMS sending error:', error);
      return false;
    }
  }

  // Create and send OTP
  static async createOTP(
    countryCode: string,
    phoneNumber: string,
    purpose: 'signup' | 'login' | 'password_reset'
  ): Promise<{ code: string; expiresAt: Date } | null> {
    try {
      // Check rate limiting (max 3 OTPs per phone per hour)
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const { data: recentOTPs, error: countError } = await supabase
        .from('otp_codes')
        .select('id')
        .eq('phone_number', phoneNumber)
        .eq('country_code', countryCode)
        .eq('purpose', purpose)
        .gte('created_at', oneHourAgo.toISOString());

      if (countError) {
        console.error('Rate limit check error:', countError);
      }

      if (recentOTPs && recentOTPs.length >= 3) {
        throw new Error('Rate limit exceeded. Please try again later.');
      }

      // Generate OTP
      const code = this.generateOTP();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Store OTP in database
      const { error: insertError } = await supabase
        .from('otp_codes')
        .insert({
          phone_number: phoneNumber,
          country_code: countryCode,
          code,
          purpose,
          expires_at: expiresAt.toISOString(),
          verified: false,
          attempts: 0,
        });

      if (insertError) {
        console.error('OTP insert error:', insertError);
        throw new Error('Failed to create OTP');
      }

      // Send SMS
      const fullPhoneNumber = `${countryCode}${phoneNumber}`;
      const smsSent = await this.sendSMS(fullPhoneNumber, code);

      if (!smsSent) {
        console.warn('SMS not sent, but OTP created (dev mode)');
      }

      return { code, expiresAt };
    } catch (error: any) {
      console.error('Create OTP error:', error);
      throw error;
    }
  }

  // Verify OTP
  static async verifyOTP(
    countryCode: string,
    phoneNumber: string,
    code: string,
    purpose: 'signup' | 'login' | 'password_reset'
  ): Promise<boolean> {
    try {
      // Find valid OTP
      const { data: otpData, error: findError } = await supabase
        .from('otp_codes')
        .select('*')
        .eq('phone_number', phoneNumber)
        .eq('country_code', countryCode)
        .eq('purpose', purpose)
        .eq('verified', false)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (findError || !otpData) {
        return false;
      }

      // Check if expired
      if (new Date(otpData.expires_at) < new Date()) {
        await supabase
          .from('otp_codes')
          .update({ verified: true }) // Mark as used to prevent reuse
          .eq('id', otpData.id);
        return false;
      }

      // Check attempts (max 5)
      if (otpData.attempts >= 5) {
        return false;
      }

      // Verify code
      if (otpData.code !== code) {
        // Increment attempts
        await supabase
          .from('otp_codes')
          .update({ attempts: otpData.attempts + 1 })
          .eq('id', otpData.id);
        return false;
      }

      // Code is correct - mark as verified
      await supabase
        .from('otp_codes')
        .update({ verified: true })
        .eq('id', otpData.id);

      return true;
    } catch (error) {
      console.error('Verify OTP error:', error);
      return false;
    }
  }

  // Clean up expired OTPs (can be called periodically)
  static async cleanupExpiredOTPs(): Promise<void> {
    try {
      await supabase
        .from('otp_codes')
        .delete()
        .lt('expires_at', new Date().toISOString())
        .eq('verified', false);
    } catch (error) {
      console.error('Cleanup OTP error:', error);
    }
  }
}




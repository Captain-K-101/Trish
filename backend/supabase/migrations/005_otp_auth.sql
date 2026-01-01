-- Migration: Add OTP authentication support and legal fields

-- OTP codes table for authentication
CREATE TABLE IF NOT EXISTS otp_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone_number VARCHAR(20) NOT NULL,
  country_code VARCHAR(5) NOT NULL,
  code VARCHAR(6) NOT NULL,
  purpose VARCHAR(20) NOT NULL CHECK (purpose IN ('signup', 'login', 'password_reset')),
  attempts INT DEFAULT 0,
  expires_at TIMESTAMP NOT NULL,
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_otp_phone ON otp_codes(phone_number, country_code, purpose, verified);
CREATE INDEX IF NOT EXISTS idx_otp_expires ON otp_codes(expires_at);

-- Add phone auth fields to users (if not already exist)
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS phone_number VARCHAR(20),
ADD COLUMN IF NOT EXISTS country_code VARCHAR(5),
ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS social_provider VARCHAR(20), -- 'google', 'apple'
ADD COLUMN IF NOT EXISTS social_provider_id VARCHAR(255),
ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS privacy_accepted_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS marketing_consent BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS password_reset_token VARCHAR(255),
ADD COLUMN IF NOT EXISTS password_reset_expires TIMESTAMP;

-- Create unique index for phone number (if not already exists)
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_phone_unique ON users(phone_number, country_code) 
WHERE phone_number IS NOT NULL AND country_code IS NOT NULL;

-- Create index for social provider
CREATE INDEX IF NOT EXISTS idx_users_social ON users(social_provider, social_provider_id) 
WHERE social_provider IS NOT NULL;

-- Clean up expired OTP codes (can be run periodically)
-- This is a helper function, not automatically executed
-- CREATE OR REPLACE FUNCTION cleanup_expired_otp()
-- RETURNS void AS $$
-- BEGIN
--   DELETE FROM otp_codes WHERE expires_at < NOW() AND verified = FALSE;
-- END;
-- $$ LANGUAGE plpgsql;




-- Enhanced Schema Migration for Production Dating App
-- This migration adds comprehensive user data, verification, safety, and premium features

-- ============================================
-- 1. ENHANCED USERS TABLE
-- ============================================

-- Add new columns to users table
ALTER TABLE users 
  ADD COLUMN IF NOT EXISTS gender VARCHAR(20) CHECK (gender IN ('male', 'female', 'non-binary', 'prefer_not_to_say')),
  ADD COLUMN IF NOT EXISTS orientation VARCHAR(30) CHECK (orientation IN ('straight', 'gay', 'lesbian', 'bisexual', 'pansexual', 'asexual', 'demisexual', 'queer', 'questioning', 'other')),
  ADD COLUMN IF NOT EXISTS date_of_birth DATE,
  ADD COLUMN IF NOT EXISTS relationship_goals VARCHAR(30) CHECK (relationship_goals IN ('casual', 'serious', 'marriage', 'friendship', 'not_sure')),
  ADD COLUMN IF NOT EXISTS education_level VARCHAR(50),
  ADD COLUMN IF NOT EXISTS occupation VARCHAR(100),
  ADD COLUMN IF NOT EXISTS height_cm INTEGER CHECK (height_cm >= 100 AND height_cm <= 250),
  ADD COLUMN IF NOT EXISTS languages TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS lifestyle JSONB DEFAULT '{
    "drinking": "not_specified",
    "smoking": "not_specified",
    "exercise": "not_specified",
    "diet": "not_specified",
    "pets": "not_specified",
    "kids": "not_specified"
  }'::jsonb,
  ADD COLUMN IF NOT EXISTS verification_status VARCHAR(20) DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'email_verified', 'photo_verified', 'phone_verified', 'id_verified')),
  ADD COLUMN IF NOT EXISTS subscription_tier VARCHAR(20) DEFAULT 'free' CHECK (subscription_tier IN ('free', 'premium', 'premium_plus')),
  ADD COLUMN IF NOT EXISTS last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS profile_completion_percentage INTEGER DEFAULT 0 CHECK (profile_completion_percentage >= 0 AND profile_completion_percentage <= 100),
  ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS email_verification_token VARCHAR(255),
  ADD COLUMN IF NOT EXISTS email_verification_expires TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS phone_number VARCHAR(20),
  ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS is_banned BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS ban_reason TEXT,
  ADD COLUMN IF NOT EXISTS ban_expires_at TIMESTAMP WITH TIME ZONE;

-- Update age to be calculated from date_of_birth if provided
-- Note: This is handled in application logic, not in DB

-- Indexes for new columns
CREATE INDEX IF NOT EXISTS idx_users_gender ON users(gender);
CREATE INDEX IF NOT EXISTS idx_users_orientation ON users(orientation);
CREATE INDEX IF NOT EXISTS idx_users_relationship_goals ON users(relationship_goals);
CREATE INDEX IF NOT EXISTS idx_users_verification_status ON users(verification_status);
CREATE INDEX IF NOT EXISTS idx_users_subscription_tier ON users(subscription_tier);
CREATE INDEX IF NOT EXISTS idx_users_last_active ON users(last_active DESC);
CREATE INDEX IF NOT EXISTS idx_users_profile_completion ON users(profile_completion_percentage DESC);
CREATE INDEX IF NOT EXISTS idx_users_email_verified ON users(email_verified);
CREATE INDEX IF NOT EXISTS idx_users_is_active ON users(is_active);
CREATE INDEX IF NOT EXISTS idx_users_is_banned ON users(is_banned);

-- ============================================
-- 2. USER VERIFICATIONS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS user_verifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  verification_type VARCHAR(20) NOT NULL CHECK (verification_type IN ('email', 'photo', 'phone', 'id')),
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'expired')),
  verification_data JSONB, -- Stores verification-specific data (selfie URL, ID image URL, etc.)
  verification_code VARCHAR(10), -- For phone/email verification
  attempts INTEGER DEFAULT 0,
  rejection_reason TEXT,
  reviewed_by UUID, -- Admin user who reviewed (if manual)
  reviewed_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, verification_type)
);

CREATE INDEX idx_user_verifications_user_id ON user_verifications(user_id);
CREATE INDEX idx_user_verifications_status ON user_verifications(status);
CREATE INDEX idx_user_verifications_type ON user_verifications(verification_type);

-- ============================================
-- 3. USER PHOTOS TABLE (Enhanced photo management)
-- ============================================

CREATE TABLE IF NOT EXISTS user_photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_primary BOOLEAN DEFAULT false,
  is_verified BOOLEAN DEFAULT false,
  verification_status VARCHAR(20) DEFAULT 'pending' CHECK (verification_status IN ('pending', 'approved', 'rejected')),
  moderation_status VARCHAR(20) DEFAULT 'pending' CHECK (moderation_status IN ('pending', 'approved', 'rejected', 'flagged')),
  moderation_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_user_photos_user_id ON user_photos(user_id);
CREATE INDEX idx_user_photos_display_order ON user_photos(user_id, display_order);
CREATE INDEX idx_user_photos_primary ON user_photos(user_id, is_primary) WHERE is_primary = true;

-- ============================================
-- 4. USER PROMPTS TABLE (Fun questions/answers)
-- ============================================

CREATE TABLE IF NOT EXISTS user_prompts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  prompt_id VARCHAR(50) NOT NULL, -- e.g., "two_truths_lie", "perfect_weekend", etc.
  prompt_text TEXT NOT NULL,
  answer TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_user_prompts_user_id ON user_prompts(user_id);
CREATE INDEX idx_user_prompts_display_order ON user_prompts(user_id, display_order);

-- ============================================
-- 5. USER PREFERENCES EXTENDED TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS user_preferences_extended (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  deal_breakers TEXT[], -- Array of deal-breaker criteria
  must_haves TEXT[], -- Array of must-have criteria
  preferred_education_levels TEXT[],
  preferred_occupations TEXT[],
  preferred_height_range JSONB, -- {min: 150, max: 200}
  preferred_languages TEXT[],
  lifestyle_preferences JSONB, -- Preferred lifestyle traits
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_user_preferences_extended_user_id ON user_preferences_extended(user_id);

-- ============================================
-- 6. USER ACTIVITY TABLE (Engagement metrics)
-- ============================================

CREATE TABLE IF NOT EXISTS user_activity (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  activity_type VARCHAR(50) NOT NULL, -- 'login', 'swipe', 'message', 'profile_view', etc.
  activity_data JSONB, -- Additional context
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_user_activity_user_id ON user_activity(user_id, created_at DESC);
CREATE INDEX idx_user_activity_type ON user_activity(activity_type, created_at DESC);
CREATE INDEX idx_user_activity_date ON user_activity(created_at DESC);

-- ============================================
-- 7. REPORTS TABLE (User reporting system)
-- ============================================

CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reporter_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reported_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  report_type VARCHAR(50) NOT NULL CHECK (report_type IN ('harassment', 'fake_profile', 'inappropriate_content', 'spam', 'scam', 'underage', 'other')),
  description TEXT,
  evidence_urls TEXT[], -- Screenshots, etc.
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'reviewing', 'resolved', 'dismissed')),
  resolution TEXT,
  resolved_by UUID, -- Admin user
  resolved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_reports_reporter ON reports(reporter_id);
CREATE INDEX idx_reports_reported ON reports(reported_user_id);
CREATE INDEX idx_reports_status ON reports(status, created_at DESC);
CREATE INDEX idx_reports_type ON reports(report_type);

-- ============================================
-- 8. BLOCKS TABLE (Blocked users)
-- ============================================

CREATE TABLE IF NOT EXISTS blocks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  blocker_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  blocked_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reason VARCHAR(50), -- Optional reason
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(blocker_id, blocked_user_id)
);

CREATE INDEX idx_blocks_blocker ON blocks(blocker_id);
CREATE INDEX idx_blocks_blocked ON blocks(blocked_user_id);

-- ============================================
-- 9. SUBSCRIPTIONS TABLE (Premium subscriptions)
-- ============================================

CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tier VARCHAR(20) NOT NULL CHECK (tier IN ('free', 'premium', 'premium_plus')),
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired', 'past_due')),
  payment_provider VARCHAR(50), -- 'stripe', 'revenuecat', etc.
  payment_provider_subscription_id VARCHAR(255),
  current_period_start TIMESTAMP WITH TIME ZONE,
  current_period_end TIMESTAMP WITH TIME ZONE,
  cancel_at_period_end BOOLEAN DEFAULT false,
  cancelled_at TIMESTAMP WITH TIME ZONE,
  trial_start TIMESTAMP WITH TIME ZONE,
  trial_end TIMESTAMP WITH TIME ZONE,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_subscriptions_tier ON subscriptions(tier);
CREATE INDEX idx_subscriptions_period_end ON subscriptions(current_period_end) WHERE status = 'active';

-- ============================================
-- 10. MATCH SCORES TABLE (Pre-calculated compatibility)
-- ============================================

CREATE TABLE IF NOT EXISTS match_scores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  potential_match_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  compatibility_score DECIMAL(5, 2) NOT NULL CHECK (compatibility_score >= 0 AND compatibility_score <= 100),
  score_breakdown JSONB, -- Detailed scoring breakdown
  factors JSONB, -- Matching factors considered
  calculated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE, -- Cache expiration
  UNIQUE(user_id, potential_match_id)
);

CREATE INDEX idx_match_scores_user ON match_scores(user_id, compatibility_score DESC);
CREATE INDEX idx_match_scores_match ON match_scores(potential_match_id);
CREATE INDEX idx_match_scores_expires ON match_scores(expires_at) WHERE expires_at IS NOT NULL;

-- ============================================
-- 11. USER BEHAVIOR TABLE (Swipe patterns, engagement)
-- ============================================

CREATE TABLE IF NOT EXISTS user_behavior (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  behavior_type VARCHAR(50) NOT NULL, -- 'swipe_right', 'swipe_left', 'message_sent', 'profile_viewed', etc.
  target_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_user_behavior_user ON user_behavior(user_id, created_at DESC);
CREATE INDEX idx_user_behavior_type ON user_behavior(behavior_type, created_at DESC);

-- ============================================
-- 12. MODERATION ACTIONS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS moderation_actions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action_type VARCHAR(50) NOT NULL CHECK (action_type IN ('warning', 'temporary_ban', 'permanent_ban', 'content_removal', 'account_suspension')),
  reason TEXT NOT NULL,
  duration_days INTEGER, -- For temporary bans
  expires_at TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,
  performed_by UUID, -- Admin user
  report_id UUID REFERENCES reports(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_moderation_actions_user ON moderation_actions(user_id, is_active);
CREATE INDEX idx_moderation_actions_active ON moderation_actions(is_active, expires_at) WHERE is_active = true;

-- ============================================
-- 13. USER ANALYTICS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS user_analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  profile_views INTEGER DEFAULT 0,
  likes_received INTEGER DEFAULT 0,
  matches_count INTEGER DEFAULT 0,
  messages_sent INTEGER DEFAULT 0,
  messages_received INTEGER DEFAULT 0,
  swipes_given INTEGER DEFAULT 0,
  response_rate DECIMAL(5, 2), -- Percentage
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, date)
);

CREATE INDEX idx_user_analytics_user ON user_analytics(user_id, date DESC);
CREATE INDEX idx_user_analytics_date ON user_analytics(date DESC);

-- ============================================
-- 14. ENGAGEMENT EVENTS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS engagement_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_type VARCHAR(50) NOT NULL, -- 'profile_completion_prompt', 'match_reminder', 'new_feature_notification', etc.
  event_data JSONB,
  sent_at TIMESTAMP WITH TIME ZONE,
  clicked_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_engagement_events_user ON engagement_events(user_id, created_at DESC);
CREATE INDEX idx_engagement_events_type ON engagement_events(event_type, created_at DESC);

-- ============================================
-- 15. TRIGGERS FOR NEW TABLES
-- ============================================

CREATE TRIGGER update_user_verifications_updated_at BEFORE UPDATE ON user_verifications
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_photos_updated_at BEFORE UPDATE ON user_photos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_prompts_updated_at BEFORE UPDATE ON user_prompts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_preferences_extended_updated_at BEFORE UPDATE ON user_preferences_extended
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reports_updated_at BEFORE UPDATE ON reports
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_moderation_actions_updated_at BEFORE UPDATE ON moderation_actions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_analytics_updated_at BEFORE UPDATE ON user_analytics
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 16. FUNCTIONS
-- ============================================

-- Function to calculate profile completion percentage
CREATE OR REPLACE FUNCTION calculate_profile_completion(user_id_param UUID)
RETURNS INTEGER AS $$
DECLARE
  completion_score INTEGER := 0;
  user_record RECORD;
BEGIN
  SELECT * INTO user_record FROM users WHERE id = user_id_param;
  
  -- Basic info (30 points)
  IF user_record.name IS NOT NULL THEN completion_score := completion_score + 5; END IF;
  IF user_record.age IS NOT NULL THEN completion_score := completion_score + 5; END IF;
  IF user_record.gender IS NOT NULL THEN completion_score := completion_score + 5; END IF;
  IF user_record.orientation IS NOT NULL THEN completion_score := completion_score + 5; END IF;
  IF user_record.location IS NOT NULL THEN completion_score := completion_score + 5; END IF;
  IF array_length(user_record.images, 1) >= 1 THEN completion_score := completion_score + 5; END IF;
  
  -- Photos (20 points)
  IF array_length(user_record.images, 1) >= 3 THEN completion_score := completion_score + 10; END IF;
  IF array_length(user_record.images, 1) >= 6 THEN completion_score := completion_score + 10; END IF;
  
  -- Bio and interests (20 points)
  IF user_record.bio IS NOT NULL AND length(user_record.bio) > 50 THEN completion_score := completion_score + 10; END IF;
  IF array_length(user_record.interests, 1) >= 3 THEN completion_score := completion_score + 10; END IF;
  
  -- Extended info (20 points)
  IF user_record.relationship_goals IS NOT NULL THEN completion_score := completion_score + 5; END IF;
  IF user_record.education_level IS NOT NULL THEN completion_score := completion_score + 5; END IF;
  IF user_record.occupation IS NOT NULL THEN completion_score := completion_score + 5; END IF;
  IF user_record.height_cm IS NOT NULL THEN completion_score := completion_score + 5; END IF;
  
  -- Verification (10 points)
  IF user_record.email_verified THEN completion_score := completion_score + 5; END IF;
  IF user_record.verification_status IN ('photo_verified', 'phone_verified', 'id_verified') THEN completion_score := completion_score + 5; END IF;
  
  RETURN LEAST(completion_score, 100);
END;
$$ LANGUAGE plpgsql;

-- Function to update profile completion on user update
CREATE OR REPLACE FUNCTION update_profile_completion()
RETURNS TRIGGER AS $$
BEGIN
  NEW.profile_completion_percentage := calculate_profile_completion(NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_profile_completion BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_profile_completion();

-- ============================================
-- 17. ROW LEVEL SECURITY
-- ============================================

ALTER TABLE user_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences_extended ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_behavior ENABLE ROW LEVEL SECURITY;
ALTER TABLE moderation_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE engagement_events ENABLE ROW LEVEL SECURITY;

-- Basic RLS policies (using service_role in backend bypasses these)
-- These are placeholders - customize based on your needs

CREATE POLICY "Users can view own verifications" ON user_verifications FOR SELECT USING (auth.uid()::text = user_id::text);
CREATE POLICY "Users can view own photos" ON user_photos FOR SELECT USING (auth.uid()::text = user_id::text);
CREATE POLICY "Users can view own prompts" ON user_prompts FOR SELECT USING (auth.uid()::text = user_id::text);
CREATE POLICY "Users can view own preferences" ON user_preferences_extended FOR SELECT USING (auth.uid()::text = user_id::text);
CREATE POLICY "Users can view own activity" ON user_activity FOR SELECT USING (auth.uid()::text = user_id::text);
CREATE POLICY "Users can view own reports" ON reports FOR SELECT USING (auth.uid()::text = reporter_id::text);
CREATE POLICY "Users can view own blocks" ON blocks FOR SELECT USING (auth.uid()::text = blocker_id::text);
CREATE POLICY "Users can view own subscription" ON subscriptions FOR SELECT USING (auth.uid()::text = user_id::text);
CREATE POLICY "Users can view own analytics" ON user_analytics FOR SELECT USING (auth.uid()::text = user_id::text);


// TypeScript types for Supabase database tables

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          password: string;
          name: string;
          age: number;
          bio: string | null;
          images: string[];
          interests: string[];
          location: string; // PostGIS point as string
          preferences: {
            ageRange: { min: number; max: number };
            maxDistance: number;
            interests: string[];
          };
          is_online: boolean;
          last_seen: string;
          is_verified: boolean;
          is_onboarding_completed: boolean;
          gender: 'male' | 'female' | 'non-binary' | 'prefer_not_to_say' | null;
          orientation: 'straight' | 'gay' | 'lesbian' | 'bisexual' | 'pansexual' | 'asexual' | 'demisexual' | 'queer' | 'questioning' | 'other' | null;
          date_of_birth: string | null;
          relationship_goals: 'casual' | 'serious' | 'marriage' | 'friendship' | 'not_sure' | null;
          education_level: string | null;
          occupation: string | null;
          height_cm: number | null;
          languages: string[];
          lifestyle: {
            drinking?: string;
            smoking?: string;
            exercise?: string;
            diet?: string;
            pets?: string;
            kids?: string;
          } | null;
          verification_status: 'unverified' | 'email_verified' | 'photo_verified' | 'phone_verified' | 'id_verified';
          subscription_tier: 'free' | 'premium' | 'premium_plus';
          last_active: string;
          profile_completion_percentage: number;
          email_verified: boolean;
          email_verification_token: string | null;
          email_verification_expires: string | null;
          phone_number: string | null;
          phone_verified: boolean;
          is_active: boolean;
          is_banned: boolean;
          ban_reason: string | null;
          ban_expires_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Database['public']['Tables']['users']['Row'], 'id' | 'created_at'>>;
      };
      wallets: {
        Row: {
          id: string;
          user_id: string;
          balance: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['wallets']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Database['public']['Tables']['wallets']['Row'], 'id' | 'created_at'>>;
      };
      transactions: {
        Row: {
          id: string;
          wallet_id: string;
          type: 'credit' | 'debit';
          amount: number;
          description: string;
          reference: string | null;
          metadata: Record<string, any> | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['transactions']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Database['public']['Tables']['transactions']['Row'], 'id' | 'created_at'>>;
      };
      user_interactions: {
        Row: {
          id: string;
          sender_id: string;
          recipient_id: string;
          interaction_type: 'like' | 'pass' | 'superlike';
          card_id: string | null;
          card_type: 'photo' | 'prompt' | 'bio' | 'vitals' | null;
          note: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['user_interactions']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Database['public']['Tables']['user_interactions']['Row'], 'id' | 'created_at'>>;
      };
      matches: {
        Row: {
          id: string;
          users: string[];
          matched_at: string;
          is_active: boolean;
          last_interaction: string;
          conversation_id: string | null;
          matched_via: 'like' | 'gift' | 'superlike';
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['matches']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Database['public']['Tables']['matches']['Row'], 'id' | 'created_at'>>;
      };
      conversations: {
        Row: {
          id: string;
          participants: string[];
          last_message_id: string | null;
          last_message_at: string | null;
          is_active: boolean;
          unread_count: Record<string, number>;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['conversations']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Database['public']['Tables']['conversations']['Row'], 'id' | 'created_at'>>;
      };
      messages: {
        Row: {
          id: string;
          conversation_id: string;
          sender_id: string;
          content: string;
          message_type: 'text' | 'gift' | 'image';
          gift_id: string | null;
          is_read: boolean;
          read_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['messages']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Database['public']['Tables']['messages']['Row'], 'id' | 'created_at'>>;
      };
      gifts: {
        Row: {
          id: string;
          name: string;
          description: string;
          image_url: string;
          price: number;
          category: string;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['gifts']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Database['public']['Tables']['gifts']['Row'], 'id' | 'created_at'>>;
      };
      sent_gifts: {
        Row: {
          id: string;
          sender_id: string;
          recipient_id: string;
          gift_id: string;
          message: string | null;
          card_id: string | null;
          card_type: 'photo' | 'prompt' | 'bio' | 'vitals' | null;
          status: 'pending' | 'accepted' | 'rejected' | 'declined';
          sent_at: string;
          responded_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['sent_gifts']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Database['public']['Tables']['sent_gifts']['Row'], 'id' | 'created_at'>>;
      };
      user_verifications: {
        Row: {
          id: string;
          user_id: string;
          verification_type: 'email' | 'photo' | 'phone' | 'id';
          status: 'pending' | 'approved' | 'rejected' | 'expired';
          verification_data: Record<string, any> | null;
          verification_code: string | null;
          attempts: number;
          rejection_reason: string | null;
          reviewed_by: string | null;
          reviewed_at: string | null;
          expires_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['user_verifications']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Database['public']['Tables']['user_verifications']['Row'], 'id' | 'created_at'>>;
      };
      user_photos: {
        Row: {
          id: string;
          user_id: string;
          image_url: string;
          display_order: number;
          is_primary: boolean;
          verification_status: 'pending' | 'approved' | 'rejected';
          moderation_status: 'pending' | 'approved' | 'rejected' | 'flagged';
          moderation_reason: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['user_photos']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Database['public']['Tables']['user_photos']['Row'], 'id' | 'created_at'>>;
      };
      user_prompts: {
        Row: {
          id: string;
          user_id: string;
          prompt_id: string;
          prompt_text: string;
          answer: string;
          display_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['user_prompts']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Database['public']['Tables']['user_prompts']['Row'], 'id' | 'created_at'>>;
      };
      user_preferences_extended: {
        Row: {
          id: string;
          user_id: string;
          deal_breakers: string[];
          must_haves: string[];
          preferred_education_levels: string[];
          preferred_occupations: string[];
          preferred_height_range: { min: number; max: number } | null;
          preferred_languages: string[];
          lifestyle_preferences: Record<string, any> | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['user_preferences_extended']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Database['public']['Tables']['user_preferences_extended']['Row'], 'id' | 'created_at'>>;
      };
      user_activity: {
        Row: {
          id: string;
          user_id: string;
          activity_type: string;
          activity_data: Record<string, any> | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['user_activity']['Row'], 'id' | 'created_at'>;
        Update: Partial<Omit<Database['public']['Tables']['user_activity']['Row'], 'id' | 'created_at'>>;
      };
      reports: {
        Row: {
          id: string;
          reporter_id: string;
          reported_user_id: string;
          report_type: 'harassment' | 'fake_profile' | 'inappropriate_content' | 'spam' | 'scam' | 'underage' | 'other';
          description: string | null;
          evidence_urls: string[];
          status: 'pending' | 'reviewing' | 'resolved' | 'dismissed';
          resolution: string | null;
          resolved_by: string | null;
          resolved_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['reports']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Database['public']['Tables']['reports']['Row'], 'id' | 'created_at'>>;
      };
      blocks: {
        Row: {
          id: string;
          blocker_id: string;
          blocked_user_id: string;
          reason: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['blocks']['Row'], 'id' | 'created_at'>;
        Update: Partial<Omit<Database['public']['Tables']['blocks']['Row'], 'id' | 'created_at'>>;
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          tier: 'free' | 'premium' | 'premium_plus';
          status: 'active' | 'cancelled' | 'expired' | 'past_due';
          payment_provider: string | null;
          payment_provider_subscription_id: string | null;
          current_period_start: string | null;
          current_period_end: string | null;
          cancel_at_period_end: boolean;
          cancelled_at: string | null;
          trial_start: string | null;
          trial_end: string | null;
          metadata: Record<string, any> | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['subscriptions']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Database['public']['Tables']['subscriptions']['Row'], 'id' | 'created_at'>>;
      };
      match_scores: {
        Row: {
          id: string;
          user_id: string;
          potential_match_id: string;
          compatibility_score: number;
          score_breakdown: Record<string, any> | null;
          factors: Record<string, any> | null;
          calculated_at: string;
          expires_at: string | null;
        };
        Insert: Omit<Database['public']['Tables']['match_scores']['Row'], 'id' | 'calculated_at'>;
        Update: Partial<Omit<Database['public']['Tables']['match_scores']['Row'], 'id' | 'calculated_at'>>;
      };
      user_behavior: {
        Row: {
          id: string;
          user_id: string;
          behavior_type: string;
          target_user_id: string | null;
          metadata: Record<string, any> | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['user_behavior']['Row'], 'id' | 'created_at'>;
        Update: Partial<Omit<Database['public']['Tables']['user_behavior']['Row'], 'id' | 'created_at'>>;
      };
      moderation_actions: {
        Row: {
          id: string;
          user_id: string;
          action_type: 'warning' | 'temporary_ban' | 'permanent_ban' | 'content_removal' | 'account_suspension';
          reason: string;
          duration_days: number | null;
          expires_at: string | null;
          is_active: boolean;
          performed_by: string | null;
          report_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['moderation_actions']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Database['public']['Tables']['moderation_actions']['Row'], 'id' | 'created_at'>>;
      };
      user_analytics: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          profile_views: number;
          likes_received: number;
          matches_count: number;
          messages_sent: number;
          messages_received: number;
          swipes_given: number;
          response_rate: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['user_analytics']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Database['public']['Tables']['user_analytics']['Row'], 'id' | 'created_at'>>;
      };
      engagement_events: {
        Row: {
          id: string;
          user_id: string;
          event_type: string;
          event_data: Record<string, any> | null;
          sent_at: string | null;
          clicked_at: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['engagement_events']['Row'], 'id' | 'created_at'>;
        Update: Partial<Omit<Database['public']['Tables']['engagement_events']['Row'], 'id' | 'created_at'>>;
      };
    };
  };
}

// Helper types for easier use
export type User = Database['public']['Tables']['users']['Row'];
export type Wallet = Database['public']['Tables']['wallets']['Row'];
export type Transaction = Database['public']['Tables']['transactions']['Row'];
export type UserInteraction = Database['public']['Tables']['user_interactions']['Row'];
export type Match = Database['public']['Tables']['matches']['Row'];
export type Conversation = Database['public']['Tables']['conversations']['Row'];
export type Message = Database['public']['Tables']['messages']['Row'];
export type Gift = Database['public']['Tables']['gifts']['Row'];
export type SentGift = Database['public']['Tables']['sent_gifts']['Row'];
export type UserVerification = Database['public']['Tables']['user_verifications']['Row'];
export type UserPhoto = Database['public']['Tables']['user_photos']['Row'];
export type UserPrompt = Database['public']['Tables']['user_prompts']['Row'];
export type UserPreferencesExtended = Database['public']['Tables']['user_preferences_extended']['Row'];
export type UserActivity = Database['public']['Tables']['user_activity']['Row'];
export type Report = Database['public']['Tables']['reports']['Row'];
export type Block = Database['public']['Tables']['blocks']['Row'];
export type Subscription = Database['public']['Tables']['subscriptions']['Row'];
export type MatchScore = Database['public']['Tables']['match_scores']['Row'];
export type UserBehavior = Database['public']['Tables']['user_behavior']['Row'];
export type ModerationAction = Database['public']['Tables']['moderation_actions']['Row'];
export type UserAnalytics = Database['public']['Tables']['user_analytics']['Row'];
export type EngagementEvent = Database['public']['Tables']['engagement_events']['Row'];


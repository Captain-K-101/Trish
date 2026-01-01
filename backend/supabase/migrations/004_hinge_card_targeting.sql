    -- Migration: Add card targeting support for Hinge-style likes and gifts

    -- Add card targeting fields to user_interactions (for likes)
    ALTER TABLE user_interactions 
    ADD COLUMN IF NOT EXISTS card_id VARCHAR(255),
    ADD COLUMN IF NOT EXISTS card_type VARCHAR(50) CHECK (card_type IN ('photo', 'prompt', 'bio', 'vitals')),
    ADD COLUMN IF NOT EXISTS note TEXT;

    -- Add card targeting fields to sent_gifts
    ALTER TABLE sent_gifts 
    ADD COLUMN IF NOT EXISTS card_id VARCHAR(255),
    ADD COLUMN IF NOT EXISTS card_type VARCHAR(50) CHECK (card_type IN ('photo', 'prompt', 'bio', 'vitals'));

    -- Create indexes for better query performance
    CREATE INDEX IF NOT EXISTS idx_user_interactions_card ON user_interactions(card_id, card_type);
    CREATE INDEX IF NOT EXISTS idx_sent_gifts_card ON sent_gifts(card_id, card_type);

    -- Add status 'declined' to sent_gifts
    -- Drop existing constraint and recreate with 'declined' option
    ALTER TABLE sent_gifts 
    DROP CONSTRAINT IF EXISTS sent_gifts_status_check;

    ALTER TABLE sent_gifts 
    ADD CONSTRAINT sent_gifts_status_check 
    CHECK (status IN ('pending', 'accepted', 'rejected', 'declined'));


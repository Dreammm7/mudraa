-- Migration: Add username and display_name to users table
-- Run this in Supabase SQL Editor after the initial schema

-- Step 1: Add new columns (nullable initially for existing data)
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS username TEXT,
ADD COLUMN IF NOT EXISTS display_name TEXT;

-- Step 2: Migrate existing data (if any)
-- For existing users, generate username from name
UPDATE users 
SET 
    display_name = name,
    username = LOWER(REGEXP_REPLACE(name, '[^a-zA-Z0-9]', '', 'g'))
WHERE username IS NULL;

-- Step 3: Handle duplicate usernames by appending suffix
-- This is a one-time fix for existing data
DO $$
DECLARE
    user_record RECORD;
    base_username TEXT;
    new_username TEXT;
    counter INTEGER;
BEGIN
    FOR user_record IN SELECT id, username FROM users WHERE username IS NOT NULL LOOP
        base_username := user_record.username;
        new_username := base_username;
        counter := 1;
        
        -- Check if username exists (excluding current user)
        WHILE EXISTS (SELECT 1 FROM users WHERE username = new_username AND id != user_record.id) LOOP
            new_username := base_username || '_' || counter;
            counter := counter + 1;
        END LOOP;
        
        -- Update if username changed
        IF new_username != user_record.username THEN
            UPDATE users SET username = new_username WHERE id = user_record.id;
        END IF;
    END LOOP;
END $$;

-- Step 4: Make columns NOT NULL and add unique constraint
ALTER TABLE users 
ALTER COLUMN username SET NOT NULL,
ALTER COLUMN display_name SET NOT NULL;

-- Step 5: Add unique constraint on username
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username_unique ON users(username);

-- Step 6: Add index for faster username lookups
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);

-- Step 7: Update audit_logs to allow NULL receiver_id (for failed username lookups)
-- This allows logging transfer attempts even when receiver username doesn't exist
ALTER TABLE audit_logs 
ALTER COLUMN receiver_id DROP NOT NULL;

-- Verification query (run to check):
-- SELECT id, display_name, username, balance FROM users LIMIT 10;


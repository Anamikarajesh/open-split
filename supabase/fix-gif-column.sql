-- ================================================
-- FIX: Add gif_url column to messages table
-- Run this in Supabase SQL Editor
-- ================================================

-- Add the gif_url column (the code uses gif_url, not gif_key)
ALTER TABLE messages ADD COLUMN IF NOT EXISTS gif_url TEXT;

-- Verify the column was added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'messages';

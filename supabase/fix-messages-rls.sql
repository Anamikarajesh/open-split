-- ================================================
-- FIX: Messages Table RLS Policies
-- Run this in Supabase SQL Editor
-- ================================================

-- Drop existing policies if any
DROP POLICY IF EXISTS "Members can view messages" ON messages;
DROP POLICY IF EXISTS "Members can send messages" ON messages;
DROP POLICY IF EXISTS "Group members can view messages" ON messages;
DROP POLICY IF EXISTS "Group members can send messages" ON messages;

-- Enable RLS on messages table
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Create the helper function if it doesn't exist
CREATE OR REPLACE FUNCTION is_group_member(group_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM group_members 
    WHERE group_id = group_uuid AND user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create policies for messages
-- Allow group members to view messages
CREATE POLICY "Members can view messages" ON messages 
  FOR SELECT USING (is_group_member(group_id));

-- Allow group members to insert their own messages
CREATE POLICY "Members can send messages" ON messages 
  FOR INSERT WITH CHECK (
    is_group_member(group_id) AND 
    auth.uid() = user_id
  );

-- Grant necessary permissions
GRANT SELECT, INSERT ON messages TO authenticated;

-- Also enable realtime for messages table
ALTER PUBLICATION supabase_realtime ADD TABLE messages;

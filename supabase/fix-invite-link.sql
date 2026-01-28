-- ================================================
-- FIX: Allow invite link lookup for groups
-- Run this in Supabase SQL Editor
-- ================================================

-- The problem: Users can't see group info via invite_code 
-- because RLS requires them to already be members.

-- Solution: Add a policy that allows anyone to view group name via invite_code
CREATE POLICY IF NOT EXISTS "Anyone can view group by invite code" ON groups
  FOR SELECT USING (invite_code IS NOT NULL);

-- Alternative: More restrictive - only allows authenticated users
-- DROP POLICY IF EXISTS "Anyone can view group by invite code" ON groups;
-- CREATE POLICY "Authenticated can view group by invite code" ON groups
--   FOR SELECT USING (auth.role() = 'authenticated');

-- Also ensure the existing policy for group members exists
-- This uses the is_group_member function if you've run fix-rls.sql

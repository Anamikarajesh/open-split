-- ================================================
-- FIX: Drop recursive policies and recreate safely
-- Run this in Supabase SQL Editor to fix the error
-- ================================================

-- Drop the problematic policies
DROP POLICY IF EXISTS "Group members can view members" ON group_members;
DROP POLICY IF EXISTS "Authenticated users can join groups" ON group_members;
DROP POLICY IF EXISTS "Members can leave groups" ON group_members;

DROP POLICY IF EXISTS "Group members can view groups" ON groups;
DROP POLICY IF EXISTS "Authenticated users can create groups" ON groups;
DROP POLICY IF EXISTS "Group members can update groups" ON groups;

DROP POLICY IF EXISTS "Group members can view expenses" ON expenses;
DROP POLICY IF EXISTS "Group members can create expenses" ON expenses;
DROP POLICY IF EXISTS "Group members can update expenses" ON expenses;
DROP POLICY IF EXISTS "Group members can delete expenses" ON expenses;

DROP POLICY IF EXISTS "Group members can view expense items" ON expense_items;
DROP POLICY IF EXISTS "Group members can create expense items" ON expense_items;

DROP POLICY IF EXISTS "Group members can view expense splits" ON expense_splits;
DROP POLICY IF EXISTS "Group members can create expense splits" ON expense_splits;
DROP POLICY IF EXISTS "Group members can update expense splits" ON expense_splits;

DROP POLICY IF EXISTS "Group members can view settlements" ON settlements;
DROP POLICY IF EXISTS "Group members can create settlements" ON settlements;

DROP POLICY IF EXISTS "Group members can view messages" ON messages;
DROP POLICY IF EXISTS "Group members can send messages" ON messages;

-- ================================================
-- NEW APPROACH: Use security definer functions
-- ================================================

-- Create a function that checks group membership without recursion
CREATE OR REPLACE FUNCTION is_group_member(group_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM group_members 
    WHERE group_id = group_uuid AND user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ================================================
-- FIXED POLICIES
-- ================================================

-- GROUP_MEMBERS: Simple policies
CREATE POLICY "Anyone can view group members of groups they belong to" ON group_members 
  FOR SELECT USING (user_id = auth.uid() OR is_group_member(group_id));

CREATE POLICY "Authenticated users can join groups" ON group_members 
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave groups" ON group_members 
  FOR DELETE USING (auth.uid() = user_id);

-- GROUPS: Use the helper function
CREATE POLICY "Group members can view their groups" ON groups 
  FOR SELECT USING (is_group_member(id) OR created_by = auth.uid());

CREATE POLICY "Authenticated can create groups" ON groups 
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Group members can update their groups" ON groups 
  FOR UPDATE USING (is_group_member(id));

-- EXPENSES: Use the helper function
CREATE POLICY "Members can view group expenses" ON expenses 
  FOR SELECT USING (is_group_member(group_id));

CREATE POLICY "Members can create expenses" ON expenses 
  FOR INSERT WITH CHECK (is_group_member(group_id));

CREATE POLICY "Members can update expenses" ON expenses 
  FOR UPDATE USING (is_group_member(group_id));

CREATE POLICY "Members can delete expenses" ON expenses 
  FOR DELETE USING (is_group_member(group_id));

-- EXPENSE_ITEMS: Check via expense's group
CREATE POLICY "Members can view expense items" ON expense_items 
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM expenses WHERE expenses.id = expense_id AND is_group_member(expenses.group_id))
  );

CREATE POLICY "Members can create expense items" ON expense_items 
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM expenses WHERE expenses.id = expense_id AND is_group_member(expenses.group_id))
  );

-- EXPENSE_SPLITS: Check via expense's group
CREATE POLICY "Members can view expense splits" ON expense_splits 
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM expenses WHERE expenses.id = expense_id AND is_group_member(expenses.group_id))
  );

CREATE POLICY "Members can create expense splits" ON expense_splits 
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM expenses WHERE expenses.id = expense_id AND is_group_member(expenses.group_id))
  );

CREATE POLICY "Members can update expense splits" ON expense_splits 
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM expenses WHERE expenses.id = expense_id AND is_group_member(expenses.group_id))
  );

-- SETTLEMENTS: Use the helper function
CREATE POLICY "Members can view settlements" ON settlements 
  FOR SELECT USING (is_group_member(group_id));

CREATE POLICY "Members can create settlements" ON settlements 
  FOR INSERT WITH CHECK (is_group_member(group_id));

-- MESSAGES: Use the helper function
CREATE POLICY "Members can view messages" ON messages 
  FOR SELECT USING (is_group_member(group_id));

CREATE POLICY "Members can send messages" ON messages 
  FOR INSERT WITH CHECK (is_group_member(group_id) AND auth.uid() = user_id);

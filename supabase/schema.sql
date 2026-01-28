-- SmartSplit Database Schema
-- Run this in Supabase SQL Editor: https://supabase.com/dashboard/project/dcdzsbfxxpmkvcpzyedh/sql

-- ==========================================
-- 1. PROFILES (extends auth.users)
-- ==========================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  display_name TEXT,
  avatar_key TEXT DEFAULT 'walter-white',
  upi_qr_url TEXT,
  wallet_address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ==========================================
-- 2. CATEGORIES (predefined)
-- ==========================================
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  icon TEXT NOT NULL,
  color TEXT NOT NULL
);

-- Seed categories
INSERT INTO categories (id, name, icon, color) VALUES
  ('food', 'Food & Drinks', '🍕', '#F59E0B'),
  ('transport', 'Transportation', '🚗', '#3B82F6'),
  ('shopping', 'Shopping', '🛍️', '#EC4899'),
  ('entertainment', 'Entertainment', '🎬', '#8B5CF6'),
  ('bills', 'Bills & Utilities', '📄', '#6B7280'),
  ('travel', 'Travel', '✈️', '#10B981'),
  ('gifts', 'Gifts', '🎁', '#EF4444'),
  ('health', 'Health', '💊', '#14B8A6'),
  ('other', 'Other', '📦', '#6B7280')
ON CONFLICT (id) DO NOTHING;

-- ==========================================
-- 3. GROUPS
-- ==========================================
CREATE TABLE IF NOT EXISTS groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  invite_code TEXT UNIQUE DEFAULT substr(md5(random()::text), 1, 8),
  created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 4. GROUP MEMBERS
-- ==========================================
CREATE TABLE IF NOT EXISTS group_members (
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (group_id, user_id)
);

-- ==========================================
-- 5. EXPENSES
-- ==========================================
CREATE TABLE IF NOT EXISTS expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  category_id TEXT REFERENCES categories(id) DEFAULT 'other',
  title TEXT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  paid_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  receipt_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 6. EXPENSE ITEMS (line-by-line)
-- ==========================================
CREATE TABLE IF NOT EXISTS expense_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_id UUID REFERENCES expenses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  quantity INT DEFAULT 1
);

-- ==========================================
-- 7. EXPENSE SPLITS (who owes what)
-- ==========================================
CREATE TABLE IF NOT EXISTS expense_splits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_id UUID REFERENCES expenses(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  is_settled BOOLEAN DEFAULT FALSE
);

-- ==========================================
-- 8. SETTLEMENTS (payment records)
-- ==========================================
CREATE TABLE IF NOT EXISTS settlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  from_user UUID REFERENCES profiles(id) ON DELETE SET NULL,
  to_user UUID REFERENCES profiles(id) ON DELETE SET NULL,
  amount DECIMAL(10,2) NOT NULL,
  proof_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 9. MESSAGES (chat)
-- ==========================================
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  content TEXT,
  gif_key TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 10. ROW LEVEL SECURITY (RLS)
-- ==========================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_splits ENABLE ROW LEVEL SECURITY;
ALTER TABLE settlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can read all, update own
CREATE POLICY "Profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Categories: Everyone can read
CREATE POLICY "Categories are viewable by everyone" ON categories FOR SELECT USING (true);

-- Groups: Members can view their groups
CREATE POLICY "Group members can view groups" ON groups FOR SELECT 
  USING (id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid()));
CREATE POLICY "Authenticated users can create groups" ON groups FOR INSERT 
  WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Group members can update groups" ON groups FOR UPDATE 
  USING (id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid()));

-- Group Members: Members can view, authenticated can join
CREATE POLICY "Group members can view members" ON group_members FOR SELECT 
  USING (group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid()));
CREATE POLICY "Authenticated users can join groups" ON group_members FOR INSERT 
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Members can leave groups" ON group_members FOR DELETE 
  USING (auth.uid() = user_id);

-- Expenses: Group members can CRUD
CREATE POLICY "Group members can view expenses" ON expenses FOR SELECT 
  USING (group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid()));
CREATE POLICY "Group members can create expenses" ON expenses FOR INSERT 
  WITH CHECK (group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid()));
CREATE POLICY "Group members can update expenses" ON expenses FOR UPDATE 
  USING (group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid()));
CREATE POLICY "Group members can delete expenses" ON expenses FOR DELETE 
  USING (group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid()));

-- Expense Items: Same as expenses
CREATE POLICY "Group members can view expense items" ON expense_items FOR SELECT 
  USING (expense_id IN (SELECT id FROM expenses WHERE group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid())));
CREATE POLICY "Group members can create expense items" ON expense_items FOR INSERT 
  WITH CHECK (expense_id IN (SELECT id FROM expenses WHERE group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid())));

-- Expense Splits: Group members can view and update
CREATE POLICY "Group members can view expense splits" ON expense_splits FOR SELECT 
  USING (expense_id IN (SELECT id FROM expenses WHERE group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid())));
CREATE POLICY "Group members can create expense splits" ON expense_splits FOR INSERT 
  WITH CHECK (expense_id IN (SELECT id FROM expenses WHERE group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid())));
CREATE POLICY "Group members can update expense splits" ON expense_splits FOR UPDATE 
  USING (expense_id IN (SELECT id FROM expenses WHERE group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid())));

-- Settlements: Group members can CRUD
CREATE POLICY "Group members can view settlements" ON settlements FOR SELECT 
  USING (group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid()));
CREATE POLICY "Group members can create settlements" ON settlements FOR INSERT 
  WITH CHECK (group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid()));

-- Messages: Group members can CRUD
CREATE POLICY "Group members can view messages" ON messages FOR SELECT 
  USING (group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid()));
CREATE POLICY "Group members can send messages" ON messages FOR INSERT 
  WITH CHECK (group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid()) AND auth.uid() = user_id);

-- ==========================================
-- 11. STORAGE BUCKETS
-- ==========================================
INSERT INTO storage.buckets (id, name, public) VALUES ('receipts', 'receipts', true) ON CONFLICT DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('payment-proofs', 'payment-proofs', true) ON CONFLICT DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('qr-codes', 'qr-codes', true) ON CONFLICT DO NOTHING;

-- Storage policies
CREATE POLICY "Authenticated users can upload receipts" ON storage.objects FOR INSERT 
  WITH CHECK (bucket_id = 'receipts' AND auth.role() = 'authenticated');
CREATE POLICY "Anyone can view receipts" ON storage.objects FOR SELECT 
  USING (bucket_id = 'receipts');

CREATE POLICY "Authenticated users can upload payment proofs" ON storage.objects FOR INSERT 
  WITH CHECK (bucket_id = 'payment-proofs' AND auth.role() = 'authenticated');
CREATE POLICY "Anyone can view payment proofs" ON storage.objects FOR SELECT 
  USING (bucket_id = 'payment-proofs');

CREATE POLICY "Authenticated users can upload QR codes" ON storage.objects FOR INSERT 
  WITH CHECK (bucket_id = 'qr-codes' AND auth.role() = 'authenticated');
CREATE POLICY "Anyone can view QR codes" ON storage.objects FOR SELECT 
  USING (bucket_id = 'qr-codes');

-- ========================================================
-- LabLoss schema.sql
-- - Intended for NEW database bootstrap
-- - For EXISTING databases, run files under supabase/migrations/*
-- ========================================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ========================================================
-- 1. TABLES
-- ========================================================

-- PROFILES
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  website TEXT,
  subscription_tier TEXT DEFAULT 'free' CHECK (subscription_tier IN ('free', 'pro', 'admin')),
  is_banned BOOLEAN DEFAULT false,
  stripe_customer_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- LOGS (Core content)
CREATE TABLE IF NOT EXISTS logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  thesis TEXT, -- Minimum 120 chars for public
  lessons TEXT, -- Minimum 120 chars for public
  link TEXT,
  asset_symbol TEXT, -- e.g., AAPL, BTC
  strategy_slug TEXT, -- e.g., swing-trading
  is_public BOOLEAN DEFAULT false,
  visibility TEXT DEFAULT 'private' CHECK (visibility IN ('private', 'public')),
  tags TEXT[],
  outcome TEXT DEFAULT 'pending' CHECK (outcome IN ('win', 'loss', 'breakeven', 'pending')),
  pnl NUMERIC,
  view_count INTEGER DEFAULT 0,
  log_type TEXT DEFAULT 'trade' CHECK (log_type IN ('trade', 'backtest')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- COMMENTS
CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  log_id UUID REFERENCES logs(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT no_external_links CHECK (content !~ 'https?://')
);

-- REPORTS (Moderation)
CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reporter_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  target_type TEXT NOT NULL CHECK (target_type IN ('log', 'comment', 'user')),
  target_id UUID NOT NULL,
  reason TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'resolved', 'dismissed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- SUBSCRIPTIONS (Billing)
CREATE TABLE IF NOT EXISTS subscriptions (
  id TEXT PRIMARY KEY, -- Stripe Subscription ID
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  status TEXT NOT NULL,
  price_id TEXT,
  quantity INTEGER,
  cancel_at_period_end BOOLEAN,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  cancel_at TIMESTAMPTZ,
  canceled_at TIMESTAMPTZ,
  trial_start TIMESTAMPTZ,
  trial_end TIMESTAMPTZ
);

-- SEO_PAGES (Programmatic SEO & Indexing)
CREATE TABLE IF NOT EXISTS seo_pages (
  path TEXT PRIMARY KEY, -- e.g., /strategies/swing-trading
  type TEXT NOT NULL CHECK (type IN ('static', 'log_public', 'strategy', 'asset', 'blog')),
  title TEXT,
  description TEXT,
  keywords TEXT[],
  priority FLOAT DEFAULT 0.5,
  last_mod TIMESTAMPTZ DEFAULT NOW(),
  change_freq TEXT DEFAULT 'weekly',
  is_indexable BOOLEAN DEFAULT true
);

-- SITE_CONTENT (CMS for static parts)
CREATE TABLE IF NOT EXISTS site_content (
  key TEXT PRIMARY KEY, -- e.g., homepage_hero, pricing, rules
  content JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  updated_by UUID REFERENCES profiles(id)
);

-- AUDIT_EVENTS (Security & Admin logs)
CREATE TABLE IF NOT EXISTS audit_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id),
  action TEXT NOT NULL,
  resource_type TEXT,
  resource_id TEXT,
  details JSONB,
  ip_address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Keep critical columns in sync for existing databases
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_banned BOOLEAN DEFAULT false;
ALTER TABLE logs ADD COLUMN IF NOT EXISTS log_type TEXT DEFAULT 'trade';
ALTER TABLE logs DROP CONSTRAINT IF EXISTS logs_log_type_check;
ALTER TABLE logs ADD CONSTRAINT logs_log_type_check CHECK (log_type IN ('trade', 'backtest'));


-- ========================================================
-- 2. RLS POLICIES
-- ========================================================

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE seo_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_events ENABLE ROW LEVEL SECURITY;

-- Helper function for admin check
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND subscription_tier = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- PROFILES
-- Anyone can view profiles (public implementation needed for /profile/[username])
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON profiles;
CREATE POLICY "Public profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
-- Users can update own profile
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- LOGS
-- Public logs viewable by everyone
DROP POLICY IF EXISTS "Public logs are viewable by everyone" ON logs;
CREATE POLICY "Public logs are viewable by everyone" ON logs FOR SELECT USING (visibility = 'public');
-- Private logs viewable by owner
DROP POLICY IF EXISTS "Private logs viewable by owner" ON logs;
CREATE POLICY "Private logs viewable by owner" ON logs FOR SELECT USING (auth.uid() = user_id);
-- Logs viewable by admin
DROP POLICY IF EXISTS "Admins can view all logs" ON logs;
CREATE POLICY "Admins can view all logs" ON logs FOR SELECT USING (is_admin());
-- Users can create logs
DROP POLICY IF EXISTS "Users can create logs" ON logs;
CREATE POLICY "Users can create logs" ON logs FOR INSERT WITH CHECK (auth.uid() = user_id);
-- Users can update own logs
DROP POLICY IF EXISTS "Users can update own logs" ON logs;
CREATE POLICY "Users can update own logs" ON logs FOR UPDATE USING (auth.uid() = user_id);
-- Users can delete own logs
DROP POLICY IF EXISTS "Users can delete own logs" ON logs;
CREATE POLICY "Users can delete own logs" ON logs FOR DELETE USING (auth.uid() = user_id);
-- Admins can update/delete logs
DROP POLICY IF EXISTS "Admins can update logs" ON logs;
CREATE POLICY "Admins can update logs" ON logs FOR UPDATE USING (is_admin());
DROP POLICY IF EXISTS "Admins can delete logs" ON logs;
CREATE POLICY "Admins can delete logs" ON logs FOR DELETE USING (is_admin());

-- COMMENTS
-- Viewable by everyone
DROP POLICY IF EXISTS "Comments are viewable by everyone" ON comments;
CREATE POLICY "Comments are viewable by everyone" ON comments FOR SELECT USING (true);
-- Authenticated users can comment
DROP POLICY IF EXISTS "Authenticated users can comment" ON comments;
CREATE POLICY "Authenticated users can comment" ON comments FOR INSERT WITH CHECK (auth.uid() = user_id);
-- Users can delete own comments
DROP POLICY IF EXISTS "Users can delete own comments" ON comments;
CREATE POLICY "Users can delete own comments" ON comments FOR DELETE USING (auth.uid() = user_id);
-- Admins can delete comments
DROP POLICY IF EXISTS "Admins can delete comments" ON comments;
CREATE POLICY "Admins can delete comments" ON comments FOR DELETE USING (is_admin());

-- REPORTS
-- Admins can view reports
DROP POLICY IF EXISTS "Admins can view reports" ON reports;
CREATE POLICY "Admins can view reports" ON reports FOR SELECT USING (is_admin());
-- Users can create reports
DROP POLICY IF EXISTS "Users can create reports" ON reports;
CREATE POLICY "Users can create reports" ON reports FOR INSERT WITH CHECK (auth.uid() = reporter_id);
-- Admins can update reports (resolve)
DROP POLICY IF EXISTS "Admins can update reports" ON reports;
CREATE POLICY "Admins can update reports" ON reports FOR UPDATE USING (is_admin());

-- SUBSCRIPTIONS
-- Users can view own subscription
DROP POLICY IF EXISTS "Users can view own subscription" ON subscriptions;
CREATE POLICY "Users can view own subscription" ON subscriptions FOR SELECT USING (auth.uid() = user_id);
-- Service role only for insert/update usually, or admin
DROP POLICY IF EXISTS "Admins can view all subscriptions" ON subscriptions;
CREATE POLICY "Admins can view all subscriptions" ON subscriptions FOR SELECT USING (is_admin());

-- SEO_PAGES
-- Publicly readable
DROP POLICY IF EXISTS "SEO pages are public" ON seo_pages;
CREATE POLICY "SEO pages are public" ON seo_pages FOR SELECT USING (true);
-- Admin writable
DROP POLICY IF EXISTS "Admins can manage SEO pages" ON seo_pages;
CREATE POLICY "Admins can manage SEO pages" ON seo_pages FOR ALL USING (is_admin());

-- SITE_CONTENT
-- Publicly readable
DROP POLICY IF EXISTS "Site content is public" ON site_content;
CREATE POLICY "Site content is public" ON site_content FOR SELECT USING (true);
-- Admin writable
DROP POLICY IF EXISTS "Admins can manage site content" ON site_content;
CREATE POLICY "Admins can manage site content" ON site_content FOR ALL USING (is_admin());

-- AUDIT_EVENTS
-- Admin readable only
DROP POLICY IF EXISTS "Admins can view audit events" ON audit_events;
CREATE POLICY "Admins can view audit events" ON audit_events FOR SELECT USING (is_admin());
-- System inserts (via triggers or API) - usually handled by service role, but allow authenticated insert for app-level logging if needed, restricting to admin actions?
-- Let's allow admins to insert for manual logging or leave it to service role functions.
DROP POLICY IF EXISTS "Admins can insert audit events" ON audit_events;
CREATE POLICY "Admins can insert audit events" ON audit_events FOR INSERT WITH CHECK (is_admin());


-- ========================================================
-- 3. TRIGGERS & FUNCTIONS
-- ========================================================

-- Handle new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, full_name, avatar_url)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'username', 'user_' || substr(new.id::text, 1, 8)),
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Auto-update SEO Pages on Public Log Publish
CREATE OR REPLACE FUNCTION public.update_seo_on_log_publish()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.visibility = 'public' AND (OLD.visibility IS NULL OR OLD.visibility != 'public') THEN
    -- Upsert SEO page
    INSERT INTO seo_pages (path, type, title, description, is_indexable)
    VALUES (
      '/log/' || NEW.id,
      'log_public',
      NEW.title || ' | LabLoss',
      substring(NEW.thesis from 1 for 160),
      true
    )
    ON CONFLICT (path) DO UPDATE
    SET title = EXCLUDED.title,
        description = EXCLUDED.description,
        is_indexable = true,
        last_mod = NOW();
  ELSIF NEW.visibility != 'public' AND OLD.visibility = 'public' THEN
    -- Remove from SEO index or mark noindex
    DELETE FROM seo_pages WHERE path = '/log/' || NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_log_visibility_change ON logs;
CREATE TRIGGER on_log_visibility_change
  AFTER INSERT OR UPDATE ON logs
  FOR EACH ROW EXECUTE PROCEDURE public.update_seo_on_log_publish();

-- Validate Log Quality on Public Publish
CREATE OR REPLACE FUNCTION public.validate_log_quality()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.visibility = 'public' THEN
    IF length(NEW.thesis) < 120 THEN
      RAISE EXCEPTION 'Public logs must have a thesis of at least 120 characters.';
    END IF;
    IF length(NEW.lessons) < 120 THEN
      RAISE EXCEPTION 'Public logs must have lessons of at least 120 characters.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS check_log_quality ON logs;
CREATE TRIGGER check_log_quality
  BEFORE INSERT OR UPDATE ON logs
  FOR EACH ROW EXECUTE PROCEDURE public.validate_log_quality();


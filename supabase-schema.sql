-- ====================================================================
-- UTUBE MEDIA — PREMIUM SUPABASE DATABASE SCHEMA
-- ====================================================================
-- This schema establishes your local community database in Supabase,
-- including Profiles, Badges, Earned Badges, Videos, and Comments.
-- Row Level Security (RLS) is configured to protect community records.
-- Place this code directly into your Supabase SQL Editor to run.
-- ====================================================================

-- 1. Create custom user roles
CREATE TYPE user_role AS ENUM ('guest', 'member', 'moderator', 'creator');

-- 2. Profiles Table (Linked to Supabase Auth.users)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  avatar_url TEXT DEFAULT 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
  role public.user_role DEFAULT 'member'::public.user_role NOT NULL,
  coins INT DEFAULT 1500 NOT NULL,
  joined_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable RLS for profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to profiles" 
  ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Allow users to update their own profile" 
  ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- 3. Community Badges Metadata Table
CREATE TABLE public.badges (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  icon TEXT NOT NULL,
  description TEXT NOT NULL,
  color TEXT NOT NULL,
  condition TEXT NOT NULL
);

-- Enable RLS for badges
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to badges" 
  ON public.badges FOR SELECT USING (true);

-- Seed Initial High Fidelity Badges
INSERT INTO public.badges (id, name, icon, description, color, condition) VALUES
  ('first-join', 'Initiate Gamer', 'Flame', 'Joined the Utube Media Local Community.', '#ec4899', 'Sign up for a local account'),
  ('super-subscriber', 'Star Chaser', 'Sparkles', 'Subscribed to 3 or more channels to build your feed.', '#06b6d4', 'Subscribe to 3 channels'),
  ('high-roller', 'Coin Tycoon', 'Coins', 'Acquired a heavy bankroll of dynamic system points.', '#f59e0b', 'Accumulate 2,500 pts'),
  ('curator', 'Elite Archivist', 'Bookmark', 'Saved 3 or more high fidelity video releases to Watch Later.', '#a855f7', 'Save 3 videos'),
  ('chat-patron', 'Hype Beacon', 'MessageSquare', 'Active voice in the community, commenting and participating in chat.', '#10b981', 'Write at least 1 comment'),
  ('downloader', 'Offline Ranger', 'Download', 'Downloaded offline-synced content safely into your local sandbox.', '#f43f5e', 'Download 1 video')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  icon = EXCLUDED.icon,
  description = EXCLUDED.description,
  color = EXCLUDED.color,
  condition = EXCLUDED.condition;

-- 4. User Earned Badges Junction Table
CREATE TABLE public.user_badges (
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  badge_id TEXT REFERENCES public.badges(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  PRIMARY KEY (user_id, badge_id)
);

-- Enable RLS for user badges
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to earned badges" 
  ON public.user_badges FOR SELECT USING (true);

CREATE POLICY "Allow users to record their own badge unlocks" 
  ON public.user_badges FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 5. Videos Table
CREATE TABLE public.videos (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  video_url TEXT NOT NULL,
  thumbnail_url TEXT,
  channel_name TEXT NOT NULL,
  channel_avatar TEXT,
  subscribers TEXT DEFAULT '0',
  verified BOOLEAN DEFAULT false,
  views TEXT DEFAULT '0',
  likes INT DEFAULT 0,
  dislikes INT DEFAULT 0,
  duration TEXT DEFAULT '00:00',
  category TEXT DEFAULT 'All',
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable RLS for videos
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to videos" 
  ON public.videos FOR SELECT USING (true);

CREATE POLICY "Allow authenticated users to upload videos" 
  ON public.videos FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- 6. Comments Table
CREATE TABLE public.comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  video_id TEXT REFERENCES public.videos(id) ON DELETE CASCADE NOT NULL,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  author_avatar TEXT,
  text TEXT NOT NULL,
  likes INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable RLS for comments
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to comments" 
  ON public.comments FOR SELECT USING (true);

CREATE POLICY "Allow authenticated users to post comments" 
  ON public.comments FOR INSERT WITH CHECK (auth.uid() = author_id);

-- 7. Realtime Synchronization Setup
-- Add profiles and comments to the Supabase Realtime publication
alter publication supabase_realtime add table public.profiles;
alter publication supabase_realtime add table public.user_badges;
alter publication supabase_realtime add table public.comments;

-- 8. Automate Profile Creation on Sign-Up (Database Trigger)
-- This function runs automatically whenever a user signs up using Supabase Auth.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, avatar_url, role, coins)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'name', 'UtubeUser'),
    COALESCE(new.raw_user_meta_data->>'avatar_url', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150'),
    'member'::public.user_role,
    1500
  );
  
  -- Auto award first-join badge
  INSERT INTO public.user_badges (user_id, badge_id)
  VALUES (new.id, 'first-join');
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- BOLD Furniture — Complete Supabase PostgreSQL Schema & Row Level Security
-- ============================================================================
-- Run this script once in: Supabase Dashboard -> SQL Editor -> New Query
-- Then run supabase/seed.sql to load your 5 categories, 26 products, 5 rooms,
-- Catalogue 2027, site settings, and Owner / Editor role entries.
-- ============================================================================

-- 1. Admin Users & Roles (Owner / Editor)
CREATE TABLE IF NOT EXISTS public.admin_users (
  id TEXT PRIMARY KEY,
  auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner', 'editor')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Collection Categories (Office, Public, Home, School, Lab)
CREATE TABLE IF NOT EXISTS public.categories (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  label TEXT NOT NULL,
  label_am TEXT DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  note_am TEXT DEFAULT '',
  catalogue_pdf TEXT NOT NULL DEFAULT '',
  catalogue_label TEXT NOT NULL DEFAULT '',
  visible BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Products
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  group_id TEXT NOT NULL REFERENCES public.categories(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  series TEXT NOT NULL DEFAULT '',
  series_am TEXT DEFAULT '',
  model_code TEXT,
  name TEXT NOT NULL,
  name_am TEXT DEFAULT '',
  category TEXT NOT NULL DEFAULT '',
  category_am TEXT DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  summary_am TEXT DEFAULT '',
  specs TEXT,
  image TEXT NOT NULL,
  image_alt TEXT NOT NULL DEFAULT '',
  image_fit TEXT NOT NULL DEFAULT 'cover' CHECK (image_fit IN ('cover', 'contain')),
  layout_span TEXT NOT NULL DEFAULT 'md:col-span-6',
  aspect_class TEXT NOT NULL DEFAULT 'aspect-[4/3]',
  offset_class TEXT,
  visible BOOLEAN NOT NULL DEFAULT TRUE,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Homepage "Five Rooms of Form"
CREATE TABLE IF NOT EXISTS public.rooms (
  id TEXT PRIMARY KEY,
  group_id TEXT NOT NULL REFERENCES public.categories(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  title TEXT NOT NULL,
  title_am TEXT DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  note_am TEXT DEFAULT '',
  image TEXT NOT NULL,
  image_alt TEXT NOT NULL DEFAULT '',
  image_fit TEXT CHECK (image_fit IN ('cover', 'contain')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Singleton Site Settings & Main Catalogue Config
CREATE TABLE IF NOT EXISTS public.site_settings (
  id TEXT PRIMARY KEY DEFAULT 'main' CHECK (id = 'main'),
  main_catalogue JSONB NOT NULL DEFAULT '{}'::jsonb,
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Customer Quote / Inquiry Inbox
CREATE TABLE IF NOT EXISTS public.inquiries (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 160),
  phone TEXT NOT NULL DEFAULT '' CHECK (char_length(phone) <= 60),
  email TEXT NOT NULL DEFAULT '' CHECK (char_length(email) <= 200),
  product_id TEXT,
  product_name TEXT NOT NULL DEFAULT 'General Showroom Inquiry' CHECK (char_length(product_name) <= 240),
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity >= 1 AND quantity <= 9999),
  message TEXT NOT NULL DEFAULT '' CHECK (char_length(message) <= 3000),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'quoted', 'closed')),
  internal_note TEXT NOT NULL DEFAULT '' CHECK (char_length(internal_note) <= 3000)
);

-- 7. Custom Media Library References (store URLs/paths, not binary blobs)
CREATE TABLE IF NOT EXISTS public.media_assets (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  url TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('image', 'pdf')),
  tag TEXT NOT NULL DEFAULT 'Custom',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Real Analytics Counters
CREATE TABLE IF NOT EXISTS public.analytics_counters (
  metric TEXT NOT NULL CHECK (metric IN ('page_visits', 'product_view', 'category_view', 'catalogue_download', 'catalogue_preview')),
  item_key TEXT NOT NULL,
  count BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (metric, item_key)
);

-- 9. Admin Activity Audit Log
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id TEXT PRIMARY KEY,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actor_name TEXT NOT NULL,
  actor_email TEXT NOT NULL,
  actor_role TEXT NOT NULL CHECK (actor_role IN ('owner', 'editor')),
  action TEXT NOT NULL CHECK (action IN ('create', 'update', 'delete', 'reorder', 'status', 'settings', 'backup', 'auth')),
  target TEXT NOT NULL,
  detail TEXT NOT NULL
);

-- Indexes for snappy queries
CREATE INDEX IF NOT EXISTS idx_products_group_order ON public.products (group_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_inquiries_created ON public.inquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_time ON public.activity_logs (timestamp DESC);

-- ============================================================================
-- Helper Security Functions (matched by authenticated user email)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.current_admin_role()
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
  FROM public.admin_users
  WHERE LOWER(email) = LOWER(COALESCE(auth.jwt() ->> 'email', ''))
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_bold_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.current_admin_role() IN ('owner', 'editor');
$$;

CREATE OR REPLACE FUNCTION public.is_bold_owner()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.current_admin_role() = 'owner';
$$;

-- Safe public analytics increment RPC (no direct table write needed for visitors)
CREATE OR REPLACE FUNCTION public.increment_analytics(p_metric TEXT, p_key TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_metric NOT IN ('page_visits', 'product_view', 'category_view', 'catalogue_download', 'catalogue_preview') THEN
    RAISE EXCEPTION 'Invalid metric';
  END IF;

  INSERT INTO public.analytics_counters (metric, item_key, count, updated_at)
  VALUES (p_metric, LEFT(COALESCE(p_key, 'main'), 120), 1, NOW())
  ON CONFLICT (metric, item_key)
  DO UPDATE SET
    count = public.analytics_counters.count + 1,
    updated_at = NOW();
END;
$$;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_analytics(TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.current_admin_role() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_bold_admin() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_bold_owner() TO authenticated;

-- Least-privilege table grants (RLS policies below enforce exact row/role rules)
GRANT SELECT ON public.categories, public.products, public.rooms, public.site_settings, public.media_assets TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.categories, public.products, public.rooms, public.site_settings, public.media_assets TO authenticated;

GRANT INSERT ON public.inquiries TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.inquiries TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.admin_users TO authenticated;
GRANT SELECT, DELETE ON public.analytics_counters TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.activity_logs TO authenticated;

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_counters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- admin_users: admins can read list; only owner can insert/update/delete
DROP POLICY IF EXISTS "Admins read admin_users" ON public.admin_users;
CREATE POLICY "Admins read admin_users" ON public.admin_users
  FOR SELECT USING (public.is_bold_admin());

DROP POLICY IF EXISTS "Owner writes admin_users" ON public.admin_users;
CREATE POLICY "Owner writes admin_users" ON public.admin_users
  FOR ALL USING (public.is_bold_owner()) WITH CHECK (public.is_bold_owner());

-- categories: public reads visible; admins read/write all
DROP POLICY IF EXISTS "Public reads visible categories" ON public.categories;
CREATE POLICY "Public reads visible categories" ON public.categories
  FOR SELECT USING (visible = TRUE OR public.is_bold_admin());

DROP POLICY IF EXISTS "Admins manage categories" ON public.categories;
CREATE POLICY "Admins manage categories" ON public.categories
  FOR ALL USING (public.is_bold_admin()) WITH CHECK (public.is_bold_admin());

-- products: public reads visible; admins read/write all
DROP POLICY IF EXISTS "Public reads visible products" ON public.products;
CREATE POLICY "Public reads visible products" ON public.products
  FOR SELECT USING (visible = TRUE OR public.is_bold_admin());

DROP POLICY IF EXISTS "Admins manage products" ON public.products;
CREATE POLICY "Admins manage products" ON public.products
  FOR ALL USING (public.is_bold_admin()) WITH CHECK (public.is_bold_admin());

-- rooms: public reads; admins manage
DROP POLICY IF EXISTS "Public reads rooms" ON public.rooms;
CREATE POLICY "Public reads rooms" ON public.rooms
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Admins manage rooms" ON public.rooms;
CREATE POLICY "Admins manage rooms" ON public.rooms
  FOR ALL USING (public.is_bold_admin()) WITH CHECK (public.is_bold_admin());

-- site_settings: public reads; admins manage
DROP POLICY IF EXISTS "Public reads site_settings" ON public.site_settings;
CREATE POLICY "Public reads site_settings" ON public.site_settings
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Admins manage site_settings" ON public.site_settings;
CREATE POLICY "Admins manage site_settings" ON public.site_settings
  FOR ALL USING (public.is_bold_admin()) WITH CHECK (public.is_bold_admin());

-- inquiries: public can submit quotes; admins can view/update/delete
DROP POLICY IF EXISTS "Public submits inquiries" ON public.inquiries;
CREATE POLICY "Public submits inquiries" ON public.inquiries
  FOR INSERT WITH CHECK (
    char_length(trim(name)) > 0 AND (char_length(trim(phone)) > 0 OR char_length(trim(email)) > 0)
  );

DROP POLICY IF EXISTS "Admins manage inquiries" ON public.inquiries;
CREATE POLICY "Admins manage inquiries" ON public.inquiries
  FOR SELECT USING (public.is_bold_admin());

DROP POLICY IF EXISTS "Admins update inquiries" ON public.inquiries;
CREATE POLICY "Admins update inquiries" ON public.inquiries
  FOR UPDATE USING (public.is_bold_admin()) WITH CHECK (public.is_bold_admin());

DROP POLICY IF EXISTS "Admins delete inquiries" ON public.inquiries;
CREATE POLICY "Admins delete inquiries" ON public.inquiries
  FOR DELETE USING (public.is_bold_admin());

-- media_assets: public reads; admins manage
DROP POLICY IF EXISTS "Public reads media_assets" ON public.media_assets;
CREATE POLICY "Public reads media_assets" ON public.media_assets
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Admins manage media_assets" ON public.media_assets;
CREATE POLICY "Admins manage media_assets" ON public.media_assets
  FOR ALL USING (public.is_bold_admin()) WITH CHECK (public.is_bold_admin());

-- analytics_counters: admins read; only owner can reset/delete (increments use RPC)
DROP POLICY IF EXISTS "Admins read analytics" ON public.analytics_counters;
CREATE POLICY "Admins read analytics" ON public.analytics_counters
  FOR SELECT USING (public.is_bold_admin());

DROP POLICY IF EXISTS "Owner resets analytics" ON public.analytics_counters;
CREATE POLICY "Owner resets analytics" ON public.analytics_counters
  FOR DELETE USING (public.is_bold_owner());

-- activity_logs: admins read and append; owner can clear
DROP POLICY IF EXISTS "Admins read activity_logs" ON public.activity_logs;
CREATE POLICY "Admins read activity_logs" ON public.activity_logs
  FOR SELECT USING (public.is_bold_admin());

DROP POLICY IF EXISTS "Admins append activity_logs" ON public.activity_logs;
CREATE POLICY "Admins append activity_logs" ON public.activity_logs
  FOR INSERT WITH CHECK (public.is_bold_admin());

DROP POLICY IF EXISTS "Owner clears activity_logs" ON public.activity_logs;
CREATE POLICY "Owner clears activity_logs" ON public.activity_logs
  FOR DELETE USING (public.is_bold_owner());

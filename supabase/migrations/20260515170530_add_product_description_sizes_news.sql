-- Migration: Add description, sizes to products; add slider_interval, news_items to site_settings
-- Timestamp: 20260515170530

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS sizes TEXT DEFAULT '';

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS slider_interval INTEGER DEFAULT 5,
  ADD COLUMN IF NOT EXISTS news_items TEXT DEFAULT '[]';

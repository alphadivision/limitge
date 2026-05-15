-- Limit.Ge: Products and Site Settings tables (v2 - ensure tables exist)
-- Public read access, open write (admin panel uses password-based auth, not Supabase auth)

CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  price NUMERIC NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT '₾',
  discount_percent INTEGER NOT NULL DEFAULT 0,
  sale_ends_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days'),
  stock_count INTEGER NOT NULL DEFAULT 0,
  order_link TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  brand_name TEXT NOT NULL DEFAULT 'Limit.Ge',
  tagline TEXT NOT NULL DEFAULT 'Limited Drops',
  admin_password TEXT NOT NULL DEFAULT 'admin123',
  accent_color TEXT NOT NULL DEFAULT '#C8A96E',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_is_active ON public.products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_sort_order ON public.products(sort_order);

-- Enable RLS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Public read access for all visitors
DROP POLICY IF EXISTS "public_read_products" ON public.products;
CREATE POLICY "public_read_products" ON public.products
  FOR SELECT TO public USING (true);

-- Open write access (admin panel handles its own password auth)
DROP POLICY IF EXISTS "open_write_products" ON public.products;
CREATE POLICY "open_write_products" ON public.products
  FOR ALL TO public USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "public_read_site_settings" ON public.site_settings;
CREATE POLICY "public_read_site_settings" ON public.site_settings
  FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "open_write_site_settings" ON public.site_settings;
CREATE POLICY "open_write_site_settings" ON public.site_settings
  FOR ALL TO public USING (true) WITH CHECK (true);

-- Seed default site settings row (id=1 is the singleton)
INSERT INTO public.site_settings (id, brand_name, tagline, admin_password, accent_color)
VALUES (1, 'Limit.Ge', 'Limited Drops', 'admin123', '#C8A96E')
ON CONFLICT (id) DO NOTHING;

-- Seed default products
DO $$
BEGIN
  INSERT INTO public.products (id, title, image_url, price, currency, discount_percent, sale_ends_at, stock_count, order_link, is_active, sort_order)
  VALUES
    ('1', 'Phantom Sneaker — Black Edition', 'https://img.rocket.new/generatedImages/rocket_gen_img_174d415e0-1772409188908.png', 189, '₾', 20, NOW() + INTERVAL '7 days', 4, 'https://t.me/limitge', true, 1),
    ('2', 'Obsidian Chronograph Watch', 'https://images.unsplash.com/photo-1716835797425-89c502f20931', 340, '₾', 15, NOW() + INTERVAL '3 days', 2, 'https://t.me/limitge', true, 2),
    ('3', 'Midnight Leather Jacket', 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop', 520, '₾', 25, NOW() + INTERVAL '5 days', 6, 'https://t.me/limitge', true, 3),
    ('4', 'Aurora Silk Dress', 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=800&auto=format&fit=crop', 275, '₾', 10, NOW() + INTERVAL '10 days', 8, 'https://t.me/limitge', true, 4),
    ('5', 'Titan Carbon Backpack', 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop', 210, '₾', 18, NOW() + INTERVAL '2 days', 3, 'https://t.me/limitge', true, 5)
  ON CONFLICT (id) DO NOTHING;
END $$;

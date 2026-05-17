'use client';

import { createClient } from '@/lib/supabase/client';
import { Product, SiteSettings, NewsItem } from '@/app/components/adminData';

// ─── Type helpers ────────────────────────────────────────────────────────────

interface DbProduct {
  id: string;
  title: string;
  image_url: string;
  price: number;
  currency: string;
  discount_percent: number;
  sale_ends_at: string;
  stock_count: number;
  order_link: string;
  is_active: boolean;
  sort_order: number;
  description?: string;
  sizes?: string;
}

interface DbSettings {
  id: number;
  brand_name: string;
  tagline: string;
  admin_password: string;
  accent_color: string;
  slider_interval?: number;
  news_items?: string; // JSON string of NewsItem[]
}

function dbToProduct(row: DbProduct): Product {
  return {
    id: row.id,
    title: row.title,
    imageUrl: row.image_url,
    price: row.price,
    currency: row.currency,
    discountPercent: row.discount_percent,
    saleEndsAt: row.sale_ends_at,
    stockCount: row.stock_count,
    orderLink: row.order_link,
    isActive: row.is_active,
    description: row.description ?? '',
    sizes: row.sizes ?? '',
  };
}

function productToDb(
  p: Product,
  sortOrder: number
): Omit<DbProduct, 'sort_order'> & { sort_order: number } {
  return {
    id: p.id,
    title: p.title,
    image_url: p.imageUrl,
    price: p.price,
    currency: p.currency,
    discount_percent: p.discountPercent,
    sale_ends_at: p.saleEndsAt,
    stock_count: p.stockCount,
    order_link: p.orderLink,
    is_active: p.isActive,
    sort_order: sortOrder,
    description: p.description ?? '',
    sizes: p.sizes ?? '',
  };
}

function dbToSettings(row: DbSettings): SiteSettings {
  let newsItems: NewsItem[] = [];
  if (row.news_items) {
    try {
      newsItems = JSON.parse(row.news_items);
    } catch {}
  }
  return {
    brandName: row.brand_name,
    tagline: row.tagline,
    adminPassword: row.admin_password,
    accentColor: row.accent_color,
    sliderInterval: row.slider_interval ?? 5,
    newsItems,
  };
}

// ─── Products ────────────────────────────────────────────────────────────────

export async function fetchProducts(): Promise<Product[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('sort_order', { ascending: true });

  if (error) {
    console.error('fetchProducts error:', error.message, 'code:', error.code);
    const isSchemaError =
      error.message?.toLowerCase().includes('schema cache') ||
      error.message?.toLowerCase().includes('does not exist') ||
      error.message?.toLowerCase().includes('could not find') ||
      error.code === 'PGRST116' ||
      error.code === 'PGRST204' ||
      error.code === '42P01';
    if (isSchemaError) {
      return getDefaultProducts();
    }
    return [];
  }
  return (data as DbProduct[]).map(dbToProduct);
}

export async function saveProducts(products: Product[]): Promise<void> {
  const supabase = createClient();

  const rows = products.map((p, i) => productToDb(p, i + 1));
  const { error: upsertError } = await supabase.from('products').upsert(rows, { onConflict: 'id' });

  if (upsertError) {
    console.error('saveProducts upsert error:', upsertError.message);
    throw new Error(upsertError.message);
  }

  const currentIds = products.map((p) => p.id);
  if (currentIds.length > 0) {
    const { error: deleteError } = await supabase
      .from('products')
      .delete()
      .not('id', 'in', `(${currentIds.map((id) => `"${id}"`).join(',')})`);

    if (deleteError) {
      console.error('saveProducts delete error:', deleteError.message);
    }
  } else {
    await supabase.from('products').delete().neq('id', '');
  }
}

// ─── Site Settings ───────────────────────────────────────────────────────────

export async function fetchSettings(): Promise<SiteSettings | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  if (error) {
    console.error('fetchSettings error:', error.message, 'code:', error.code);
    const isSchemaError =
      error.message?.toLowerCase().includes('schema cache') ||
      error.message?.toLowerCase().includes('does not exist') ||
      error.message?.toLowerCase().includes('could not find') ||
      error.code === 'PGRST116' ||
      error.code === 'PGRST204' ||
      error.code === '42P01';
    if (isSchemaError) {
      return getDefaultSettings();
    }
    return null;
  }
  if (!data) return null;
  return dbToSettings(data as DbSettings);
}

export async function saveSettings(settings: SiteSettings): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from('site_settings').upsert(
    {
      id: 1,
      brand_name: settings.brandName,
      tagline: settings.tagline,
      admin_password: settings.adminPassword,
      accent_color: settings.accentColor,
      slider_interval: settings.sliderInterval ?? 5,
      news_items: JSON.stringify(settings.newsItems ?? []),
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );

  if (error) {
    console.error('saveSettings error:', error.message);
    throw new Error(error.message);
  }
}

function getDefaultProducts(): Product[] {
  return [
    {
      id: '1',
      title: 'Phantom Sneaker — Black Edition',
      imageUrl: 'https://img.rocket.new/generatedImages/rocket_gen_img_174d415e0-1772409188908.png',
      price: 189,
      currency: '₾',
      discountPercent: 20,
      saleEndsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      stockCount: 4,
      orderLink: 'https://t.me/limitge',
      isActive: true,
      description: '',
      sizes: '',
    },
    {
      id: '2',
      title: 'Obsidian Chronograph Watch',
      imageUrl: 'https://images.unsplash.com/photo-1716835797425-89c502f20931',
      price: 340,
      currency: '₾',
      discountPercent: 15,
      saleEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      stockCount: 2,
      orderLink: 'https://t.me/limitge',
      isActive: true,
      description: '',
      sizes: '',
    },
    {
      id: '3',
      title: 'Midnight Leather Jacket',
      imageUrl:
        'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop',
      price: 520,
      currency: '₾',
      discountPercent: 25,
      saleEndsAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      stockCount: 6,
      orderLink: 'https://t.me/limitge',
      isActive: true,
      description: '',
      sizes: '',
    },
    {
      id: '4',
      title: 'Aurora Silk Dress',
      imageUrl:
        'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=800&auto=format&fit=crop',
      price: 275,
      currency: '₾',
      discountPercent: 10,
      saleEndsAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
      stockCount: 8,
      orderLink: 'https://t.me/limitge',
      isActive: true,
      description: '',
      sizes: '',
    },
    {
      id: '5',
      title: 'Titan Carbon Backpack',
      imageUrl:
        'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop',
      price: 210,
      currency: '₾',
      discountPercent: 18,
      saleEndsAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      stockCount: 3,
      orderLink: 'https://t.me/limitge',
      isActive: true,
      description: '',
      sizes: '',
    },
  ];
}

function getDefaultSettings(): SiteSettings {
  return {
    brandName: 'Limit.Ge',
    tagline: 'Limited Drops',
    adminPassword: 'admin123',
    accentColor: '#C8A96E',
    sliderInterval: 5,
    newsItems: [
      { id: 'n1', text: '🔥 New drop every Friday — follow us on Telegram!' },
      { id: 'n2', text: '✨ Free delivery on orders over ₾200' },
      { id: 'n3', text: '⚡ Flash sale: extra 10% off with code LIMIT10' },
      { id: 'n4', text: '🎁 Gift wrapping available on all orders' },
      { id: 'n5', text: '📦 Same-day dispatch for orders before 2PM' },
    ],
  };
}

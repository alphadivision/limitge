export interface Product {
  id: string;
  title: string;
  imageUrl: string;
  price: number;
  currency: string;
  discountPercent: number;
  saleEndsAt: string; // ISO date string
  stockCount: number;
  orderLink: string;
  isActive: boolean;
  description?: string;
  sizes?: string; // comma-separated e.g. "6,7,8,9,10,11,12"
}

export interface NewsItem {
  id: string;
  text: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  adminPassword: string;
  accentColor: string;
  sliderInterval?: number; // seconds
  newsItems?: NewsItem[];
}

export const defaultProducts: Product[] = [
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

export const defaultSettings: SiteSettings = {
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

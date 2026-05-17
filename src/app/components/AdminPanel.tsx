'use client';

import React, { useState, useRef, useCallback } from 'react';
import { Product, SiteSettings, NewsItem, defaultProducts } from './adminData';

interface Props {
  products: Product[];
  settings: SiteSettings;
  onSaveProducts: (products: Product[]) => void;
  onSaveSettings: (settings: SiteSettings) => void;
  onClose: () => void;
  onLogout: () => void;
}

type Tab = 'products' | 'settings';

function generateId() {
  return Math.random().toString(36).slice(2, 10);
}

export default function AdminPanel({
  products,
  settings,
  onSaveProducts,
  onSaveSettings,
  onClose,
  onLogout,
}: Props) {
  const [tab, setTab] = useState<Tab>('products');
  const [localProducts, setLocalProducts] = useState<Product[]>(products);
  const [localSettings, setLocalSettings] = useState<SiteSettings>(settings);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const handleSave = () => {
    onSaveProducts(localProducts);
    onSaveSettings(localSettings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReset = () => {
    if (confirm('Reset all products to defaults?')) {
      setLocalProducts(defaultProducts);
    }
  };

  const updateProduct = useCallback(
    (id: string, field: keyof Product, value: string | number | boolean) => {
      setLocalProducts((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
    },
    []
  );

  const addProduct = () => {
    const newProduct: Product = {
      id: generateId(),
      title: 'New Product',
      imageUrl:
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop',
      price: 100,
      currency: '₾',
      discountPercent: 10,
      saleEndsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      stockCount: 5,
      orderLink: 'https://t.me/limitge',
      isActive: true,
      description: '',
      sizes: '',
    };
    setLocalProducts((prev) => [...prev, newProduct]);
    setEditingId(newProduct.id);
  };

  const deleteProduct = (id: string) => {
    setLocalProducts((prev) => prev.filter((p) => p.id !== id));
    if (editingId === id) setEditingId(null);
  };

  const handleImageUpload = (id: string, file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (result) updateProduct(id, 'imageUrl', result);
    };
    reader.readAsDataURL(file);
  };

  const editingProduct = localProducts.find((p) => p.id === editingId);

  return (
    <div className="fixed inset-0 z-50 flex items-stretch md:items-center justify-center bg-black/80 backdrop-blur-md p-0 md:p-6">
      <div className="animate-modal-in glass-card w-full md:max-w-3xl md:rounded-2xl overflow-hidden flex flex-col max-h-full md:max-h-[90vh]">
        {/* Admin header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/50 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-primary"
              >
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
              </svg>
            </div>
            <h2 className="font-display text-lg text-foreground">Admin Panel</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onLogout}
              className="text-xs text-muted-foreground hover:text-red-400 transition-colors px-3 py-1.5 rounded-lg hover:bg-red-400/10"
            >
              Logout
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border/50 flex-shrink-0">
          {(['products', 'settings'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-3 text-sm font-medium capitalize transition-colors ${
                tab === t
                  ? 'text-primary border-b-2 border-primary bg-primary/5'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {tab === 'products' && (
            <div className="flex flex-col md:flex-row h-full">
              {/* Product list */}
              <div className="md:w-48 border-b md:border-b-0 md:border-r border-border/50 p-3 flex flex-col gap-2 flex-shrink-0">
                <div className="flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-x-visible pb-1 md:pb-0">
                  {localProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-1 flex-shrink-0 md:flex-shrink"
                    >
                      <button
                        onClick={() => setEditingId(p.id)}
                        className={`flex-1 text-left px-3 py-2 rounded-lg text-xs transition-all truncate max-w-[90px] md:max-w-full ${
                          editingId === p.id
                            ? 'bg-primary/15 border border-primary/30 text-primary'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                        }`}
                      >
                        <span
                          className={`inline-block w-1.5 h-1.5 rounded-full mr-2 ${p.isActive ? 'bg-green-400' : 'bg-border'}`}
                        />
                        {p.title.length > 14 ? p.title.slice(0, 14) + '…' : p.title}
                      </button>
                      <button
                        onClick={() => deleteProduct(p.id)}
                        title="Remove product"
                        className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded text-muted-foreground hover:text-red-400 hover:bg-red-400/10 transition-colors"
                      >
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  onClick={addProduct}
                  className="mt-auto flex items-center gap-2 text-xs text-primary hover:text-accent transition-colors py-2 px-3 rounded-lg hover:bg-primary/10"
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  Add Product
                </button>
              </div>

              {/* Product editor */}
              <div className="flex-1 p-5 overflow-y-auto">
                {editingProduct ? (
                  <ProductEditor
                    product={editingProduct}
                    onUpdate={updateProduct}
                    onDelete={() => deleteProduct(editingProduct.id)}
                    onImageUpload={(file) => handleImageUpload(editingProduct.id, file)}
                    fileInputRef={(el) => {
                      fileInputRefs.current[editingProduct.id] = el;
                    }}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full gap-3 text-center py-12">
                    <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        className="text-muted-foreground"
                      >
                        <rect x="2" y="3" width="20" height="14" rx="2" />
                        <line x1="8" y1="21" x2="16" y2="21" />
                        <line x1="12" y1="17" x2="12" y2="21" />
                      </svg>
                    </div>
                    <p className="text-muted-foreground text-sm">Select a product to edit</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <div className="p-6 space-y-5">
              <SettingsEditor settings={localSettings} onChange={setLocalSettings} />
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-border/50 flex-shrink-0 gap-3">
          <button
            onClick={handleReset}
            className="text-xs text-muted-foreground hover:text-red-400 transition-colors"
          >
            Reset Defaults
          </button>
          <button
            onClick={handleSave}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all ${
              saved
                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                : 'bg-primary text-primary-foreground hover:bg-accent'
            }`}
          >
            {saved ? (
              <>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                Saved!
              </>
            ) : (
              'Save Changes'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Product Editor ──────────────────────────────────────────────────────────
function ProductEditor({
  product,
  onUpdate,
  onDelete,
  onImageUpload,
  fileInputRef,
}: {
  product: Product;
  onUpdate: (id: string, field: keyof Product, value: string | number | boolean) => void;
  onDelete: () => void;
  onImageUpload: (file: File) => void;
  fileInputRef: (el: HTMLInputElement | null) => void;
}) {
  const fileRef = useRef<HTMLInputElement | null>(null);

  const update = (field: keyof Product, value: string | number | boolean) => {
    onUpdate(product.id, field, value);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onImageUpload(file);
  };

  const daysLeft = Math.max(
    0,
    Math.floor((new Date(product.saleEndsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  );

  const setDaysFromNow = (days: number) => {
    const d = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    update('saleEndsAt', d.toISOString());
  };

  const SIZE_OPTIONS = ['6', '7', '8', '9', '10', '11', '12'];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-display text-base text-foreground">Edit Product</h3>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <span className="text-xs text-muted-foreground">Active</span>
            <div
              onClick={() => update('isActive', !product.isActive)}
              className={`w-9 h-5 rounded-full transition-colors cursor-pointer relative ${product.isActive ? 'bg-primary' : 'bg-border'}`}
            >
              <div
                className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${product.isActive ? 'translate-x-4' : 'translate-x-0'}`}
              />
            </div>
          </label>
          <button
            onClick={onDelete}
            className="text-xs text-red-400/70 hover:text-red-400 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Image */}
      <div>
        <label className="block text-xs text-muted-foreground mb-1.5">Product Image</label>
        <div
          className="relative rounded-xl overflow-hidden cursor-pointer group h-36 bg-muted border border-border hover:border-primary/40 transition-colors"
          onClick={() => fileRef.current?.click()}
        >
          {product.imageUrl && (
            <img
              src={product.imageUrl}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-white"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <span className="text-white text-sm">Upload Image</span>
          </div>
        </div>
        <input
          ref={(el) => {
            fileRef.current = el;
            fileInputRef(el);
          }}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
        <div className="mt-1.5">
          <input
            type="url"
            value={product.imageUrl}
            onChange={(e) => update('imageUrl', e.target.value)}
            placeholder="Or paste image URL"
            className="w-full bg-input border border-border rounded-lg px-3 py-2 text-xs text-foreground placeholder-muted-foreground outline-none focus:border-primary/60 transition-colors"
          />
        </div>
      </div>

      {/* Title */}
      <AdminField label="Product Title">
        <input
          type="text"
          value={product.title}
          onChange={(e) => update('title', e.target.value)}
          className="admin-input"
          placeholder="Product name"
        />
      </AdminField>

      {/* Description */}
      <AdminField label="Description (shown in image modal)">
        <textarea
          value={product.description ?? ''}
          onChange={(e) => update('description', e.target.value)}
          className="admin-input resize-none"
          rows={3}
          placeholder="Short product description visible when image is clicked…"
        />
      </AdminField>

      {/* Sizes */}
      <AdminField label="Available Sizes">
        <div className="flex flex-wrap gap-2 mb-2">
          {SIZE_OPTIONS.map((s) => {
            const currentSizes = (product.sizes ?? '')
              .split(',')
              .map((x) => x.trim())
              .filter(Boolean);
            const isSelected = currentSizes.includes(s);
            return (
              <button
                key={s}
                type="button"
                onClick={() => {
                  const updated = isSelected
                    ? currentSizes.filter((x) => x !== s)
                    : [...currentSizes, s];
                  update('sizes', updated.join(','));
                }}
                className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
                  isSelected
                    ? 'bg-primary/20 border-primary/60 text-primary'
                    : 'bg-muted border-border text-muted-foreground hover:border-primary/40 hover:text-foreground'
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
        <input
          type="text"
          value={product.sizes ?? ''}
          onChange={(e) => update('sizes', e.target.value)}
          className="admin-input"
          placeholder="Or type custom sizes: 6,7,8,9,10,11,12"
        />
        <p className="text-muted-foreground text-xs mt-1">
          Click sizes above or type comma-separated values
        </p>
      </AdminField>

      {/* Price & Currency */}
      <div className="grid grid-cols-2 gap-3">
        <AdminField label="Price">
          <input
            type="number"
            min={0}
            value={product.price}
            onChange={(e) => update('price', parseFloat(e.target.value) || 0)}
            className="admin-input"
          />
        </AdminField>
        <AdminField label="Currency">
          <select
            value={product.currency}
            onChange={(e) => update('currency', e.target.value)}
            className="admin-input"
          >
            <option value="₾">₾ GEL</option>
            <option value="$">$ USD</option>
            <option value="€">€ EUR</option>
          </select>
        </AdminField>
      </div>

      {/* Discount & Stock */}
      <div className="grid grid-cols-2 gap-3">
        <AdminField label={`Discount: ${product.discountPercent}%`}>
          <input
            type="range"
            min={0}
            max={80}
            value={product.discountPercent}
            onChange={(e) => update('discountPercent', parseInt(e.target.value))}
            className="w-full mt-1"
          />
        </AdminField>
        <AdminField label="Stock Count">
          <input
            type="number"
            min={0}
            value={product.stockCount}
            onChange={(e) => update('stockCount', parseInt(e.target.value) || 0)}
            className="admin-input"
          />
        </AdminField>
      </div>

      {/* Sale ends */}
      <AdminField label={`Sale Ends In: ~${daysLeft} day${daysLeft !== 1 ? 's' : ''}`}>
        <div className="flex gap-2">
          {[1, 3, 7, 14, 30].map((d) => (
            <button
              key={d}
              onClick={() => setDaysFromNow(d)}
              className="flex-1 py-1.5 text-xs rounded-lg bg-muted border border-border text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors"
            >
              {d}d
            </button>
          ))}
        </div>
        <input
          type="datetime-local"
          value={product.saleEndsAt.slice(0, 16)}
          onChange={(e) => update('saleEndsAt', new Date(e.target.value).toISOString())}
          className="admin-input mt-2"
        />
      </AdminField>

      {/* Order link */}
      <AdminField label="Order / Chat Link">
        <input
          type="url"
          value={product.orderLink}
          onChange={(e) => update('orderLink', e.target.value)}
          className="admin-input"
          placeholder="https://t.me/... or https://wa.me/..."
        />
        <div className="flex gap-2 mt-1.5">
          {[
            { label: 'Telegram', prefix: 'https://t.me/' },
            { label: 'WhatsApp', prefix: 'https://wa.me/' },
            { label: 'Messenger', prefix: 'https://m.me/' },
          ].map(({ label, prefix }) => (
            <button
              key={label}
              onClick={() => update('orderLink', prefix)}
              className="text-xs px-2 py-1 rounded bg-muted text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      </AdminField>
    </div>
  );
}

// ─── Settings Editor ─────────────────────────────────────────────────────────
function SettingsEditor({
  settings,
  onChange,
}: {
  settings: SiteSettings;
  onChange: (s: SiteSettings) => void;
}) {
  const update = (field: keyof SiteSettings, value: string | number) => {
    onChange({ ...settings, [field]: value });
  };

  const newsItems: NewsItem[] = settings.newsItems ?? [];

  const addNews = () => {
    const newItem: NewsItem = { id: Math.random().toString(36).slice(2, 10), text: '' };
    onChange({ ...settings, newsItems: [...newsItems, newItem] });
  };

  const updateNews = (id: string, text: string) => {
    onChange({
      ...settings,
      newsItems: newsItems.map((n) => (n.id === id ? { ...n, text } : n)),
    });
  };

  const deleteNews = (id: string) => {
    onChange({ ...settings, newsItems: newsItems.filter((n) => n.id !== id) });
  };

  return (
    <>
      <AdminField label="Brand Name">
        <input
          type="text"
          value={settings.brandName}
          onChange={(e) => update('brandName', e.target.value)}
          className="admin-input"
          placeholder="Limit.Ge"
        />
      </AdminField>
      <AdminField label="Tagline">
        <input
          type="text"
          value={settings.tagline}
          onChange={(e) => update('tagline', e.target.value)}
          className="admin-input"
          placeholder="Limited Drops"
        />
      </AdminField>

      {/* Slider auto-transition time */}
      <AdminField label={`Slider Auto-Transition: ${settings.sliderInterval ?? 5}s`}>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={2}
            max={30}
            step={1}
            value={settings.sliderInterval ?? 5}
            onChange={(e) => update('sliderInterval', parseInt(e.target.value))}
            className="flex-1"
          />
          <div className="flex items-center gap-1">
            <input
              type="number"
              min={2}
              max={30}
              value={settings.sliderInterval ?? 5}
              onChange={(e) => {
                const v = Math.min(30, Math.max(2, parseInt(e.target.value) || 2));
                update('sliderInterval', v);
              }}
              className="admin-input w-16 text-center"
            />
            <span className="text-xs text-muted-foreground">sec</span>
          </div>
        </div>
        <p className="text-muted-foreground text-xs mt-1">
          How many seconds each slide plays before auto-advancing (2–30s)
        </p>
      </AdminField>

      {/* News items */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs text-muted-foreground font-medium">News / Ticker Items</label>
        </div>
        <div className="space-y-2">
          {newsItems.map((item, idx) => (
            <div key={item.id} className="flex items-start gap-2">
              <span className="text-xs text-muted-foreground mt-2.5 w-5 flex-shrink-0 text-right">
                {idx + 1}.
              </span>
              <input
                type="text"
                value={item.text}
                onChange={(e) => updateNews(item.id, e.target.value)}
                className="admin-input flex-1"
                placeholder="News text…"
              />
              <button
                onClick={() => deleteNews(item.id)}
                className="mt-1.5 w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-lg text-red-400/60 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                aria-label="Delete news item"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      </div>

      <AdminField label="Admin Password">
        <input
          type="password"
          value={settings.adminPassword}
          onChange={(e) => update('adminPassword', e.target.value)}
          className="admin-input"
          placeholder="New password"
          autoComplete="new-password"
        />
        <p className="text-muted-foreground text-xs mt-1">Default: admin123</p>
      </AdminField>
      <div className="glass-card-light rounded-xl p-4 border border-primary/20">
        <p className="text-primary text-sm font-semibold mb-2">Admin Access Tip</p>
        <p className="text-muted-foreground text-xs leading-relaxed">
          Click the <strong className="text-foreground">logo 5 times</strong> rapidly to open the
          admin login. After login, click the logo 5 times again to reopen the panel.
        </p>
      </div>
    </>
  );
}

// ─── Helper Components ───────────────────────────────────────────────────────
function AdminField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs text-muted-foreground mb-1.5 font-medium">{label}</label>
      {children}
    </div>
  );
}

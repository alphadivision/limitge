'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import AppLogo from '@/components/ui/AppLogo';
import ProductCarousel from './ProductCarousel';
import AdminPanel from './AdminPanel';
import { defaultProducts, defaultSettings, SiteSettings, Product } from './adminData';
import {
  fetchProducts,
  fetchSettings,
  saveProducts,
  saveSettings,
} from '@/lib/services/limitgeService';

const ADMIN_SESSION_KEY = 'limitge_admin_session';

export default function LimitGeLanding() {
  const [products, setProducts] = useState<Product[]>(defaultProducts);
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showPwaModal, setShowPwaModal] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<Event | null>(null);

  const logoClickCount = useRef(0);
  const logoClickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Capture PWA install prompt
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Load from Supabase on mount
  useEffect(() => {
    let cancelled = false;
    async function loadData() {
      try {
        const [remoteProducts, remoteSettings] = await Promise.all([
          fetchProducts(),
          fetchSettings(),
        ]);
        if (cancelled) return;
        if (remoteProducts && remoteProducts.length > 0) setProducts(remoteProducts);
        if (remoteSettings) setSettings(remoteSettings);
      } catch (err) {
        console.error('Failed to load from Supabase, using defaults:', err);
      }
      if (!cancelled) setMounted(true);
    }

    // Check admin session from localStorage
    try {
      const adminSession = localStorage.getItem(ADMIN_SESSION_KEY);
      if (adminSession === 'true') setIsLoggedIn(true);
    } catch {}

    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  // Real-time subscription for live updates
  useEffect(() => {
    if (!mounted) return;
    // Dynamically import to avoid SSR issues
    import('@/lib/supabase/client').then(({ createClient }) => {
      const supabase = createClient();

      const channel = supabase
        .channel('limitge_realtime')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, async () => {
          const updated = await fetchProducts();
          if (updated && updated.length > 0) setProducts(updated);
        })
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'site_settings' },
          async () => {
            const updated = await fetchSettings();
            if (updated) setSettings(updated);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    });
  }, [mounted]);

  const handleLogoClick = useCallback(() => {
    logoClickCount.current += 1;
    if (logoClickTimer.current) clearTimeout(logoClickTimer.current);
    logoClickTimer.current = setTimeout(() => {
      logoClickCount.current = 0;
    }, 2000);

    if (logoClickCount.current >= 5) {
      logoClickCount.current = 0;
      if (isLoggedIn) {
        setIsAdminOpen(true);
      } else {
        setShowLoginModal(true);
      }
    }
  }, [isLoggedIn]);

  const handleLogin = useCallback(
    (password: string) => {
      const adminPass = settings.adminPassword || 'admin123';
      if (password === adminPass) {
        setIsLoggedIn(true);
        try {
          localStorage.setItem(ADMIN_SESSION_KEY, 'true');
        } catch {}
        setShowLoginModal(false);
        setIsAdminOpen(true);
        return true;
      }
      return false;
    },
    [settings.adminPassword]
  );

  const handleLogout = useCallback(() => {
    setIsLoggedIn(false);
    try {
      localStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {}
    setIsAdminOpen(false);
  }, []);

  const handleSaveProducts = useCallback(async (updated: Product[]) => {
    setProducts(updated);
    setSaving(true);
    try {
      await saveProducts(updated);
    } catch (err) {
      console.error('Failed to save products:', err);
    } finally {
      setSaving(false);
    }
  }, []);

  const handleSaveSettings = useCallback(async (updated: SiteSettings) => {
    setSettings(updated);
    setSaving(true);
    try {
      await saveSettings(updated);
    } catch (err) {
      console.error('Failed to save settings:', err);
    } finally {
      setSaving(false);
    }
  }, []);

  const handleDownloadApp = useCallback(async () => {
    if (deferredPrompt) {
      // Native PWA install prompt available
      const promptEvent = deferredPrompt as BeforeInstallPromptEvent;
      promptEvent.prompt();
      await promptEvent.userChoice;
      setDeferredPrompt(null);
    } else {
      // Show manual instructions modal
      setShowPwaModal(true);
    }
  }, [deferredPrompt]);

  if (!mounted) {
    return (
      <div className="fixed inset-0 bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin-360" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col relative">
      {/* Ambient background layers */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div
          className="absolute blob-gold animate-glow-pulse"
          style={{ width: '50vw', height: '50vh', top: '-10vh', left: '-10vw' }}
        />
        <div
          className="absolute blob-warm animate-glow-pulse"
          style={{
            width: '40vw',
            height: '40vh',
            bottom: '-5vh',
            right: '-5vw',
            animationDelay: '2s',
          }}
        />
        <div className="absolute inset-0 noise-overlay opacity-40" />
        {/* Subtle grid */}
        <svg
          className="absolute inset-0 w-full h-full opacity-5"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path
                d="M 60 0 L 0 0 0 60"
                fill="none"
                stroke="rgba(200,169,110,0.4)"
                strokeWidth="0.5"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
        {/* Floating particles */}
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="particle"
            style={
              {
                left: `${10 + i * 11}%`,
                bottom: `${5 + (i % 3) * 8}%`,
                '--duration': `${3 + i * 0.7}s`,
                '--delay': `${i * 0.4}s`,
                opacity: 0.3 + (i % 3) * 0.15,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Header */}
      <header className="relative z-20 flex items-center justify-between px-4 md:px-10 py-4 flex-shrink-0">
        <button
          onClick={handleLogoClick}
          className="flex items-center gap-2 sm:gap-3 cursor-pointer group select-none"
          aria-label="Limit.Ge home"
        >
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-primary/20 blur-md group-hover:bg-primary/30 transition-all duration-500" />
            <AppLogo
              size={36}
              className="relative z-10 transition-transform duration-300 group-hover:scale-105"
            />
          </div>
          <div className="flex flex-col leading-none">
            <span
              className="font-display font-semibold text-lg tracking-tight text-gold-gradient"
              style={{
                backgroundImage:
                  'linear-gradient(135deg, var(--primary) 0%, var(--accent) 50%, #fff8e8 70%, var(--primary) 100%)',
                backgroundSize: '200% auto',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
              }}
            >
              {settings.brandName || 'Limit.Ge'}
            </span>
            <span className="text-muted-foreground text-xs tracking-widest uppercase font-sans">
              {settings.tagline || 'Limited Drops'}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2 sm:gap-4">
          {/* Download App — mobile/tablet only (hidden on md+) */}
          <button
            onClick={handleDownloadApp}
            className="md:hidden flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-primary/60 bg-primary/10 text-primary text-xs font-semibold tracking-wide hover:bg-primary/20 active:scale-95 transition-all duration-200"
            aria-label="Download App"
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              className="flex-shrink-0"
            >
              <path d="M12 2v13m0 0l-4-4m4 4l4-4" />
              <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
            </svg>
            Download App
          </button>

          <div className="hidden md:flex items-center gap-1 px-3 py-1.5 glass-card-light rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="text-xs text-muted-foreground tracking-wider">Live Drops</span>
          </div>
          {saving && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 glass-card-light rounded-full">
              <div className="w-3 h-3 border border-primary border-t-transparent rounded-full animate-spin" />
              <span className="text-xs text-primary/70">Saving…</span>
            </div>
          )}
          {isLoggedIn && (
            <button
              onClick={() => setIsAdminOpen(true)}
              className="text-xs text-primary/70 hover:text-primary transition-colors px-3 py-1.5 glass-card-light rounded-full"
            >
              Admin
            </button>
          )}
        </div>
      </header>

      {/* Main carousel area — scrollable, grows with content */}
      <main className="relative z-10 flex-1 px-4 md:px-8 py-4 pb-safe flex flex-col items-center justify-start md:justify-center">
        <ProductCarousel products={products} sliderInterval={settings.sliderInterval ?? 5} />
      </main>

      {/* Footer */}
      <footer className="relative z-20 flex-shrink-0 flex items-center justify-center px-6 py-3 border-t border-border/30 pb-safe">
        <p className="text-muted-foreground text-xs tracking-wider">
          © 2026 {settings.brandName || 'Limit.Ge'} · All rights reserved
        </p>
      </footer>

      {/* Login Modal */}
      {showLoginModal && (
        <LoginModal onLogin={handleLogin} onClose={() => setShowLoginModal(false)} />
      )}

      {/* Admin Panel */}
      {isAdminOpen && isLoggedIn && (
        <AdminPanel
          products={products}
          settings={settings}
          onSaveProducts={handleSaveProducts}
          onSaveSettings={handleSaveSettings}
          onClose={() => setIsAdminOpen(false)}
          onLogout={handleLogout}
        />
      )}

      {/* PWA Install Instructions Modal */}
      {showPwaModal && <PwaModal onClose={() => setShowPwaModal(false)} />}
    </div>
  );
}

// ─── PWA Install Modal ───────────────────────────────────────────────────────
function PwaModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="animate-modal-in glass-card rounded-2xl p-6 w-full max-w-sm mx-auto glow-border">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-primary"
              >
                <path d="M12 2v13m0 0l-4-4m4 4l4-4" />
                <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
              </svg>
            </div>
            <h2 className="font-display text-base text-foreground">Add to Home Screen</h2>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full glass-card-light flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Close"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* iPhone Safari */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-primary flex-shrink-0"
            >
              <rect x="5" y="2" width="14" height="20" rx="2" />
              <circle cx="12" cy="18" r="1" />
            </svg>
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">
              iPhone · Safari
            </span>
          </div>
          <ol className="space-y-1.5 pl-1">
            {[
              'Open this page in Safari',
              'Tap the Share button (□↑) at the bottom',
              'Scroll down and tap "Add to Home Screen"',
              'Tap "Add" to confirm',
            ].map((step, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                <span className="flex-shrink-0 w-4 h-4 rounded-full bg-primary/20 text-primary text-[10px] font-bold flex items-center justify-center mt-0.5">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="border-t border-border/30 my-4" />

        {/* Android Chrome */}
        <div className="mb-5">
          <div className="flex items-center gap-2 mb-2">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-primary flex-shrink-0"
            >
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="12" r="4" />
              <line x1="12" y1="2" x2="12" y2="8" />
              <line x1="12" y1="16" x2="12" y2="22" />
              <line x1="2" y1="12" x2="8" y2="12" />
              <line x1="16" y1="12" x2="22" y2="12" />
            </svg>
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">
              Android · Chrome
            </span>
          </div>
          <ol className="space-y-1.5 pl-1">
            {[
              'Open this page in Chrome',
              'Tap the menu ⋮ (three dots) at the top right',
              'Tap "Add to Home screen" or "Install app"',
              'Tap "Add" to confirm',
            ].map((step, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                <span className="flex-shrink-0 w-4 h-4 rounded-full bg-primary/20 text-primary text-[10px] font-bold flex items-center justify-center mt-0.5">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-accent transition-colors"
        >
          Got it
        </button>
      </div>
    </div>
  );
}

// ─── Login Modal ────────────────────────────────────────────────────────────
function LoginModal({
  onLogin,
  onClose,
}: {
  onLogin: (password: string) => boolean;
  onClose: () => void;
}) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [shaking, setShaking] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onLogin(password);
    if (!ok) {
      setError(true);
      setShaking(true);
      setTimeout(() => setShaking(false), 500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div
        className={`animate-modal-in glass-card rounded-2xl p-8 w-full max-w-sm mx-4 glow-border ${shaking ? 'animate-[shake_0.4s_ease]' : ''}`}
      >
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center mx-auto mb-4">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-primary"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <h2 className="font-display text-xl text-foreground mb-1">Admin Access</h2>
          <p className="text-muted-foreground text-sm">Enter your admin password</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(false);
            }}
            placeholder="Password"
            autoFocus
            className={`w-full bg-input border rounded-xl px-4 py-3 text-foreground placeholder-muted-foreground outline-none transition-colors ${
              error
                ? 'border-red-500/60 focus:border-red-500'
                : 'border-border focus:border-primary/60'
            }`}
          />
          {error && (
            <p className="text-red-400 text-xs text-center">Incorrect password. Try again.</p>
          )}
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-accent transition-colors"
          >
            Enter Admin Panel
          </button>
        </form>
        <button
          onClick={onClose}
          className="mt-4 w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

// Type augmentation for BeforeInstallPromptEvent
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

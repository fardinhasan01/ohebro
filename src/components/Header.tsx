import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronRight,
  LockKeyhole,
  Menu,
  Moon,
  Search,
  ShoppingCart,
  Sun,
  X,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useTheme } from '@/context/ThemeContext';
import { useThrottledScroll } from '@/hooks/useThrottledScroll';
import { useIsMobile } from '@/hooks/use-mobile';

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Categories', to: '/categories' },
  { label: 'Featured', to: '/shop?featured=true' },
];

const searchHints = [
  'wireless earbuds',
  'smart watch',
  'camera',
  'phone accessories',
  'gaming',
  'new arrivals',
];

const Header: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { cart } = useCart();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useIsMobile();
  const scrolled = useThrottledScroll(16, !isMobile);

  const cartCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);

  const activePath = useMemo(() => location.pathname + location.search, [location.pathname, location.search]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  const isActive = (to: string) => {
    if (to === '/') return location.pathname === '/';
    if (to.includes('?')) return activePath === to;
    return location.pathname.startsWith(to);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 overflow-x-clip transition-all duration-500 ${
          scrolled
            ? 'border-b border-white/50 bg-white/75 shadow-[0_12px_40px_rgba(15,23,42,0.1)] backdrop-blur-2xl'
            : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="OheBRO"
              className="h-11 w-11 rounded-2xl object-cover shadow-[0_18px_30px_rgba(15,23,42,0.18)]"
            />
            <div className="hidden sm:block">
              <p className="text-[10px] font-black uppercase tracking-[0.35em] text-slate-500">
                Premium Storefront
              </p>
              <h1 className="text-lg font-black tracking-tight text-slate-950">OheBRO</h1>
            </div>
          </Link>

          <nav className="hidden items-center gap-2 rounded-full border border-white/70 bg-white/80 p-1.5 shadow-sm backdrop-blur-md lg:flex">
            {navItems.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300 ${
                    active
                      ? 'bg-slate-950 text-white shadow-lg'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative hidden md:block">
              <AnimatePresence>
                {searchOpen ? (
                  <motion.form
                    key="desktop-search"
                    initial={{ width: 0, opacity: 0, y: -4 }}
                    animate={{ width: 300, opacity: 1, y: 0 }}
                    exit={{ width: 0, opacity: 0, y: -4 }}
                    transition={{ duration: 0.25 }}
                    onSubmit={handleSearch}
                    className="relative overflow-hidden"
                  >
                    <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search products..."
                      className="premium-input pl-11 pr-4"
                      autoFocus
                    />
                    {searchQuery.trim() && (
                      <div className="absolute left-0 top-full mt-3 w-full rounded-[24px] border border-white/70 bg-white/90 p-3 shadow-[0_24px_60px_rgba(15,23,42,0.12)] backdrop-blur-xl">
                        <p className="px-2 pb-2 text-[10px] font-black uppercase tracking-[0.28em] text-slate-500">
                          Suggestions
                        </p>
                        <div className="space-y-1">
                          {searchHints
                            .filter((hint) => hint.includes(searchQuery.toLowerCase()))
                            .slice(0, 5)
                            .map((hint) => (
                              <button
                                key={hint}
                                type="button"
                                onClick={() => {
                                  setSearchQuery(hint);
                                  navigate(`/shop?q=${encodeURIComponent(hint)}`);
                                  setSearchOpen(false);
                                }}
                                className="flex w-full items-center justify-between rounded-2xl px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100"
                              >
                                <span className="capitalize">{hint}</span>
                                <ChevronRight className="h-4 w-4 text-slate-400" />
                              </button>
                            ))}
                        </div>
                      </div>
                    )}
                  </motion.form>
                ) : null}
              </AnimatePresence>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setSearchOpen((prev) => !prev)}
              className="h-11 w-11 rounded-full border border-white/70 bg-white/80 text-slate-700 shadow-sm backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white"
              aria-label="Search"
            >
              <Search className="h-4.5 w-4.5" />
            </Button>

            <Link to="/cart" className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="h-11 w-11 rounded-full border border-white/70 bg-white/80 text-slate-700 shadow-sm backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white"
                aria-label="Cart"
              >
                <ShoppingCart className="h-4.5 w-4.5" />
              </Button>
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-premium-500 px-1 text-[10px] font-black text-white shadow-lg">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </Link>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="hidden h-11 w-11 rounded-full border border-white/70 bg-white/80 text-slate-700 shadow-sm backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white sm:inline-flex"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </Button>

            <Link
              to="/admin/login"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/70 bg-white/80 px-3 text-[9px] font-black uppercase tracking-[0.24em] text-slate-700 shadow-sm backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white sm:h-10 sm:px-3.5 sm:text-[10px]"
              aria-label="Open admin panel"
              title="Open admin panel"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-premium-500/15 text-premium-600 sm:h-7 sm:w-7">
                <LockKeyhole className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              </span>
              <span className="hidden sm:inline">Admin</span>
            </Link>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(true)}
              className="h-11 w-11 rounded-full border border-white/70 bg-white/80 text-slate-700 shadow-sm backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-0 z-[999] overflow-y-auto bg-slate-950/75 p-3 backdrop-blur-xl lg:hidden sm:p-4"
          >
            <div className="mx-auto flex min-h-[calc(100dvh-1.5rem)] max-w-md flex-col rounded-[32px] border border-white/10 bg-slate-950/95 p-4 text-white shadow-[0_24px_80px_rgba(0,0,0,0.45)] sm:p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.35em] text-white/40">
                    Menu
                  </p>
                  <h2 className="text-2xl font-black tracking-tight">OheBRO</h2>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setMobileMenuOpen(false)}
                  className="h-11 w-11 rounded-full border border-white/10 bg-white/5 text-white"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <form onSubmit={handleSearch} className="relative mt-6">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="h-12 rounded-full border-white/10 bg-white/5 pl-11 text-white placeholder:text-white/30"
                />
              </form>

              <nav className="mt-8 space-y-2">
                {navItems.map((item) => {
                  const active = isActive(item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between rounded-[24px] border px-4 py-4 text-sm font-semibold transition-all touch-manipulation ${
                        active
                          ? 'border-emerald-400/40 bg-emerald-400/10 text-white'
                          : 'border-white/10 bg-white/5 text-white/80 hover:bg-white/10'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronRight className="h-4 w-4 text-white/40" />
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-auto flex flex-col gap-3 border-t border-white/10 pt-5 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-3 font-semibold"
                >
                  {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                  {theme === 'dark' ? 'Light mode' : 'Dark mode'}
                </button>
                <span className="font-medium">Premium shopping</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Header;

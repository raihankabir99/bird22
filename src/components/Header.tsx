import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { BRAND_LOGO_URL, USER_AVATAR_URL } from '../data/storeData';
import { t } from '../i18n/translations';
import { PageRoute } from '../types';
import { SafeImage } from './SafeImage';

export const Header: React.FC = () => {
  const {
    currentRoute,
    lang,
    toggleLang,
    navigateTo,
    globalSearchQuery,
    setGlobalSearchQuery,
    wishlistIds,
    cartCount,
    cartSubtotal,
  } = useStore();

  const dict = t[lang];
  const [localSearch, setLocalSearch] = useState(globalSearchQuery);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const NAV_ITEMS: Array<{ path: PageRoute; label: string }> = [
    { path: 'home', label: dict.nav.home },
    { path: 'rare-birds', label: dict.nav.rareBirds },
    { path: 'food-and-nutrition', label: dict.nav.food },
    { path: 'cages-and-accessories', label: dict.nav.cages },
    { path: 'special-offers', label: dict.nav.offers },
    { path: 'avian-care-and-dna', label: dict.nav.care },
    { path: 'al-hofuf-branch', label: dict.nav.hofuf },
    { path: 'contact-us', label: dict.nav.contact },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateTo('catalog', { search: localSearch, category: 'all' });
    setMobileMenuOpen(false);
  };

  const handleQuickTag = (query: string) => {
    setLocalSearch(query);
    setGlobalSearchQuery(query);
    navigateTo('catalog', { search: query, category: 'all' });
  };

  const isNavActive = (path: PageRoute) => {
    if (currentRoute === path) return true;
    return false;
  };

  return (
    <header className="fixed top-0 w-full z-50 bg-surface/95 backdrop-blur-md shadow-[0_2px_16px_rgba(0,53,39,0.06)]">
      {/* Tier 1: Top Announcement & Utility Bar */}
      <div className="bg-primary text-on-primary py-1.5 px-4 md:px-margin">
        <div className="max-w-7xl mx-auto flex items-center justify-between font-label-md text-label-md gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <span className="flex items-center gap-1.5 text-secondary-fixed font-medium truncate">
              <span className="material-symbols-outlined text-base shrink-0">verified</span>
              <span className="truncate">{dict.topBar.announcement}</span>
            </span>
          </div>
          <div className="hidden lg:flex items-center gap-4 shrink-0">
            <a
              className="flex items-center gap-1 hover:text-secondary-fixed transition-colors text-on-primary"
              href="https://wa.me/966501234567"
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
            >
              <span className="material-symbols-outlined text-sm">chat</span>
              <span>{dict.topBar.phone}</span>
            </a>
            <span className="opacity-40">|</span>
            <button
              type="button"
              onClick={() => navigateTo('al-hofuf-branch')}
              className="flex items-center gap-1 text-on-primary hover:text-secondary-fixed transition-colors"
            >
              <span className="material-symbols-outlined text-sm">location_on</span>
              <span>{dict.topBar.location}</span>
            </button>
            <span className="opacity-40">|</span>
            <span className="font-medium text-secondary-fixed">{dict.topBar.currency}</span>
            <span className="opacity-40">|</span>
            <button
              className="hover:text-secondary-fixed transition-colors font-semibold text-on-primary px-2 py-0.5 rounded bg-primary-container/60"
              type="button"
              onClick={toggleLang}
            >
              {dict.topBar.switchLang}
            </button>
          </div>
        </div>
      </div>

      {/* Tier 2: Brand, Search, User Profile, Cart & Admin Switch */}
      <div className="bg-surface-container-lowest px-4 md:px-margin py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 md:gap-6">
          {/* Brand Identity */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="flex items-center gap-3 shrink-0 text-start group"
          >
            <SafeImage
              src={BRAND_LOGO_URL}
              alt="Bird Lovers Luxury Emblem Logo"
              className="h-11 md:h-12 w-11 md:w-12 rounded-xl object-contain"
              fallbackIcon="flutter_dash"
            />
            <div className="flex flex-col">
              <span className="font-headline-sm text-lg md:text-headline-sm text-primary tracking-tight group-hover:text-tertiary transition-colors">
                {lang === 'ar' ? 'هواة الببغاء' : 'Bird Lovers'}{' '}
                <span className="font-label-md text-label-md text-secondary font-semibold">
                  {lang === 'ar' ? 'BIRD LOVERS' : 'ATELIER PRIVÉ'}
                </span>
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant hidden sm:block">
                {dict.tagline}
              </span>
            </div>
          </button>

          {/* Center Search Console */}
          <div className="flex-1 max-w-xl mx-4 hidden md:block">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <input
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                className={`w-full bg-surface-container-low text-on-surface font-body-sm text-body-sm py-2.5 ${
                  lang === 'ar' ? 'pr-11 pl-20' : 'pl-11 pr-20'
                } rounded-full outline-none focus:ring-1 focus:ring-secondary focus:bg-surface-container-lowest transition-all placeholder:text-outline`}
                placeholder={dict.search.placeholder}
                type="text"
              />
              <span
                className={`material-symbols-outlined absolute ${
                  lang === 'ar' ? 'right-3.5' : 'left-3.5'
                } text-on-surface-variant pointer-events-none`}
              >
                search
              </span>
              <button
                type="submit"
                className={`absolute ${
                  lang === 'ar' ? 'left-1.5' : 'right-1.5'
                } px-3.5 py-1 rounded-full bg-primary text-on-primary font-label-sm text-label-sm hover:bg-tertiary transition-colors`}
              >
                {dict.search.button}
              </button>
            </form>
            <div className="flex items-center gap-2 mt-1.5 px-2">
              <span className="font-label-sm text-label-sm text-outline shrink-0">
                {dict.search.quickTagsTitle}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {dict.search.tags.map((tag) => (
                  <button
                    key={tag.label}
                    onClick={() => handleQuickTag(tag.query)}
                    className="font-label-sm text-label-sm px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant hover:bg-secondary-fixed hover:text-on-secondary-fixed transition-colors"
                    type="button"
                  >
                    {tag.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex items-center gap-2 md:gap-4 shrink-0">
            {/* Wishlist */}
            <button
              aria-label={dict.actions.wishlist}
              onClick={() => navigateTo('wishlist')}
              className={`relative p-2 rounded-full transition-colors ${
                currentRoute === 'wishlist'
                  ? 'bg-secondary-fixed text-on-secondary-fixed'
                  : 'text-on-surface-variant hover:bg-surface-container hover:text-primary'
              }`}
              type="button"
            >
              <span
                className={`material-symbols-outlined text-2xl ${
                  currentRoute === 'wishlist' ? 'material-symbols-filled' : ''
                }`}
              >
                favorite
              </span>
              {wishlistIds.length > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-secondary text-on-secondary font-label-sm text-label-sm w-4 h-4 rounded-full flex items-center justify-center font-bold tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            {/* Cart Button */}
            <button
              onClick={() => navigateTo('cart')}
              className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl transition-colors text-start ${
                currentRoute === 'cart'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container hover:bg-surface-container-high'
              }`}
              type="button"
            >
              <div className={`relative ${currentRoute === 'cart' ? 'text-secondary-fixed' : 'text-primary'}`}>
                <span className="material-symbols-outlined text-2xl">shopping_bag</span>
                <span className="absolute -top-1.5 -right-1.5 bg-secondary text-on-secondary font-label-sm text-label-sm w-4 h-4 rounded-full flex items-center justify-center font-bold tabular-nums">
                  {cartCount}
                </span>
              </div>
              <div className="hidden sm:flex flex-col">
                <span
                  className={`font-label-sm text-label-sm ${
                    currentRoute === 'cart' ? 'text-primary-fixed' : 'text-on-surface-variant'
                  }`}
                >
                  {dict.actions.cart}
                </span>
                <span
                  className={`font-label-md text-label-md font-bold tabular-nums ${
                    currentRoute === 'cart' ? 'text-surface-bright' : 'text-primary'
                  }`}
                >
                  {cartSubtotal.toLocaleString('en-US')} {lang === 'ar' ? 'ر.س' : 'SAR'}
                </span>
              </div>
            </button>

            {/* Admin Ops Portal Button */}
            <button
              type="button"
              onClick={() => navigateTo('admin')}
              title={dict.actions.adminOps}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-container-low hover:bg-primary hover:text-on-primary text-primary font-label-sm text-label-sm font-bold transition-colors border border-outline-variant/40"
            >
              <span className="material-symbols-outlined text-base text-secondary">
                admin_panel_settings
              </span>
              <span className="hidden lg:inline">{dict.actions.adminOps}</span>
            </button>

            {/* Mobile menu button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menu"
              className="md:hidden p-2 rounded-lg bg-surface-container text-primary"
            >
              <span className="material-symbols-outlined">{mobileMenuOpen ? 'close' : 'menu'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tier 3: Main Navigation Strip */}
      <div className="bg-surface border-t border-b border-surface-container-high px-4 md:px-margin">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <nav className="flex items-center gap-1 overflow-x-auto py-1.5 no-scrollbar" aria-label="Main Navigation">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.path);
              return (
                <button
                  key={item.path}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => navigateTo(item.path)}
                  className={`px-3.5 py-2 rounded-t transition-colors whitespace-nowrap font-label-lg text-label-lg ${
                    active
                      ? 'text-primary font-bold border-b-2 border-secondary bg-surface-container-low'
                      : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-low'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => navigateTo('catalog', { category: 'all' })}
              className={`px-3.5 py-2 rounded-t transition-colors whitespace-nowrap font-label-lg text-label-lg ${
                currentRoute === 'catalog'
                  ? 'text-primary font-bold border-b-2 border-secondary bg-surface-container-low'
                  : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-low'
              }`}
            >
              {dict.nav.catalog}
            </button>
          </nav>
        </div>
      </div>

      {/* Mobile Search & Quick Actions Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-surface-container-lowest border-b border-surface-container-high p-4 space-y-3 shadow-lg">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <input
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full bg-surface-container-low text-on-surface font-body-sm text-body-sm py-2.5 px-10 rounded-lg outline-none"
              placeholder={dict.search.placeholder}
              type="text"
            />
            <span className="material-symbols-outlined absolute right-3 text-on-surface-variant">
              search
            </span>
          </form>
          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                toggleLang();
                setMobileMenuOpen(false);
              }}
              className="px-3 py-2 rounded-lg bg-surface-container text-primary text-label-md font-bold"
            >
              {dict.topBar.switchLang}
            </button>
            <button
              type="button"
              onClick={() => {
                navigateTo('admin');
                setMobileMenuOpen(false);
              }}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-on-primary text-label-md font-bold"
            >
              <span className="material-symbols-outlined text-base">admin_panel_settings</span>
              <span>{dict.actions.adminOps}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

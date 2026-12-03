import React, { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { BRAND_LOGO_URL, WHATSAPP_URL } from '../data/storeData';
import { t } from '../i18n/translations';
import { PageRoute } from '../types';
import { SafeImage } from './SafeImage';
import { WhatsAppIcon } from './WhatsAppIcon';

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

  useEffect(() => {
    setLocalSearch(globalSearchQuery);
  }, [globalSearchQuery]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentRoute]);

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

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    navigateTo('catalog', { search: localSearch, category: 'all' });
    setMobileMenuOpen(false);
  };

  const handleQuickTag = (query: string) => {
    setLocalSearch(query);
    setGlobalSearchQuery(query);
    navigateTo('catalog', { search: query, category: 'all' });
    setMobileMenuOpen(false);
  };

  const switchTo = (next: 'ar' | 'en') => {
    if (lang !== next) toggleLang();
  };

  const LanguageSwitch: React.FC = () => (
    <div
      className="flex items-center rounded-full bg-primary-container/70 p-0.5"
      role="group"
      aria-label={lang === 'ar' ? 'اختيار اللغة' : 'Language switch'}
    >
      <button
        type="button"
        onClick={() => switchTo('ar')}
        aria-pressed={lang === 'ar'}
        className={`px-2.5 py-1 rounded-full font-label-sm text-label-sm font-bold transition-colors ${
          lang === 'ar'
            ? 'bg-secondary-fixed text-on-secondary-fixed'
            : 'text-on-primary/80 hover:text-secondary-fixed'
        }`}
      >
        العربية
      </button>
      <button
        type="button"
        onClick={() => switchTo('en')}
        aria-pressed={lang === 'en'}
        className={`px-2.5 py-1 rounded-full font-label-sm text-label-sm font-bold transition-colors ${
          lang === 'en'
            ? 'bg-secondary-fixed text-on-secondary-fixed'
            : 'text-on-primary/80 hover:text-secondary-fixed'
        }`}
      >
        EN
      </button>
    </div>
  );

  return (
    <header className="fixed top-0 w-full z-50 bg-surface/95 backdrop-blur-md shadow-[0_2px_16px_rgba(0,53,39,0.06)]">
      {/* Tier 1: announcement + utility */}
      <div className="bg-primary text-on-primary py-1.5 px-4 md:px-margin">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 font-label-md text-label-md">
          <span className="flex items-center gap-1.5 text-secondary-fixed font-medium min-w-0">
            <span className="material-symbols-outlined text-base shrink-0">verified</span>
            <span className="truncate">{dict.topBar.announcement}</span>
          </span>
          <div className="hidden lg:flex items-center gap-4 shrink-0">
            <a
              className="flex items-center gap-1 hover:text-secondary-fixed transition-colors text-on-primary"
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
            >
              <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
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
            <LanguageSwitch />
          </div>
        </div>
      </div>

      {/* Tier 2: brand, search, actions */}
      <div className="bg-surface-container-lowest px-4 md:px-margin py-2">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 md:gap-5">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2.5 shrink-0 text-start group"
          >
            <SafeImage
              src={BRAND_LOGO_URL}
              alt="PetNestle Luxury Emblem Logo"
              className="h-10 w-10 md:h-11 md:w-11 rounded-xl object-contain"
              fallbackIcon="flutter_dash"
              loading="eager"
              fetchPriority="high"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-headline-sm text-base md:text-lg text-primary tracking-tight group-hover:text-tertiary transition-colors whitespace-nowrap">
                PetNestle
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant hidden lg:block">
                {dict.tagline}
              </span>
            </div>
          </button>

          <div className="flex-1 max-w-lg hidden md:block">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <input
                value={localSearch}
                onChange={(event) => setLocalSearch(event.target.value)}
                className="w-full bg-surface-container-low text-on-surface font-body-sm text-body-sm py-2.5 ps-10 pe-20 rounded-full outline-none focus:ring-1 focus:ring-secondary focus:bg-surface-container-lowest transition-all placeholder:text-outline"
                placeholder={dict.search.placeholder}
                aria-label={dict.search.placeholder}
                type="search"
              />
              <span className="material-symbols-outlined absolute start-3 text-on-surface-variant pointer-events-none">
                search
              </span>
              <button
                type="submit"
                className="absolute end-1.5 px-3.5 py-1 rounded-full bg-primary text-on-primary font-label-sm text-label-sm hover:bg-tertiary transition-colors"
              >
                {dict.search.button}
              </button>
            </form>
            <div className="hidden xl:flex items-center gap-2 mt-1.5 px-2 overflow-x-auto no-scrollbar">
              <span className="font-label-sm text-label-sm text-outline shrink-0">
                {dict.search.quickTagsTitle}
              </span>
              {dict.search.tags.map((tag) => (
                <button
                  key={tag.label}
                  onClick={() => handleQuickTag(tag.query)}
                  className="font-label-sm text-label-sm px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant hover:bg-secondary-fixed hover:text-on-secondary-fixed transition-colors whitespace-nowrap"
                  type="button"
                >
                  {tag.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5 md:gap-3 shrink-0">
            <button
              aria-label={dict.actions.wishlist}
              onClick={() => navigateTo('wishlist')}
              className={`relative p-2.5 rounded-full transition-colors ${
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
                <span className="absolute top-0 end-0 bg-secondary text-on-secondary font-label-sm text-label-sm min-w-4 h-4 px-1 rounded-full flex items-center justify-center font-bold tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            <button
              onClick={() => navigateTo('cart')}
              aria-label={dict.actions.cart}
              className={`flex items-center gap-2.5 px-2.5 md:px-3.5 py-1.5 md:py-2 rounded-xl transition-colors text-start ${
                currentRoute === 'cart'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container hover:bg-surface-container-high'
              }`}
              type="button"
            >
              <div className={`relative ${currentRoute === 'cart' ? 'text-secondary-fixed' : 'text-primary'}`}>
                <span className="material-symbols-outlined text-2xl">shopping_bag</span>
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -end-1.5 bg-secondary text-on-secondary font-label-sm text-label-sm min-w-4 h-4 px-1 rounded-full flex items-center justify-center font-bold tabular-nums">
                    {cartCount}
                  </span>
                )}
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
                  className={`font-label-md text-label-md font-bold ${
                    currentRoute === 'cart' ? 'text-surface-bright' : 'text-primary'
                  } ${cartCount > 0 ? 'tabular-nums' : ''}`}
                >
                  {cartCount > 0
                    ? `${cartSubtotal.toLocaleString('en-US')} ${lang === 'ar' ? 'ر.س' : 'SAR'}`
                    : dict.actions.emptyCart}
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('admin')}
              title={dict.actions.adminOps}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-container-low hover:bg-primary hover:text-on-primary text-primary font-label-sm text-label-sm font-bold transition-colors border border-outline-variant/40"
            >
              <span className="material-symbols-outlined text-base text-secondary">admin_panel_settings</span>
              <span>{dict.actions.adminOps}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((value) => !value)}
              aria-label={mobileMenuOpen ? dict.actions.close : 'Menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden p-2.5 rounded-lg bg-surface-container text-primary"
            >
              <span className="material-symbols-outlined">{mobileMenuOpen ? 'close' : 'menu'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tier 3: category navigation (desktop / tablet) */}
      <div className="hidden md:block bg-surface border-t border-b border-surface-container-high px-4 md:px-margin">
        <div className="max-w-7xl mx-auto">
          <nav className="flex items-center gap-1 overflow-x-auto py-1.5 no-scrollbar" aria-label="Main Navigation">
            {NAV_ITEMS.map((item) => {
              const active = currentRoute === item.path;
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

      {/* Mobile menu: search, navigation, language, admin */}
      {mobileMenuOpen && (
                  <div className="lg:hidden bg-surface-container-lowest border-b border-surface-container-high p-4 space-y-4 shadow-lg max-h-[calc(100vh-6rem)] overflow-y-auto no-scrollbar">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <input
              value={localSearch}
              onChange={(event) => setLocalSearch(event.target.value)}
              className="w-full bg-surface-container-low text-on-surface font-body-sm text-body-sm py-2.5 px-10 rounded-lg outline-none"
              placeholder={dict.search.placeholder}
              aria-label={dict.search.placeholder}
              type="search"
            />
            <span className="material-symbols-outlined absolute start-3 text-on-surface-variant">search</span>
            <button
              type="submit"
              className="absolute end-1.5 px-3 py-1 rounded-md bg-primary text-on-primary font-label-sm text-label-sm"
            >
              {dict.search.button}
            </button>
          </form>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {dict.search.tags.map((tag) => (
              <button
                key={tag.label}
                type="button"
                onClick={() => handleQuickTag(tag.query)}
                className="font-label-sm text-label-sm px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant whitespace-nowrap"
              >
                {tag.label}
              </button>
            ))}
          </div>

          <nav className="grid grid-cols-2 gap-1.5" aria-label="Mobile Navigation">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => {
                  navigateTo(item.path);
                  setMobileMenuOpen(false);
                }}
                className={`px-3 py-2.5 rounded-xl text-start font-label-md text-label-md ${
                  currentRoute === item.path
                    ? 'bg-primary text-on-primary font-bold'
                    : 'bg-surface-container-low text-on-surface-variant'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                navigateTo('catalog', { category: 'all' });
                setMobileMenuOpen(false);
              }}
              className="px-3 py-2.5 rounded-xl text-start font-label-md text-label-md bg-surface-container-low text-on-surface-variant"
            >
              {dict.nav.catalog}
            </button>
            <button
              type="button"
              onClick={() => {
                navigateTo('admin');
                setMobileMenuOpen(false);
              }}
              className="px-3 py-2.5 rounded-xl text-start font-label-md text-label-md bg-surface-container-low text-on-surface-variant"
            >
              {dict.actions.adminOps}
            </button>
          </nav>

          <div className="flex items-center justify-between gap-3 pt-1 border-t border-surface-container-high">
            <span className="font-label-sm text-label-sm text-on-surface-variant">
              {lang === 'ar' ? 'لغة العرض' : 'Display language'}
            </span>
            <LanguageSwitch />
          </div>
        </div>
      )}
    </header>
  );
};

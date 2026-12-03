import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CatalogFiltersPanel } from '../components/catalog/CatalogFiltersPanel';
import { ProductCard } from '../components/catalog/ProductCard';
import { useStore } from '../context/StoreContext';
import { useCatalogFilters } from '../hooks/useCatalogFilters';
import { t } from '../i18n/translations';
import { PAGE_SIZE, countActiveFilters, matchesCategory } from '../lib/catalog';
import { ItemCategory } from '../types';

type CategoryPillId = ItemCategory | 'all' | 'special-offers';

export const CatalogPage: React.FC = () => {
  const {
    lang,
    catalog,
    navigateTo,
    addToCart,
    toggleWishlist,
    wishlistIds,
  } = useStore();
  const dict = t[lang];

  const {
    filters,
    results,
    paginated,
    totalPages,
    page,
    setPage,
    patch,
    toggleArray,
    reset,
    sortBy,
    setSortBy,
    viewMode,
    setViewMode,
    availableCount,
    reservedCount,
  } = useCatalogFilters();

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const resultsTopRef = useRef<HTMLDivElement>(null);
  const sortMenuRef = useRef<HTMLDivElement>(null);

  const sortOptions: Array<{ value: typeof sortBy; label: string }> = [
    { value: 'featured', label: dict.catalog.sortFeatured },
    { value: 'price-desc', label: dict.catalog.sortPriceDesc },
    { value: 'price-asc', label: dict.catalog.sortPriceAsc },
    { value: 'newest', label: dict.catalog.sortNewest },
  ];

  const CATEGORY_PILLS: Array<{ id: CategoryPillId; label: string }> = [
    { id: 'all', label: lang === 'ar' ? 'الكل' : 'All' },
    { id: 'parrots', label: lang === 'ar' ? 'الببغاوات النادرة' : 'Rare Parrots' },
    { id: 'food', label: lang === 'ar' ? 'الأطعمة والمكملات' : 'Food & Nutrition' },
    { id: 'cages', label: lang === 'ar' ? 'الأقفاص والمطارات' : 'Cages & Gear' },
    { id: 'toys', label: lang === 'ar' ? 'ألعاب وتدريب' : 'Training Toys' },
    { id: 'incubators', label: lang === 'ar' ? 'حضانات وتفريخ' : 'Incubators' },
    { id: 'care', label: lang === 'ar' ? 'الفيتامينات والرعاية' : 'Vitamins & Care' },
    { id: 'special-offers', label: lang === 'ar' ? 'العروض الخاصة' : 'Special Offers' },
  ];

  const categoryCounts = useMemo(() => {
    const counts: Partial<Record<CategoryPillId, number>> = {};
    CATEGORY_PILLS.forEach((pill) => {
      counts[pill.id] = catalog.filter((item) => matchesCategory(item, pill.id)).length;
    });
    return counts;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catalog, lang]);

  useEffect(() => {
    if (!filtersOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFiltersOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [filtersOpen]);

  useEffect(() => {
    if (!sortOpen) return;
    const handlePointer = (event: MouseEvent) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(event.target as Node)) {
        setSortOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSortOpen(false);
    };
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [sortOpen]);

  const pageHeading = (() => {
    switch (filters.category) {
      case 'parrots':
        return lang === 'ar' ? 'قسم الطيور النادرة والببغاوات المتكلمة' : 'Rare & Talking Parrots';
      case 'food':
        return lang === 'ar' ? 'أعلاف ومكملات التغذية الأوروبية' : 'European Feeds & Nutrition';
      case 'cages':
        return lang === 'ar' ? 'الأقفاص الإيطالية ومستلزمات الإيواء' : 'Italian Cages & Aviaries';
      case 'toys':
        return lang === 'ar' ? 'ألعاب التدريب والذكاء' : 'Training & Enrichment Toys';
      case 'incubators':
        return lang === 'ar' ? 'الحضانات ومعدات التفريخ' : 'Incubators & Breeding Equipment';
      case 'care':
        return lang === 'ar' ? 'الفيتامينات والعناية الصحية' : 'Vitamins & Health Care';
      case 'special-offers':
        return lang === 'ar' ? 'العروض الخاصة والباقات الموسمية' : 'Special Offers & Seasonal Bundles';
      default:
        return dict.catalog.title;
    }
  })();

  const from = results.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, results.length);
  const hasSearch = filters.query.trim().length > 0;

  const goToPage = (next: number) => {
    setPage(next);
    resultsTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const activeCount = countActiveFilters(filters);
  const filterPanelProps = {
    filters,
    lang,
    dict,
    activeCount,
    onPatch: patch,
    onToggleArray: toggleArray,
    onReset: reset,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-margin py-8 space-y-7">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 font-label-md text-label-md text-on-surface-variant">
        <button type="button" onClick={() => navigateTo('home')} className="hover:text-primary">
          {dict.nav.home}
        </button>
        <span className={`material-symbols-outlined text-sm ${lang === 'ar' ? 'rotate-180' : ''}`}>
          chevron_right
        </span>
        <span className="text-primary font-bold">{pageHeading}</span>
      </nav>

      {/* Header banner */}
      <div className="bg-primary text-on-primary rounded-3xl p-6 sm:p-8 space-y-5 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-tertiary text-secondary-fixed font-label-sm text-label-sm font-bold">
                {lang === 'ar' ? 'محمية ومعرض الهفوف • الأحساء' : 'Al-Hofuf Sanctuary & Showroom'}
              </span>
              <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-fixed font-label-sm text-label-sm font-bold tabular-nums">
                {dict.catalog.availableBadge(availableCount)}
              </span>
              {reservedCount > 0 && (
                <span className="px-3 py-1 rounded-full bg-surface-container-highest/15 text-surface-bright font-label-sm text-label-sm font-bold tabular-nums">
                  {dict.catalog.reservedBadge(reservedCount)}
                </span>
              )}
            </div>
            <h1 className="font-headline-lg text-headline-lg text-surface-bright">{pageHeading}</h1>
            <p className="font-body-sm text-body-sm text-primary-fixed-dim max-w-2xl leading-relaxed">
              {dict.catalog.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigateTo('avian-care-and-dna')}
            className="inline-flex items-center justify-center gap-2 bg-surface-container-lowest/10 hover:bg-surface-container-lowest/20 text-surface-bright px-4 py-3 rounded-xl font-label-md text-label-md font-semibold border border-primary-fixed/25 transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-secondary-fixed">verified</span>
            <span>{lang === 'ar' ? 'التحقق من وثائق الطير' : 'Verify Bird Documents'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-tertiary-container font-label-sm text-label-sm text-primary-fixed-dim">
          <span className="inline-flex items-center gap-1.5">
            <span className="material-symbols-outlined text-base text-secondary-fixed">store</span>
            {lang === 'ar' ? 'صالة عرض بالهفوف' : 'Al-Hofuf showroom'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="material-symbols-outlined text-base text-secondary-fixed">local_shipping</span>
            {lang === 'ar' ? 'استلام مباشر أو توصيل' : 'Pickup or delivery'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="material-symbols-outlined text-base text-secondary-fixed">folder_special</span>
            {lang === 'ar' ? 'اسأل عن وثائق كل طير' : 'Ask for each bird\u2019s documents'}
          </span>
        </div>
      </div>

      {/* Category pills with live counts */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar" role="group" aria-label={dict.catalog.filtersTitle}>
        {CATEGORY_PILLS.map((pill) => {
          const active = filters.category === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => patch({ category: pill.id })}
              aria-pressed={active}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl whitespace-nowrap font-label-md text-label-md font-bold transition-colors ${
                active
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'bg-surface-container-lowest text-on-surface-variant border border-outline-variant/30 hover:border-primary/40 hover:text-primary'
              }`}
            >
              <span>{pill.label}</span>
              <span
                className={`tabular-nums text-label-sm ${active ? 'text-primary-fixed' : 'text-outline'}`}
              >
                {categoryCounts[pill.id]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block lg:col-span-3 bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant/30 shadow-sm lg:sticky lg:top-40">
          <CatalogFiltersPanel {...filterPanelProps} />
        </aside>

        {/* Results */}
        <div className="lg:col-span-9 space-y-5 min-w-0" ref={resultsTopRef}>
          <div className="bg-surface-container-lowest rounded-2xl p-4 border border-outline-variant/25 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <p className="font-body-sm text-body-sm text-on-surface-variant tabular-nums">
                {dict.catalog.resultsRange(from, to, results.length)}
              </p>
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-bold shrink-0"
                aria-haspopup="dialog"
                aria-label={dict.catalog.filtersButton}
              >
                <span className="material-symbols-outlined text-base">tune</span>
                {lang === 'ar' ? 'الفلاتر' : 'Filters'}
                {activeCount > 0 && (
                  <span className="min-w-5 h-5 px-1 rounded-full bg-secondary text-on-secondary flex items-center justify-center text-[11px] tabular-nums">
                    {activeCount}
                  </span>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div ref={sortMenuRef} className="relative flex-1 sm:flex-none">
                <button
                  type="button"
                  onClick={() => setSortOpen((value) => !value)}
                  aria-haspopup="listbox"
                  aria-expanded={sortOpen}
                  aria-label={dict.catalog.sortLabel}
                  className="w-full sm:min-w-[220px] inline-flex items-center justify-between gap-2 bg-surface-container-low rounded-xl px-3 py-2.5 font-label-md text-label-md text-primary font-semibold border border-outline-variant/30 hover:border-primary/40 transition-colors"
                >
                  <span className="truncate">
                    {sortOptions.find((option) => option.value === sortBy)?.label}
                  </span>
                  <span className="material-symbols-outlined text-base shrink-0">
                    {sortOpen ? 'expand_less' : 'expand_more'}
                  </span>
                </button>
                {sortOpen && (
                  <ul
                    role="listbox"
                    aria-label={dict.catalog.sortLabel}
                    className="absolute z-30 mt-1 start-0 w-full sm:w-64 bg-surface-container-lowest border border-outline-variant/30 rounded-xl shadow-xl py-1"
                  >
                    {sortOptions.map((option) => {
                      const active = option.value === sortBy;
                      return (
                        <li key={option.value} role="option" aria-selected={active}>
                          <button
                            type="button"
                            onClick={() => {
                              setSortBy(option.value);
                              setSortOpen(false);
                            }}
                            className={`w-full text-start px-3.5 py-2.5 font-label-md text-label-md transition-colors ${
                              active
                                ? 'bg-primary/10 text-primary font-bold'
                                : 'text-on-surface-variant hover:bg-surface-container'
                            }`}
                          >
                            {option.label}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="flex items-center bg-surface-container rounded-xl p-1 ms-auto">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === 'grid' ? 'bg-primary text-on-primary' : 'text-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-lg">grid_view</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === 'list' ? 'bg-primary text-on-primary' : 'text-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-lg">view_list</span>
                </button>
              </div>
            </div>

            {hasSearch && (
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-surface-container-high font-label-sm text-label-sm">
                <span className="text-on-surface-variant truncate">
                  {dict.catalog.searchResultsFor(filters.query.trim())}
                </span>
                <button
                  type="button"
                  onClick={() => patch({ query: '' })}
                  className="text-secondary font-bold shrink-0 min-h-8"
                >
                  {dict.catalog.clearSearch}
                </button>
              </div>
            )}
          </div>

          {results.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-3xl p-10 sm:p-12 text-center border border-outline-variant/30 space-y-4">
              <span className="material-symbols-outlined text-5xl text-outline">search_off</span>
              <h3 className="font-headline-sm text-xl text-primary font-bold">{dict.catalog.noResults}</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant max-w-md mx-auto">
                {lang === 'ar'
                  ? 'يمكنك إعادة تعيين الفلاتر لعرض جميع الطيور النادرة والأقفاص والأعلاف المتوفرة في فرع الهفوف.'
                  : 'Reset the filters to view all rare birds, cages and supplies available in Al-Hofuf.'}
              </p>
              <button
                type="button"
                onClick={reset}
                className="bg-primary text-on-primary font-label-lg text-label-lg font-bold px-6 py-3 rounded-xl"
              >
                {dict.catalog.showAll}
              </button>
            </div>
          ) : (
            <div
              className={
                viewMode === 'grid'
                  ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6'
                  : 'space-y-4'
              }
            >
              {paginated.map((item) => (
                <ProductCard
                  key={item.id}
                  item={item}
                  lang={lang}
                  dict={dict}
                  viewMode={viewMode}
                  isWishlisted={wishlistIds.includes(item.id)}
                  onOpen={() => navigateTo('product-details', { productId: item.id })}
                  onAdd={() => addToCart(item.id, 1)}
                  onToggleWishlist={() => toggleWishlist(item.id)}
                />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <nav className="flex items-center justify-center gap-2 pt-4" aria-label="Pagination">
              <button
                type="button"
                onClick={() => goToPage(page - 1)}
                disabled={page === 1}
                aria-label={lang === 'ar' ? 'الصفحة السابقة' : 'Previous page'}
                className="w-10 h-10 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-primary flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:bg-surface-container"
              >
                <span className={`material-symbols-outlined ${lang === 'ar' ? 'rotate-180' : ''}`}>
                  chevron_right
                </span>
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => goToPage(pageNumber)}
                  aria-current={page === pageNumber ? 'page' : undefined}
                  className={`w-10 h-10 rounded-xl font-label-lg text-label-lg font-bold tabular-nums transition-colors ${
                    page === pageNumber
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'bg-surface-container-lowest text-primary border border-outline-variant/30 hover:bg-surface-container'
                  }`}
                >
                  {pageNumber}
                </button>
              ))}
              <button
                type="button"
                onClick={() => goToPage(page + 1)}
                disabled={page === totalPages}
                aria-label={lang === 'ar' ? 'الصفحة التالية' : 'Next page'}
                className="w-10 h-10 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-primary flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:bg-surface-container"
              >
                <span className={`material-symbols-outlined ${lang === 'ar' ? 'rotate-180' : ''}`}>
                  chevron_right
                </span>
              </button>
            </nav>
          )}

          {/* Quarantine assurance */}
          <div className="bg-primary text-on-primary rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-tertiary text-secondary-fixed flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-2xl">health_and_safety</span>
              </div>
              <div className="space-y-1">
                <h4 className="font-headline-sm text-base font-bold text-surface-bright">
                  {dict.catalog.quarantineTitle}
                </h4>
                <p className="font-body-sm text-body-sm text-primary-fixed-dim">{dict.catalog.quarantineDesc}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('avian-care-and-dna')}
              className="bg-secondary-container hover:bg-secondary text-on-secondary-fixed hover:text-on-secondary font-label-md text-label-md font-bold px-5 py-3 rounded-xl shrink-0 transition-colors"
            >
              {dict.catalog.verifyRing}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      {filtersOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setFiltersOpen(false)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-filters-title"
            className="absolute inset-y-0 start-0 w-[92%] max-w-sm bg-surface-container-lowest shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-surface-container-high">
              <h2 id="mobile-filters-title" className="font-headline-sm text-base text-primary font-bold">
                {dict.catalog.filtersTitle}
              </h2>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                aria-label={dict.catalog.closeFilters}
                className="p-2 rounded-lg bg-surface-container text-primary"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="px-5 py-5 overflow-y-auto flex-1 no-scrollbar">
              <CatalogFiltersPanel {...filterPanelProps} />
            </div>
            <div className="p-4 border-t border-surface-container-high grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={reset}
                className="py-3 rounded-xl bg-surface-container text-primary font-label-md text-label-md font-bold"
              >
                {dict.actions.reset}
              </button>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="py-3 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold tabular-nums"
              >
                {dict.catalog.applyFilters} ({results.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


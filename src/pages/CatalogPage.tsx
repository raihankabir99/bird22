import React, { useMemo, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';
import { ItemCategory } from '../types';

type SegmentFilter = 'all' | 'parrot' | 'supply';
type SortOption = 'featured' | 'price-desc' | 'price-asc' | 'newest';

export const CatalogPage: React.FC = () => {
  const {
    lang,
    catalog,
    catalogCategoryFilter,
    setCatalogCategoryFilter,
    globalSearchQuery,
    setGlobalSearchQuery,
    navigateTo,
    addToCart,
    toggleWishlist,
    wishlistIds,
  } = useStore();

  const dict = t[lang];

  const CATEGORY_PILLS: Array<{ id: ItemCategory | 'all' | 'special-offers'; label: string }> = [
    { id: 'all', label: lang === 'ar' ? 'الكل' : 'All' },
    { id: 'parrots', label: lang === 'ar' ? 'الببغاوات النادرة' : 'Rare Parrots' },
    { id: 'food', label: lang === 'ar' ? 'الأطعمة والمكملات' : 'Food & Nutrition' },
    { id: 'cages', label: lang === 'ar' ? 'الأقفاص والمطارات' : 'Cages & Gear' },
    { id: 'toys', label: lang === 'ar' ? 'ألعاب وتدريب' : 'Training Toys' },
    { id: 'incubators', label: lang === 'ar' ? 'حضانات وتفريخ' : 'Incubators' },
    { id: 'care', label: lang === 'ar' ? 'الفيتامينات والرعاية' : 'Vitamins & Care' },
    { id: 'special-offers', label: lang === 'ar' ? 'العروض الخاصة %' : 'Special Offers %' },
  ];

  const [segmentFilter, setSegmentFilter] = useState<SegmentFilter>('all');
  const [selectedSpecies, setSelectedSpecies] = useState<string[]>([]);
  const [selectedTaming, setSelectedTaming] = useState<string>('');
  const [onlyDna, setOnlyDna] = useState(false);
  const [onlyRing, setOnlyRing] = useState(false);
  const [onlyVet, setOnlyVet] = useState(false);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(25000);
  const [onlyHofufPickup, setOnlyHofufPickup] = useState(false);
  const [onlyVipShipping, setOnlyVipShipping] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 9;

  const toggleSelection = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, value: string) => {
    setCurrentPage(1);
    setList((prev) => (prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]));
  };

  const resetAllFilters = () => {
    setCatalogCategoryFilter('all');
    setGlobalSearchQuery('');
    setSegmentFilter('all');
    setSelectedSpecies([]);
    setSelectedTaming('');
    setOnlyDna(false);
    setOnlyRing(false);
    setOnlyVet(false);
    setSelectedBrands([]);
    setMaxPrice(25000);
    setOnlyHofufPickup(false);
    setOnlyVipShipping(false);
    setCurrentPage(1);
  };

  const filteredItems = useMemo(() => {
    const query = globalSearchQuery.trim().toLowerCase();

    const list = catalog.filter((item) => {
      if (catalogCategoryFilter === 'special-offers') {
        if (!item.isSpecialOffer && !item.originalPrice) return false;
      } else if (catalogCategoryFilter !== 'all') {
        if (item.category !== catalogCategoryFilter) return false;
      }

      if (segmentFilter !== 'all' && item.segment !== segmentFilter) return false;

      if (query) {
        const haystack = [
          item.title,
          item.titleEn,
          item.subtitle,
          item.description,
          item.code,
          item.ringNumber || '',
          item.brand || '',
          ...item.tags,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      if (selectedSpecies.length > 0) {
        if (!item.speciesGroup || !selectedSpecies.includes(item.speciesGroup)) return false;
      }

      if (selectedTaming && item.tamingLevel !== selectedTaming) return false;

      if (onlyDna && !item.dnaCertified) return false;
      if (onlyRing && !item.ringCertified) return false;
      if (onlyVet && !item.vetChecked) return false;

      if (selectedBrands.length > 0) {
        if (!item.brand || !selectedBrands.includes(item.brand)) return false;
      }

      if (item.price > maxPrice) return false;
      if (onlyHofufPickup && !item.hofufPickup) return false;
      if (onlyVipShipping && !item.vipShipping) return false;

      return true;
    });

    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'newest') return [...list].reverse();
    return list;
  }, [
    catalog,
    catalogCategoryFilter,
    segmentFilter,
    globalSearchQuery,
    selectedSpecies,
    selectedTaming,
    onlyDna,
    onlyRing,
    onlyVet,
    selectedBrands,
    maxPrice,
    onlyHofufPickup,
    onlyVipShipping,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedItems = filteredItems.slice((safePage - 1) * pageSize, safePage * pageSize);

  const pageHeading = (() => {
    if (catalogCategoryFilter === 'parrots') return lang === 'ar' ? 'قسم الطيور النادرة والببغاوات المتكلمة' : 'Rare Parrots & Talking Parrots';
    if (catalogCategoryFilter === 'food') return lang === 'ar' ? 'أعلاف ومكملات التغذية الأوروبية' : 'European Feeds & Nutrition';
    if (catalogCategoryFilter === 'cages') return lang === 'ar' ? 'الأقفاص الإيطالية ومستلزمات الإيواء' : 'Italian Cages & Aviaries';
    if (catalogCategoryFilter === 'special-offers') return lang === 'ar' ? 'العروض الخاصة والباقات الموسمية' : 'Special Offers & Seasonal Bundles';
    return dict.catalog.title;
  })();

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-margin py-8 space-y-8">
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

      {/* Catalog Header Banner */}
      <div className="bg-primary text-on-primary rounded-3xl p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-md">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3.5 py-1 rounded-full bg-tertiary text-secondary-fixed font-label-sm text-label-sm font-bold">
              {lang === 'ar' ? 'محمية ومعرض الهفوف • الأحساء' : 'Al-Hofuf Sanctuary & Showroom'}
            </span>
            <span className="px-3.5 py-1 rounded-full bg-secondary-container text-on-secondary-fixed font-label-sm text-label-sm font-bold tabular-nums">
              {filteredItems.length} {lang === 'ar' ? 'عنصر متاح حالياً' : 'items available'}
            </span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-surface-bright">{pageHeading}</h1>
          <p className="font-body-sm text-body-sm text-primary-fixed-dim max-w-2xl leading-relaxed">
            {dict.catalog.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigateTo('avian-care-and-dna')}
            className="inline-flex items-center gap-2 bg-surface-container-lowest/10 hover:bg-surface-container-lowest/20 text-surface-bright px-4 py-3 rounded-xl font-label-md text-label-md font-semibold border border-primary-fixed/25 transition-colors"
          >
            <span className="material-symbols-outlined text-secondary-fixed">verified</span>
            <span>{lang === 'ar' ? 'فحص شهادات DNA' : 'Verify DNA Certificates'}</span>
          </button>
        </div>
      </div>

      {/* Category Quick Filter Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        {CATEGORY_PILLS.map((pill) => {
          const active = catalogCategoryFilter === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => {
                setCatalogCategoryFilter(pill.id);
                setCurrentPage(1);
              }}
              className={`px-4.5 py-2.5 rounded-xl whitespace-nowrap font-label-md text-label-md font-bold transition-colors ${
                active
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'bg-surface-container-lowest text-on-surface-variant border border-outline-variant/30 hover:border-primary/40 hover:text-primary'
              }`}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* Main Layout: Sidebar + Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sticky Filters Sidebar */}
        <aside className="lg:col-span-3 bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant/30 shadow-sm space-y-6 lg:sticky lg:top-44">
          <div className="flex items-center justify-between border-b border-surface-container-high pb-3">
            <h2 className="font-headline-sm text-base text-primary font-bold flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary">tune</span>
              <span>{dict.catalog.filtersTitle}</span>
            </h2>
            <button
              type="button"
              onClick={resetAllFilters}
              className="font-label-sm text-label-sm text-secondary hover:underline font-bold"
            >
              {dict.actions.reset}
            </button>
          </div>

          {/* Search inside catalog */}
          <div className="space-y-1.5">
            <label className="block font-label-md text-label-md text-on-surface font-bold">
              {dict.catalog.quickSearch}
            </label>
            <div className="relative">
              <input
                type="text"
                value={globalSearchQuery}
                onChange={(e) => {
                  setGlobalSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder={lang === 'ar' ? 'اسم الفصيلة، رقم الحجل، الماركة...' : 'Species, band number, brand...'}
                className={`w-full bg-surface-container-low rounded-xl py-2.5 ${
                  lang === 'ar' ? 'pr-9 pl-3' : 'pl-9 pr-3'
                } font-body-sm text-body-sm outline-none focus:ring-1 focus:ring-secondary`}
              />
              <span
                className={`material-symbols-outlined absolute ${
                  lang === 'ar' ? 'right-2.5' : 'left-2.5'
                } top-2.5 text-lg text-outline`}
              >
                search
              </span>
            </div>
          </div>

          {/* Segment Toggle */}
          <div className="space-y-2">
            <p className="font-label-md text-label-md text-on-surface font-bold">{dict.catalog.segmentType}</p>
            <div className="grid grid-cols-3 gap-1.5 bg-surface-container p-1 rounded-xl">
              {[
                { id: 'all' as const, label: dict.catalog.all },
                { id: 'parrot' as const, label: dict.catalog.liveBirds },
                { id: 'supply' as const, label: dict.catalog.supplies },
              ].map((seg) => (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() => {
                    setSegmentFilter(seg.id);
                    setCurrentPage(1);
                  }}
                  className={`py-1.5 rounded-lg font-label-sm text-label-sm font-bold transition-colors ${
                    segmentFilter === seg.id
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  {seg.label}
                </button>
              ))}
            </div>
          </div>

          {/* Species Filter */}
          <div className="space-y-2.5 border-t border-surface-container-high pt-4">
            <p className="font-label-md text-label-md text-on-surface font-bold">{dict.catalog.speciesGroup}</p>
            {[
              { id: 'african-grey', label: lang === 'ar' ? 'كاسكو أفريقي (African Grey)' : 'African Grey' },
              { id: 'macaw', label: lang === 'ar' ? 'مكاو ملكي (Macaw)' : 'Macaw' },
              { id: 'cockatoo', label: lang === 'ar' ? 'كاكادو (Cockatoo)' : 'Cockatoo' },
              { id: 'conure', label: lang === 'ar' ? 'كونيور (Conure)' : 'Conure' },
            ].map((sp) => (
              <label key={sp.id} className="flex items-center gap-2.5 cursor-pointer font-body-sm text-body-sm">
                <input
                  type="checkbox"
                  checked={selectedSpecies.includes(sp.id)}
                  onChange={() => toggleSelection(selectedSpecies, setSelectedSpecies, sp.id)}
                  className="accent-primary w-4 h-4 rounded"
                />
                <span>{sp.label}</span>
              </label>
            ))}
          </div>

          {/* Taming Level */}
          <div className="space-y-2 border-t border-surface-container-high pt-4">
            <p className="font-label-md text-label-md text-on-surface font-bold">{dict.catalog.tamingLevel}</p>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: '', label: lang === 'ar' ? 'الجميع' : 'All' },
                { id: 'fluent-speaker', label: lang === 'ar' ? 'متكلم فصيح' : 'Fluent Speaker' },
                { id: 'hand-fed', label: lang === 'ar' ? 'غر يدوي' : 'Hand-Fed' },
                { id: 'breeding-pair', label: lang === 'ar' ? 'أزواج منتجة' : 'Breeding Pair' },
              ].map((t) => (
                <button
                  key={t.id || 'all'}
                  type="button"
                  onClick={() => {
                    setSelectedTaming(t.id);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg font-label-sm text-label-sm font-semibold border transition-colors ${
                    selectedTaming === t.id
                      ? 'bg-secondary-fixed border-secondary text-on-secondary-fixed'
                      : 'bg-surface-container-low border-outline-variant/30 text-on-surface-variant'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Health & Certifications */}
          <div className="space-y-2.5 border-t border-surface-container-high pt-4">
            <p className="font-label-md text-label-md text-on-surface font-bold">{dict.catalog.certifications}</p>
            <label className="flex items-center gap-2.5 cursor-pointer font-body-sm text-body-sm">
              <input
                type="checkbox"
                checked={onlyDna}
                onChange={(e) => {
                  setOnlyDna(e.target.checked);
                  setCurrentPage(1);
                }}
                className="accent-primary w-4 h-4"
              />
              <span>{dict.catalog.dnaCert}</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer font-body-sm text-body-sm">
              <input
                type="checkbox"
                checked={onlyRing}
                onChange={(e) => {
                  setOnlyRing(e.target.checked);
                  setCurrentPage(1);
                }}
                className="accent-primary w-4 h-4"
              />
              <span>{dict.catalog.closedRing}</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer font-body-sm text-body-sm">
              <input
                type="checkbox"
                checked={onlyVet}
                onChange={(e) => {
                  setOnlyVet(e.target.checked);
                  setCurrentPage(1);
                }}
                className="accent-primary w-4 h-4"
              />
              <span>{dict.catalog.vetChecked}</span>
            </label>
          </div>

          {/* Brands */}
          <div className="space-y-2.5 border-t border-surface-container-high pt-4">
            <p className="font-label-md text-label-md text-on-surface font-bold">{dict.catalog.brands}</p>
            <div className="flex flex-wrap gap-1.5">
              {['NutriBird', 'Versele-Laga', "Harrison's", 'Prevue Pet', 'Brinsea'].map((brand) => (
                <button
                  key={brand}
                  type="button"
                  onClick={() => toggleSelection(selectedBrands, setSelectedBrands, brand)}
                  className={`px-3 py-1.5 rounded-lg font-label-sm text-label-sm font-semibold border transition-colors ${
                    selectedBrands.includes(brand)
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-low text-on-surface-variant border-outline-variant/30'
                  }`}
                >
                  {brand}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="space-y-2 border-t border-surface-container-high pt-4">
            <div className="flex items-center justify-between font-label-md text-label-md">
              <span className="font-bold text-on-surface">{dict.catalog.maxPrice}</span>
              <span className="font-bold text-primary tabular-nums">
                {maxPrice.toLocaleString('en-US')} {lang === 'ar' ? 'ر.س' : 'SAR'}
              </span>
            </div>
            <input
              type="range"
              min={150}
              max={25000}
              step={250}
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="w-full accent-secondary"
            />
          </div>

          {/* Shipping */}
          <div className="space-y-2.5 border-t border-surface-container-high pt-4">
            <p className="font-label-md text-label-md text-on-surface font-bold">{dict.catalog.shippingFulfillment}</p>
            <label className="flex items-center gap-2.5 cursor-pointer font-body-sm text-body-sm">
              <input
                type="checkbox"
                checked={onlyHofufPickup}
                onChange={(e) => setOnlyHofufPickup(e.target.checked)}
                className="accent-primary w-4 h-4"
              />
              <span>{dict.catalog.hofufPickup}</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer font-body-sm text-body-sm">
              <input
                type="checkbox"
                checked={onlyVipShipping}
                onChange={(e) => setOnlyVipShipping(e.target.checked)}
                className="accent-primary w-4 h-4"
              />
              <span>{dict.catalog.vipShipping}</span>
            </label>
          </div>
        </aside>

        {/* Results Column */}
        <div className="lg:col-span-9 space-y-6">
          {/* Toolbar */}
          <div className="bg-surface-container-lowest rounded-2xl p-4 border border-outline-variant/25 flex flex-wrap items-center justify-between gap-4">
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {lang === 'ar' ? 'عرض' : 'Showing'}{' '}
              <strong className="text-primary tabular-nums">{paginatedItems.length}</strong>{' '}
              {lang === 'ar' ? 'من أصل' : 'of'}{' '}
              <strong className="text-primary tabular-nums">{filteredItems.length}</strong>{' '}
              {lang === 'ar' ? 'نتيجة' : 'results'}
            </p>

            <div className="flex items-center gap-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-surface-container-low rounded-xl px-3.5 py-2 font-label-md text-label-md text-primary font-semibold outline-none border border-outline-variant/30"
              >
                <option value="featured">{dict.catalog.sortFeatured}</option>
                <option value="price-desc">{dict.catalog.sortPriceDesc}</option>
                <option value="price-asc">{dict.catalog.sortPriceAsc}</option>
                <option value="newest">{dict.catalog.sortNewest}</option>
              </select>

              <div className="flex items-center bg-surface-container rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={`p-1.5 rounded-lg transition-colors ${
                    viewMode === 'grid' ? 'bg-primary text-on-primary' : 'text-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-lg">grid_view</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  className={`p-1.5 rounded-lg transition-colors ${
                    viewMode === 'list' ? 'bg-primary text-on-primary' : 'text-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-lg">view_list</span>
                </button>
              </div>
            </div>
          </div>

          {/* Items Grid / List */}
          {paginatedItems.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-3xl p-12 text-center border border-outline-variant/30 space-y-4">
              <span className="material-symbols-outlined text-5xl text-outline">search_off</span>
              <h3 className="font-headline-sm text-xl text-primary font-bold">
                {dict.catalog.noResults}
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant max-w-md mx-auto">
                {lang === 'ar'
                  ? 'يمكنك إعادة تعيين الفلاتر لعرض جميع الطيور النادرة والأقفاص والأعلاف المتوفرة في فرع الهفوف.'
                  : 'You can reset filters to view all available rare birds, cages, and supplies in Al-Hofuf.'}
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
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
              {paginatedItems.map((item) => {
                const isWish = wishlistIds.includes(item.id);
                return (
                  <article
                    key={item.id}
                    className={`bg-surface-container-lowest rounded-2xl overflow-hidden border border-outline-variant/25 shadow-sm hover:shadow-xl transition-all ${
                      viewMode === 'list' ? 'flex flex-col sm:flex-row' : 'flex flex-col'
                    }`}
                  >
                    <div
                      className={`relative overflow-hidden bg-surface-container ${
                        viewMode === 'list' ? 'sm:w-64 h-56 sm:h-auto shrink-0' : 'h-60 w-full'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => navigateTo('product-details', { productId: item.id })}
                        className="w-full h-full block"
                      >
                        <SafeImage
                          src={item.image}
                          alt={item.imageAlt}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </button>
                      {item.badgeText && (
                        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-primary/90 text-secondary-fixed font-label-sm text-label-sm font-bold">
                          {item.badgeText}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleWishlist(item.id)}
                        className={`absolute top-3 left-3 w-9 h-9 rounded-full flex items-center justify-center shadow-md transition-colors ${
                          isWish
                            ? 'bg-secondary text-on-secondary'
                            : 'bg-surface-container-lowest/90 text-on-surface-variant hover:text-secondary'
                        }`}
                      >
                        <span
                          className={`material-symbols-outlined text-lg ${
                            isWish ? 'material-symbols-filled' : ''
                          }`}
                        >
                          favorite
                        </span>
                      </button>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-label-sm font-label-sm">
                          <span className="text-secondary font-bold">{item.availabilityText}</span>
                          <span className="text-outline tabular-nums">
                            {item.ringNumber || item.code}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigateTo('product-details', { productId: item.id })}
                          className="text-start font-headline-sm text-base text-primary font-bold hover:text-secondary transition-colors line-clamp-2"
                        >
                          {lang === 'ar' ? item.title : item.titleEn}
                        </button>
                        <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">
                          {item.subtitle}
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {item.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="px-2.5 py-0.5 rounded bg-surface-container text-on-surface-variant font-label-sm text-label-sm"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-surface-container-high flex items-center justify-between gap-3">
                        <div>
                          <span className="font-headline-md text-xl text-primary font-bold tabular-nums">
                            {item.price.toLocaleString('en-US')}{' '}
                            <span className="text-label-md font-normal text-on-surface-variant">
                              {lang === 'ar' ? 'ر.س' : 'SAR'}
                            </span>
                          </span>
                          {item.originalPrice && (
                            <span className="block font-label-sm text-label-sm line-through text-outline tabular-nums">
                              {item.originalPrice.toLocaleString('en-US')} {lang === 'ar' ? 'ر.س' : 'SAR'}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => navigateTo('product-details', { productId: item.id })}
                            className="px-3.5 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-primary font-label-md text-label-md font-bold transition-colors"
                          >
                            {dict.actions.details}
                          </button>
                          <button
                            type="button"
                            onClick={() => addToCart(item.id, 1)}
                            className="px-4 py-2.5 rounded-xl bg-primary hover:bg-tertiary text-on-primary font-label-md text-label-md font-bold transition-colors flex items-center gap-1"
                          >
                            <span className="material-symbols-outlined text-base">
                              add_shopping_cart
                            </span>
                            <span>{item.segment === 'parrot' ? (lang === 'ar' ? 'حجز' : 'Book') : dict.actions.addToCart}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={`w-10 h-10 rounded-xl font-label-lg text-label-lg font-bold tabular-nums transition-colors ${
                    safePage === page
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'bg-surface-container-lowest text-primary border border-outline-variant/30 hover:bg-surface-container'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
          )}

          {/* Quarantine & Veterinary Assurance Footer */}
          <div className="bg-primary text-on-primary rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-tertiary text-secondary-fixed flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-2xl">health_and_safety</span>
              </div>
              <div className="space-y-1">
                <h4 className="font-headline-sm text-base font-bold text-surface-bright">
                  {dict.catalog.quarantineTitle}
                </h4>
                <p className="font-body-sm text-body-sm text-primary-fixed-dim">
                  {dict.catalog.quarantineDesc}
                </p>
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
    </div>
  );
};

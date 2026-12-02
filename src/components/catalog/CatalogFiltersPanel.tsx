import React from 'react';
import { t } from '../../i18n/translations';
import { CatalogFilters, PRICE_CEILING, formatSar } from '../../lib/catalog';

type Dict = (typeof t)['ar'] | (typeof t)['en'];
type Lang = 'ar' | 'en';

const SPECIES_OPTIONS: Array<{ value: string; ar: string; en: string }> = [
  { value: 'african-grey', ar: 'كاسكو أفريقي', en: 'African Grey' },
  { value: 'macaw', ar: 'مكاو', en: 'Macaw' },
  { value: 'cockatoo', ar: 'كاكادو', en: 'Cockatoo' },
  { value: 'conure', ar: 'كونيور', en: 'Conure' },
  { value: 'amazon', ar: 'أمازون', en: 'Amazon' },
];

const BRAND_OPTIONS: Array<{ value: string; ar: string; en: string }> = [
  { value: 'NutriBird', ar: 'نيوتربيرد', en: 'NutriBird' },
  { value: 'Versele-Laga', ar: 'فيرسل لاغا', en: 'Versele-Laga' },
  { value: "Harrison's", ar: 'هاريسون', en: "Harrison's" },
  { value: 'Prevue Pet', ar: 'بريفيو بيت', en: 'Prevue Pet' },
  { value: 'Brinsea', ar: 'برينسيا', en: 'Brinsea' },
];

const TAMING_OPTIONS: Array<{ value: string; ar: string; en: string }> = [
  { value: '', ar: 'الجميع', en: 'All' },
  { value: 'fluent-speaker', ar: 'متكلم فصيح', en: 'Fluent speaker' },
  { value: 'hand-fed', ar: 'غر يدوي', en: 'Hand-fed' },
  { value: 'weaning', ar: 'مرحلة الفطام', en: 'Weaning' },
  { value: 'breeding-pair', ar: 'زوج منتج', en: 'Breeding pair' },
];

interface CatalogFiltersPanelProps {
  filters: CatalogFilters;
  lang: Lang;
  dict: Dict;
  activeCount: number;
  onPatch: (patch: Partial<CatalogFilters>) => void;
  onToggleArray: (key: 'species' | 'brands', value: string) => void;
  onReset: () => void;
}

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="space-y-2.5 border-t border-surface-container-high pt-4 first:border-0 first:pt-0">
    <p className="font-label-md text-label-md text-on-surface font-bold">{title}</p>
    {children}
  </div>
);

const CheckRow: React.FC<{ checked: boolean; onChange: () => void; label: string }> = ({
  checked,
  onChange,
  label,
}) => (
  <label className="flex items-center gap-2.5 min-h-11 cursor-pointer font-body-sm text-body-sm">
    <input type="checkbox" checked={checked} onChange={onChange} className="accent-primary w-4 h-4 shrink-0" />
    <span>{label}</span>
  </label>
);

/**
 * Filter controls shared by the desktop sidebar and the mobile slide-over.
 */
export const CatalogFiltersPanel: React.FC<CatalogFiltersPanelProps> = ({
  filters,
  lang,
  dict,
  activeCount,
  onPatch,
  onToggleArray,
  onReset,
}) => (
  <div className="space-y-5">
    <div className="flex items-center justify-between gap-2 border-b border-surface-container-high pb-3">
      <h2 className="font-headline-sm text-base text-primary font-bold flex items-center gap-2">
        <span className="material-symbols-outlined text-secondary">tune</span>
        <span>{dict.catalog.filtersTitle}</span>
        {activeCount > 0 && (
          <span className="px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label-sm text-label-sm tabular-nums">
            {activeCount}
          </span>
        )}
      </h2>
      <button
        type="button"
        onClick={onReset}
        className="font-label-sm text-label-sm text-secondary hover:underline font-bold min-h-11 px-1"
      >
        {dict.actions.reset}
      </button>
    </div>

    <Section title={dict.catalog.quickSearch}>
      <div className="relative">
        <input
          type="search"
          value={filters.query}
          onChange={(e) => onPatch({ query: e.target.value })}
          placeholder={
            lang === 'ar' ? 'اسم الفصيلة، رقم الحجل، الماركة...' : 'Species, ring number, brand...'
          }
          className="w-full bg-surface-container-low rounded-xl py-2.5 ps-9 pe-3 font-body-sm text-body-sm outline-none focus:ring-1 focus:ring-secondary"
        />
        <span className="material-symbols-outlined absolute start-2.5 top-2.5 text-lg text-outline">search</span>
      </div>
    </Section>

    <Section title={dict.catalog.segmentType}>
      <div className="grid grid-cols-3 gap-1.5 bg-surface-container p-1 rounded-xl">
        {[
          { id: 'all' as const, label: dict.catalog.all },
          { id: 'parrot' as const, label: dict.catalog.liveBirds },
          { id: 'supply' as const, label: dict.catalog.supplies },
        ].map((segment) => (
          <button
            key={segment.id}
            type="button"
            onClick={() => onPatch({ segment: segment.id })}
            aria-pressed={filters.segment === segment.id}
            className={`py-2 rounded-lg font-label-sm text-label-sm font-bold transition-colors ${
              filters.segment === segment.id
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            {segment.label}
          </button>
        ))}
      </div>
    </Section>

    <Section title={dict.catalog.speciesGroup}>
      {SPECIES_OPTIONS.map((species) => (
        <CheckRow
          key={species.value}
          checked={filters.species.includes(species.value)}
          onChange={() => onToggleArray('species', species.value)}
          label={lang === 'ar' ? species.ar : species.en}
        />
      ))}
    </Section>

    <Section title={dict.catalog.tamingLevel}>
      <div className="flex flex-wrap gap-1.5">
        {TAMING_OPTIONS.map((option) => (
          <button
            key={option.value || 'all'}
            type="button"
            onClick={() => onPatch({ taming: option.value })}
            aria-pressed={filters.taming === option.value}
            className={`px-3 py-2 rounded-lg font-label-sm text-label-sm font-semibold border transition-colors ${
              filters.taming === option.value
                ? 'bg-secondary-fixed border-secondary text-on-secondary-fixed'
                : 'bg-surface-container-low border-outline-variant/30 text-on-surface-variant'
            }`}
          >
            {lang === 'ar' ? option.ar : option.en}
          </button>
        ))}
      </div>
    </Section>

    <Section title={dict.catalog.certifications}>
      <CheckRow
        checked={filters.onlyDna}
        onChange={() => onPatch({ onlyDna: !filters.onlyDna })}
        label={dict.catalog.dnaCert}
      />
      <CheckRow
        checked={filters.onlyRing}
        onChange={() => onPatch({ onlyRing: !filters.onlyRing })}
        label={dict.catalog.closedRing}
      />
      <CheckRow
        checked={filters.onlyVet}
        onChange={() => onPatch({ onlyVet: !filters.onlyVet })}
        label={dict.catalog.vetChecked}
      />
    </Section>

    <Section title={dict.catalog.brands}>
      <div className="flex flex-wrap gap-1.5">
        {BRAND_OPTIONS.map((brand) => (
          <button
            key={brand.value}
            type="button"
            onClick={() => onToggleArray('brands', brand.value)}
            aria-pressed={filters.brands.includes(brand.value)}
            className={`px-3 py-2 rounded-lg font-label-sm text-label-sm font-semibold border transition-colors ${
              filters.brands.includes(brand.value)
                ? 'bg-primary text-on-primary border-primary'
                : 'bg-surface-container-low text-on-surface-variant border-outline-variant/30'
            }`}
          >
            {lang === 'ar' ? brand.ar : brand.en}
          </button>
        ))}
      </div>
    </Section>

    <Section title={dict.catalog.maxPrice}>
      <div className="flex items-center justify-between font-label-md text-label-md">
        <span className="text-outline">{lang === 'ar' ? 'حتى' : 'Up to'}</span>
        <span className="font-bold text-primary tabular-nums">
          {filters.maxPrice >= PRICE_CEILING ? dict.catalog.noLimit : formatSar(filters.maxPrice, lang)}
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={PRICE_CEILING}
        step={250}
        value={filters.maxPrice}
        onChange={(e) => onPatch({ maxPrice: Number(e.target.value) })}
        aria-label={dict.catalog.maxPrice}
        className="w-full accent-secondary"
      />
    </Section>

    <Section title={dict.catalog.shippingFulfillment}>
      <CheckRow
        checked={filters.onlyHofufPickup}
        onChange={() => onPatch({ onlyHofufPickup: !filters.onlyHofufPickup })}
        label={dict.catalog.hofufPickup}
      />
      <CheckRow
        checked={filters.onlyVipShipping}
        onChange={() => onPatch({ onlyVipShipping: !filters.onlyVipShipping })}
        label={dict.catalog.vipShipping}
      />
    </Section>
  </div>
);

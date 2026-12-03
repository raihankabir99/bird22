import { CatalogItem, ItemCategory } from '../types';
import { CATALOG_EN } from '../data/catalogEnglish';

export type SegmentFilter = 'all' | 'parrot' | 'supply';
export type SortOption = 'featured' | 'price-desc' | 'price-asc' | 'newest';
export type CatalogCategory = ItemCategory | 'all' | 'special-offers';
export type Lang = 'ar' | 'en';

export type StockState = 'available' | 'low' | 'reserved' | 'quarantine' | 'out';

export interface StockInfo {
  state: StockState;
  units: number;
  canPurchase: boolean;
}

export const PRICE_CEILING = 25000;
export const PAGE_SIZE = 9;

/**
 * Single source of truth for what a shopper is allowed to do with an item.
 * Reservation status always wins over stock, and supply items expose a
 * critical-stock state so the same badge is used on every surface.
 */
export function getStockInfo(item: CatalogItem): StockInfo {
  const units = Math.max(0, item.stockCount);

  if (item.quarantineStatus === 'reserved') {
    return { state: 'reserved', units, canPurchase: false };
  }
  if (units === 0) {
    return { state: 'out', units, canPurchase: false };
  }
  if (item.quarantineStatus === 'quarantine') {
    return { state: 'quarantine', units, canPurchase: true };
  }
  if (item.segment === 'supply') {
    const criticalThreshold = Math.max(3, item.minStock ?? 0);
    if (units <= criticalThreshold) {
      return { state: 'low', units, canPurchase: true };
    }
  }
  return { state: 'available', units, canPurchase: true };
}

export function isItemPurchasable(item: CatalogItem): boolean {
  return getStockInfo(item).canPurchase;
}

/**
 * English copy accessors. Arabic stays the source record; the English view reads
 * `CATALOG_EN` and falls back to the Arabic value, which every call site renders
 * with `dir="auto"` so bidi punctuation keeps its place in either direction.
 */
export function itemSubtitle(item: CatalogItem, lang: Lang): string {
  return lang === 'ar' ? item.subtitle : (CATALOG_EN[item.id]?.subtitle ?? item.subtitle);
}

export function itemDescription(item: CatalogItem, lang: Lang): string {
  return lang === 'ar' ? item.description : (CATALOG_EN[item.id]?.description ?? item.description);
}

export function itemAge(item: CatalogItem, lang: Lang): string | undefined {
  return lang === 'ar' ? item.age : (CATALOG_EN[item.id]?.age ?? item.age);
}

export function itemWeight(item: CatalogItem, lang: Lang): string | undefined {
  return lang === 'ar' ? item.weight : (CATALOG_EN[item.id]?.weight ?? item.weight);
}

export function itemDiet(item: CatalogItem, lang: Lang): string | undefined {
  return lang === 'ar' ? item.diet : (CATALOG_EN[item.id]?.diet ?? item.diet);
}

export function itemAvailability(item: CatalogItem, lang: Lang): string {
  return lang === 'ar' ? item.availabilityText : (CATALOG_EN[item.id]?.availability ?? item.availabilityText);
}

export function itemLocation(item: CatalogItem, lang: Lang): string {
  return lang === 'ar' ? item.locationText : (CATALOG_EN[item.id]?.location ?? item.locationText);
}

export function itemBadgeText(item: CatalogItem, lang: Lang): string {
  if (lang === 'ar') return item.badgeText ?? '';
  return CATALOG_EN[item.id]?.badgeText ?? item.badgeText ?? '';
}

export function itemTags(item: CatalogItem, lang: Lang): string[] {
  if (lang === 'ar') return item.tags;
  return CATALOG_EN[item.id]?.tags ?? item.tags;
}

/** Gallery captions follow the image order in `item.gallery`. */
export function galleryLabel(
  item: CatalogItem,
  index: number,
  fallback: string,
  lang: Lang
): string {
  if (lang === 'ar') return fallback;
  return CATALOG_EN[item.id]?.galleryLabels?.[index] ?? fallback;
}

export function formatSar(amount: number, lang: Lang): string {
  return `${amount.toLocaleString('en-US')} ${lang === 'ar' ? 'ر.س' : 'SAR'}`;
}

const BRAND_ARABIC: Record<string, string> = {
  NutriBird: 'نيوتربيرد',
  'Versele-Laga': 'فيرسل لاغا',
  "Harrison's": 'هاريسون',
  'Prevue Pet': 'بريفيو بيت',
  Brinsea: 'برينسيا',
};

export function formatBrand(brand: string | undefined, lang: Lang): string {
  if (!brand) return '';
  return lang === 'ar' ? (BRAND_ARABIC[brand] ?? brand) : brand;
}

export function formatGender(raw: string | undefined, lang: Lang): string {
  if (!raw) return '';
  if (raw.includes('زوج')) return lang === 'ar' ? 'زوج منتج' : 'Breeding pair';
  if (raw.includes('أنثى')) return lang === 'ar' ? 'أنثى' : 'Female';
  if (raw.includes('ذكر')) return lang === 'ar' ? 'ذكر' : 'Male';
  return raw;
}

export function formatTaming(level: CatalogItem['tamingLevel'], lang: Lang): string {
  if (!level) return '';
  const labels: Record<NonNullable<CatalogItem['tamingLevel']>, [string, string]> = {
    'fluent-speaker': ['متكلم فصيح', 'Fluent speaker'],
    'hand-fed': ['غر يدوي', 'Hand-fed'],
    weaning: ['مرحلة الفطام', 'Weaning'],
    'breeding-pair': ['زوج منتج', 'Breeding pair'],
  };
  const [ar, en] = labels[level];
  return lang === 'ar' ? ar : en;
}

export interface CatalogFilters {
  category: CatalogCategory;
  segment: SegmentFilter;
  species: string[];
  taming: string;
  onlyDna: boolean;
  onlyRing: boolean;
  onlyVet: boolean;
  brands: string[];
  maxPrice: number;
  onlyHofufPickup: boolean;
  onlyVipShipping: boolean;
  query: string;
}

export const DEFAULT_FILTERS: CatalogFilters = {
  category: 'all',
  segment: 'all',
  species: [],
  taming: '',
  onlyDna: false,
  onlyRing: false,
  onlyVet: false,
  brands: [],
  maxPrice: PRICE_CEILING,
  onlyHofufPickup: false,
  onlyVipShipping: false,
  query: '',
};

export function countActiveFilters(filters: CatalogFilters): number {
  let count = 0;
  if (filters.category !== 'all') count += 1;
  if (filters.segment !== 'all') count += 1;
  count += filters.species.length;
  count += filters.brands.length;
  if (filters.taming) count += 1;
  if (filters.onlyDna) count += 1;
  if (filters.onlyRing) count += 1;
  if (filters.onlyVet) count += 1;
  if (filters.maxPrice < PRICE_CEILING) count += 1;
  if (filters.onlyHofufPickup) count += 1;
  if (filters.onlyVipShipping) count += 1;
  if (filters.query.trim()) count += 1;
  return count;
}

export function matchesCategory(item: CatalogItem, category: CatalogCategory): boolean {
  if (category === 'special-offers') {
    return Boolean(item.isSpecialOffer || item.originalPrice);
  }
  if (category !== 'all' && item.category !== category) return false;
  return true;
}

export function filterCatalog(items: CatalogItem[], filters: CatalogFilters): CatalogItem[] {
  const query = filters.query.trim().toLowerCase();

  return items.filter((item) => {
    if (!matchesCategory(item, filters.category)) return false;
    if (filters.segment !== 'all' && item.segment !== filters.segment) return false;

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

    if (filters.species.length > 0) {
      if (!item.speciesGroup || !filters.species.includes(item.speciesGroup)) return false;
    }
    if (filters.taming && item.tamingLevel !== filters.taming) return false;
    if (filters.onlyDna && !item.dnaCertified) return false;
    if (filters.onlyRing && !item.ringCertified) return false;
    if (filters.onlyVet && !item.vetChecked) return false;

    if (filters.brands.length > 0) {
      if (!item.brand || !filters.brands.includes(item.brand)) return false;
    }

    if (item.price > filters.maxPrice) return false;
    if (filters.onlyHofufPickup && !item.hofufPickup) return false;
    if (filters.onlyVipShipping && !item.vipShipping) return false;

    return true;
  });
}

export function sortCatalog(items: CatalogItem[], sort: SortOption): CatalogItem[] {
  if (sort === 'price-desc') return [...items].sort((a, b) => b.price - a.price);
  if (sort === 'price-asc') return [...items].sort((a, b) => a.price - b.price);
  if (sort === 'newest') return [...items].reverse();
  return items;
}

/**
 * Deterministic hero rotation: picks an available/reservable bird by day of year.
 * The hero only ever shows a bird the visitor can actually reserve today.
 */
export function selectHeroBird(catalog: CatalogItem[], lang: Lang): CatalogItem | undefined {
  const eligible = catalog.filter((c) => c.segment === 'parrot' && getStockInfo(c).canPurchase);
  if (eligible.length === 0) return undefined;
  const startOfYear = new Date(new Date().getFullYear(), 0, 0);
  const dayOfYear = Math.floor((new Date().getTime() - startOfYear.getTime()) / 86400000);
  const index = dayOfYear % eligible.length;
  return eligible[index];
}

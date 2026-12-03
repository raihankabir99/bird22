import { useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import {
  CatalogFilters,
  DEFAULT_FILTERS,
  PAGE_SIZE,
  SortOption,
  filterCatalog,
  getStockInfo,
  sortCatalog,
} from '../lib/catalog';
import { emit } from './useAnalytics';

type LocalFilters = Omit<CatalogFilters, 'category' | 'query'>;

const DEFAULT_LOCAL: LocalFilters = {
  segment: DEFAULT_FILTERS.segment,
  species: DEFAULT_FILTERS.species,
  taming: DEFAULT_FILTERS.taming,
  onlyDna: DEFAULT_FILTERS.onlyDna,
  onlyRing: DEFAULT_FILTERS.onlyRing,
  onlyVet: DEFAULT_FILTERS.onlyVet,
  brands: DEFAULT_FILTERS.brands,
  maxPrice: DEFAULT_FILTERS.maxPrice,
  onlyHofufPickup: DEFAULT_FILTERS.onlyHofufPickup,
  onlyVipShipping: DEFAULT_FILTERS.onlyVipShipping,
};

/**
 * Owns every catalog filter, the sort order and pagination so the results
 * counter, header badge, category pills and page buttons can never drift.
 */
export function useCatalogFilters() {
  const {
    catalog,
    catalogCategoryFilter,
    setCatalogCategoryFilter,
    globalSearchQuery,
    setGlobalSearchQuery,
  } = useStore();

  const [local, setLocal] = useState<LocalFilters>(DEFAULT_LOCAL);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);

  const filters: CatalogFilters = useMemo(
    () => ({
      ...local,
      category: catalogCategoryFilter,
      query: globalSearchQuery,
    }),
    [local, catalogCategoryFilter, globalSearchQuery]
  );

  const results = useMemo(
    () => sortCatalog(filterCatalog(catalog, filters), sortBy),
    [catalog, filters, sortBy]
  );

  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = results.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const availableCount = useMemo(
    () => results.filter((item) => getStockInfo(item).canPurchase).length,
    [results]
  );
  const reservedCount = results.length - availableCount;

  const patch = (partial: Partial<CatalogFilters>) => {
    const { category, query, ...rest } = partial;
    if (category !== undefined) setCatalogCategoryFilter(category);
    if (query !== undefined) setGlobalSearchQuery(query);
    if (Object.keys(rest).length > 0) {
      setLocal((prev) => ({ ...prev, ...rest }));
    }
    setPage(1);
    emit('catalog_filter_apply', 'filter: category', undefined);
  };

  const toggleArray = (key: 'species' | 'brands', value: string) => {
    setLocal((prev) => {
      const current = prev[key];
      return {
        ...prev,
        [key]: current.includes(value) ? current.filter((v) => v !== value) : [...current, value],
      };
    });
    setPage(1);
  };

  const reset = () => {
    setCatalogCategoryFilter('all');
    setGlobalSearchQuery('');
    setLocal(DEFAULT_LOCAL);
    setSortBy('featured');
    setPage(1);
    emit('catalog_filter_reset', 'filters reset to defaults', undefined);
  };

  const changeSort = (next: SortOption) => {
    setSortBy(next);
    setPage(1);
    emit('catalog_sort_change', `sort=${next}`, undefined);
  };

  return {
    filters,
    results,
    paginated,
    totalPages,
    page: safePage,
    setPage,
    patch,
    toggleArray,
    reset,
    sortBy,
    setSortBy: changeSort,
    viewMode,
    setViewMode,
    availableCount,
    reservedCount,
  };
}

import React from 'react';
import { t } from '../i18n/translations';
import { CatalogItem, ItemCategory } from '../types';
import { Lang, getStockInfo } from '../lib/catalog';

interface StockBadgeProps {
  item: CatalogItem;
  lang: Lang;
  size?: 'sm' | 'md';
  showDot?: boolean;
}

const UNITS: Record<ItemCategory, [string, string]> = {
  parrots: ['طيور', 'birds'],
  food: ['أكياس', 'bags'],
  cages: ['قطع', 'units'],
  toys: ['قطع', 'units'],
  incubators: ['وحدات', 'units'],
  care: ['عبوات', 'bottles'],
};

const TONES: Record<string, string> = {
  available: 'bg-primary/10 text-primary ring-primary/20',
  low: 'bg-secondary-fixed/60 text-on-secondary-fixed ring-secondary/30',
  quarantine: 'bg-surface-container-high text-on-surface-variant ring-outline-variant/50',
  reserved: 'bg-error-container/70 text-on-error-container ring-error/25',
  out: 'bg-error-container text-on-error-container ring-error/30',
};

export const StockBadge: React.FC<StockBadgeProps> = ({ item, lang, size = 'sm', showDot = true }) => {
  const dict = t[lang];
  const stock = getStockInfo(item);

  const label = (() => {
    switch (stock.state) {
      case 'reserved':
        return dict.stock.reserved;
      case 'out':
        return dict.stock.out;
      case 'quarantine':
        return dict.stock.quarantine;
      case 'low':
        return dict.stock.low(stock.units, UNITS[item.category][lang === 'ar' ? 0 : 1]);
      default:
        return item.segment === 'parrot'
          ? dict.stock.availableBird
          : dict.stock.availableSupply(stock.units);
    }
  })();

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full ring-1 font-label-sm font-bold whitespace-nowrap ${
        size === 'md' ? 'px-3 py-1 text-label-md' : 'px-2.5 py-0.5 text-label-sm'
      } ${TONES[stock.state]}`}
    >
      {showDot && <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />}
      {label}
    </span>
  );
};

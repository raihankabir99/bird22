import React from 'react';
import { t } from '../../i18n/translations';
import { CatalogItem } from '../../types';
import { whatsappLink } from '../../data/storeData';
import {
  formatBrand,
  formatGender,
  formatSar,
  formatTaming,
  getStockInfo,
  itemBadgeText,
  itemSubtitle,
  itemTags,
  itemWeight,
} from '../../lib/catalog';
import { SafeImage } from '../SafeImage';
import { StockBadge } from '../StockBadge';
import { WhatsAppIcon } from '../WhatsAppIcon';

type Dict = (typeof t)['ar'] | (typeof t)['en'];

interface ProductCardProps {
  item: CatalogItem;
  lang: 'ar' | 'en';
  dict: Dict;
  viewMode: 'grid' | 'list';
  isWishlisted: boolean;
  onOpen: () => void;
  onAdd: () => void;
  onToggleWishlist: () => void;
}

/**
 * The single product card used in the catalog (grid and list) so hierarchy,
 * price formatting and stock/reservation behaviour stay consistent.
 */
export const ProductCard: React.FC<ProductCardProps> = ({
  item,
  lang,
  dict,
  viewMode,
  isWishlisted,
  onOpen,
  onAdd,
  onToggleWishlist,
}) => {
  const stock = getStockInfo(item);
  const isList = viewMode === 'list';

  // Age already appears in the subtitle, so the spec chips do not repeat it.
  const specs = (
    item.segment === 'parrot'
      ? [formatGender(item.gender, lang), formatTaming(item.tamingLevel, lang)]
      : [formatBrand(item.brand, lang), itemWeight(item, lang)]
  ).filter((value): value is string => Boolean(value));

  // One calm documentation line instead of a wall of claim chips.
  const docsLine = item.segment === 'parrot' ? dict.card.docsLine : '';

  const actionLabel = stock.canPurchase
    ? item.segment === 'parrot'
      ? dict.actions.bookNow
      : dict.actions.addToCart
    : stock.state === 'reserved'
      ? dict.stock.reservedShort
      : dict.stock.soldOutShort;

  return (
    <article
      className={`group bg-surface-container-lowest rounded-2xl overflow-hidden border border-outline-variant/25 shadow-sm hover:shadow-xl hover:border-secondary/40 transition-all flex ${
        isList ? 'flex-col sm:flex-row' : 'flex-col'
      }`}
    >
      <div
        className={`relative overflow-hidden bg-surface-container ${
          isList ? 'sm:w-64 aspect-[4/3] sm:aspect-auto sm:h-auto sm:min-h-[240px] shrink-0' : 'aspect-[4/3] w-full'
        }`}
      >
        <button
          type="button"
          onClick={onOpen}
          className="w-full h-full block"
          aria-label={`${dict.actions.details} — ${lang === 'ar' ? item.title : item.titleEn}`}
        >
          <SafeImage
            src={item.image}
            alt={item.imageAlt}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </button>

        {itemBadgeText(item, lang) && (
          <span className="absolute top-3 start-3 px-2.5 py-1 rounded-lg bg-primary/90 text-secondary-fixed font-label-sm text-label-sm font-bold backdrop-blur-sm">
            {itemBadgeText(item, lang)}
          </span>
        )}

        <button
          type="button"
          onClick={onToggleWishlist}
          aria-label={dict.actions.wishlist}
          aria-pressed={isWishlisted}
          className={`absolute top-3 end-3 w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-colors ${
            isWishlisted
              ? 'bg-secondary text-on-secondary'
              : 'bg-surface-container-lowest/95 text-on-surface-variant hover:text-secondary'
          }`}
        >
          <span className={`material-symbols-outlined text-lg ${isWishlisted ? 'material-symbols-filled' : ''}`}>
            favorite
          </span>
        </button>

        <span
          className="absolute bottom-3 end-3 px-2.5 py-0.5 rounded-md bg-inverse-surface/85 text-inverse-on-surface font-label-sm text-label-sm tabular-nums"
          title={item.segment === 'parrot' ? dict.card.code : dict.card.productCode}
        >
          {item.ringNumber || item.code}
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4 min-w-0">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StockBadge item={item} lang={lang} />
          </div>

          <button
            type="button"
            onClick={onOpen}
            className="block text-start font-headline-sm text-base text-primary font-bold hover:text-secondary transition-colors line-clamp-2"
          >
            {lang === 'ar' ? item.title : item.titleEn}
          </button>

          <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2" dir="auto">
            {itemSubtitle(item, lang)}
          </p>

          {specs.length > 0 && (
            <ul className="flex flex-wrap items-center gap-x-2 gap-y-1 font-label-sm text-label-sm text-on-surface-variant">
              {specs.map((spec) => (
                <li key={spec} className="px-2 py-0.5 rounded bg-surface-container">
                  {spec}
                </li>
              ))}
            </ul>
          )}

          {docsLine && (
            <p className="inline-flex items-center gap-1 font-label-sm text-label-sm text-on-surface-variant">
              <span className="material-symbols-outlined text-sm text-secondary">qr_code_2</span>
              {docsLine}
            </p>
          )}
        </div>

        <div className="mt-auto pt-3 border-t border-surface-container-high">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="font-headline-md text-xl text-primary font-bold tabular-nums">
                {formatSar(item.price, lang)}
              </p>
              {item.originalPrice && (
                <p className="font-label-sm text-label-sm line-through text-outline tabular-nums">
                  {formatSar(item.originalPrice, lang)}
                </p>
              )}
            </div>
            {stock.state === 'quarantine' && (
              <p className="font-label-sm text-label-sm text-on-surface-variant text-end max-w-[55%]">
                {dict.stock.quarantineNote}
              </p>
            )}
            {stock.state === 'low' && (
              <p className="font-label-sm text-label-sm text-secondary text-end max-w-[55%]">
                {dict.stock.lowNote}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 mt-3">
            {stock.canPurchase ? (
              <button
                type="button"
                onClick={onAdd}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-primary hover:bg-tertiary text-on-primary font-label-md text-label-md font-bold transition-colors"
              >
                <span className="material-symbols-outlined text-base">add_shopping_cart</span>
                <span>{actionLabel}</span>
              </button>
            ) : (
              <a
                href={whatsappLink(
                  lang === 'ar'
                    ? `السلام عليكم، أرغب بأن تخبروني عند توفر ${item.title} (${item.ringNumber || item.code})`
                    : `Hello, please notify me when ${item.titleEn} (${item.ringNumber || item.code}) is available`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-secondary-container hover:bg-secondary text-on-secondary-fixed hover:text-on-secondary font-label-md text-label-md font-bold transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>{dict.actions.notify}</span>
              </a>
            )}
            <button
              type="button"
              onClick={onOpen}
              className="px-3 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-primary font-label-md text-label-md font-bold transition-colors"
            >
              {dict.actions.details}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

import React, { useMemo, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { StockBadge } from '../components/StockBadge';
import { useStore } from '../context/StoreContext';
import { TEAM_AND_FACILITIES } from '../data/storeData';
import { t } from '../i18n/translations';
import { getStockInfo, itemSubtitle } from '../lib/catalog';

export const WishlistPage: React.FC = () => {
  const {
    lang,
    catalog,
    wishlistIds,
    removeFromWishlist,
    addToCart,
    moveAllWishlistToCart,
    navigateTo,
    addBooking,
    showToast,
  } = useStore();

  const dict = t[lang];
  const [filter, setFilter] = useState<'all' | 'parrots' | 'supplies'>('all');
  const [alertSpecies, setAlertSpecies] = useState(lang === 'ar' ? 'مكاو بلو آند جولد' : 'Blue & Gold Macaw');
  const [alertPhone, setAlertPhone] = useState('');
  const [alertName, setAlertName] = useState('');
  const [alertSuccessId, setAlertSuccessId] = useState<string | null>(null);

  const wishlistItems = useMemo(() => {
    return wishlistIds
      .map((id) => catalog.find((item) => item.id === id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [wishlistIds, catalog]);

  const filteredItems = useMemo(() => {
    if (filter === 'parrots') return wishlistItems.filter((i) => i.segment === 'parrot');
    if (filter === 'supplies') return wishlistItems.filter((i) => i.segment === 'supply');
    return wishlistItems;
  }, [wishlistItems, filter]);

  const totalValue = wishlistItems.reduce((sum, item) => sum + item.price, 0);

  const handleShareWishlist = () => {
    const summary = wishlistItems
      .map((i) => `- ${lang === 'ar' ? i.title : i.titleEn} (${i.price.toLocaleString('en-US')} ${lang === 'ar' ? 'ر.س' : 'SAR'})`)
      .join('\n');
    const fullText = `${lang === 'ar' ? 'قائمة المفضلة الخاصة بي في متجر PetNestle بالأحساء:' : 'My wishlist at PetNestle Al-Ahsa:'}\n${summary}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(fullText).catch(() => {});
    }
    showToast(lang === 'ar' ? 'تم نسخ قائمة المفضلة للمشاركة عبر واتساب' : 'Copied wishlist summary to clipboard', 'success');
  };

  const handleAlertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertPhone.trim()) {
      showToast(lang === 'ar' ? 'يرجى إدخال رقم الجوال للتنبيه الفوري' : 'Please provide WhatsApp number for alerts', 'error');
      return;
    }
    const created = addBooking({
      type: 'rare-alert',
      customerName: alertName.trim() || 'VIP Client',
      phone: alertPhone.trim(),
      details: `${lang === 'ar' ? 'تنبيه وصول فصيلة نادرة:' : 'Rare species arrival alert:'} ${alertSpecies}`,
    });
    setAlertSuccessId(created.id);
    setAlertPhone('');
    setAlertName('');
    showToast(lang === 'ar' ? 'تم تفعيل تنبيه الواتساب الفوري لوصول الفصيلة' : 'Arrival alert activated successfully', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-margin py-8 space-y-12">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 font-label-md text-label-md text-on-surface-variant">
        <button type="button" onClick={() => navigateTo('home')} className="hover:text-primary">
          {dict.nav.home}
        </button>
        <span className={`material-symbols-outlined text-sm ${lang === 'ar' ? 'rotate-180' : ''}`}>
          chevron_right
        </span>
        <span className="text-primary font-bold">{dict.wishlist.breadcrumbs}</span>
      </nav>

      {/* Emerald Header Banner */}
      <section className="bg-primary text-on-primary rounded-3xl overflow-hidden shadow-lg">
        <div className="p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-tertiary text-secondary-fixed font-label-sm text-label-sm font-bold">
              <span className="material-symbols-outlined text-sm">favorite</span>
              {dict.wishlist.badge}
            </span>
            <h1 className="font-headline-lg text-headline-lg text-surface-bright">
              {dict.wishlist.title}
            </h1>
            <p className="font-body-sm text-body-sm text-primary-fixed-dim">
              {dict.wishlist.countSummary(wishlistItems.length, totalValue)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleShareWishlist}
              disabled={wishlistItems.length === 0}
              className="inline-flex items-center gap-2 bg-tertiary hover:bg-primary-container disabled:opacity-50 text-surface-bright font-label-md text-label-md font-bold px-4 py-3 rounded-xl border border-primary-fixed/30 transition-colors"
            >
              <span className="material-symbols-outlined text-lg">share</span>
              <span>{dict.wishlist.shareList}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                moveAllWishlistToCart();
                navigateTo('cart');
              }}
              disabled={wishlistItems.length === 0}
              className="inline-flex items-center gap-2 bg-secondary-container hover:bg-secondary disabled:opacity-50 text-on-secondary-fixed hover:text-on-secondary font-label-lg text-label-lg font-bold px-5 py-3 rounded-xl shadow-md transition-colors"
            >
              <span className="material-symbols-outlined">shopping_cart_checkout</span>
              <span>{dict.wishlist.moveAll}</span>
            </button>
          </div>
        </div>

        {/* Exclusivity Warning Strip */}
        <div className="bg-tertiary/80 px-6 py-3 flex items-center gap-2 text-label-md font-label-md text-secondary-fixed border-t border-primary-fixed/15">
          <span className="material-symbols-outlined text-lg shrink-0">info</span>
          <span>{dict.wishlist.warning}</span>
        </div>
      </section>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {[
            { id: 'all' as const, label: dict.wishlist.filterAll(wishlistItems.length) },
            {
              id: 'parrots' as const,
              label: dict.wishlist.filterParrots(wishlistItems.filter((i) => i.segment === 'parrot').length),
            },
            {
              id: 'supplies' as const,
              label: dict.wishlist.filterSupplies(wishlistItems.filter((i) => i.segment === 'supply').length),
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-4.5 py-2.5 rounded-xl font-label-md text-label-md font-bold transition-colors ${
                filter === tab.id
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'bg-surface-container-lowest text-on-surface-variant border border-outline-variant/30 hover:text-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Wishlist Grid */}
      {filteredItems.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-3xl p-12 text-center border border-outline-variant/30 space-y-4">
          <span className="material-symbols-outlined text-5xl text-secondary">favorite_border</span>
          <h2 className="font-headline-sm text-xl text-primary font-bold">
            {dict.wishlist.emptyTitle}
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant max-w-md mx-auto">
            {dict.wishlist.emptySub}
          </p>
          <button
            type="button"
            onClick={() => navigateTo('rare-birds')}
            className="bg-primary hover:bg-tertiary text-on-primary font-label-lg text-label-lg font-bold px-6 py-3 rounded-xl transition-colors"
          >
            {lang === 'ar' ? 'تصفح قسم الطيور النادرة' : 'Browse Rare Parrots'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="bg-surface-container-lowest rounded-2xl overflow-hidden border border-outline-variant/25 shadow-sm hover:shadow-xl transition-all flex flex-col"
            >
              <div className="relative h-60 bg-surface-container">
                <button
                  type="button"
                  onClick={() => navigateTo('product-details', { productId: item.id })}
                  className="w-full h-full block"
                >
                  <SafeImage
                    src={item.image}
                    alt={item.imageAlt}
                    className="w-full h-full object-cover"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => removeFromWishlist(item.id)}
                  aria-label="Remove"
                  className="absolute top-3 left-3 w-9 h-9 rounded-full bg-surface-container-lowest/95 text-error hover:bg-error hover:text-on-error flex items-center justify-center shadow-md transition-colors"
                >
                  <span className="material-symbols-outlined text-lg">delete</span>
                </button>

              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <StockBadge item={item} lang={lang} />
                    <span className="font-label-sm text-label-sm text-outline tabular-nums">
                      {item.ringNumber || item.code}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateTo('product-details', { productId: item.id })}
                    className="block text-start font-headline-sm text-base text-primary font-bold mt-1 hover:text-secondary line-clamp-2"
                  >
                    {lang === 'ar' ? item.title : item.titleEn}
                  </button>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 line-clamp-2" dir="auto">
                    {itemSubtitle(item, lang)}
                  </p>
                </div>

                <div className="pt-3 border-t border-surface-container-high space-y-3">
                  <p className="font-headline-sm text-xl text-primary font-bold tabular-nums">
                    {item.price.toLocaleString('en-US')} {lang === 'ar' ? 'ر.س' : 'SAR'}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => addToCart(item.id, 1)}
                      disabled={!getStockInfo(item).canPurchase}
                      title={!getStockInfo(item).canPurchase ? dict.stock.reservedNote : undefined}
                      className="bg-primary hover:bg-tertiary text-on-primary font-label-md text-label-md font-bold py-2.5 rounded-xl transition-colors disabled:bg-surface-container-high disabled:text-on-surface-variant disabled:cursor-not-allowed"
                    >
                      {getStockInfo(item).canPurchase
                        ? dict.actions.addToCart
                        : getStockInfo(item).state === 'reserved'
                          ? dict.stock.reservedShort
                          : dict.stock.soldOutShort}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('product-details', { productId: item.id })}
                      className="bg-surface-container hover:bg-surface-container-high text-primary font-label-md text-label-md font-bold py-2.5 rounded-xl transition-colors"
                    >
                      {dict.actions.details}
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Rare Bird Alert + Luxury Transport Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleAlertSubmit}
          className="lg:col-span-7 bg-surface-container-lowest rounded-3xl p-6 sm:p-8 border border-outline-variant/30 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-2 text-secondary font-label-md text-label-md font-bold">
            <span className="material-symbols-outlined">notifications_active</span>
            <span>{dict.wishlist.rareAlertTitle}</span>
          </div>
          <h3 className="font-headline-sm text-xl text-primary font-bold">
            {lang === 'ar' ? 'تبحث عن فصيلة خاصة غير متوفرة حالياً؟' : 'Looking for a rare species currently out of stock?'}
          </h3>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            {dict.wishlist.rareAlertSub}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={alertSpecies}
              onChange={(e) => setAlertSpecies(e.target.value)}
              className="bg-surface-container-low rounded-xl px-3.5 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
            >
              <option value="Blue & Gold Macaw">Blue & Gold Macaw</option>
              <option value="Scarlet Macaw">Scarlet Macaw</option>
              <option value="Congo African Grey">Congo African Grey</option>
              <option value="White Cockatoo">White Cockatoo</option>
            </select>
            <input
              type="text"
              value={alertName}
              onChange={(e) => setAlertName(e.target.value)}
              placeholder={lang === 'ar' ? 'الاسم' : 'Name'}
              className="bg-surface-container-low rounded-xl px-3.5 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
            />
            <input
              type="tel"
              value={alertPhone}
              onChange={(e) => setAlertPhone(e.target.value)}
              placeholder={dict.wishlist.rareAlertPlaceholder}
              dir="ltr"
              className="bg-surface-container-low rounded-xl px-3.5 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30 text-start"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              className="bg-primary hover:bg-tertiary text-on-primary font-label-lg text-label-lg font-bold px-6 py-3 rounded-xl transition-colors"
            >
              {dict.wishlist.rareAlertBtn}
            </button>
            {alertSuccessId && (
              <span className="font-label-md text-label-md text-tertiary font-bold flex items-center gap-1">
                <span className="material-symbols-outlined text-base">check_circle</span>
                {lang === 'ar' ? `تم تسجيل التنبيه رقم ${alertSuccessId}` : `Alert registered #${alertSuccessId}`}
              </span>
            )}
          </div>
        </form>

        <div className="lg:col-span-5 bg-surface-container-low rounded-3xl overflow-hidden border border-outline-variant/30 flex flex-col">
          <SafeImage
            src={TEAM_AND_FACILITIES.transportCarrier}
            alt="Temperature Controlled Transport"
            className="w-full h-48 object-cover"
          />
          <div className="p-6 space-y-2">
            <h4 className="font-headline-sm text-base text-primary font-bold">
              {lang === 'ar' ? 'صناديق نقل معزولة حرارياً' : 'Climate-Insulated Transport Units'}
            </h4>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
              {lang === 'ar'
                ? 'تصل جميع مشترياتك من المفضلة في كبسولات نقل مخصصة مزودة بتهوية وغذاء ومراقبة حرارة مستمرة.'
                : 'All your wishlist acquisitions arrive in custom transport capsules equipped with ventilation, feed, and continuous climate monitoring.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

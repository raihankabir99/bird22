import React, { useEffect, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { StockBadge } from '../components/StockBadge';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { useStore } from '../context/StoreContext';
import {
  HERO_MACAW_URL,
  HOFUF_MAP_IMAGE_URL,
  HOME_TESTIMONIALS,
  STORE_CATEGORIES,
  TEAM_AND_FACILITIES,
  WHATSAPP_URL,
} from '../data/storeData';
import { t } from '../i18n/translations';
import {
  formatBrand,
  formatGender,
  formatTaming,
  getStockInfo,
  itemAge,
  itemBadgeText,
  itemSubtitle,
  selectHeroBird,
} from '../lib/catalog';

const FEATURED_BIRD_IDS = ['ksk-2024-09', 'mcw-bg-88', 'ckt-wh-04', 'cnr-sn-12'];
const FEATURED_SUPPLY_IDS = [
  'nutribird-p15',
  'ferplast-cage-1290',
  'omnivit-200g',
  'java-playstand-lg',
];

const VIRTUAL_TOUR_ROOMS = [
  {
    id: 'macaw',
    titleAr: 'جناح المكاو والنوادر الملكية',
    titleEn: 'Royal Macaw & Rare Parrots Pavilion',
    subtitleAr: 'بيئة مكيّفة مخصصة لعرض النوادر',
    subtitleEn: 'Climate-controlled environment for rare specimens',
    image: TEAM_AND_FACILITIES.showroomMacaw,
  },
  {
    id: 'grey',
    titleAr: 'صالة تدريب الكاسكو والناطق الفصيح',
    titleEn: 'African Grey Training & Speech Hall',
    subtitleAr: 'بيئة غر وترويض هادئة بإشراف مدربين متخصصين',
    subtitleEn: 'Quiet hand-feeding & training environment',
    image: TEAM_AND_FACILITIES.showroomGrey,
  },
  {
    id: 'lounge',
    titleAr: 'ردهة الاستقبال والضيافة بالأحساء',
    titleEn: 'Al-Ahsa Reception & Hospitality Lounge',
    subtitleAr: 'معاينة خاصة بالقهوة السعودية ومراجعة الوثائق المتاحة',
    subtitleEn: 'Private viewing with Saudi coffee & available document review',
    image: TEAM_AND_FACILITIES.facilityLounge,
  },
  {
    id: 'lab',
    titleAr: 'وحدة العناية والفحص',
    titleEn: 'Care & Screening Room',
    subtitleAr: 'مكان مخصص لعرض تقارير الفحص والوثائق المتاحة لكل طير',
    subtitleEn: 'Dedicated space to review available reports and documents per bird',
    image: TEAM_AND_FACILITIES.showroomLab,
  },
];

interface CountdownTimerProps {
  daysLabel: string;
  hoursLabel: string;
  minutesLabel: string;
  secondsLabel: string;
}

/**
 * Isolated so the one-second tick only re-renders the four countdown boxes
 * instead of the whole home page tree.
 */
const CountdownTimer: React.FC<CountdownTimerProps> = React.memo(
  ({ daysLabel, hoursLabel, minutesLabel, secondsLabel }) => {
    const [countdown, setCountdown] = useState({ days: 2, hours: 14, minutes: 35, seconds: 22 });

    useEffect(() => {
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
          if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
          if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
          if (prev.days > 0) return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
          return { days: 2, hours: 14, minutes: 35, seconds: 22 };
        });
      }, 1000);
      return () => clearInterval(timer);
    }, []);

    const units = [
      { label: daysLabel, value: countdown.days },
      { label: hoursLabel, value: countdown.hours },
      { label: minutesLabel, value: countdown.minutes },
      { label: secondsLabel, value: countdown.seconds },
    ];

    return (
      <>
        {units.map((unit) => (
          <div
            key={unit.label}
            className="bg-primary/60 border border-primary-fixed/20 rounded-xl px-3.5 py-2 text-center min-w-[64px]"
          >
            <p className="font-headline-sm text-xl text-secondary-fixed font-bold tabular-nums">
              {String(unit.value).padStart(2, '0')}
            </p>
            <p className="font-label-sm text-label-sm text-primary-fixed-dim">{unit.label}</p>
          </div>
        ))}
      </>
    );
  }
);

CountdownTimer.displayName = 'CountdownTimer';

export const HomePage: React.FC = () => {
  const {
    lang,
    catalog,
    navigateTo,
    addToCart,
    toggleWishlist,
    wishlistIds,
    showToast,
  } = useStore();

  const dict = t[lang];
  const [virtualTourOpen, setVirtualTourOpen] = useState(false);
  const [activeTourIndex, setActiveTourIndex] = useState(0);

  const parrotsCount = catalog.filter((c) => c.segment === 'parrot').length;
  const availableParrotsCount = catalog.filter(
    (c) => c.segment === 'parrot' && getStockInfo(c).canPurchase
  ).length;
  const featuredBirds = FEATURED_BIRD_IDS.map((id) => catalog.find((c) => c.id === id)).filter(
    (item): item is NonNullable<typeof item> => Boolean(item)
  );
  const featuredSupplies = FEATURED_SUPPLY_IDS.map((id) => catalog.find((c) => c.id === id)).filter(
    (item): item is NonNullable<typeof item> => Boolean(item)
  );
  const royalBundle = catalog.find((c) => c.id === 'royal-starter-bundle');
  // The hero rotates daily across available/reservable birds.
  const heroBird = selectHeroBird(catalog, lang);

  const copyCouponCode = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText('AHSA25').catch(() => {});
    }
    showToast(
      lang === 'ar' ? 'تم نسخ كود الخصم AHSA25 — خصم 15% في السلة!' : 'Copied promo code AHSA25 (15% off)!',
      'success'
    );
  };

  return (
    <div className="w-full space-y-16 pb-20">
      {/* SECTION 1: Hero Split */}
      <section className="relative bg-primary text-on-primary overflow-hidden pt-6 pb-16">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle at 20% 50%, #95d3ba 0%, transparent 55%)',
          }}
        />
        <div className="max-w-7xl mx-auto px-4 md:px-margin grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-tertiary text-secondary-fixed font-label-md text-label-md">
              <span className="w-2 h-2 rounded-full bg-secondary-container animate-pulse" />
              <span>{dict.home.badge(availableParrotsCount)}</span>
            </div>

            <h1 className="font-display-lg text-display-lg text-surface-bright leading-tight">
              {dict.home.heroTitle1}{' '}
              <span className="text-secondary-fixed">{dict.home.heroTitle2}</span>{' '}
              {dict.home.heroTitleSubtitle}
            </h1>

            <p className="font-body-lg text-body-lg text-primary-fixed-dim max-w-2xl leading-relaxed">
              {dict.home.heroDesc}
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigateTo('rare-birds')}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 bg-secondary-container hover:bg-secondary text-on-secondary-fixed hover:text-on-secondary font-label-lg text-label-lg font-bold px-6 py-3.5 rounded-xl transition-all shadow-lg"
              >
                <span className="material-symbols-outlined">pets</span>
                <span>{dict.home.browseParrots}</span>
              </button>

              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 bg-surface-bright/10 hover:bg-surface-bright/20 text-surface-bright font-label-lg text-label-lg font-semibold px-6 py-3.5 rounded-xl border border-surface-bright/30 transition-all backdrop-blur-sm"
              >
                <WhatsAppIcon className="w-5 h-5" />
                <span>{lang === 'ar' ? 'تواصل واتساب' : 'Contact on WhatsApp'}</span>
              </a>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-tertiary-container">
              <div>
                <p className="font-headline-sm text-headline-sm text-secondary-fixed font-bold tabular-nums">
                  {dict.home.kpi1Title}
                </p>
                <p className="font-label-sm text-label-sm text-primary-fixed-dim">
                  {dict.home.kpi1Sub}
                </p>
              </div>
              <div>
                <p className="font-headline-sm text-headline-sm text-secondary-fixed font-bold tabular-nums">
                  {dict.home.kpi2Title}
                </p>
                <p className="font-label-sm text-label-sm text-primary-fixed-dim">
                  {dict.home.kpi2Sub}
                </p>
              </div>
              <div>
                <p className="font-headline-sm text-headline-sm text-secondary-fixed font-bold tabular-nums">
                  {dict.home.kpi3Title}
                </p>
                <p className="font-label-sm text-label-sm text-primary-fixed-dim">
                  {dict.home.kpi3Sub}
                </p>
              </div>
            </div>
          </div>

          {/* Hero Visual — shows an available bird, never a reserved one */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-tertiary-container bg-tertiary">
              <SafeImage
                src={heroBird?.image ?? HERO_MACAW_URL}
                alt={
                  heroBird?.imageAlt ??
                  (lang === 'ar' ? 'ببغاء معروض في صالة الهفوف بالأحساء' : 'Parrot on display at the Al-Hofuf showroom')
                }
                className="w-full h-[380px] sm:h-[460px] object-cover"
                loading="eager"
                fetchPriority="high"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-transparent to-transparent" />
              <div className="absolute bottom-5 right-5 left-5">
                <div className="bg-surface-container-lowest/95 backdrop-blur-md text-on-surface p-4 rounded-2xl shadow-xl w-full max-w-md space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {heroBird ? (
                      <StockBadge item={heroBird} lang={lang} />
                    ) : (
                      <span className="inline-flex items-center gap-2 text-secondary font-label-sm text-label-sm font-bold">
                        <span className="material-symbols-outlined text-base material-symbols-filled">verified</span>
                        {lang === 'ar' ? 'متوفر للمعاينة بالهفوف' : 'Available in Al-Hofuf'}
                      </span>
                    )}
                    {heroBird?.ringNumber && (
                      <span
                        className="font-label-sm text-label-sm text-on-surface-variant tabular-nums"
                        dir="ltr"
                        title={lang === 'ar' ? 'رقم الحجل' : 'Leg band number'}
                      >
                        {heroBird.ringNumber}
                      </span>
                    )}
                  </div>
                  <p className="font-headline-sm text-base font-bold text-primary line-clamp-2">
                    {heroBird
                      ? lang === 'ar'
                        ? heroBird.title
                        : heroBird.titleEn
                      : lang === 'ar'
                        ? 'ببغاء معروض في صالة الهفوف'
                        : 'Parrot on display in Al-Hofuf'}
                  </p>
                  {heroBird && (
                    <p className="font-label-md text-label-md text-on-surface-variant" dir="auto">
                      {[itemAge(heroBird, lang), formatGender(heroBird.gender, lang)].filter(Boolean).join(' • ')}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      heroBird && navigateTo('product-details', { productId: heroBird.id })
                    }
                    className="w-full bg-secondary-container text-on-secondary-fixed hover:bg-secondary hover:text-on-secondary font-label-md text-label-md font-bold px-4 py-2.5 rounded-xl shadow-md transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span>{dict.actions.details}</span>
                    <span className={`material-symbols-outlined text-base ${lang === 'ar' ? 'rotate-180' : ''}`}>
                      arrow_forward
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Trust Ribbon */}
      <section className="bg-surface-container-low border-y border-surface-container-high py-4 px-4 md:px-margin">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: 'verified_user', title: dict.home.trust1Title, sub: dict.home.trust1Sub },
            { icon: 'biotech', title: dict.home.trust2Title, sub: dict.home.trust2Sub },
            { icon: 'local_shipping', title: dict.home.trust3Title, sub: dict.home.trust3Sub },
            { icon: 'credit_score', title: dict.home.trust4Title, sub: dict.home.trust4Sub },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3.5 p-2">
              <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-2xl">{item.icon}</span>
              </div>
              <div>
                <p className="font-label-lg text-label-lg text-primary font-bold">{item.title}</p>
                <p className="font-label-sm text-label-sm text-on-surface-variant">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: 6 Store Categories */}
      <section className="max-w-7xl mx-auto px-4 md:px-margin">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="font-label-md text-label-md text-secondary font-bold">
              {dict.home.categoriesSubtitle}
            </span>
            <h2 className="font-headline-lg text-headline-lg text-primary mt-1">
              {dict.home.categoriesTitle}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigateTo('food-and-nutrition')}
              className="inline-flex items-center gap-1.5 bg-surface-container hover:bg-surface-container-high text-primary font-label-lg text-label-lg font-bold px-4 py-2.5 rounded-xl transition-colors"
            >
              <span className="material-symbols-outlined text-lg">inventory_2</span>
              <span>{dict.home.shopSupplies}</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('catalog', { category: 'all' })}
              className="inline-flex items-center gap-1.5 text-primary hover:text-secondary font-label-lg text-label-lg font-bold transition-colors"
            >
              <span>{dict.home.allCatalogBtn}</span>
              <span className={`material-symbols-outlined text-lg ${lang === 'ar' ? 'rotate-180' : ''}`}>
                arrow_forward
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {STORE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigateTo('catalog', { category: cat.id })}
              className="group text-start bg-surface-container-lowest rounded-2xl p-3 border border-outline-variant/25 hover:border-secondary hover:shadow-lg transition-all flex flex-col"
            >
              <div className="w-full h-32 rounded-xl overflow-hidden bg-surface-container mb-3">
                <SafeImage
                  src={cat.image}
                  alt={cat.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <h3 className="font-label-lg text-label-lg text-primary font-bold group-hover:text-secondary transition-colors line-clamp-1">
                {lang === 'ar' ? cat.title : cat.titleEn}
              </h3>
              <p className="font-label-sm text-label-sm text-on-surface-variant mt-1 line-clamp-1">
                {lang === 'ar' ? cat.subtitle : cat.subtitleEn}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* SECTION 4: Featured Rare Parrots */}
      <section className="bg-surface-container-low py-16 px-4 md:px-margin">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 font-label-md text-label-md text-secondary font-bold">
                <span className="material-symbols-outlined text-base">workspace_premium</span>
                {dict.home.featuredBirdsSub}
              </span>
              <h2 className="font-headline-lg text-headline-lg text-primary mt-1">
                {dict.home.featuredBirdsTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('rare-birds')}
              className="inline-flex items-center gap-2 bg-primary text-on-primary hover:bg-tertiary px-4 py-2.5 rounded-xl font-label-md text-label-md font-bold transition-colors"
            >
              <span>{dict.home.viewAllParrots(parrotsCount)}</span>
              <span className={`material-symbols-outlined text-base ${lang === 'ar' ? 'rotate-180' : ''}`}>
                arrow_forward
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredBirds.map((bird) => {
              const isWishlisted = wishlistIds.includes(bird.id);
              return (
                <article
                  key={bird.id}
                  className="bg-surface-container-lowest rounded-2xl overflow-hidden border border-outline-variant/25 shadow-sm hover:shadow-xl transition-all flex flex-col"
                >
                  <div className="relative h-60 overflow-hidden bg-surface-container">
                    <button
                      type="button"
                      onClick={() => navigateTo('product-details', { productId: bird.id })}
                      className="w-full h-full block"
                    >
                      <SafeImage
                        src={bird.image}
                        alt={bird.imageAlt}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </button>
                    {itemBadgeText(bird, lang) && (
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-primary/90 text-secondary-fixed font-label-sm text-label-sm font-bold backdrop-blur-sm">
                        {itemBadgeText(bird, lang)}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleWishlist(bird.id)}
                      aria-label="Wishlist"
                      className={`absolute top-3 left-3 w-9 h-9 rounded-full flex items-center justify-center transition-colors shadow-md ${
                        isWishlisted
                          ? 'bg-secondary text-on-secondary'
                          : 'bg-surface-container-lowest/90 text-on-surface-variant hover:text-secondary'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-xl ${
                          isWishlisted ? 'material-symbols-filled' : ''
                        }`}
                      >
                        favorite
                      </span>
                    </button>
                    <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-md bg-inverse-surface/80 text-inverse-on-surface font-label-sm text-label-sm tabular-nums">
                      {bird.ringNumber || bird.code}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <StockBadge item={bird} lang={lang} />
                        {bird.age && (
                          <span className="font-label-sm text-label-sm text-on-surface-variant tabular-nums">
                            {itemAge(bird, lang)}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => navigateTo('product-details', { productId: bird.id })}
                        className="text-start font-headline-sm text-base text-primary font-bold hover:text-secondary transition-colors line-clamp-2"
                      >
                        {lang === 'ar' ? bird.title : bird.titleEn}
                      </button>
                      <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2" dir="auto">
                        {itemSubtitle(bird, lang)}
                      </p>
                      <ul className="flex flex-wrap gap-1.5 pt-1">
                        {[formatGender(bird.gender, lang), formatTaming(bird.tamingLevel, lang)]
                          .filter(Boolean)
                          .map((spec) => (
                            <li
                              key={spec}
                              className="px-2 py-0.5 rounded bg-surface-container font-label-sm text-label-sm text-on-surface-variant"
                            >
                              {spec}
                            </li>
                          ))}
                      </ul>
                    </div>

                    <div className="pt-3 border-t border-surface-container-high space-y-3">
                      <div className="flex items-baseline justify-between">
                        <span className="font-headline-md text-xl text-primary font-bold tabular-nums">
                          {bird.price.toLocaleString('en-US')}{' '}
                          <span className="text-label-md font-normal text-on-surface-variant">
                            {lang === 'ar' ? 'ر.س' : 'SAR'}
                          </span>
                        </span>
                        <span className="font-label-sm text-label-sm text-secondary font-semibold text-end">
                          {lang === 'ar' ? 'وثائق عند الطلب' : 'Docs on request'}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => addToCart(bird.id, 1)}
                          disabled={!getStockInfo(bird).canPurchase}
                          title={!getStockInfo(bird).canPurchase ? dict.stock.reservedNote : undefined}
                          className="bg-primary hover:bg-tertiary text-on-primary font-label-md text-label-md font-bold py-2.5 px-3 rounded-xl transition-colors flex items-center justify-center gap-1 disabled:bg-surface-container-high disabled:text-on-surface-variant disabled:cursor-not-allowed"
                        >
                          <span className="material-symbols-outlined text-base">
                            {getStockInfo(bird).canPurchase ? 'add_shopping_cart' : 'verified_user'}
                          </span>
                          <span>
                            {getStockInfo(bird).canPurchase ? dict.actions.bookNow : dict.stock.reservedShort}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateTo('product-details', { productId: bird.id })}
                          className="bg-surface-container hover:bg-surface-container-high text-primary font-label-md text-label-md font-bold py-2.5 px-3 rounded-xl transition-colors"
                        >
                          {dict.actions.details}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5: Royal Starter Bundle + Live Countdown + AHSA25 */}
      {royalBundle && (
        <section className="max-w-7xl mx-auto px-4 md:px-margin">
          <div className="bg-gradient-to-l from-primary to-tertiary rounded-3xl overflow-hidden shadow-2xl text-on-primary grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-8 sm:p-12 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-secondary-container text-on-secondary-fixed font-label-md text-label-md font-bold">
                <span className="material-symbols-outlined text-base">local_offer</span>
                <span>{lang === 'ar' ? 'باقة الانطلاق الملكية • وفر 25% فوراً' : 'Royal Starter Bundle • Save 25% Now'}</span>
              </div>
              <h2 className="font-headline-lg text-headline-lg text-surface-bright">
                {lang === 'ar' ? royalBundle.title : royalBundle.titleEn}
              </h2>
              <p className="font-body-md text-body-md text-primary-fixed-dim max-w-xl">
                {dict.home.bundleDesc}
              </p>

              {/* Countdown */}
              <div className="flex flex-wrap items-center gap-3">
                <CountdownTimer
                  daysLabel={dict.home.days}
                  hoursLabel={dict.home.hours}
                  minutesLabel={dict.home.minutes}
                  secondsLabel={dict.home.seconds}
                />

                <button
                  type="button"
                  onClick={copyCouponCode}
                  className="bg-surface-container-lowest/10 hover:bg-surface-container-lowest/20 border border-dashed border-secondary-fixed rounded-xl px-4 py-2.5 flex items-center gap-2 transition-colors"
                >
                  <span className="material-symbols-outlined text-secondary-fixed">content_copy</span>
                  <span className="font-label-md text-label-md">
                    {dict.home.couponLabel} <strong className="text-secondary-fixed">AHSA25</strong>
                  </span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-display-lg text-3xl text-secondary-fixed font-bold tabular-nums">
                    {royalBundle.price.toLocaleString('en-US')} {lang === 'ar' ? 'ر.س' : 'SAR'}
                  </span>
                  {royalBundle.originalPrice && (
                    <span className="font-body-md text-body-md line-through text-primary-fixed-dim tabular-nums">
                      {royalBundle.originalPrice.toLocaleString('en-US')} {lang === 'ar' ? 'ر.س' : 'SAR'}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    addToCart(royalBundle.id, 1);
                    navigateTo('cart');
                  }}
                  className="bg-secondary-container hover:bg-secondary text-on-secondary-fixed hover:text-on-secondary font-label-lg text-label-lg font-bold px-6 py-3.5 rounded-xl shadow-lg transition-colors flex items-center gap-2"
                >
                  <span className="material-symbols-outlined">shopping_bag</span>
                  <span>{dict.home.bundleCta}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 h-72 lg:h-full min-h-[340px] relative">
              <SafeImage
                src={royalBundle.image}
                alt={royalBundle.imageAlt}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>
      )}

      {/* SECTION 6: Nutrition, Cages & Accessories */}
      <section className="max-w-7xl mx-auto px-4 md:px-margin space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-label-md text-label-md text-secondary font-bold">
              {dict.home.suppliesSub}
            </span>
            <h2 className="font-headline-lg text-headline-lg text-primary mt-1">
              {dict.home.suppliesTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('cages-and-accessories')}
            className="inline-flex items-center gap-1.5 text-primary hover:text-secondary font-label-lg text-label-lg font-bold transition-colors"
          >
            <span>{dict.home.browseAllSupplies}</span>
            <span className={`material-symbols-outlined text-lg ${lang === 'ar' ? 'rotate-180' : ''}`}>
              arrow_forward
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredSupplies.map((item) => (
            <article
              key={item.id}
              className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/25 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between gap-4"
            >
              <div>
                <div className="relative h-48 rounded-xl overflow-hidden bg-surface-container mb-3">
                  <button
                    type="button"
                    onClick={() => navigateTo('product-details', { productId: item.id })}
                    className="w-full h-full block"
                  >
                    <SafeImage
                      src={item.image}
                      alt={item.imageAlt}
                      className="w-full h-full object-cover hover:scale-105 transition-transform"
                    />
                  </button>
                  {itemBadgeText(item, lang) && (
                    <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-md bg-secondary text-on-secondary font-label-sm text-label-sm font-bold">
                      {itemBadgeText(item, lang)}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-label-sm text-label-sm text-secondary font-semibold">
                    {formatBrand(item.brand, lang) || 'PetNestle'}
                  </span>
                  <StockBadge item={item} lang={lang} />
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('product-details', { productId: item.id })}
                  className="block text-start font-headline-sm text-base text-primary font-bold mt-1 hover:text-secondary transition-colors line-clamp-2"
                >
                  {lang === 'ar' ? item.title : item.titleEn}
                </button>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 line-clamp-2" dir="auto">
                  {itemSubtitle(item, lang)}
                </p>
              </div>

              <div className="pt-3 border-t border-surface-container-high flex items-center justify-between gap-2">
                <div>
                  <span className="font-headline-sm text-lg text-primary font-bold tabular-nums">
                    {item.price.toLocaleString('en-US')} {lang === 'ar' ? 'ر.س' : 'SAR'}
                  </span>
                  {item.originalPrice && (
                    <span className="block font-label-sm text-label-sm line-through text-outline tabular-nums">
                      {item.originalPrice.toLocaleString('en-US')} {lang === 'ar' ? 'ر.س' : 'SAR'}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => addToCart(item.id, 1)}
                  disabled={!getStockInfo(item).canPurchase}
                  className="bg-primary hover:bg-tertiary text-on-primary font-label-md text-label-md font-bold px-3.5 py-2.5 rounded-xl transition-colors flex items-center gap-1 disabled:bg-surface-container-high disabled:text-on-surface-variant disabled:cursor-not-allowed"
                >
                  <span className="material-symbols-outlined text-base">add_shopping_cart</span>
                  <span>{dict.actions.addToCart}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION 7: Store Advantages + Verified Customer Testimonials */}
      <section className="bg-surface-container-low py-16 px-4 md:px-margin">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: 'medical_services',
                title: lang === 'ar' ? 'معاينة قبل الحجز' : 'View Before You Reserve',
                desc: lang === 'ar' ? 'يمكنك معاينة الطير ومناقشة وثائقه مع الفريق قبل الحجز.' : 'Examine the bird and discuss its documents with our team before reserving.',
              },
              {
                icon: 'qr_code_2',
                title: lang === 'ar' ? 'حجول ووثائق متاحة' : 'Rings & Documents',
                desc: lang === 'ar' ? 'اطلب عرض الوثائق والفحوص المتاحة لكل طير.' : 'Ask to review the documents and screening available for each bird.',
              },
              {
                icon: 'local_shipping',
                title: lang === 'ar' ? 'توصيل يُنسَّق معك' : 'Coordinated Delivery',
                desc: lang === 'ar' ? 'استلام من صالة الهفوف أو توصيل حسب المدينة والطلب.' : 'Showroom pickup in Al-Hofuf or delivery arranged per city and order.',
              },
              {
                icon: 'support_agent',
                title: lang === 'ar' ? 'متابعة ما بعد الاقتناء' : 'Post-Purchase Support',
                desc: lang === 'ar' ? 'إرشادات تغذية وترويض من فريق المعرض عبر واتساب.' : 'Nutrition and taming guidance from our team on WhatsApp.',
              },
            ].map((adv) => (
              <div
                key={adv.title}
                className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/20 space-y-3 shadow-sm"
              >
                <div className="w-12 h-12 rounded-xl bg-primary text-secondary-fixed flex items-center justify-center">
                  <span className="material-symbols-outlined text-2xl">{adv.icon}</span>
                </div>
                <h3 className="font-headline-sm text-base text-primary font-bold">{adv.title}</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{adv.desc}</p>
              </div>
            ))}
          </div>

          <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto">
              <span className="font-label-md text-label-md text-secondary font-bold">
                {dict.home.advantagesSub}
              </span>
              <h2 className="font-headline-lg text-headline-lg text-primary mt-1">
                {dict.home.advantagesTitle}
              </h2>
            </div>

            <div className="max-w-3xl mx-auto rounded-2xl bg-secondary-fixed/40 border border-secondary/30 p-3.5 flex items-start gap-2.5">
              <span className="material-symbols-outlined text-secondary shrink-0">info</span>
              <p className="font-label-md text-label-md text-on-secondary-fixed leading-relaxed">
                {lang === 'ar'
                  ? 'التقييمات أدناه نماذج توضيحية لعرض شكل القسم فقط، وليست تقييمات موثقة؛ تُستبدل بتقييمات حقيقية بعد الإطلاق.'
                  : 'The reviews below are illustrative samples showing the section layout only, not verified testimonials; they will be replaced with genuine reviews after launch.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {HOME_TESTIMONIALS.map((t) => (
                <div
                  key={t.author}
                  className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/25 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center gap-1 text-secondary">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <span
                        key={s}
                        className="material-symbols-outlined text-lg material-symbols-filled"
                      >
                        star
                      </span>
                    ))}
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface leading-relaxed">
                    {t.quote}
                  </p>
                  <div className="pt-3 border-t border-surface-container-high">
                    <p className="font-label-lg text-label-lg text-primary font-bold">{t.author}</p>
                    <p className="font-label-sm text-label-sm text-on-surface-variant">{t.meta}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8: Al-Hofuf Branch + Virtual Tour + WhatsApp Concierge */}
      <section className="max-w-7xl mx-auto px-4 md:px-margin space-y-12">
        <div className="bg-surface-container-lowest rounded-3xl overflow-hidden border border-outline-variant/30 shadow-lg grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 p-8 sm:p-12 space-y-6">
            <span className="inline-flex items-center gap-1.5 text-secondary font-label-md text-label-md font-bold">
              <span className="material-symbols-outlined text-base">location_on</span>
              {lang === 'ar' ? 'زورونا في واحة الأحساء' : 'Visit Us in Al Ahsa Oasis'}
            </span>
            <h2 className="font-headline-lg text-headline-lg text-primary">
              {dict.home.hofufShowroomTitle}
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
              {dict.home.hofufShowroomDesc}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => setVirtualTourOpen(true)}
                className="inline-flex items-center gap-2 bg-primary hover:bg-tertiary text-on-primary font-label-lg text-label-lg font-bold px-6 py-3.5 rounded-xl transition-colors shadow-md"
              >
                <span className="material-symbols-outlined">360</span>
                <span>{dict.home.virtualTourBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => navigateTo('contact-us')}
                className="inline-flex items-center gap-2 bg-surface-container hover:bg-surface-container-high text-primary font-label-lg text-label-lg font-bold px-6 py-3.5 rounded-xl transition-colors"
              >
                <span className="material-symbols-outlined">calendar_month</span>
                <span>{dict.home.bookVisitBtn}</span>
              </button>
            </div>
          </div>
          <div className="lg:col-span-6 relative h-80 lg:h-full min-h-[320px]">
            <SafeImage
              src={HOFUF_MAP_IMAGE_URL}
              alt={lang === 'ar' ? 'موقع صالة العرض في الهفوف بالأحساء' : 'Showroom location in Al-Hofuf, Al-Ahsa'}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* WhatsApp Concierge Banner */}
        <div className="bg-tertiary text-on-tertiary rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 text-start">
            <h3 className="font-headline-md text-headline-md text-surface-bright">
              {dict.home.whatsappBannerTitle}
            </h3>
            <p className="font-body-md text-body-md text-primary-fixed-dim">
              {dict.home.whatsappBannerDesc}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-secondary-container hover:bg-secondary text-on-secondary-fixed hover:text-on-secondary font-label-lg text-label-lg font-bold px-6 py-3.5 rounded-xl transition-colors shadow-md"
            >
              <WhatsAppIcon className="w-5 h-5" />
              <span>{dict.home.whatsappCta}</span>
            </a>
            <button
              type="button"
              onClick={() => navigateTo('avian-care-and-dna')}
              className="inline-flex items-center gap-2 bg-primary hover:bg-primary-container text-surface-bright font-label-lg text-label-lg font-semibold px-6 py-3.5 rounded-xl border border-primary-fixed/30 transition-colors"
            >
              <span className="material-symbols-outlined">qr_code_scanner</span>
              <span>{dict.home.dnaCta}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Virtual 3D Showroom Modal */}
      {virtualTourOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl border border-outline-variant/40">
            <div className="bg-primary text-on-primary px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary-fixed">360</span>
                <h3 className="font-headline-sm text-lg font-bold">
                  {dict.home.tourModalTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setVirtualTourOpen(false)}
                className="p-1.5 rounded-lg hover:bg-tertiary transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-6 sm:p-8 space-y-6">
              <div className="relative h-72 sm:h-96 rounded-2xl overflow-hidden bg-surface-container">
                <SafeImage
                  src={VIRTUAL_TOUR_ROOMS[activeTourIndex].image}
                  alt={VIRTUAL_TOUR_ROOMS[activeTourIndex].titleEn}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-4 right-4 left-4 bg-primary/90 text-surface-bright p-4 rounded-xl backdrop-blur-sm">
                  <p className="font-headline-sm text-lg font-bold text-secondary-fixed">
                    {lang === 'ar'
                      ? VIRTUAL_TOUR_ROOMS[activeTourIndex].titleAr
                      : VIRTUAL_TOUR_ROOMS[activeTourIndex].titleEn}
                  </p>
                  <p className="font-body-sm text-body-sm text-primary-fixed-dim mt-0.5">
                    {lang === 'ar'
                      ? VIRTUAL_TOUR_ROOMS[activeTourIndex].subtitleAr
                      : VIRTUAL_TOUR_ROOMS[activeTourIndex].subtitleEn}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {VIRTUAL_TOUR_ROOMS.map((room, idx) => (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => setActiveTourIndex(idx)}
                    className={`p-3 rounded-xl text-start border transition-all ${
                      activeTourIndex === idx
                        ? 'border-secondary bg-secondary-fixed/40 text-primary font-bold'
                        : 'border-outline-variant/30 bg-surface-container-low text-on-surface-variant hover:border-primary/40'
                    }`}
                  >
                    <p className="font-label-md text-label-md line-clamp-1">
                      {lang === 'ar' ? room.titleAr : room.titleEn}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

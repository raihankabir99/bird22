import React, { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { StockBadge } from '../components/StockBadge';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { useStore } from '../context/StoreContext';
import { whatsappLink } from '../data/storeData';
import { t } from '../i18n/translations';
import {
  formatGender,
  galleryLabel,
  getStockInfo,
  itemAge,
  itemBadgeText,
  itemDescription,
  itemDiet,
  itemLocation,
  itemWeight,
} from '../lib/catalog';

const CROSS_SELL_IDS = ['italian-cage-vip', 'java-playstand-lg', 'calcium-d3-500'];

export const ProductDetailsPage: React.FC = () => {
  const {
    lang,
    catalog,
    selectedProductId,
    reviews,
    addReview,
    addToCart,
    toggleWishlist,
    wishlistIds,
    navigateTo,
    showToast,
  } = useStore();

  const dict = t[lang];
  const item = catalog.find((c) => c.id === selectedProductId) || catalog[0];
  const gallery =
    item.gallery && item.gallery.length > 0
      ? item.gallery
      : [{ url: item.image, label: lang === 'ar' ? 'الصورة الرئيسية' : 'Main Photo', alt: item.imageAlt }];

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [fulfillment, setFulfillment] = useState<'pickup' | 'vip'>('pickup');
  const [activeTab, setActiveTab] = useState<'specs' | 'package' | 'warranty' | 'reviews'>('specs');
  const [bundleIds, setBundleIds] = useState<string[]>(['java-playstand-lg', 'calcium-d3-500']);
  const [speakingPhrase, setSpeakingPhrase] = useState<string | null>(null);

  // Review form state
  const [revAuthor, setRevAuthor] = useState('');
  const [revCity, setRevCity] = useState(lang === 'ar' ? 'الأحساء' : 'Al-Ahsa');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');

  const isWishlisted = wishlistIds.includes(item.id);
  const stock = getStockInfo(item);
  const crossSellProducts = CROSS_SELL_IDS.map((id) => catalog.find((c) => c.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .filter((p) => p.id !== item.id);

  const playSpeechPhrase = (phrase: string) => {
    setSpeakingPhrase(phrase);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(phrase);
        utterance.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
        utterance.rate = 0.92;
        utterance.onend = () => setSpeakingPhrase(null);
        utterance.onerror = () => setSpeakingPhrase(null);
        window.speechSynthesis.speak(utterance);
      } catch {
        setTimeout(() => setSpeakingPhrase(null), 2200);
      }
    } else {
      setTimeout(() => setSpeakingPhrase(null), 2200);
    }
    showToast(`${lang === 'ar' ? 'جاري تشغيل نبرة النطق:' : 'Playing speech phrase:'} "${phrase}"`, 'info');
  };

  const handleShare = () => {
    const shareText = `${lang === 'ar' ? item.title : item.titleEn} (${item.ringNumber || item.code}) - ${item.price.toLocaleString('en-US')} ${lang === 'ar' ? 'ر.س' : 'SAR'} | PetNestle Al-Ahsa`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
    showToast(lang === 'ar' ? 'تم نسخ رابط ومواصفات الطير للمشاركة' : 'Copied product specs to clipboard', 'success');
  };

  const toggleCrossSell = (id: string) => {
    setBundleIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const bundleSum = bundleIds.reduce((sum, id) => {
    const prod = catalog.find((p) => p.id === id);
    return sum + (prod ? prod.price : 0);
  }, 0);
  const bundleDiscounted = Math.round(bundleSum * 0.85);

  const handleAddCrossSellBundle = () => {
    addToCart(item.id, 1);
    bundleIds.forEach((id) => addToCart(id, 1));
    showToast(lang === 'ar' ? 'تمت إضافة الطير وملحقاته المختارة للسلة مع خصم الباقة!' : 'Added item and selected bundle to cart with 15% discount!', 'success');
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revAuthor.trim() || !revComment.trim()) {
      showToast(lang === 'ar' ? 'يرجى كتابة الاسم والتعليق أولاً' : 'Please provide your name and review comment', 'error');
      return;
    }
    addReview({
      author: revAuthor.trim(),
      city: revCity.trim() || (lang === 'ar' ? 'الأحساء' : 'Al-Ahsa'),
      rating: revRating,
      comment: revComment.trim(),
      orderNumber: `#BL-${Math.floor(8900 + Math.random() * 999)}`,
    });
    setRevAuthor('');
    setRevComment('');
  };

  const activePhoto = gallery[Math.min(activeImageIdx, gallery.length - 1)];

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-margin py-8 pb-32 lg:pb-8 space-y-12">
      {/* Breadcrumbs */}
      <nav className="flex flex-wrap items-center gap-2 font-label-md text-label-md text-on-surface-variant">
        <button type="button" onClick={() => navigateTo('home')} className="hover:text-primary">
          {dict.nav.home}
        </button>
        <span className={`material-symbols-outlined text-sm ${lang === 'ar' ? 'rotate-180' : ''}`}>
          chevron_right
        </span>
        <button
          type="button"
          onClick={() => navigateTo('catalog', { category: item.category })}
          className="hover:text-primary"
        >
          {item.segment === 'parrot' ? dict.nav.rareBirds : dict.nav.food}
        </button>
        <span className={`material-symbols-outlined text-sm ${lang === 'ar' ? 'rotate-180' : ''}`}>
          chevron_right
        </span>
        <span className="text-primary font-bold truncate max-w-xs">{lang === 'ar' ? item.title : item.titleEn}</span>
      </nav>

      {/* Main 7/5 Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Right/Gallery Column (7 cols in RTL) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="relative rounded-3xl overflow-hidden bg-surface-container-lowest border border-outline-variant/30 shadow-md">
            <SafeImage
              src={activePhoto.url}
              alt={activePhoto.alt}
              className="w-full h-[380px] sm:h-[490px] object-cover"
              loading="eager"
            />
            {itemBadgeText(item, lang) && (
              <span className="absolute top-4 right-4 px-3.5 py-1.5 rounded-xl bg-primary/90 text-secondary-fixed font-label-md text-label-md font-bold backdrop-blur-sm shadow-md">
                {itemBadgeText(item, lang)}
              </span>
            )}
            <span className="absolute bottom-4 right-4 px-3 py-1 rounded-lg bg-inverse-surface/85 text-inverse-on-surface font-label-sm text-label-sm">
              {galleryLabel(item, activeImageIdx, activePhoto.label, lang)}
            </span>
          </div>

          {/* Speech Phrases Player if parrot has speechPhrases */}
          {item.speechPhrases && item.speechPhrases.length > 0 && (
            <div className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-label-md text-label-md text-primary font-bold flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary">record_voice_over</span>
                  <span>{dict.product.speechTitle}</span>
                </span>
                {speakingPhrase && (
                  <span className="text-label-sm font-label-sm text-secondary font-bold animate-pulse">
                    {dict.product.playing}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {item.speechPhrases.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => playSpeechPhrase(phrase)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-label-md text-label-md border transition-all ${
                      speakingPhrase === phrase
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface-container-low text-primary border-outline-variant/30 hover:border-secondary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-base text-secondary">
                      volume_up
                    </span>
                    <span>&quot;{phrase}&quot;</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Thumbnails */}
          {gallery.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {gallery.map((img, idx) => (
                <button
                  key={`${img.label}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`rounded-2xl overflow-hidden border-2 transition-all bg-surface-container-lowest ${
                    activeImageIdx === idx
                      ? 'border-secondary shadow-md'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <SafeImage src={img.url} alt={img.alt} className="w-full h-20 object-cover" />
                  <span className="block py-1 text-center font-label-sm text-label-sm text-on-surface-variant truncate px-1">
                    {galleryLabel(item, idx, img.label, lang)}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Mini Trust Bar */}
          <div className="grid grid-cols-3 gap-3 bg-surface-container-low p-4 rounded-2xl border border-outline-variant/20">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">verified_user</span>
              <span className="font-label-sm text-label-sm font-bold text-primary">
                {lang === 'ar' ? 'بيانات الحجل' : 'Leg Band Details'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary">biotech</span>
              <span className="font-label-sm text-label-sm font-bold text-primary">
                {lang === 'ar' ? 'تقارير الفحص عند الطلب' : 'Screening Reports on Request'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">workspace_premium</span>
              <span className="font-label-sm text-label-sm font-bold text-primary">
                {lang === 'ar' ? 'شروط الضمان بالكتابة' : 'Written Warranty Terms'}
              </span>
            </div>
          </div>
        </div>

        {/* Left/Purchase Panel (5 cols in RTL) */}
        <div className="lg:col-span-5 bg-surface-container-lowest rounded-3xl p-6 sm:p-8 border border-outline-variant/30 shadow-lg space-y-6 lg:sticky lg:top-44">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StockBadge item={item} lang={lang} size="md" />
            <span className="font-label-sm text-label-sm text-outline tabular-nums">
              {item.segment === 'parrot' ? dict.card.code : dict.card.productCode}: {item.ringNumber || item.code}
            </span>
          </div>

          <div>
            <h1 className="font-headline-md text-2xl text-primary font-bold leading-snug">
              {lang === 'ar' ? item.title : item.titleEn}
            </h1>
            {item.scientificName && (
              <p className="font-label-md text-label-md text-secondary italic mt-1" dir="ltr">
                {item.scientificName}
              </p>
            )}
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-2 leading-relaxed" dir="auto">
              {itemDescription(item, lang)}
            </p>
          </div>

          {/* Pricing */}
          <div className="bg-surface-container-low rounded-2xl p-4 space-y-2 border border-outline-variant/20">
            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline gap-2">
                <span className="font-display-lg text-3xl text-primary font-bold tabular-nums">
                  {item.price.toLocaleString('en-US')}
                </span>
                <span className="font-label-lg text-label-lg text-primary font-bold">{lang === 'ar' ? 'ر.س' : 'SAR'}</span>
                {item.originalPrice && (
                  <span className="font-body-sm text-body-sm line-through text-outline tabular-nums">
                    {item.originalPrice.toLocaleString('en-US')} {lang === 'ar' ? 'ر.س' : 'SAR'}
                  </span>
                )}
              </div>
              <span className="font-label-sm text-label-sm text-tertiary font-bold">
                {lang === 'ar' ? 'شامل ضريبة القيمة المضافة' : 'VAT Included'}
              </span>
            </div>
          </div>

          {/* Genetics & Specs Quick Grid */}
          <div className="grid grid-cols-2 gap-3 text-label-md font-label-md">
            {item.age && (
              <div className="p-3.5 rounded-xl bg-surface-container-low">
                <span className="text-outline block text-label-sm">{lang === 'ar' ? 'العمر' : 'Age'}</span>
                <strong className="text-primary" dir="auto">{itemAge(item, lang)}</strong>
              </div>
            )}
            {item.gender && (
              <div className="p-3.5 rounded-xl bg-surface-container-low">
                <span className="text-outline block text-label-sm">{lang === 'ar' ? 'الجنس (DNA)' : 'Gender (DNA)'}</span>
                <strong className="text-primary">{formatGender(item.gender, lang)}</strong>
              </div>
            )}
            {item.weight && (
              <div className="p-3.5 rounded-xl bg-surface-container-low">
                <span className="text-outline block text-label-sm">{lang === 'ar' ? 'الوزن والحجم' : 'Weight'}</span>
                <strong className="text-primary" dir="auto">{itemWeight(item, lang)}</strong>
              </div>
            )}
            <div className="p-3.5 rounded-xl bg-surface-container-low">
              <span className="text-outline block text-label-sm">{lang === 'ar' ? 'الموقع الحالي' : 'Location'}</span>
              <strong className="text-primary" dir="auto">{itemLocation(item, lang)}</strong>
            </div>
          </div>

          {/* Fulfillment Options */}
          <div className="space-y-2">
            <p className="font-label-md text-label-md text-primary font-bold">{lang === 'ar' ? 'طريقة الاستلام:' : 'Fulfillment Method:'}</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFulfillment('pickup')}
                className={`p-3.5 rounded-xl border text-start transition-all ${
                  fulfillment === 'pickup'
                    ? 'border-primary bg-primary/5 text-primary font-bold'
                    : 'border-outline-variant/30 text-on-surface-variant'
                }`}
              >
                <p className="font-label-md text-label-md">{lang === 'ar' ? 'استلام فرع الهفوف' : 'Al-Hofuf Pickup'}</p>
                <p className="font-label-sm text-label-sm">{lang === 'ar' ? 'مجاناً • فحص مباشر' : 'Free • Direct Vet Check'}</p>
              </button>
              <button
                type="button"
                onClick={() => setFulfillment('vip')}
                className={`p-3.5 rounded-xl border text-start transition-all ${
                  fulfillment === 'vip'
                    ? 'border-primary bg-primary/5 text-primary font-bold'
                    : 'border-outline-variant/30 text-on-surface-variant'
                }`}
              >
                <p className="font-label-md text-label-md">{lang === 'ar' ? 'توصيل VIP مكيف' : 'VIP Climate Shipping'}</p>
                <p className="font-label-sm text-label-sm">{lang === 'ar' ? 'لجميع مدن المملكة' : 'Across all KSA regions'}</p>
              </button>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="space-y-3 pt-2">
            <button
              type="button"
              disabled={!stock.canPurchase}
              title={!stock.canPurchase ? dict.stock.reservedNote : undefined}
              onClick={() => {
                addToCart(item.id, 1);
                navigateTo('cart');
              }}
              className="w-full bg-primary hover:bg-tertiary text-on-primary font-label-lg text-label-lg font-bold py-4 rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 disabled:bg-surface-container-high disabled:text-on-surface-variant disabled:cursor-not-allowed disabled:shadow-none disabled:hover:bg-surface-container-high"
            >
              <span className="material-symbols-outlined">
                {stock.canPurchase ? 'shopping_bag' : 'verified_user'}
              </span>
              <span>
                {!stock.canPurchase
                  ? stock.state === 'reserved'
                    ? dict.stock.reservedShort
                    : dict.stock.soldOutShort
                  : item.segment === 'parrot'
                    ? (lang === 'ar' ? 'حجز وإتمام الاقتناء الآن' : 'Reserve & Complete Acquisition')
                    : dict.actions.addToCart}
              </span>
            </button>

            {!stock.canPurchase && (
              <div className="space-y-2">
                <p className="font-label-sm text-label-sm text-on-surface-variant leading-relaxed">
                  {stock.state === 'reserved' ? dict.stock.reservedNote : dict.stock.out}
                </p>
                <button
                  type="button"
                  onClick={() => navigateTo('contact-us')}
                  className="w-full bg-surface-container border border-outline-variant/40 hover:border-primary text-primary font-label-md text-label-md font-bold py-3 rounded-xl transition-colors"
                >
                  {lang === 'ar' ? 'استفسر عن طير مشابه متاح' : 'Ask about a similar available bird'}
                </button>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => toggleWishlist(item.id)}
                className={`py-2.5 px-3 rounded-xl border font-label-md text-label-md font-bold flex items-center justify-center gap-1.5 transition-colors ${
                  isWishlisted
                    ? 'bg-secondary-fixed border-secondary text-on-secondary-fixed'
                    : 'bg-surface-container-low border-outline-variant/30 text-primary hover:border-secondary'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-lg ${
                    isWishlisted ? 'material-symbols-filled' : ''
                  }`}
                >
                  favorite
                </span>
                <span>{isWishlisted ? (lang === 'ar' ? 'محفوظة' : 'Saved') : dict.actions.wishlist}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="py-2.5 px-3 rounded-xl border border-outline-variant/30 bg-surface-container-low hover:bg-surface-container text-primary font-label-md text-label-md font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <span className="material-symbols-outlined text-lg">share</span>
                <span>{dict.actions.share}</span>
              </button>

              <a
                href={whatsappLink(
                  `السلام عليكم، أستفسر عن ${item.title} (${item.ringNumber || item.code})`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-xl bg-tertiary text-on-tertiary hover:bg-primary font-label-md text-label-md font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <WhatsAppIcon className="w-5 h-5" />
                <span>{dict.actions.whatsapp}</span>
              </a>
            </div>
          </div>

          {item.dnaCertId && (
            <button
              type="button"
              onClick={() => navigateTo('avian-care-and-dna')}
              className="w-full py-3 px-4 rounded-xl bg-secondary-fixed/50 hover:bg-secondary-fixed text-on-secondary-fixed font-label-md text-label-md font-bold flex items-center justify-between transition-colors"
            >
              <span className="flex items-center gap-2">
                <span className="material-symbols-outlined text-lg">qr_code_2</span>
                <span>{lang === 'ar' ? `التحقق من الشهادة الوراثية ${item.dnaCertId}` : `Verify Genetic Cert ${item.dnaCertId}`}</span>
              </span>
              <span className={`material-symbols-outlined text-base ${lang === 'ar' ? 'rotate-180' : ''}`}>
                arrow_forward
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Interactive 4-Tab Section */}
      <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-sm overflow-hidden">
        <div className="flex overflow-x-auto border-b border-surface-container-high bg-surface-container-low no-scrollbar">
          {[
            { id: 'specs' as const, label: dict.product.vetSpecsTab },
            { id: 'package' as const, label: dict.product.packageTab },
            { id: 'warranty' as const, label: dict.product.warrantyTab },
            { id: 'reviews' as const, label: dict.product.reviewsTab(reviews.length) },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-4 whitespace-nowrap font-label-lg text-label-lg transition-colors ${
                activeTab === tab.id
                  ? 'bg-surface-container-lowest text-primary font-bold border-b-2 border-secondary'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6 sm:p-10">
          {activeTab === 'specs' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="font-headline-sm text-lg text-primary font-bold">
                  {lang === 'ar' ? 'السجل الصحي والغذائي المعتمد' : 'Certified Health & Nutritional Record'}
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed" dir="auto">
                  {itemDescription(item, lang)}
                </p>
                {item.diet && (
                  <div className="p-4 rounded-xl bg-surface-container-low">
                    <span className="font-label-sm text-label-sm text-secondary font-bold">
                      {dict.product.dietLabel}
                    </span>
                    <p className="font-body-sm text-body-sm text-primary font-semibold mt-1" dir="auto">
                      {itemDiet(item, lang)}
                    </p>
                  </div>
                )}
              </div>
              <div className="space-y-4 bg-surface-container-low p-6 rounded-2xl">
                <h4 className="font-headline-sm text-base text-primary font-bold">
                  {dict.product.pcrResults}
                </h4>
                <ul className="space-y-3 font-body-sm text-body-sm">
                  <li className="flex items-center justify-between py-2 border-b border-outline-variant/20">
                    <span>{dict.product.pbfd}</span>
                    <span className="text-tertiary font-bold">{dict.product.negative}</span>
                  </li>
                  <li className="flex items-center justify-between py-2 border-b border-outline-variant/20">
                    <span>{dict.product.apv}</span>
                    <span className="text-tertiary font-bold">{dict.product.negative}</span>
                  </li>
                  <li className="flex items-center justify-between py-2">
                    <span>{dict.product.chlamydia}</span>
                    <span className="text-tertiary font-bold">{dict.product.negative}</span>
                  </li>
                </ul>
                <p className="font-label-sm text-label-sm text-on-surface-variant leading-relaxed pt-3 border-t border-outline-variant/20">
                  {lang === 'ar'
                    ? 'بيانات توضيحية لعرض شكل التقرير؛ تُستبدل بتقارير الفحص الفعلية المتاحة لكل طير عند الطلب.'
                    : 'Illustrative data showing the report layout; replaced by each bird\u2019s actual available screening reports on request.'}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'package' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {dict.product.packageItems.map((pkg) => (
                <div key={pkg.title} className="p-6 rounded-2xl bg-surface-container-low space-y-3">
                  <span className="material-symbols-outlined text-3xl text-secondary">
                    folder_special
                  </span>
                  <h4 className="font-headline-sm text-base text-primary font-bold">{pkg.title}</h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{pkg.desc}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'warranty' && (
            <div className="space-y-4 font-body-md text-body-md text-on-surface-variant leading-relaxed max-w-3xl">
              <h3 className="font-headline-sm text-lg text-primary font-bold">
                {lang === 'ar' ? 'سياسة الضمان والشروط' : 'Warranty Policy & Terms'}
              </h3>
              <p>{dict.product.warrantyText}</p>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-4">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-5 rounded-2xl bg-surface-container-low border border-outline-variant/20 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-label-lg text-label-lg text-primary font-bold">
                          {rev.author}
                        </p>
                        <p className="font-label-sm text-label-sm text-on-surface-variant">
                          {rev.city} • {lang === 'ar' ? 'طلب رقم' : 'Order'} {rev.orderNumber}
                        </p>
                      </div>
                      <span className="font-label-sm text-label-sm text-outline">
                        {rev.dateLabel}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5 text-secondary">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <span
                          key={i}
                          className="material-symbols-outlined text-base material-symbols-filled"
                        >
                          star
                        </span>
                      ))}
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleReviewSubmit}
                className="lg:col-span-5 bg-surface-container-low p-6 rounded-2xl border border-outline-variant/25 space-y-4"
              >
                <h4 className="font-headline-sm text-base text-primary font-bold">
                  {dict.product.addReviewTitle}
                </h4>
                <input
                  type="text"
                  value={revAuthor}
                  onChange={(e) => setRevAuthor(e.target.value)}
                  placeholder={dict.product.authorPlaceholder}
                  className="w-full bg-surface-container-lowest rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={revCity}
                    onChange={(e) => setRevCity(e.target.value)}
                    placeholder={dict.product.cityPlaceholder}
                    className="w-full bg-surface-container-lowest rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
                  />
                  <select
                    value={revRating}
                    onChange={(e) => setRevRating(Number(e.target.value))}
                    className="w-full bg-surface-container-lowest rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
                  >
                    <option value={5}>{dict.product.rating5}</option>
                    <option value={4}>{dict.product.rating4}</option>
                  </select>
                </div>
                <textarea
                  rows={3}
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder={dict.product.commentPlaceholder}
                  className="w-full bg-surface-container-lowest rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
                />
                <button
                  type="submit"
                  className="w-full bg-primary hover:bg-tertiary text-on-primary font-label-lg text-label-lg font-bold py-3 rounded-xl transition-colors"
                >
                  {dict.product.publishReview}
                </button>
              </form>
            </div>
          )}
        </div>
      </section>

      {/* Companion Cross-sell Bundle */}
      {crossSellProducts.length > 0 && (
        <section className="bg-surface-container-low rounded-3xl p-6 sm:p-10 border border-outline-variant/25 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="font-label-md text-label-md text-secondary font-bold">
                {dict.product.crossSellSub}
              </span>
              <h2 className="font-headline-md text-xl text-primary font-bold mt-0.5">
                {dict.product.crossSellTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={handleAddCrossSellBundle}
              className="bg-secondary-container hover:bg-secondary text-on-secondary-fixed hover:text-on-secondary font-label-lg text-label-lg font-bold px-6 py-3.5 rounded-xl transition-colors tabular-nums"
            >
              {lang === 'ar' ? 'إضافة المختارة معاً (' : 'Add Selected Bundle ('}
              {(item.price + bundleDiscounted).toLocaleString('en-US')} {lang === 'ar' ? 'ر.س)' : 'SAR)'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {crossSellProducts.map((prod) => {
              const checked = bundleIds.includes(prod.id);
              return (
                <div
                  key={prod.id}
                  onClick={() => toggleCrossSell(prod.id)}
                  className={`cursor-pointer rounded-2xl p-4 border-2 transition-all bg-surface-container-lowest flex items-center gap-4 ${
                    checked ? 'border-secondary shadow-md' : 'border-outline-variant/25 opacity-80'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {}}
                    className="accent-secondary w-5 h-5 shrink-0"
                  />
                  <SafeImage
                    src={prod.image}
                    alt={prod.imageAlt}
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-label-md text-label-md text-primary font-bold line-clamp-2">
                      {lang === 'ar' ? prod.title : prod.titleEn}
                    </p>
                    <p className="font-label-md text-label-md text-secondary font-bold mt-1 tabular-nums">
                      {prod.price.toLocaleString('en-US')} {lang === 'ar' ? 'ر.س' : 'SAR'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Mobile sticky purchase bar */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 bg-surface-container-lowest/95 backdrop-blur-md border-t border-outline-variant/30 shadow-[0_-4px_20px_rgba(0,53,39,0.08)]">
        <div className="max-w-7xl mx-auto px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] flex items-center gap-3">
          <div className="min-w-0">
            <p className="font-headline-sm text-lg text-primary font-bold tabular-nums">
              {item.price.toLocaleString('en-US')} {lang === 'ar' ? 'ر.س' : 'SAR'}
            </p>
            <p className="font-label-sm text-label-sm text-on-surface-variant truncate max-w-[42vw]">
              {lang === 'ar' ? item.title : item.titleEn}
            </p>
          </div>
          <button
            type="button"
            disabled={!stock.canPurchase}
            onClick={() => {
              addToCart(item.id, 1);
              navigateTo('cart');
            }}
            className="ms-auto shrink-0 inline-flex items-center justify-center gap-1.5 bg-primary hover:bg-tertiary text-on-primary font-label-md text-label-md font-bold px-5 py-3 rounded-xl transition-colors disabled:bg-surface-container-high disabled:text-on-surface-variant disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-base">shopping_bag</span>
            <span>
              {!stock.canPurchase
                ? dict.stock.reservedShort
                : item.segment === 'parrot'
                  ? (lang === 'ar' ? 'احجز الآن' : 'Reserve now')
                  : dict.actions.addToCart}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

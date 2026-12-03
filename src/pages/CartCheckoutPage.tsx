import React, { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { useStore } from '../context/StoreContext';
import { whatsappLink } from '../data/storeData';
import { t } from '../i18n/translations';
import { itemSubtitle } from '../lib/catalog';

interface ConfirmedOrderSnapshot {
  trackingId: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  paymentMethod: string;
  shippingLabel: string;
  total: number;
  itemsCount: number;
}

export const CartCheckoutPage: React.FC = () => {
  const {
    lang,
    catalog,
    cart,
    cartSubtotal,
    shippingCost,
    couponCode,
    couponDiscount,
    cartTotal,
    shippingMethod,
    setShippingMethod,
    updateCartQuantity,
    removeFromCart,
    toggleWishlist,
    wishlistIds,
    applyCoupon,
    clearCart,
    addBooking,
    navigateTo,
    showToast,
  } = useStore();

  const dict = t[lang];
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [couponInput, setCouponInput] = useState(couponCode);
  const [deliveryNotes, setDeliveryNotes] = useState('');

  // Step 2 Form — starts empty so no old demo address is ever prefilled.
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [city, setCity] = useState('Al-Ahsa - Al-Hofuf');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(lang === 'ar' ? 'مدى' : 'mada');
  const [formErrors, setFormErrors] = useState<{ name?: string; phone?: string }>({});
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrderSnapshot | null>(null);

  const resolvedCartItems = cart
    .map((entry) => {
      const product = catalog.find((p) => p.id === entry.productId);
      return product ? { ...entry, product } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  const includedVat = Math.round((cartTotal * 15) / 115);

  const shippingLabelMap: Record<typeof shippingMethod, string> = {
    'hofuf-vip':
      lang === 'ar'
        ? 'توصيل VIP مكيف داخل الأحساء (الهفوف والمبرز)'
        : 'VIP Climate Delivery inside Al-Ahsa',
    'kingdom-ac':
      lang === 'ar'
        ? 'أسطول النقل المبرد لمدن المملكة (الرياض / الشرقية / جدة)'
        : 'Climate-Controlled Fleet across KSA (Riyadh / Dammam / Jeddah)',
    'store-pickup':
      lang === 'ar'
        ? 'استلام شخصي وفحص مباشر في فرع الهفوف'
        : 'In-person pickup & direct vet exam in Al-Hofuf',
  };

  const handleCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyCoupon(couponInput);
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();

    const nextErrors: { name?: string; phone?: string } = {};
    if (!recipientName.trim()) {
      nextErrors.name = lang === 'ar' ? 'يرجى إدخال اسم المستلم' : 'Please enter the recipient name';
    }
    if (!recipientPhone.trim()) {
      nextErrors.phone = lang === 'ar' ? 'يرجى إدخال رقم الجوال' : 'Please enter the mobile number';
    } else if (!/^(?:\+9665|05)\d{8}$/.test(recipientPhone.replace(/[\s-]/g, ''))) {
      nextErrors.phone =
        lang === 'ar'
          ? 'أدخل رقم جوال سعودي صحيح مثل 05xxxxxxxx'
          : 'Enter a valid Saudi mobile, e.g. 05xxxxxxxx';
    }
    setFormErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      showToast(lang === 'ar' ? 'يرجى تصحيح الحقول المطلوبة' : 'Please correct the highlighted fields', 'error');
      return;
    }

    const itemsSummary = resolvedCartItems
      .map((i) => `${lang === 'ar' ? i.product.title : i.product.titleEn} (×${i.quantity})`)
      .join(' + ');

    const created = addBooking({
      type: 'order',
      customerName: recipientName.trim(),
      phone: recipientPhone.trim(),
      details: `${itemsSummary} | ${city} | ${paymentMethod} | ${cartTotal.toLocaleString('en-US')} ${lang === 'ar' ? 'ر.س' : 'SAR'}`,
    });

    setConfirmedOrder({
      trackingId: created.id,
      customerName: recipientName.trim(),
      phone: recipientPhone.trim(),
      city,
      address: address.trim(),
      paymentMethod,
      shippingLabel: shippingLabelMap[shippingMethod],
      total: cartTotal,
      itemsCount: resolvedCartItems.reduce((s, c) => s + c.quantity, 0),
    });

    clearCart();
    setStep(3);
    showToast(lang === 'ar' ? `تم حفظ الطلب رقم ${created.id} كمسودة تجريبية — أرسله عبر واتساب لتأكيده` : `Order saved as draft #${created.id} — send it on WhatsApp to confirm`, 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-margin py-8 space-y-10">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 font-label-md text-label-md text-on-surface-variant">
        <button type="button" onClick={() => navigateTo('home')} className="hover:text-primary">
          {dict.nav.home}
        </button>
        <span className={`material-symbols-outlined text-sm ${lang === 'ar' ? 'rotate-180' : ''}`}>
          chevron_right
        </span>
        <span className="text-primary font-bold">{dict.cart.breadcrumbs}</span>
      </nav>

      {/* Stepper Header */}
      <div className="bg-surface-container-lowest rounded-2xl p-4 sm:p-6 border border-outline-variant/30 shadow-sm">
        <div className="grid grid-cols-3 gap-3">
          {[
            { num: 1 as const, title: dict.cart.step1 },
            { num: 2 as const, title: dict.cart.step2 },
            { num: 3 as const, title: dict.cart.step3 },
          ].map((s) => {
            const active = step === s.num;
            const passed = step > s.num;
            return (
              <div
                key={s.num}
                className={`flex items-center gap-3 p-3.5 rounded-xl transition-colors ${
                  active
                    ? 'bg-primary text-on-primary font-bold'
                    : passed
                      ? 'bg-primary/10 text-primary font-semibold'
                      : 'bg-surface-container-low text-on-surface-variant'
                }`}
              >
                <span className="w-8 h-8 rounded-full flex items-center justify-center font-bold bg-surface-container-lowest/20 shrink-0 tabular-nums">
                  {passed ? '✓' : s.num}
                </span>
                <div className="min-w-0">
                  <p className="font-label-md text-label-md truncate">{s.title}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* STEP 1: Cart Items & Shipping */}
      {step === 1 && (
        <>
          {resolvedCartItems.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-3xl p-12 text-center border border-outline-variant/30 space-y-4">
              <span className="material-symbols-outlined text-5xl text-outline">
                shopping_bag
              </span>
              <h2 className="font-headline-md text-2xl text-primary font-bold">
                {dict.cart.emptyTitle}
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-md mx-auto">
                {dict.cart.emptySub}
              </p>
              <button
                type="button"
                onClick={() => navigateTo('catalog', { category: 'all' })}
                className="bg-primary hover:bg-tertiary text-on-primary font-label-lg text-label-lg font-bold px-6 py-3.5 rounded-xl transition-colors"
              >
                {lang === 'ar' ? 'استكشاف الكتالوج الآن' : 'Explore Catalog Now'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Items & Shipping Options */}
              <div className="lg:col-span-8 space-y-6">
                {/* Live Bird Safety Banner */}
                <div className="bg-secondary-fixed/60 border border-secondary/30 rounded-2xl p-4.5 flex items-start gap-3">
                  <span className="material-symbols-outlined text-secondary text-2xl shrink-0 mt-0.5">
                    ac_unit
                  </span>
                  <div className="font-body-sm text-body-sm text-on-secondary-fixed space-y-0.5">
                    <strong>{dict.cart.protocolTitle}</strong> {dict.cart.protocolDesc}
                  </div>
                </div>

                {/* Items List */}
                <div className="space-y-4">
                  {resolvedCartItems.map(({ product, quantity }) => {
                    const isWish = wishlistIds.includes(product.id);
                    return (
                      <div
                        key={product.id}
                        className="bg-surface-container-lowest rounded-2xl p-4.5 border border-outline-variant/25 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-4"
                      >
                        <SafeImage
                          src={product.image}
                          alt={product.imageAlt}
                          className="w-full sm:w-28 h-36 sm:h-28 rounded-xl object-cover shrink-0 bg-surface-container"
                        />
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded bg-primary/10 text-primary font-label-sm text-label-sm font-bold">
                              {product.segment === 'parrot' ? (lang === 'ar' ? 'طير نادر مفحوص' : 'Verified Parrot') : (lang === 'ar' ? 'مستلزمات أصلية' : 'Original Supply')}
                            </span>
                            <span className="font-label-sm text-label-sm text-outline tabular-nums">
                              {product.ringNumber || product.code}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => navigateTo('product-details', { productId: product.id })}
                            className="text-start font-headline-sm text-base text-primary font-bold hover:text-secondary line-clamp-1"
                          >
                            {lang === 'ar' ? product.title : product.titleEn}
                          </button>
                          <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-1" dir="auto">
                            {itemSubtitle(product, lang)}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                if (!isWish) toggleWishlist(product.id);
                                removeFromCart(product.id);
                              }}
                              className="font-label-sm text-label-sm text-primary hover:text-secondary font-semibold"
                            >
                              {lang === 'ar' ? 'حفظ في المفضلة لاحقاً' : 'Save to wishlist for later'}
                            </button>
                            <button
                              type="button"
                              onClick={() => removeFromCart(product.id)}
                              className="font-label-sm text-label-sm text-error hover:underline font-semibold"
                            >
                              {lang === 'ar' ? 'حذف من السلة' : 'Remove from cart'}
                            </button>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3">
                          <p className="font-headline-sm text-lg text-primary font-bold tabular-nums">
                            {(product.price * quantity).toLocaleString('en-US')} {lang === 'ar' ? 'ر.س' : 'SAR'}
                          </p>
                          <div className="flex items-center border border-outline-variant/40 rounded-xl overflow-hidden bg-surface-container-low">
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(product.id, quantity - 1)}
                              className="px-3.5 py-1.5 font-bold hover:bg-surface-container transition-colors"
                            >
                              -
                            </button>
                            <span className="px-3.5 py-1.5 font-label-md text-label-md font-bold tabular-nums">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(product.id, quantity + 1)}
                              disabled={product.segment === 'parrot' && quantity >= 1}
                              className="px-3.5 py-1.5 font-bold hover:bg-surface-container disabled:opacity-45 transition-colors"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Shipping Selector */}
                <div className="bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant/25 space-y-4">
                  <h3 className="font-headline-sm text-base text-primary font-bold">
                    {dict.cart.shippingTitle}
                  </h3>
                  <div className="space-y-3">
                    {[
                      {
                        id: 'hofuf-vip' as const,
                        title:
                          lang === 'ar'
                            ? 'توصيل VIP مكيف داخل الأحساء (الهفوف والمبرز)'
                            : 'VIP Climate Delivery inside Al-Ahsa',
                        desc:
                          lang === 'ar'
                            ? 'تسليم في نفس اليوم بمركبة مجهزة ومكيفة'
                            : 'Same-day delivery in equipped climate vehicle',
                        cost: lang === 'ar' ? '50 ر.س' : '50 SAR',
                      },
                      {
                        id: 'kingdom-ac' as const,
                        title:
                          lang === 'ar'
                            ? 'نقل VIP مبرد لجميع مدن المملكة'
                            : 'Climate-Controlled Fleet across KSA (Riyadh / Dammam / Jeddah)',
                        desc:
                          lang === 'ar'
                            ? 'الرياض، الدمام، الخبر، الجبيل، جدة، مكة عبر أسطولنا المرخص'
                            : 'Riyadh, Dammam, Jeddah via our licensed fleet',
                        cost: lang === 'ar' ? '150 ر.س' : '150 SAR',
                      },
                      {
                        id: 'store-pickup' as const,
                        title:
                          lang === 'ar'
                            ? 'استلام شخصي من معرض الهفوف بالأحساء'
                            : 'In-person pickup at Al-Hofuf Showroom',
                        desc:
                          lang === 'ar'
                            ? 'معاينة فورية وفحص مجاني مع الطبيب البيطري قبل الاستلام'
                            : 'Instant viewing and complimentary vet check before receipt',
                        cost: lang === 'ar' ? 'مجاني' : 'Free',
                      },
                    ].map((opt) => (
                      <label
                        key={opt.id}
                        className={`flex items-center justify-between gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                          shippingMethod === opt.id
                            ? 'border-primary bg-primary/5'
                            : 'border-outline-variant/30 hover:border-primary/40'
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <input
                            type="radio"
                            name="shipping"
                            checked={shippingMethod === opt.id}
                            onChange={() => setShippingMethod(opt.id)}
                            className="accent-primary w-4 h-4"
                          />
                          <div>
                            <p className="font-label-lg text-label-lg text-primary font-bold">
                              {opt.title}
                            </p>
                            <p className="font-label-sm text-label-sm text-on-surface-variant">
                              {opt.desc}
                            </p>
                          </div>
                        </div>
                        <span className="font-label-lg text-label-lg font-bold text-secondary shrink-0 tabular-nums">
                          {opt.cost}
                        </span>
                      </label>
                    ))}
                  </div>

                  <div className="pt-2">
                    <label className="block font-label-md text-label-md text-primary font-bold mb-2">
                      {dict.cart.notesLabel}
                    </label>
                    <textarea
                      rows={2}
                      value={deliveryNotes}
                      onChange={(e) => setDeliveryNotes(e.target.value)}
                      placeholder={
                        lang === 'ar'
                          ? 'مثال: يفضل التواصل قبل الوصول بساعة، أو تجهيز عينة غذاء إضافية...'
                          : 'Example: Please call 1 hour prior to arrival...'
                      }
                      className="w-full bg-surface-container-low rounded-xl p-3.5 font-body-sm text-body-sm outline-none border border-outline-variant/30"
                    />
                  </div>
                </div>
              </div>

              {/* Sticky Order Summary */}
              <aside className="lg:col-span-4 bg-surface-container-lowest rounded-3xl p-6 border border-outline-variant/30 shadow-lg space-y-6 lg:sticky lg:top-44">
                <h2 className="font-headline-sm text-lg text-primary font-bold border-b border-surface-container-high pb-3">
                  {dict.cart.orderSummary}
                </h2>

                {/* Coupon Input */}
                <form onSubmit={handleCouponSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder={lang === 'ar' ? 'كود الخصم (AHSA10 أو AHSA25)' : 'Promo Code (AHSA10 or AHSA25)'}
                    className="flex-1 bg-surface-container-low rounded-xl px-3.5 py-2.5 font-label-md text-label-md outline-none border border-outline-variant/30"
                  />
                  <button
                    type="submit"
                    className="bg-tertiary hover:bg-primary text-on-tertiary font-label-md text-label-md font-bold px-4 py-2.5 rounded-xl transition-colors"
                  >
                    {dict.actions.apply}
                  </button>
                </form>

                <div className="space-y-3 text-body-sm font-body-sm">
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">{dict.cart.subtotal}</span>
                    <span className="font-bold text-primary tabular-nums">
                      {cartSubtotal.toLocaleString('en-US')} {lang === 'ar' ? 'ر.س' : 'SAR'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">{dict.cart.shippingCost}</span>
                    <span className="font-bold text-primary tabular-nums">
                      {shippingCost === 0 ? (lang === 'ar' ? 'مجاني' : 'Free') : `${shippingCost} ${lang === 'ar' ? 'ر.س' : 'SAR'}`}
                    </span>
                  </div>
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-tertiary font-bold">
                      <span>{lang === 'ar' ? `خصم كوبون (${couponCode})` : `Coupon Discount (${couponCode})`}</span>
                      <span className="tabular-nums">-{couponDiscount.toLocaleString('en-US')} {lang === 'ar' ? 'ر.س' : 'SAR'}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-label-sm text-outline">
                    <span>{dict.cart.vat}</span>
                    <span className="tabular-nums">{includedVat.toLocaleString('en-US')} {lang === 'ar' ? 'ر.س' : 'SAR'}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-surface-container-high flex items-baseline justify-between">
                  <span className="font-headline-sm text-base text-primary font-bold">{dict.cart.total}</span>
                  <span className="font-display-lg text-2xl text-primary font-bold tabular-nums">
                    {cartTotal.toLocaleString('en-US')} {lang === 'ar' ? 'ر.س' : 'SAR'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-full bg-primary hover:bg-tertiary text-on-primary font-label-lg text-label-lg font-bold py-4 rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
                >
                  <span>{dict.cart.proceedStep2}</span>
                  <span className={`material-symbols-outlined text-base ${lang === 'ar' ? 'rotate-180' : ''}`}>
                    arrow_forward
                  </span>
                </button>
              </aside>
            </div>
          )}
        </>
      )}

      {/* STEP 2: Recipient & Payment */}
      {step === 2 && (
        <form
          onSubmit={handleConfirmOrder}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          <div className="lg:col-span-8 bg-surface-container-lowest rounded-3xl p-6 sm:p-10 border border-outline-variant/30 shadow-sm space-y-6">
            <h2 className="font-headline-md text-xl text-primary font-bold">
              {lang === 'ar' ? 'بيانات المستلم ووسيلة السداد' : 'Recipient Details & Payment Gateway'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="font-label-md text-label-md font-bold text-primary">
                  {dict.cart.recipientName}
                </label>
                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => {
                    setRecipientName(e.target.value);
                    if (formErrors.name) setFormErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  aria-invalid={Boolean(formErrors.name)}
                  aria-describedby={formErrors.name ? 'recipient-name-error' : undefined}
                  className={`w-full bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border ${
                    formErrors.name ? 'border-error' : 'border-outline-variant/30'
                  }`}
                />
                {formErrors.name && (
                  <p id="recipient-name-error" className="font-label-sm text-label-sm text-error">
                    {formErrors.name}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <label className="font-label-md text-label-md font-bold text-primary">
                  {dict.cart.phone}
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={recipientPhone}
                  onChange={(e) => {
                    setRecipientPhone(e.target.value);
                    if (formErrors.phone) setFormErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  placeholder="+966 5x xxx xxxx"
                  aria-invalid={Boolean(formErrors.phone)}
                  aria-describedby={formErrors.phone ? 'recipient-phone-error' : undefined}
                  className={`w-full bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border text-start ${
                    formErrors.phone ? 'border-error' : 'border-outline-variant/30'
                  }`}
                />
                {formErrors.phone && (
                  <p id="recipient-phone-error" className="font-label-sm text-label-sm text-error">
                    {formErrors.phone}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <label className="font-label-md text-label-md font-bold text-primary">{dict.cart.city}</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
                >
                  <option value="Al-Ahsa - Al-Hofuf">Al-Ahsa - Al-Hofuf</option>
                  <option value="Al-Ahsa - Mubarraz">Al-Ahsa - Mubarraz</option>
                  <option value="Dammam / Khobar">Dammam / Khobar</option>
                  <option value="Riyadh">Riyadh</option>
                  <option value="Jeddah">Jeddah</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="font-label-md text-label-md font-bold text-primary">
                  {dict.cart.address}
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={lang === 'ar' ? 'الحي، الشارع، رقم المبنى' : 'District, street, building number'}
                  className="w-full bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-surface-container-high">
              <p className="font-label-lg text-label-lg font-bold text-primary">{dict.cart.paymentGateway}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(lang === 'ar' ? ['مدى', 'Apple Pay', 'VISA / Mastercard'] : ['mada', 'Apple Pay', 'VISA / Mastercard']).map(
                  (pm) => (
                    <button
                      key={pm}
                      type="button"
                      onClick={() => setPaymentMethod(pm)}
                      className={`p-3.5 rounded-xl border font-label-md text-label-md font-bold transition-all ${
                        paymentMethod === pm
                          ? 'bg-primary text-on-primary border-primary shadow-sm'
                          : 'bg-surface-container-low text-on-surface-variant border-outline-variant/30'
                      }`}
                    >
                      {pm}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-6 py-3.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-primary font-label-lg text-label-lg font-bold"
              >
                {lang === 'ar' ? 'العودة للسلة' : 'Return to Cart'}
              </button>
              <button
                type="submit"
                className="bg-secondary-container hover:bg-secondary text-on-secondary-fixed hover:text-on-secondary font-label-lg text-label-lg font-bold px-8 py-3.5 rounded-xl shadow-lg transition-colors"
              >
                {dict.cart.confirmOrderBtn(cartTotal)}
              </button>
            </div>
          </div>

          <aside className="lg:col-span-4 bg-surface-container-low rounded-3xl p-6 border border-outline-variant/25 space-y-4">
            <h3 className="font-headline-sm text-base text-primary font-bold">{lang === 'ar' ? 'مراجعة سريعة' : 'Quick Summary'}</h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {lang === 'ar' ? 'وسيلة الشحن:' : 'Shipping Method:'} <strong>{shippingLabelMap[shippingMethod]}</strong>
            </p>
            <p className="font-headline-md text-2xl text-primary font-bold tabular-nums">
              {cartTotal.toLocaleString('en-US')} {lang === 'ar' ? 'ر.س' : 'SAR'}
            </p>
          </aside>
        </form>
      )}

      {/* STEP 3: Order & Veterinary Transfer Certificate */}
      {step === 3 && confirmedOrder && (
        <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-10 border-2 border-secondary shadow-xl max-w-3xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-container-high pb-5">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-primary text-secondary-fixed flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-3xl">verified</span>
              </div>
              <div>
                <span className="font-label-md text-label-md text-secondary font-bold">
                  {lang === 'ar' ? 'مسودة طلب (نسخة تجريبية)' : 'Order draft (demo)'}
                </span>
                <h2 className="font-headline-md text-2xl text-primary font-bold">
                  {dict.cart.orderSuccessTitle}
                </h2>
              </div>
            </div>
            <div className="bg-primary text-on-primary px-4 py-2.5 rounded-xl text-center">
              <span className="block font-label-sm text-label-sm text-secondary-fixed">{dict.cart.trackingLabel}</span>
              <span className="font-headline-sm text-lg font-bold tabular-nums">
                {confirmedOrder.trackingId}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-secondary/40 bg-secondary-fixed/40 p-4 font-body-sm text-body-sm text-on-secondary-fixed space-y-1">
            <p className="font-label-lg text-label-lg font-bold flex items-center gap-2">
              <span className="material-symbols-outlined text-base">info</span>
              {lang === 'ar' ? 'لم يتم أي دفع ولم يُرسل الطلب' : 'No payment was taken and no order was sent'}
            </p>
            <p>
              {lang === 'ar'
                ? 'هذه نسخة تجريبية تُحفظ في متصفحك فقط. أرسل تفاصيل الطلب عبر واتساب ليؤكدها فريق المعرض معك.'
                : 'This is a demo saved in your browser only. Send the details on WhatsApp so our showroom team can confirm them with you.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-surface-container-low p-6 rounded-2xl font-body-sm text-body-sm">
            <div>
              <span className="text-outline block text-label-sm">{lang === 'ar' ? 'المستلم' : 'Recipient'}</span>
              <strong className="text-primary">{confirmedOrder.customerName}</strong>
            </div>
            <div>
              <span className="text-outline block text-label-sm">{lang === 'ar' ? 'رقم الجوال' : 'Mobile'}</span>
              <strong className="text-primary" dir="ltr">
                {confirmedOrder.phone}
              </strong>
            </div>
            <div>
              <span className="text-outline block text-label-sm">{lang === 'ar' ? 'العنوان' : 'Address'}</span>
              <strong className="text-primary">
                {confirmedOrder.city} — {confirmedOrder.address || '—'}
              </strong>
            </div>
            <div>
              <span className="text-outline block text-label-sm">{lang === 'ar' ? 'الوسيلة والدفع' : 'Fulfillment & Payment'}</span>
              <strong className="text-primary">
                {confirmedOrder.shippingLabel} ({confirmedOrder.paymentMethod})
              </strong>
            </div>
          </div>

          <div className="flex items-center justify-between p-5 rounded-2xl bg-primary/5 border border-primary/20">
            <span className="font-headline-sm text-base text-primary font-bold">
              {lang === 'ar' ? `إجمالي الطلب (${confirmedOrder.itemsCount} منتجات)` : `Order Total (${confirmedOrder.itemsCount} items)`}
            </span>
            <span className="font-display-lg text-2xl text-primary font-bold tabular-nums">
              {confirmedOrder.total.toLocaleString('en-US')} {lang === 'ar' ? 'ر.س' : 'SAR'}
            </span>
          </div>

          <a
            href={whatsappLink(
              lang === 'ar'
                ? `طلب مسودة ${confirmedOrder.trackingId}\nالاسم: ${confirmedOrder.customerName}\nالجوال: ${confirmedOrder.phone}\nالمدينة: ${confirmedOrder.city}\nالعنوان: ${confirmedOrder.address || '—'}\nالاستلام/الشحن: ${confirmedOrder.shippingLabel}\nطريقة السداد المقترحة: ${confirmedOrder.paymentMethod}\nالإجمالي: ${confirmedOrder.total.toLocaleString('en-US')} ر.س`
                : `Draft order ${confirmedOrder.trackingId}\nName: ${confirmedOrder.customerName}\nMobile: ${confirmedOrder.phone}\nCity: ${confirmedOrder.city}\nAddress: ${confirmedOrder.address || '—'}\nFulfillment: ${confirmedOrder.shippingLabel}\nSuggested payment: ${confirmedOrder.paymentMethod}\nTotal: ${confirmedOrder.total.toLocaleString('en-US')} SAR`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 bg-secondary-container hover:bg-secondary text-on-secondary-fixed hover:text-on-secondary font-label-lg text-label-lg font-bold px-6 py-3.5 rounded-xl shadow-md transition-colors"
          >
            <WhatsAppIcon className="w-5 h-5" />
            <span>{lang === 'ar' ? 'إرسال تفاصيل الطلب عبر واتساب' : 'Send order details on WhatsApp'}</span>
          </a>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 bg-surface-container hover:bg-surface-container-high text-primary font-label-lg text-label-lg font-bold px-5 py-3 rounded-xl transition-colors"
            >
              <span className="material-symbols-outlined">print</span>
              <span>{dict.cart.printPdf}</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="bg-primary hover:bg-tertiary text-on-primary font-label-lg text-label-lg font-bold px-6 py-3 rounded-xl transition-colors"
            >
              {dict.cart.backHome}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

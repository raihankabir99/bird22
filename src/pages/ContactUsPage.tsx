import React, { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { useStore } from '../context/StoreContext';
import {
  BUSINESS_EMAIL,
  BUSINESS_PHONE_DISPLAY,
  CONTACT_FAQS,
  CONTACT_MAP_IMAGE_URL,
  GOOGLE_MAPS_URL,
  TEAM_AND_FACILITIES,
  WHATSAPP_URL,
} from '../data/storeData';
import { t } from '../i18n/translations';

export const ContactUsPage: React.FC = () => {
  const { lang, addBooking, navigateTo, showToast } = useStore();

  const dict = t[lang];
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState(lang === 'ar' ? 'الأحساء - الهفوف' : 'Al-Ahsa - Al-Hofuf');
  const [inquiryType, setInquiryType] = useState(lang === 'ar' ? 'حجز موعد معاينة شخصية بالهفوف' : 'Book Showroom Visit in Al-Hofuf');
  const [notes, setNotes] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [openFaqId, setOpenFaqId] = useState<number | null>(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) {
      showToast(lang === 'ar' ? 'يرجى إدخال الاسم ورقم الجوال للتواصل' : 'Please provide name and phone number', 'error');
      return;
    }
    const created = addBooking({
      type: 'visit',
      customerName: fullName.trim(),
      phone: phone.trim(),
      details: `${inquiryType} | ${city}${notes ? ` | ${notes.trim()}` : ''}`,
    });
    setSubmittedRef(created.id);
    setFullName('');
    setPhone('');
    setNotes('');
    showToast(lang === 'ar' ? `تم استلام طلبك بنجاح برقم متابعة ${created.id}` : `Request received successfully #${created.id}`, 'success');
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
        <span className="text-primary font-bold">{dict.contact.breadcrumbs}</span>
      </nav>

      {/* Header Banner */}
      <section className="bg-primary text-on-primary rounded-3xl p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-lg">
        <div className="space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-secondary-container text-on-secondary-fixed font-label-sm text-label-sm font-bold">
            <span className="material-symbols-outlined text-sm">bolt</span>
            {dict.contact.badge}
          </span>
          <h1 className="font-headline-lg text-headline-lg text-surface-bright">
            {dict.contact.title}
          </h1>
          <p className="font-body-md text-body-md text-primary-fixed-dim max-w-2xl leading-relaxed">
            {dict.contact.desc}
          </p>
        </div>

        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-secondary-container hover:bg-secondary text-on-secondary-fixed hover:text-on-secondary font-label-lg text-label-lg font-bold px-6 py-3.5 rounded-xl shadow-md transition-colors shrink-0"
        >
          <WhatsAppIcon className="w-5 h-5" />
          <span>{dict.contact.whatsappVip}</span>
        </a>
      </section>

      {/* 2-Column Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Right in RTL: Consultation & Visit Booking Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-surface-container-lowest rounded-3xl p-6 sm:p-10 border border-outline-variant/30 shadow-md space-y-5"
        >
          <div>
            <span className="font-label-md text-label-md text-secondary font-bold">
              {lang === 'ar' ? 'نموذج التواصل المباشر' : 'Direct Inquiry Form'}
            </span>
            <h2 className="font-headline-md text-xl text-primary font-bold mt-0.5">
              {dict.contact.formTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-label-md text-label-md font-bold text-primary">{dict.contact.nameLabel}</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={lang === 'ar' ? 'مثال: خالد الدوسري' : 'e.g. Faisal Al-Dosari'}
                className="w-full bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-label-md text-label-md font-bold text-primary">
                {dict.contact.phoneLabel}
              </label>
              <input
                type="tel"
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+966 5x xxx xxxx"
                className="w-full bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30 text-start"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-label-md text-label-md font-bold text-primary">{dict.contact.cityLabel}</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
              >
                <option value="Al-Ahsa - Al-Hofuf">Al-Ahsa - Al-Hofuf</option>
                <option value="Dammam / Khobar">Dammam / Khobar</option>
                <option value="Riyadh">Riyadh</option>
                <option value="Jeddah">Jeddah</option>
                <option value="GCC Region">GCC Region</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="font-label-md text-label-md font-bold text-primary">{dict.contact.inquiryType}</label>
              <select
                value={inquiryType}
                onChange={(e) => setInquiryType(e.target.value)}
                className="w-full bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
              >
                <option value="Book Showroom Visit in Al-Hofuf">
                  {lang === 'ar' ? 'حجز موعد معاينة شخصية بالهفوف' : 'Book Showroom Visit in Al-Hofuf'}
                </option>
                <option value="Live 4K Video Viewing Request">
                  {lang === 'ar' ? 'طلب مكالمة فيديو 4K لمعاينة طير' : 'Live 4K Video Viewing Request'}
                </option>
                <option value="Veterinary / Nutrition Consultation">
                  {lang === 'ar' ? 'استشارة طبية / تغذية مع د. راشد' : 'Veterinary / Nutrition Consultation'}
                </option>
                <option value="VIP Climate Shipping Inquiry">
                  {lang === 'ar' ? 'استفسار عن شحن VIP خارج الأحساء' : 'VIP Climate Shipping Inquiry'}
                </option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-label-md text-label-md font-bold text-primary">
              {dict.contact.notesLabel}
            </label>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={lang === 'ar' ? 'اكتب اسم الفصيلة أو رقم الحجل أو الوقت المناسب لزيارتك...' : 'Species name, band number, or preferred visit time...'}
              className="w-full bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-primary hover:bg-tertiary text-on-primary font-label-lg text-label-lg font-bold py-3.5 rounded-xl shadow-md transition-colors"
          >
            {dict.contact.submitBtn}
          </button>

          {submittedRef && (
            <div className="p-4 rounded-2xl bg-primary/10 text-primary font-label-md text-label-md font-bold flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary">check_circle</span>
              <span>
                {lang === 'ar'
                  ? `تم تسجيل طلبك بنجاح برقم (${submittedRef})! سيتواصل معك مستشار المعرض خلال دقائق.`
                  : `Request submitted #${submittedRef}! Our consultant will contact you shortly.`}
              </span>
            </div>
          )}
        </form>

        {/* Left in RTL: Direct Channels & Guarantee Stamp */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-tertiary text-on-tertiary rounded-3xl p-6 sm:p-8 space-y-3 shadow-md">
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-label-sm text-secondary-fixed font-bold">
                {dict.contact.directChannels}
              </span>
              <WhatsAppIcon className="w-5 h-5 text-secondary-fixed" />
            </div>
            <h3 className="font-headline-sm text-xl font-bold text-surface-bright">
              {lang === 'ar' ? 'خدمة كبار الشخصيات عبر واتساب' : 'VIP Concierge via WhatsApp'}
            </h3>
            <p className="font-body-sm text-body-sm text-primary-fixed-dim" dir="ltr">
              {BUSINESS_PHONE_DISPLAY}
            </p>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-secondary-container hover:bg-secondary text-on-secondary-fixed hover:text-on-secondary font-label-md text-label-md font-bold px-4 py-2.5 rounded-xl transition-colors shadow-sm"
            >
              <span>{lang === 'ar' ? 'ابدأ المحادثة الآن' : 'Start WhatsApp Chat'}</span>
              <span className={`material-symbols-outlined text-base ${lang === 'ar' ? 'rotate-180' : ''}`}>
                arrow_forward
              </span>
            </a>
          </div>

          <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 border border-outline-variant/30 space-y-5 shadow-sm">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined">call</span>
              </div>
              <div>
                <p className="font-label-sm text-label-sm text-outline">{dict.contact.phoneUnified}</p>
                <p className="font-label-lg text-label-lg text-primary font-bold tabular-nums" dir="ltr">
                  {BUSINESS_PHONE_DISPLAY}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined">mail</span>
              </div>
              <div>
                <p className="font-label-sm text-label-sm text-outline">{dict.contact.emailOfficial}</p>
                <p className="font-label-lg text-label-lg text-primary font-bold" dir="ltr">
                  {BUSINESS_EMAIL}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                <span className="material-symbols-outlined">schedule</span>
              </div>
              <div>
                <p className="font-label-sm text-label-sm text-outline">{dict.contact.hoursLabel}</p>
                <p className="font-body-sm text-body-sm text-primary font-semibold whitespace-pre-line">
                  {lang === 'ar'
                    ? 'السبت - الخميس: 9:00 ص – 11:00 م\nالجمعة: 4:00 م – 11:00 م'
                    : 'Sat - Thu: 9:00 AM – 11:00 PM\nFri: 4:00 PM – 11:00 PM'}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-surface-container-low rounded-3xl p-5 border border-secondary/30 flex items-center gap-4">
            <span className="material-symbols-outlined text-3xl text-secondary shrink-0">verified_user</span>
            <div>
              <p className="font-label-lg text-label-lg text-primary font-bold">
                {dict.contact.guaranteeStamp}
              </p>
              <p className="font-label-sm text-label-sm text-on-surface-variant">
                {lang === 'ar' ? 'فريق المعرض متاح للإجابة عن استفساراتك بعد الاقتناء عبر واتساب.' : 'Our team is available for your post-purchase questions on WhatsApp.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Al-Hofuf Map + 4 Landmarks */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-surface-container-lowest rounded-3xl p-6 sm:p-10 border border-outline-variant/30 shadow-sm">
        <div className="lg:col-span-6 space-y-4">
          <span className="font-label-md text-label-md text-secondary font-bold">
            {lang === 'ar' ? 'عنوان المعرض والمعالم القريبة' : 'Showroom Address & Nearby Landmarks'}
          </span>
          <h2 className="font-headline-md text-2xl text-primary font-bold">
            {dict.contact.mapTitle}
          </h2>
          <div className="grid grid-cols-2 gap-3.5">
            {[
              { title: lang === 'ar' ? 'جامعة الملك فيصل' : 'King Faisal University', dist: lang === 'ar' ? 'قريب من المعرض' : 'Near the showroom' },
              { title: lang === 'ar' ? 'الأحساء مول' : 'Al-Ahsa Mall', dist: lang === 'ar' ? 'قريب من المعرض' : 'Near the showroom' },
              { title: lang === 'ar' ? 'قصر إبراهيم التاريخي' : 'Ibrahim Historical Palace', dist: lang === 'ar' ? 'قريب من المعرض' : 'Near the showroom' },
              { title: lang === 'ar' ? 'طريق الظهران السريع' : 'Dhahran Highway', dist: lang === 'ar' ? 'قريب من المعرض' : 'Near the showroom' },
            ].map((lm) => (
              <div key={lm.title} className="p-3.5 rounded-xl bg-surface-container-low">
                <p className="font-label-md text-label-md text-primary font-bold">{lm.title}</p>
                <p className="font-label-sm text-label-sm text-secondary">{lm.dist}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-6 h-72 sm:h-80 rounded-2xl overflow-hidden relative">
          <SafeImage
            src={CONTACT_MAP_IMAGE_URL}
            alt={
              lang === 'ar'
                ? 'خريطة موقع صالة العرض في المزروعية بالهفوف'
                : 'Map of the showroom location in Al Mazrouyah, Al-Hofuf'
            }
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-x-3 bottom-3 bg-surface-container-lowest/95 backdrop-blur-md rounded-xl p-2.5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-label-sm text-label-sm text-primary font-bold">
              <span className="material-symbols-outlined text-base text-secondary">location_on</span>
              {lang === 'ar' ? 'المزروعية، الهفوف' : 'Al Mazrouyah, Al-Hofuf'}
            </span>
            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 min-h-11 bg-primary hover:bg-tertiary text-on-primary font-label-sm text-label-sm font-bold px-4 py-2 rounded-lg transition-colors"
            >
              <span>{lang === 'ar' ? 'افتح الموقع في خرائط جوجل' : 'Open in Google Maps'}</span>
              <span className={`material-symbols-outlined text-base ${lang === 'ar' ? 'rotate-180' : ''}`}>
                arrow_forward
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* 3 Showroom Snapshots */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: lang === 'ar' ? 'قسم المكاو الملكي' : 'Royal Macaw Pavilion', img: TEAM_AND_FACILITIES.showroomMacaw },
          { title: lang === 'ar' ? 'صالة تدريب الكاسكو' : 'African Grey Training Hall', img: TEAM_AND_FACILITIES.showroomGrey },
          { title: lang === 'ar' ? 'العيادة ومختبر PCR' : 'Clinic & PCR Laboratory', img: TEAM_AND_FACILITIES.showroomLab },
        ].map((snap) => (
          <div
            key={snap.title}
            className="relative h-60 rounded-2xl overflow-hidden border border-outline-variant/25 shadow-sm"
          >
            <SafeImage src={snap.img} alt={snap.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/85 via-transparent to-transparent" />
            <div className="absolute bottom-4 right-4 left-4 flex items-end justify-between gap-2">
              <p className="font-headline-sm text-base text-surface-bright font-bold">{snap.title}</p>
              <span className="shrink-0 px-2 py-0.5 rounded bg-surface-bright/15 text-surface-bright font-label-sm text-label-sm backdrop-blur-sm">
                {lang === 'ar' ? 'صور توضيحية' : 'Illustrative photo'}
              </span>
            </div>
          </div>
        ))}
      </section>

      {/* 5-Item FAQ Accordion */}
      <section className="bg-surface-container-lowest rounded-3xl p-6 sm:p-10 border border-outline-variant/30 space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <span className="font-label-md text-label-md text-secondary font-bold">
            {lang === 'ar' ? 'إجابات سريعة ووافية' : 'Quick & Comprehensive Answers'}
          </span>
          <h2 className="font-headline-lg text-headline-lg text-primary mt-1">
            {dict.contact.faqTitle}
          </h2>
        </div>

        <div className="space-y-3.5 max-w-4xl mx-auto">
          {CONTACT_FAQS.map((faq) => {
            const isOpen = openFaqId === faq.id;
            const qa = lang === 'en'
              ? { question: faq.questionEn ?? faq.question, answer: faq.answerEn ?? faq.answer }
              : { question: faq.question, answer: faq.answer };
            return (
              <div
                key={faq.id}
                className="rounded-2xl border border-outline-variant/30 overflow-hidden bg-surface-container-low"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  className="w-full px-6 py-4.5 flex items-center justify-between gap-4 text-start hover:bg-surface-container transition-colors"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="material-symbols-outlined text-secondary">{faq.icon}</span>
                    <span className="font-label-lg text-label-lg text-primary font-bold">
                      {qa.question}
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-primary">
                    {isOpen ? 'expand_less' : 'expand_more'}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-2 font-body-sm text-body-sm text-on-surface-variant leading-relaxed border-t border-outline-variant/20 bg-surface-container-lowest">
                    {qa.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

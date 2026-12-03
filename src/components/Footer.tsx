import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { BRAND_LOGO_URL, BUSINESS_EMAIL } from '../data/storeData';
import { t } from '../i18n/translations';
import { PolicyKey, PolicyModal } from './PolicyModal';
import { SafeImage } from './SafeImage';
import { WhatsAppIcon } from './WhatsAppIcon';

export const Footer: React.FC = () => {
  const { lang, navigateTo } = useStore();
  const dict = t[lang];
  const [policy, setPolicy] = useState<PolicyKey | null>(null);

  const paymentMethods = lang === 'ar'
    ? ['مدى', 'Apple Pay', 'VISA', 'Mastercard']
    : ['mada', 'Apple Pay', 'VISA', 'Mastercard'];

  const links: Array<{ label: string; onClick: () => void; highlight?: boolean }> = [
    {
      label: lang === 'ar' ? 'سياسة شحن ونقل الطيور الحية بأمان' : 'Live Bird Safe Transport Policy',
      onClick: () => setPolicy('shipping'),
    },
    {
      label: lang === 'ar' ? 'الضمان الصحي وفحص الجينات DNA' : 'Health Warranty & DNA Screening',
      onClick: () => navigateTo('avian-care-and-dna'),
    },
    {
      label: lang === 'ar' ? 'دليل الرعاية والتغذية السليمة' : 'Avian Care & Nutrition Guide',
      onClick: () => setPolicy('care'),
    },
    {
      label: lang === 'ar' ? 'محمية الأحساء والاعتمادات الحكومية' : 'Al-Ahsa Sanctuary & Government Permits',
      onClick: () => navigateTo('al-hofuf-branch'),
    },
    {
      label: lang === 'ar' ? 'الأسئلة الأكثر شيوعاً وزيارة المعرض' : 'FAQs & Showroom Visits',
      onClick: () => navigateTo('contact-us'),
    },
    {
      label: lang === 'ar' ? 'تحقق من حجل الطير' : 'Verify a Leg-Band Ring',
      onClick: () => navigateTo('avian-care-and-dna'),
    },
    {
      label: dict.actions.adminOps,
      onClick: () => navigateTo('admin'),
      highlight: true,
    },
  ];

  const trustItems = [
    {
      icon: 'store',
      label: lang === 'ar' ? 'صالة عرض بالهفوف — الأحساء' : 'Showroom in Al-Hofuf, Al-Ahsa',
    },
    {
      icon: 'folder_special',
      label: lang === 'ar' ? 'وثائق كل طير متاحة عند الطلب' : 'Bird documents available on request',
    },
    {
      icon: 'local_shipping',
      label: lang === 'ar' ? 'استلام من المعرض أو توصيل يُنسَّق معك' : 'Showroom pickup or arranged delivery',
    },
    {
      icon: 'whatsapp',
      label: lang === 'ar' ? 'تواصل مباشر عبر واتساب' : 'Direct contact on WhatsApp',
    },
  ];

  return (
    <>
      <footer className="w-full bg-primary text-on-primary pt-12 pb-8">
        <div className="max-w-7xl mx-auto px-4 md:px-margin">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10">
            {/* Brand & accreditations */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <SafeImage
                  alt="PetNestle Luxury Emblem Logo"
                  className="h-10 w-10 object-contain"
                  src={BRAND_LOGO_URL}
                />
                <span className="font-headline-sm text-headline-sm font-bold text-secondary-fixed">
                  PetNestle
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-primary-fixed-dim leading-relaxed">
                {dict.footer.desc}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <div className="px-2.5 py-1 rounded bg-tertiary text-secondary-fixed font-label-sm text-label-sm font-semibold flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs">store</span>
                  {lang === 'ar' ? 'صالة عرض بالهفوف' : 'Al-Hofuf Showroom'}
                </div>
                <div className="px-2.5 py-1 rounded bg-tertiary text-secondary-fixed font-label-sm text-label-sm font-semibold flex items-center gap-1">
                  <WhatsAppIcon className="w-3 h-3" />
                  {lang === 'ar' ? 'تواصل واتساب' : 'WhatsApp Contact'}
                </div>
              </div>
            </div>

            {/* Policies & links */}
            <div className="space-y-4">
              <h4 className="font-headline-sm text-headline-sm text-surface-bright font-semibold border-b border-tertiary-container pb-2">
                {dict.footer.linksTitle}
              </h4>
              <ul className="space-y-1.5 font-body-sm text-body-sm">
                {links.map((link) => (
                  <li key={link.label} className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-xs text-secondary-fixed">
                      {lang === 'ar' ? 'chevron_left' : 'chevron_right'}
                    </span>
                    <button
                      type="button"
                      onClick={link.onClick}
                      className={`text-start py-2 min-h-11 transition-colors hover:text-surface-bright ${
                        link.highlight
                          ? 'text-secondary-fixed font-semibold'
                          : 'text-primary-fixed-dim'
                      }`}
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Al-Hofuf branch */}
            <div className="space-y-4">
              <h4 className="font-headline-sm text-headline-sm text-surface-bright font-semibold border-b border-tertiary-container pb-2">
                {dict.footer.hofufTitle}
              </h4>
              <div className="space-y-2.5 font-body-sm text-body-sm text-primary-fixed-dim">
                <p className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-base text-secondary-fixed mt-0.5 shrink-0">
                    store
                  </span>
                  <span>{dict.footer.address}</span>
                </p>
                <p className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-base text-secondary-fixed shrink-0">call</span>
                  <span dir="ltr">{dict.footer.phone}</span>
                </p>
                <p className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-base text-secondary-fixed shrink-0">mail</span>
                  <span dir="ltr">{BUSINESS_EMAIL}</span>
                </p>
                <div className="pt-2 border-t border-tertiary-container">
                  <p className="font-label-md text-label-md text-secondary-fixed font-semibold mb-1">
                    {lang === 'ar' ? 'أوقات العمل واستقبال الزوار:' : 'Visitor Hours:'}
                  </p>
                  <p className="text-surface-bright font-label-sm text-label-sm whitespace-pre-line">
                    {dict.footer.hours}
                  </p>
                </div>
              </div>
            </div>

            {/* Payments */}
            <div className="space-y-4">
              <h4 className="font-headline-sm text-headline-sm text-surface-bright font-semibold border-b border-tertiary-container pb-2">
                {dict.footer.paymentsTitle}
              </h4>
              <p className="font-body-sm text-body-sm text-primary-fixed-dim">
                {lang === 'ar'
                  ? 'تُنسَّق طريقة السداد مع الفريق عند تأكيد الطلب عبر مدى أو Apple Pay أو البطاقات الائتمانية. لا يتم أي دفع من هذا الموقع.'
                  : 'Payment is arranged with our team when the order is confirmed via mada, Apple Pay or credit cards. No payment is taken on this website.'}
              </p>
              <div className="grid grid-cols-2 gap-2 pt-2">
                {paymentMethods.map((method) => (
                  <div
                    key={method}
                    className="bg-surface-container-lowest px-2 py-1.5 rounded flex items-center justify-center font-bold text-on-surface font-label-sm text-label-sm shadow-sm"
                    dir="ltr"
                  >
                    {method}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Trust strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 py-5 border-t border-tertiary-container">
            {trustItems.map((item) => (
              <div key={item.label} className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-lg bg-tertiary text-secondary-fixed flex items-center justify-center shrink-0">
                  {item.icon === 'whatsapp' ? (
                    <WhatsAppIcon className="w-5 h-5" />
                  ) : (
                    <span className="material-symbols-outlined text-lg">{item.icon}</span>
                  )}
                </span>
                <span className="font-label-sm text-label-sm text-primary-fixed-dim leading-snug">
                  {item.label}
                </span>
              </div>
            ))}
          </div>

          {/* Copyright */}
          <div className="pt-6 border-t border-tertiary-container flex flex-col md:flex-row items-center justify-between gap-4 font-label-md text-label-md text-primary-fixed-dim">
            <p className="text-center md:text-start">{dict.footer.copyright}</p>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1 text-secondary-fixed">
                <span className="material-symbols-outlined text-base">nature_people</span>
                {dict.footer.wildlifeLicense}
              </span>
            </div>
          </div>
        </div>
      </footer>

      <PolicyModal policy={policy} onClose={() => setPolicy(null)} />
    </>
  );
};

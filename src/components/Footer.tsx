import React from 'react';
import { useStore } from '../context/StoreContext';
import { BRAND_LOGO_URL } from '../data/storeData';
import { t } from '../i18n/translations';
import { SafeImage } from './SafeImage';

export const Footer: React.FC = () => {
  const { lang, navigateTo } = useStore();
  const dict = t[lang];

  return (
    <footer className="w-full bg-primary text-on-primary pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 md:px-margin">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10">
          {/* Col 1: Brand & Accreditations */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <SafeImage
                alt="Bird Lovers Luxury Emblem Logo"
                className="h-10 w-auto object-contain brightness-0 invert"
                src={BRAND_LOGO_URL}
              />
              <span className="font-headline-sm text-headline-sm font-bold text-secondary-fixed">
                {lang === 'ar' ? 'هواة الببغاء' : 'Bird Lovers'}
              </span>
            </div>
            <p className="font-body-sm text-body-sm text-primary-fixed-dim leading-relaxed">
              {dict.footer.desc}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <div className="px-2.5 py-1 rounded bg-tertiary text-secondary-fixed font-label-sm text-label-sm font-semibold flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">verified_user</span>
                {lang === 'ar' ? 'سجل تجاري موثق' : 'Certified CR'}
              </div>
              <div className="px-2.5 py-1 rounded bg-tertiary text-secondary-fixed font-label-sm text-label-sm font-semibold flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">check_circle</span>
                {lang === 'ar' ? 'معروف الذهبي' : 'Maroof Gold'}
              </div>
            </div>
          </div>

          {/* Col 2: Important Links */}
          <div className="space-y-4">
            <h4 className="font-headline-sm text-headline-sm text-surface-bright font-semibold border-b border-tertiary-container pb-2">
              {dict.footer.linksTitle}
            </h4>
            <ul className="space-y-2.5 font-body-sm text-body-sm">
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-xs text-secondary-fixed">
                  {lang === 'ar' ? 'chevron_left' : 'chevron_right'}
                </span>
                <button
                  type="button"
                  onClick={() => navigateTo('cart')}
                  className="text-primary-fixed-dim hover:text-surface-bright transition-colors text-start"
                >
                  {lang === 'ar' ? 'سياسة شحن ونقل الطيور الحية بأمان' : 'Live Bird Safe Transport Policy'}
                </button>
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-xs text-secondary-fixed">
                  {lang === 'ar' ? 'chevron_left' : 'chevron_right'}
                </span>
                <button
                  type="button"
                  onClick={() => navigateTo('avian-care-and-dna')}
                  className="text-primary-fixed-dim hover:text-surface-bright transition-colors text-start"
                >
                  {lang === 'ar' ? 'الضمان الصحي وفحص الجينات DNA' : 'Health Warranty & DNA Screening'}
                </button>
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-xs text-secondary-fixed">
                  {lang === 'ar' ? 'chevron_left' : 'chevron_right'}
                </span>
                <button
                  type="button"
                  onClick={() => navigateTo('food-and-nutrition')}
                  className="text-primary-fixed-dim hover:text-surface-bright transition-colors text-start"
                >
                  {lang === 'ar' ? 'دليل الرعاية والتغذية السليمة' : 'Avian Care & Nutrition Guide'}
                </button>
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-xs text-secondary-fixed">
                  {lang === 'ar' ? 'chevron_left' : 'chevron_right'}
                </span>
                <button
                  type="button"
                  onClick={() => navigateTo('al-hofuf-branch')}
                  className="text-primary-fixed-dim hover:text-surface-bright transition-colors text-start"
                >
                  {lang === 'ar' ? 'محمية الأحساء والاعتمادات الحكومية' : 'Al Ahsa Sanctuary & Government Permits'}
                </button>
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-xs text-secondary-fixed">
                  {lang === 'ar' ? 'chevron_left' : 'chevron_right'}
                </span>
                <button
                  type="button"
                  onClick={() => navigateTo('contact-us')}
                  className="text-primary-fixed-dim hover:text-surface-bright transition-colors text-start"
                >
                  {lang === 'ar' ? 'الأسئلة الأكثر شيوعاً وزيارة المعرض' : 'FAQs & Showroom Visits'}
                </button>
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-xs text-secondary-fixed">
                  {lang === 'ar' ? 'chevron_left' : 'chevron_right'}
                </span>
                <button
                  type="button"
                  onClick={() => navigateTo('admin')}
                  className="text-secondary-fixed hover:text-surface-bright transition-colors text-start font-semibold"
                >
                  {dict.actions.adminOps}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Al-Hofuf Branch */}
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
                <span className="material-symbols-outlined text-base text-secondary-fixed shrink-0">
                  call
                </span>
                <span>{dict.footer.phone}</span>
              </p>
              <p className="flex items-center gap-2">
                <span className="material-symbols-outlined text-base text-secondary-fixed shrink-0">
                  mail
                </span>
                <span>care@birdlovers-ksa.com</span>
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

          {/* Col 4: Secure Payments */}
          <div className="space-y-4">
            <h4 className="font-headline-sm text-headline-sm text-surface-bright font-semibold border-b border-tertiary-container pb-2">
              {dict.footer.paymentsTitle}
            </h4>
            <p className="font-body-sm text-body-sm text-primary-fixed-dim">
              {lang === 'ar'
                ? 'نوفر لعملائنا في كافة مناطق المملكة قنوات دفع إلكترونية معتمدة ومشفرة بأعلى المعايير المصرفية.'
                : 'We provide secure encrypted banking channels for customers across all regions.'}
            </p>
            <div className="grid grid-cols-3 gap-2 pt-2">
              {['مدى mada', 'Apple Pay', 'VISA', 'Mastercard', 'تابي Tabby', 'تمارا Tamara'].map(
                (pm) => (
                  <div
                    key={pm}
                    className="bg-surface-container-lowest px-2 py-1.5 rounded flex items-center justify-center font-bold text-on-surface font-label-sm text-label-sm shadow-sm"
                  >
                    {pm}
                  </div>
                )
              )}
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-6 border-t border-tertiary-container flex flex-col md:flex-row items-center justify-between gap-4 font-label-md text-label-md text-primary-fixed-dim">
          <p>{dict.footer.copyright}</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-secondary-fixed">
              <span className="material-symbols-outlined text-base">nature_people</span>
              {dict.footer.wildlifeLicense}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

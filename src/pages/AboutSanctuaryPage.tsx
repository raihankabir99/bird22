import React from 'react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { TEAM_AND_FACILITIES } from '../data/storeData';
import { t } from '../i18n/translations';

export const AboutSanctuaryPage: React.FC = () => {
  const { lang, navigateTo } = useStore();
  const dict = t[lang];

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
        <span className="text-primary font-bold">{dict.nav.hofuf}</span>
      </nav>

      {/* Hero Section */}
      <section className="bg-primary text-on-primary rounded-3xl overflow-hidden shadow-xl grid grid-cols-1 lg:grid-cols-12 items-center">
        <div className="lg:col-span-6 p-6 sm:p-10 space-y-6">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-tertiary text-secondary-fixed font-label-sm text-label-sm font-bold">
            <span className="material-symbols-outlined text-base">nature_people</span>
            {dict.about.badge}
          </span>
          <h1 className="font-display-lg text-display-lg text-surface-bright leading-tight">
            {lang === 'ar' ? 'عن محمية ومتجر' : 'About Bird Lovers'}{' '}
            <span className="text-secondary-fixed">{lang === 'ar' ? 'هواة الببغاء' : 'Sanctuary'}</span>{' '}
            {lang === 'ar' ? 'بالهفوف' : 'in Al-Hofuf'}
          </h1>
          <p className="font-body-md text-body-md text-primary-fixed-dim leading-relaxed">
            {dict.about.desc}
          </p>
          <div className="flex flex-wrap gap-3.5 pt-2">
            <button
              type="button"
              onClick={() => navigateTo('contact-us')}
              className="bg-secondary-container hover:bg-secondary text-on-secondary-fixed hover:text-on-secondary font-label-lg text-label-lg font-bold px-6 py-3.5 rounded-xl transition-colors shadow-md"
            >
              {dict.about.visitBtn}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('rare-birds')}
              className="bg-tertiary hover:bg-primary-container text-surface-bright font-label-lg text-label-lg font-semibold px-6 py-3.5 rounded-xl border border-primary-fixed/30 transition-colors"
            >
              {dict.about.browseBtn}
            </button>
          </div>
        </div>
        <div className="lg:col-span-6 h-72 lg:h-[420px]">
          <SafeImage
            src={TEAM_AND_FACILITIES.sanctuaryHero}
            alt="Al-Hofuf Sanctuary Showroom"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* 4 Stat Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { num: '+1,450', label: lang === 'ar' ? 'طائر نادر تم تسليمه للمربين بالمملكة' : 'Rare birds delivered across KSA' },
          { num: '100%', label: lang === 'ar' ? 'توثيق بشهادات DNA وحجل مقفل' : 'DNA verified with closed leg bands' },
          { num: '+12', label: lang === 'ar' ? 'عاماً من الخبرة في ترويض وتفريخ النوادر' : 'Years of breeding & taming expertise' },
          { num: '4.9/5', label: lang === 'ar' ? 'تقييم رضا عملائنا في معروف وجوجل' : 'Client satisfaction rating' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-sm text-center space-y-1.5"
          >
            <p className="font-display-lg text-3xl text-primary font-bold tabular-nums">
              {stat.num}
            </p>
            <p className="font-body-sm text-body-sm text-on-surface-variant">{stat.label}</p>
          </div>
        ))}
      </section>

      {/* 3 Core Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {dict.about.pillars.map((pillar) => (
          <div
            key={pillar.title}
            className="bg-surface-container-lowest p-6 sm:p-8 rounded-3xl border border-outline-variant/25 space-y-3.5"
          >
            <div className="w-12 h-12 rounded-2xl bg-primary text-secondary-fixed flex items-center justify-center">
              <span className="material-symbols-outlined text-2xl">verified_user</span>
            </div>
            <h2 className="font-headline-sm text-lg text-primary font-bold">{pillar.title}</h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
              {pillar.desc}
            </p>
          </div>
        ))}
      </section>

      {/* Leadership Profiles */}
      <section className="space-y-6">
        <div>
          <span className="font-label-md text-label-md text-secondary font-bold">
            {dict.about.teamSub}
          </span>
          <h2 className="font-headline-lg text-headline-lg text-primary mt-1">
            {dict.about.teamTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 border border-outline-variant/30 shadow-sm flex flex-col sm:flex-row items-center gap-6">
            <SafeImage
              src={TEAM_AND_FACILITIES.drRashid}
              alt="Dr. Rashid Al-Shammari"
              className="w-28 h-28 rounded-2xl object-cover shrink-0 ring-2 ring-secondary-fixed"
            />
            <div className="space-y-2 text-center sm:text-start">
              <span className="px-2.5 py-0.5 rounded bg-primary/10 text-primary font-label-sm text-label-sm font-bold">
                {lang === 'ar' ? 'المدير الطبي واستشاري طب الطيور' : 'Medical Director & Avian Consultant'}
              </span>
              <h3 className="font-headline-sm text-xl text-primary font-bold">
                {lang === 'ar' ? 'د. راشد الشمري' : 'Dr. Rashid Al-Shammari'}
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                {lang === 'ar'
                  ? 'خبرة تتجاوز 14 عاماً في تشخيص أمراض الببغاوات، بروتوكولات الحجر الصحي، وإصدار شهادات الخلو الفيروسي PCR.'
                  : 'Over 14 years of experience diagnosing avian diseases, quarantine protocols, and issuing PCR clearance certificates.'}
              </p>
            </div>
          </div>

          <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 border border-outline-variant/30 shadow-sm flex flex-col sm:flex-row items-center gap-6">
            <SafeImage
              src={TEAM_AND_FACILITIES.mrAbdullah}
              alt="Mr. Abdullah Al-Hulaibi"
              className="w-28 h-28 rounded-2xl object-cover shrink-0 ring-2 ring-secondary-fixed"
            />
            <div className="space-y-2 text-center sm:text-start">
              <span className="px-2.5 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold">
                {lang === 'ar' ? 'المؤسس وكبير مدربي النطق والسلوك' : 'Founder & Head of Taming & Speech'}
              </span>
              <h3 className="font-headline-sm text-xl text-primary font-bold">
                {lang === 'ar' ? 'أ. عبدالله الحليبي' : 'Mr. Abdullah Al-Hulaibi'}
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                {lang === 'ar'
                  ? 'مختص في الترويض السلوكي وبرامج فطام الكاسكو والمكاو وتأهيلها للحياة العائلية في بيئة واحة الأحساء.'
                  : 'Specialist in behavioral taming, African Grey and Macaw weaning programs, and family acclimation in Al Ahsa Oasis.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Card Facility Mosaic */}
      <section className="space-y-6">
        <div>
          <span className="font-label-md text-label-md text-secondary font-bold">
            {dict.about.facilitiesSub}
          </span>
          <h2 className="font-headline-lg text-headline-lg text-primary mt-1">
            {dict.about.facilitiesTitle}
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: lang === 'ar' ? 'صالة الاستقبال والضيافة VIP' : 'VIP Reception Lounge',
              img: TEAM_AND_FACILITIES.facilityLounge,
              sub: lang === 'ar' ? 'معاينة هادئة للطيور' : 'Quiet bird viewing',
            },
            {
              title: lang === 'ar' ? 'وحدة المختبر وفحص PCR' : 'PCR Laboratory Unit',
              img: TEAM_AND_FACILITIES.facilityLab,
              sub: lang === 'ar' ? 'تحليل عينات DNA خلال 48 ساعة' : 'DNA test results in 48 hours',
            },
            {
              title: lang === 'ar' ? 'جناح الحجر البيطري المعزول' : 'Isolated Quarantine Pavilion',
              img: TEAM_AND_FACILITIES.facilityQuarantine,
              sub: lang === 'ar' ? 'عزل 14 يوم قبل العرض' : '14-day pre-display isolation',
            },
            {
              title: lang === 'ar' ? 'حضانة الغر اليدوي الذكية' : 'Smart Hand-Feeding Nursery',
              img: TEAM_AND_FACILITIES.facilityNursery,
              sub: lang === 'ar' ? 'مراقبة حرارية على مدار الساعة' : '24/7 thermal monitoring',
            },
          ].map((fac) => (
            <div
              key={fac.title}
              className="bg-surface-container-lowest rounded-2xl overflow-hidden border border-outline-variant/25 shadow-sm"
            >
              <SafeImage src={fac.img} alt={fac.title} className="w-full h-48 object-cover" />
              <div className="p-4">
                <h3 className="font-headline-sm text-base text-primary font-bold">{fac.title}</h3>
                <p className="font-label-sm text-label-sm text-on-surface-variant mt-1">
                  {fac.sub}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Official Accreditations */}
      <section className="bg-surface-container-low rounded-3xl p-6 sm:p-10 border border-outline-variant/25 space-y-6">
        <h2 className="font-headline-md text-xl text-primary font-bold text-center">
          {dict.about.accreditationsTitle}
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { code: 'NCW', title: lang === 'ar' ? 'المركز الوطني لتنمية الحياة الفطرية' : 'National Center for Wildlife' },
            { code: 'MEWA', title: lang === 'ar' ? 'وزارة البيئة والمياه والزراعة' : 'Ministry of Environment, Water & Agriculture' },
            { code: 'MAROOF', title: lang === 'ar' ? 'موثق في منصة معروف الذهبية' : 'Maroof Gold Verified Platform' },
            { code: 'CR-AHSA', title: lang === 'ar' ? 'سجل تجاري نظامي بالأحساء' : 'Official Al-Ahsa Commercial Registration' },
          ].map((acc) => (
            <div
              key={acc.code}
              className="bg-surface-container-lowest p-5 rounded-2xl border border-outline-variant/30 text-center space-y-2"
            >
              <span className="inline-block px-3 py-1 rounded-lg bg-primary text-secondary-fixed font-label-sm text-label-sm font-bold">
                {acc.code}
              </span>
              <p className="font-label-md text-label-md text-primary font-bold">{acc.title}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

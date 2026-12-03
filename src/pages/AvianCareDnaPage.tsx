import React, { useRef, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { TEAM_AND_FACILITIES } from '../data/storeData';
import { t } from '../i18n/translations';
import { DnaCertificate } from '../types';

export const AvianCareDnaPage: React.FC = () => {
  const { lang, certificates, verifyRingCode, addBooking, navigateTo, showToast } = useStore();

  const dict = t[lang];
  const [ringQuery, setRingQuery] = useState('SA-AHSA-2024-883');
  const [verifiedCert, setVerifiedCert] = useState<DnaCertificate | null>(
    () => verifyRingCode('SA-AHSA-2024-883') || certificates[0] || null
  );
  const [notFoundError, setNotFoundError] = useState(false);

  // Vet booking form
  const bookingSectionRef = useRef<HTMLFormElement>(null);
  const [selectedService, setSelectedService] = useState(
    lang === 'ar' ? 'باقة الفحص الشامل والتحليل الجيني (250 ر.س)' : 'Comprehensive Screening & Genetic Package (250 SAR)'
  );
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [birdType, setBirdType] = useState(lang === 'ar' ? 'كاسكو أفريقي' : 'African Grey');
  const [visitDate, setVisitDate] = useState(lang === 'ar' ? 'غداً - الفترة المسائية' : 'Tomorrow - Evening Session');
  const [bookingId, setBookingId] = useState<string | null>(null);

  const handleVerify = (codeToCheck: string) => {
    setRingQuery(codeToCheck);
    const match = verifyRingCode(codeToCheck);
    if (match) {
      setVerifiedCert(match);
      setNotFoundError(false);
      showToast(lang === 'ar' ? `تم توثيق شهادة الحجل ${match.ringNumber} بنجاح` : `Verified certificate for band ${match.ringNumber}`, 'success');
    } else {
      setVerifiedCert(null);
      setNotFoundError(true);
      showToast(lang === 'ar' ? 'لم يتم العثور على شهادة مطابقة لهذا الرقم' : 'No matching certificate found for this ring number', 'error');
    }
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleVerify(ringQuery);
  };

  const handleSelectPackage = (pkgTitle: string) => {
    setSelectedService(pkgTitle);
    bookingSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    showToast(lang === 'ar' ? `تم اختيار: ${pkgTitle}` : `Selected package: ${pkgTitle}`, 'info');
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerName.trim() || !ownerPhone.trim()) {
      showToast(lang === 'ar' ? 'يرجى إدخال اسم المربي ورقم الجوال' : 'Please provide owner name and phone number', 'error');
      return;
    }
    const created = addBooking({
      type: 'dna-booking',
      customerName: ownerName.trim(),
      phone: ownerPhone.trim(),
      details: `${selectedService} | Species: ${birdType} | Schedule: ${visitDate}`,
    });
    setBookingId(created.id);
    setOwnerName('');
    setOwnerPhone('');
    showToast(lang === 'ar' ? `تم حجز موعدك البيطري رقم ${created.id}` : `Veterinary appointment booked #${created.id}`, 'success');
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
        <span className="text-primary font-bold">{dict.nav.care}</span>
      </nav>

      {/* Hero with 3 KPIs */}
      <section className="bg-primary text-on-primary rounded-3xl overflow-hidden shadow-xl grid grid-cols-1 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7 p-6 sm:p-10 space-y-6">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-tertiary text-secondary-fixed font-label-sm text-label-sm font-bold">
            <span className="material-symbols-outlined text-base">biotech</span>
            {dict.dnaPage.badge}
          </span>
          <h1 className="font-display-lg text-display-lg text-surface-bright leading-tight">
            {dict.dnaPage.title1} <span className="text-secondary-fixed">{dict.dnaPage.title2}</span>
          </h1>
          <p className="font-body-md text-body-md text-primary-fixed-dim leading-relaxed max-w-xl">
            {dict.dnaPage.desc}
          </p>

          <div className="grid grid-cols-3 gap-3 pt-2">
            {[
              { val: '48h', label: dict.dnaPage.kpi1 },
              { val: '99.9%', label: dict.dnaPage.kpi2 },
              { val: '8,500+', label: dict.dnaPage.kpi3 },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="bg-tertiary/80 p-4 rounded-2xl border border-primary-fixed/15"
              >
                <p className="font-headline-md text-xl text-secondary-fixed font-bold tabular-nums">
                  {kpi.val}
                </p>
                <p className="font-label-sm text-label-sm text-primary-fixed-dim mt-0.5">
                  {kpi.label}
                </p>
              </div>
            ))}
          </div>

          <p className="font-label-sm text-label-sm text-secondary-fixed/90 bg-tertiary/60 border border-primary-fixed/15 rounded-xl px-3 py-2 leading-relaxed">
            {lang === 'ar'
              ? 'أداة عرض توضيحية: بيانات الشهادات والأرقام المعروضة للتجربة فقط وليست وثائق فعلية.'
              : 'Demo tool: the certificate data and figures shown are sample content, not real records.'}
          </p>
        </div>
        <div className="lg:col-span-5 h-72 lg:h-full min-h-[320px]">
          <SafeImage
            src={TEAM_AND_FACILITIES.vetHeroMacaw}
            alt="Veterinary Examination in Al-Ahsa Clinic"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Interactive DNA Verification Engine */}
      <section className="bg-surface-container-lowest rounded-3xl p-6 sm:p-10 border border-outline-variant/30 shadow-md space-y-6">
        <div>
          <span className="font-label-md text-label-md text-secondary font-bold">
            {lang === 'ar' ? 'التحقق الفوري من الشهادة الوراثية' : 'Instant Genetic Certificate Verification'}
          </span>
          <h2 className="font-headline-lg text-headline-lg text-primary mt-1">
            {dict.dnaPage.verifyEngineTitle}
          </h2>
        </div>

        <form onSubmit={handleVerifySubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={ringQuery}
              onChange={(e) => setRingQuery(e.target.value)}
              dir="ltr"
              placeholder={dict.dnaPage.verifyInputPlaceholder}
              className="w-full bg-surface-container-low rounded-xl py-3.5 px-4 pr-11 font-label-lg text-label-lg text-primary outline-none border border-outline-variant/40 focus:border-secondary text-start"
            />
            <span className="material-symbols-outlined absolute right-3.5 top-3.5 text-secondary">
              qr_code_scanner
            </span>
          </div>
          <button
            type="submit"
            className="bg-primary hover:bg-tertiary text-on-primary font-label-lg text-label-lg font-bold px-8 py-3.5 rounded-xl transition-colors shrink-0"
          >
            {dict.dnaPage.verifyBtn}
          </button>
        </form>

        {/* Quick Pick Ring Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-label-sm text-label-sm text-outline">{dict.dnaPage.quickPills}</span>
          {certificates.map((cert) => (
            <button
              key={cert.certId}
              type="button"
              onClick={() => handleVerify(cert.ringNumber)}
              className={`px-3 py-1.5 rounded-lg font-label-sm text-label-sm font-bold tabular-nums border transition-colors ${
                verifiedCert?.ringNumber === cert.ringNumber
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-container-low text-primary border-outline-variant/30 hover:border-secondary'
              }`}
            >
              {cert.ringNumber}
            </button>
          ))}
        </div>

        {/* Certificate Result Card */}
        {notFoundError && (
          <div className="p-6 rounded-2xl bg-error-container text-on-error-container flex items-center gap-3">
            <span className="material-symbols-outlined text-2xl">error</span>
            <div>
              <p className="font-label-lg text-label-lg font-bold">
                {lang === 'ar' ? `لم يتم العثور على سجل مطابق لرقم الحجل "${ringQuery}"` : `No record found for ring number "${ringQuery}"`}
              </p>
              <p className="font-body-sm text-body-sm">
                {lang === 'ar' ? 'تأكد من كتابة الرمز كاملاً أو اختر أحد أرقام الحجول الموثقة أعلاه.' : 'Ensure the full ring code is entered or select one of the verified rings above.'}
              </p>
            </div>
          </div>
        )}

        {verifiedCert && (
          <div className="bg-surface-container-low rounded-3xl p-6 sm:p-8 border-2 border-primary/25 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/30 pb-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-primary text-secondary-fixed flex items-center justify-center">
                  <span className="material-symbols-outlined text-2xl">
                    {verifiedCert.isMale ? 'male' : 'female'}
                  </span>
                </div>
                <div>
                  <span className="font-label-sm text-label-sm text-secondary font-bold">
                    {lang === 'ar' ? 'شهادة فحص وراثي ومناعي موثقة •' : 'Certified Genetic & Viral Report •'} {verifiedCert.certId}
                  </span>
                  <h3 className="font-headline-md text-xl text-primary font-bold">
                    {verifiedCert.speciesAr}{' '}
                    <span className="text-sm font-normal text-outline" dir="ltr">
                      ({verifiedCert.speciesLatin})
                    </span>
                  </h3>
                </div>
              </div>
              <span className="px-3.5 py-1.5 rounded-xl bg-tertiary text-secondary-fixed font-label-md text-label-md font-bold tabular-nums">
                {verifiedCert.qrAuth}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-body-sm font-body-sm">
              <div className="bg-surface-container-lowest p-4 rounded-2xl">
                <span className="text-outline block text-label-sm">{lang === 'ar' ? 'رقم الحجل المعدني' : 'Leg Band Ring'}</span>
                <strong className="text-primary tabular-nums">{verifiedCert.ringNumber}</strong>
                <span className="block text-label-sm text-on-surface-variant mt-0.5">
                  {verifiedCert.ringType}
                </span>
              </div>
              <div className="bg-surface-container-lowest p-4 rounded-2xl">
                <span className="text-outline block text-label-sm">{lang === 'ar' ? 'نتيجة الجنس DNA' : 'DNA Gender Result'}</span>
                <strong className="text-secondary">{verifiedCert.genderAr}</strong>
                <span className="block text-label-sm text-on-surface-variant mt-0.5">
                  {verifiedCert.chromosomeNote}
                </span>
              </div>
              <div className="bg-surface-container-lowest p-4 rounded-2xl">
                <span className="text-outline block text-label-sm">{lang === 'ar' ? 'المختبر والتاريخ' : 'Laboratory & Date'}</span>
                <strong className="text-primary">{verifiedCert.labName}</strong>
                <span className="block text-label-sm text-on-surface-variant mt-0.5">
                  {verifiedCert.testDate}
                </span>
              </div>
              <div className="bg-surface-container-lowest p-4 rounded-2xl">
                <span className="text-outline block text-label-sm">{lang === 'ar' ? 'اعتماد الطبيب' : 'Approving Doctor'}</span>
                <strong className="text-primary">{verifiedCert.doctorName}</strong>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: lang === 'ar' ? 'فحص فيروس PBFD' : 'PBFD Virus Screen', val: verifiedCert.pbfdStatus },
                { label: lang === 'ar' ? 'فحص فيروس APV' : 'APV Virus Screen', val: verifiedCert.apvStatus },
                { label: lang === 'ar' ? 'فحص الكلاميديا' : 'Chlamydia Screen', val: verifiedCert.chlamydiaStatus },
              ].map((pcr) => (
                <div
                  key={pcr.label}
                  className="bg-surface-container-lowest px-4 py-3 rounded-xl flex items-center justify-between border border-outline-variant/25"
                >
                  <span className="font-label-md text-label-md font-bold text-primary">
                    {pcr.label}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-primary/10 text-tertiary font-label-sm text-label-sm font-bold">
                    {pcr.val}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  if (navigator.clipboard?.writeText) {
                    navigator.clipboard.writeText(
                      `${verifiedCert.certId} | ${verifiedCert.ringNumber} | ${verifiedCert.speciesAr} | ${verifiedCert.genderAr}`
                    ).catch(() => {});
                  }
                  showToast(lang === 'ar' ? 'تم نسخ بيانات الشهادة المعتمدة' : 'Copied certified data to clipboard', 'success');
                }}
                className="inline-flex items-center gap-1.5 bg-surface-container-lowest hover:bg-surface-container text-primary font-label-md text-label-md font-bold px-4 py-2.5 rounded-xl border border-outline-variant/30"
              >
                <span className="material-symbols-outlined text-base">content_copy</span>
                <span>{lang === 'ar' ? 'نسخ رقم التوثيق' : 'Copy Verification ID'}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 bg-primary hover:bg-tertiary text-on-primary font-label-md text-label-md font-bold px-4 py-2.5 rounded-xl"
              >
                <span className="material-symbols-outlined text-base">print</span>
                <span>{dict.actions.print}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 3 Veterinary & Boarding Packages */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <span className="font-label-md text-label-md text-secondary font-bold">
            {lang === 'ar' ? 'خدمات العيادة والفندقة بالهفوف' : 'Al-Hofuf Clinic & Boarding Services'}
          </span>
          <h2 className="font-headline-lg text-headline-lg text-primary mt-1">
            {dict.dnaPage.packagesTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: lang === 'ar' ? 'باقة الفحص الشامل والتحليل الجيني (250 ر.س)' : 'Comprehensive Screening & Genetics (250 SAR)',
              price: '250 SAR',
              badge: lang === 'ar' ? 'الأكثر طلباً' : 'Most Popular',
              features: [
                lang === 'ar' ? 'تحديد الجنس بالدم أو الريش' : 'Gender determination by blood or feather',
                lang === 'ar' ? 'إصدار جواز وثيقة مختوم برقم الحجل' : 'Official passport document with ring number',
                lang === 'ar' ? 'فحص فيزيائي شامل للوزن والريش' : 'Full physical weight & plumage exam',
              ],
            },
            {
              title: lang === 'ar' ? 'الباقة الفيروسية المتكاملة PCR (450 ر.س)' : 'Complete PCR Viral Package (450 SAR)',
              price: '450 SAR',
              badge: lang === 'ar' ? 'شامل الفيروسات' : 'Viral Screened',
              features: [
                lang === 'ar' ? 'فحص PBFD و Polyomavirus و Chlamydia' : 'PBFD, Polyomavirus & Chlamydia screening',
                lang === 'ar' ? 'تقرير بيطري رسمي معتمد للنقل والمزادات' : 'Official certified veterinary transport report',
                lang === 'ar' ? 'تقليم أظافر ومنقار مجاني' : 'Complimentary beak & nail grooming',
              ],
            },
            {
              title: lang === 'ar' ? 'الفندقة الملكية والمراقبة اليومية (75 ر.س/يوم)' : 'Royal Boarding & Daily Care (75 SAR/day)',
              price: lang === 'ar' ? '75 ر.س / يوم' : '75 SAR / day',
              badge: lang === 'ar' ? 'إقامة مكيفة' : 'Climate Suite',
              features: [
                lang === 'ar' ? 'غرف معزولة مكيّفة بدرجة حرارة 24°C' : 'Isolated 24°C climate-controlled suites',
                lang === 'ar' ? 'تغذية يومية بـ NutriBird وفواكه طازجة' : 'Daily NutriBird & fresh fruit nutrition',
                lang === 'ar' ? 'فيديو مطمئن يومي للمربي عبر الواتساب' : 'Daily reassuring WhatsApp update video',
              ],
            },
          ].map((pkg) => (
            <div
              key={pkg.title}
              className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 border border-outline-variant/30 shadow-sm flex flex-col justify-between gap-6"
            >
              <div className="space-y-3">
                <span className="inline-block px-3.5 py-1 rounded-lg bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold">
                  {pkg.badge}
                </span>
                <h3 className="font-headline-sm text-lg text-primary font-bold">{pkg.title}</h3>
                <p className="font-display-lg text-2xl text-secondary font-bold tabular-nums">
                  {pkg.price}
                </p>
                <ul className="space-y-2.5 font-body-sm text-body-sm text-on-surface-variant">
                  {pkg.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-base text-tertiary mt-0.5 shrink-0">
                        check_circle
                      </span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => handleSelectPackage(pkg.title)}
                className="w-full bg-primary hover:bg-tertiary text-on-primary font-label-lg text-label-lg font-bold py-3.5 rounded-xl transition-colors"
              >
                {lang === 'ar' ? 'احجز هذه الباقة الآن' : 'Book This Package Now'}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Remote DNA Kit + Medical Lab Visuals */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 bg-surface-container-lowest rounded-3xl overflow-hidden border border-outline-variant/30 shadow-sm flex flex-col">
          <SafeImage
            src={TEAM_AND_FACILITIES.labPcrChamber}
            alt="PCR Laboratory in Al-Ahsa Clinic"
            className="w-full h-56 object-cover"
          />
          <div className="p-6 sm:p-8 space-y-4 flex-1">
            <span className="font-label-md text-label-md text-secondary font-bold">
              {lang === 'ar' ? 'للمربين خارج الأحساء' : 'For Breeders Outside Al-Ahsa'}
            </span>
            <h3 className="font-headline-sm text-xl text-primary font-bold">
              {dict.dnaPage.remoteTitle}
            </h3>
            <ol className="space-y-3 font-body-sm text-body-sm text-on-surface-variant">
              {dict.dnaPage.remoteSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        </div>

        {/* Direct Booking Form */}
        <form
          ref={bookingSectionRef}
          onSubmit={handleBookingSubmit}
          className="lg:col-span-6 bg-surface-container-lowest rounded-3xl p-6 sm:p-8 border border-outline-variant/30 shadow-md space-y-5"
        >
          <div className="flex items-center gap-3.5">
            <SafeImage
              src={TEAM_AND_FACILITIES.dnaPassportKit}
              alt="DNA Genetic Certificates Folder"
              className="w-14 h-14 rounded-2xl object-cover"
            />
            <div>
              <span className="font-label-md text-label-md text-secondary font-bold">
                {lang === 'ar' ? 'حجز فحص أو فندقة' : 'Testing or Boarding Reservation'}
              </span>
              <h3 className="font-headline-sm text-xl text-primary font-bold">
                {dict.dnaPage.bookingTitle}
              </h3>
            </div>
          </div>

          <div className="space-y-3.5">
            <select
              value={selectedService}
              onChange={(e) => setSelectedService(e.target.value)}
              className="w-full bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
            >
              <option value="Comprehensive Screening & Genetic Package (250 SAR)">
                {lang === 'ar' ? 'باقة الفحص الشامل والتحليل الجيني (250 ر.س)' : 'Comprehensive Screening & Genetic Package (250 SAR)'}
              </option>
              <option value="Complete PCR Viral Package (450 SAR)">
                {lang === 'ar' ? 'الباقة الفيروسية المتكاملة PCR (450 ر.س)' : 'Complete PCR Viral Package (450 SAR)'}
              </option>
              <option value="Royal Boarding & Daily Care (75 SAR/day)">
                {lang === 'ar' ? 'الفندقة الملكية والمراقبة اليومية (75 ر.س/يوم)' : 'Royal Boarding & Daily Care (75 SAR/day)'}
              </option>
            </select>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder={lang === 'ar' ? 'اسم المربي الكريم' : 'Owner Name'}
                className="bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
              />
              <input
                type="tel"
                value={ownerPhone}
                onChange={(e) => setOwnerPhone(e.target.value)}
                dir="ltr"
                placeholder="05xxxxxxxx"
                className="bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30 text-start"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="text"
                value={birdType}
                onChange={(e) => setBirdType(e.target.value)}
                placeholder={lang === 'ar' ? 'فصيلة الطير (مثال: كاسكو)' : 'Species (e.g. African Grey)'}
                className="bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
              />
              <select
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
              >
                <option value={lang === 'ar' ? 'اليوم - الفترة المسائية' : 'Today - Evening Session'}>
                  {lang === 'ar' ? 'اليوم - الفترة المسائية' : 'Today - Evening Session'}
                </option>
                <option value={lang === 'ar' ? 'غداً - الفترة الصباحية' : 'Tomorrow - Morning Session'}>
                  {lang === 'ar' ? 'غداً - الفترة الصباحية' : 'Tomorrow - Morning Session'}
                </option>
                <option value={lang === 'ar' ? 'غداً - الفترة المسائية' : 'Tomorrow - Evening Session'}>
                  {lang === 'ar' ? 'غداً - الفترة المسائية' : 'Tomorrow - Evening Session'}
                </option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-primary hover:bg-tertiary text-on-primary font-label-lg text-label-lg font-bold py-3.5 rounded-xl transition-colors shadow-md"
          >
            {dict.dnaPage.bookingBtn}
          </button>

          {bookingId && (
            <div className="p-4 rounded-xl bg-primary/10 text-primary font-label-md text-label-md font-bold flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary">check_circle</span>
              <span>
                {lang === 'ar'
                  ? `تم تسجيل الموعد بنجاح برقم مرجعي (${bookingId}) وسيتواصل معك طبيبنا قريباً.`
                  : `Appointment booked successfully #${bookingId}. Our vet will contact you shortly.`}
              </span>
            </div>
          )}
        </form>
      </section>

      {/* Breeder Bulk Discount Banner */}
      <div className="bg-tertiary text-on-tertiary rounded-3xl p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="space-y-1 text-start">
          <h3 className="font-headline-sm text-xl text-secondary-fixed font-bold">
            {lang === 'ar' ? 'خصم خاص لمشاريع التفريخ والمنتجين (أكثر من 10 عينات DNA)' : 'Special Breeding Farm Discounts (Over 10 DNA Samples)'}
          </h3>
          <p className="font-body-sm text-body-sm text-primary-fixed-dim">
            {lang === 'ar'
              ? 'تواصل مع قسم المختبر للحصول على باقة الفحص السنوية للمزارع والمحميات بخصم يصل إلى 30%.'
              : 'Contact our laboratory department for annual sanctuary screening packages with up to 30% discount.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigateTo('contact-us')}
          className="bg-secondary-container hover:bg-secondary text-on-secondary-fixed hover:text-on-secondary font-label-lg text-label-lg font-bold px-6 py-3.5 rounded-xl shrink-0 transition-colors shadow-md"
        >
          {lang === 'ar' ? 'تواصل مع إدارة المختبر' : 'Contact Lab Management'}
        </button>
      </div>
    </div>
  );
};

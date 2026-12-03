import React, { useMemo, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { BRAND_LOGO_URL, TEAM_AND_FACILITIES } from '../data/storeData';
import { t } from '../i18n/translations';
import { DnaCertificate } from '../types';

type AdminTab =
  | 'overview'
  | 'avian-registry'
  | 'inventory'
  | 'orders'
  | 'veterinary-logs'
  | 'logistics'
  | 'financial-reports'
  | 'store-settings';

export const AdminDashboardPage: React.FC = () => {
  const {
    lang,
    catalog,
    certificates,
    bookings,
    navigateTo,
    addBirdRecord,
    updateBirdStatus,
    restockSupply,
    registerDnaCertificate,
    showToast,
  } = useStore();

  const dict = t[lang];
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState<'today' | '7d' | 'month'>('month');
  const [notifOpen, setNotifOpen] = useState(false);
  const [selectedCertModal, setSelectedCertModal] = useState<DnaCertificate | null>(null);

  // Add Bird Modal state
  const [addBirdOpen, setAddBirdOpen] = useState(false);
  const [newBirdTitle, setNewBirdTitle] = useState('');
  const [newBirdSpecies, setNewBirdSpecies] = useState<'macaw' | 'african-grey' | 'cockatoo' | 'conure'>('macaw');
  const [newBirdRing, setNewBirdRing] = useState('SA-AHSA-2025-101');
  const [newBirdPrice, setNewBirdPrice] = useState('12500');
  const [newBirdAge, setNewBirdAge] = useState(lang === 'ar' ? '8 أشهر' : '8 months');
  const [newBirdGender, setNewBirdGender] = useState(lang === 'ar' ? 'ذكر (Male)' : 'Male');

  // Quick DNA Certificate Entry form
  const [certRing, setCertRing] = useState('');
  const [certSpecies, setCertSpecies] = useState(lang === 'ar' ? 'ببغاء كاسكو أفريقي' : 'Congo African Grey');
  const [certLatin, setCertLatin] = useState('Psittacus erithacus');
  const [certGender, setCertGender] = useState<'male' | 'female'>('male');
  const [certDoctor, setCertDoctor] = useState(lang === 'ar' ? 'د. راشد الشمري (المدير الطبي)' : 'Dr. Rashid Al-Shammari (Medical Director)');

  const birds = useMemo(() => catalog.filter((c) => c.segment === 'parrot'), [catalog]);
  const supplies = useMemo(() => catalog.filter((c) => c.segment === 'supply'), [catalog]);
  const lowStockSupplies = useMemo(
    () => supplies.filter((s) => s.stockCount <= (s.minStock ?? 8)),
    [supplies]
  );

  const filteredBirds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return birds;
    return birds.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        (b.ringNumber || '').toLowerCase().includes(q) ||
        b.code.toLowerCase().includes(q)
    );
  }, [birds, searchQuery]);

  const totalInventoryValue = useMemo(
    () => catalog.reduce((sum, item) => sum + item.price * Math.max(1, item.stockCount), 0),
    [catalog]
  );

  const handleCycleStatus = (id: string, current?: 'clear' | 'quarantine' | 'reserved') => {
    if (current === 'clear') {
      updateBirdStatus(id, 'reserved', lang === 'ar' ? 'محجوز VIP للعميل' : 'Reserved VIP');
    } else if (current === 'reserved') {
      updateBirdStatus(id, 'quarantine', lang === 'ar' ? 'تحت المراقبة البيطرية (PCR)' : 'Quarantined (PCR)');
    } else {
      updateBirdStatus(id, 'clear', lang === 'ar' ? 'متوفر فرع الهفوف - مجتاز الفحص' : 'Available Al-Hofuf - Checked');
    }
  };

  const handleOpenCertForBird = (ringOrCertId?: string) => {
    if (!ringOrCertId) return;
    const match = certificates.find(
      (c) =>
        c.ringNumber.toUpperCase() === ringOrCertId.toUpperCase() ||
        c.certId.toUpperCase() === ringOrCertId.toUpperCase()
    );
    if (match) {
      setSelectedCertModal(match);
    } else {
      showToast(lang === 'ar' ? 'لم تُصدر شهادة إلكترونية لهذا الحجل بعد' : 'No electronic certificate issued for this ring yet', 'info');
    }
  };

  const handleCreateBird = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBirdTitle.trim() || !newBirdRing.trim()) {
      showToast(lang === 'ar' ? 'يرجى إدخال اسم الطير ورقم الحجل المعدني' : 'Please provide bird title and ring number', 'error');
      return;
    }

    const imageBySpecies: Record<typeof newBirdSpecies, string> = {
      macaw: birds.find((b) => b.speciesGroup === 'macaw')?.image || catalog[0].image,
      'african-grey': birds.find((b) => b.speciesGroup === 'african-grey')?.image || catalog[0].image,
      cockatoo: birds.find((b) => b.speciesGroup === 'cockatoo')?.image || catalog[0].image,
      conure: birds.find((b) => b.speciesGroup === 'conure')?.image || catalog[0].image,
    };

    addBirdRecord({
      code: newBirdRing.trim(),
      ringNumber: newBirdRing.trim(),
      segment: 'parrot',
      category: 'parrots',
      speciesGroup: newBirdSpecies,
      tamingLevel: 'hand-fed',
      title: newBirdTitle.trim(),
      titleEn: newBirdTitle.trim(),
      subtitle: `${lang === 'ar' ? 'عمر' : 'Age'} ${newBirdAge} • ${newBirdRing.trim()}`,
      description: lang === 'ar' ? 'تم تسجيل الطير عبر لوحة العمليات البيطرية بالهفوف.' : 'Registered via Al-Hofuf veterinary operations dashboard.',
      price: Number(newBirdPrice) || 9500,
      badgeText: lang === 'ar' ? 'وصول حديث' : 'New Arrival',
      badgeStyle: 'primary',
      availabilityText: lang === 'ar' ? 'متوفر فرع الهفوف' : 'Available Al-Hofuf',
      locationText: lang === 'ar' ? 'صالة العرض الملكية - الهفوف' : 'Royal Showroom - Al-Hofuf',
      age: newBirdAge,
      gender: newBirdGender,
      dnaCertified: true,
      ringCertified: true,
      vetChecked: true,
      hofufPickup: true,
      vipShipping: true,
      stockCount: 1,
      quarantineStatus: 'clear',
      image: imageBySpecies[newBirdSpecies],
      imageAlt: newBirdTitle.trim(),
      tags: [lang === 'ar' ? 'محجل رسمي' : 'Official Band', 'DNA', lang === 'ar' ? 'جاهز للعرض' : 'Ready'],
    });

    setAddBirdOpen(false);
    setNewBirdTitle('');
    setNewBirdRing(`SA-AHSA-2025-${Math.floor(200 + Math.random() * 700)}`);
  };

  const handleRegisterCertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certRing.trim()) {
      showToast(lang === 'ar' ? 'يرجى إدخال رقم الحجل المعدني للشهادة' : 'Please provide ring number for certificate', 'error');
      return;
    }
    const certId = `CERT-BL-${Math.floor(100000 + Math.random() * 899999)}-KSA`;
    registerDnaCertificate({
      certId,
      ringNumber: certRing.trim().toUpperCase(),
      speciesAr: certSpecies.trim(),
      speciesLatin: certLatin.trim(),
      ringType: lang === 'ar' ? 'حجل مقفل أصلي مسجل (الأحساء)' : 'Registered Closed Ring (Al-Ahsa)',
      testDate: lang === 'ar' ? 'اليوم - اعتماد إلكتروني فوري' : 'Today - Instant Digital Issuance',
      labName: lang === 'ar' ? 'مختبرات واحة الأحساء المعتمدة (PCR)' : 'Al-Ahsa Oasis Accredited Labs (PCR)',
      genderAr:
        certGender === 'male'
          ? (lang === 'ar' ? 'ذكر مؤكد (Male - ZZ Chromosome)' : 'Confirmed Male (ZZ)')
          : (lang === 'ar' ? 'أنثى مؤكدة (Female - ZW Chromosome)' : 'Confirmed Female (ZW)'),
      chromosomeNote: lang === 'ar' ? 'نتيجة مطابقة مخبرية بنسبة 99.98%' : 'Laboratory verified with 99.98% accuracy',
      isMale: certGender === 'male',
      pbfdStatus: 'سلبي (Negative)',
      apvStatus: 'سلبي (Negative)',
      chlamydiaStatus: 'سلبي (Negative)',
      doctorName: certDoctor,
      qrAuth: `QR-AUTH: OK#${certId.slice(-10, -4)}`,
    });
    setCertRing('');
  };

  const handleExportCsv = () => {
    const rows = [
      ['Code', 'Ring', 'Title', 'Segment', 'Price_SAR', 'Stock', 'Status'],
      ...catalog.map((c) => [
        c.code,
        c.ringNumber || '-',
        `"${c.title}"`,
        c.segment,
        String(c.price),
        String(c.stockCount),
        c.quarantineStatus || c.availabilityText,
      ]),
    ]
      .map((r) => r.join(','))
      .join('\n');
    const blob = new Blob([rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'petnestle-al-ahsa-report.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast(lang === 'ar' ? 'تم تصدير التقرير التشغيلي CSV بنجاح' : 'Operational CSV report exported successfully', 'success');
  };

  const NAV_SECTIONS: Array<{ id: AdminTab; label: string; icon: string }> = [
    { id: 'overview', label: dict.admin.nav.overview, icon: 'dashboard' },
    { id: 'avian-registry', label: dict.admin.nav.registry, icon: 'pets' },
    { id: 'inventory', label: dict.admin.nav.inventory, icon: 'inventory_2' },
    { id: 'orders', label: dict.admin.nav.orders, icon: 'local_shipping' },
    { id: 'veterinary-logs', label: dict.admin.nav.vet, icon: 'biotech' },
    { id: 'logistics', label: dict.admin.nav.logistics, icon: 'ac_unit' },
    { id: 'financial-reports', label: dict.admin.nav.financial, icon: 'payments' },
    { id: 'store-settings', label: dict.admin.nav.settings, icon: 'settings' },
  ];

  return (
    <div className="min-h-screen bg-surface-container-low text-on-surface flex w-full">
      {/* Fixed Right/Left Sidebar */}
      <aside
        className={`fixed inset-y-0 ${
          lang === 'ar' ? 'right-0' : 'left-0'
        } z-40 w-80 bg-primary text-on-primary flex flex-col justify-between shadow-2xl transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : lang === 'ar' ? 'translate-x-full lg:translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-6 space-y-6 overflow-y-auto no-scrollbar">
          {/* Ops Brand */}
          <div className="flex items-center justify-between border-b border-tertiary-container pb-4">
            <div className="flex items-center gap-3">
              <SafeImage
                src={BRAND_LOGO_URL}
                alt="PetNestle Logo"
                className="w-11 h-11 rounded-xl object-contain bg-surface-container-lowest p-1"
              />
              <div>
                <h1 className="font-headline-sm text-base font-bold text-secondary-fixed">
                  {dict.admin.title}
                </h1>
                <span className="inline-block px-2 py-0.5 rounded bg-tertiary text-primary-fixed font-label-sm text-label-sm font-bold">
                  SASO • NWC
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-tertiary"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          {/* Nav Menu */}
          <nav className="space-y-1.5">
            {NAV_SECTIONS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl font-label-lg text-label-lg transition-colors text-start ${
                    active
                      ? 'bg-secondary-container text-on-secondary-fixed font-bold shadow-sm'
                      : 'text-primary-fixed-dim hover:bg-tertiary hover:text-surface-bright'
                  }`}
                >
                  <span className="material-symbols-outlined text-xl">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer + Return to Storefront */}
        <div className="p-6 border-t border-tertiary-container space-y-3 bg-primary">
          <div className="flex items-center justify-between text-label-sm font-label-sm text-primary-fixed-dim">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-tertiary-fixed animate-pulse" />
              {lang === 'ar' ? 'فرع الهفوف: مفتوح' : 'Al-Hofuf: Open'}
            </span>
            <span>24.0°C / 58%</span>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="w-full flex items-center justify-center gap-2 bg-surface-container-lowest/10 hover:bg-surface-container-lowest/20 text-surface-bright font-label-lg text-label-lg font-bold py-3.5 rounded-xl border border-primary-fixed/25 transition-colors"
          >
            <span className="material-symbols-outlined text-lg">storefront</span>
            <span>{dict.admin.backStore}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className={`flex-1 ${lang === 'ar' ? 'lg:pr-80' : 'lg:pl-80'} min-w-0 flex flex-col`}>
        {/* Top Ops Bar */}
        <header className="sticky top-0 z-30 bg-surface-container-lowest/95 backdrop-blur-md border-b border-outline-variant/30 px-6 sm:px-10 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 min-w-[240px]">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-surface-container text-primary"
              >
                <span className="material-symbols-outlined">menu</span>
              </button>
              <div className="relative flex-1 max-w-md">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={lang === 'ar' ? 'ابحث برقم الحجل، اسم الفصيلة، أو المنتج...' : 'Search band, species, or product...'}
                  className={`w-full bg-surface-container-low rounded-xl py-2.5 ${
                    lang === 'ar' ? 'pr-10 pl-3' : 'pl-10 pr-3'
                  } font-body-sm text-body-sm outline-none border border-outline-variant/30 focus:border-secondary`}
                />
                <span
                  className={`material-symbols-outlined absolute ${
                    lang === 'ar' ? 'right-3' : 'left-3'
                  } top-2.5 text-outline`}
                >
                  search
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden md:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 text-primary font-label-sm text-label-sm font-bold">
                <span className="w-2 h-2 rounded-full bg-secondary" />
                {lang === 'ar' ? 'الحجر الصحي: نشط' : 'Quarantine: Active'} ({birds.filter((b) => b.quarantineStatus === 'quarantine').length})
              </span>

              <button
                type="button"
                onClick={() => setAddBirdOpen(true)}
                className="inline-flex items-center gap-1.5 bg-primary hover:bg-tertiary text-on-primary font-label-md text-label-md font-bold px-4.5 py-2.5 rounded-xl transition-colors"
              >
                <span className="material-symbols-outlined text-lg">add</span>
                <span>{dict.admin.addBird}</span>
              </button>

              {/* Notifications Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  className="relative p-2.5 rounded-xl bg-surface-container text-primary hover:bg-surface-container-high"
                >
                  <span className="material-symbols-outlined">notifications</span>
                  {(lowStockSupplies.length > 0 || bookings.length > 0) && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-secondary text-on-secondary font-label-sm text-label-sm font-bold flex items-center justify-center tabular-nums">
                      {lowStockSupplies.length + bookings.length}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute left-0 mt-2 w-80 bg-surface-container-lowest rounded-2xl shadow-2xl border border-outline-variant/40 p-4 space-y-3 z-50">
                    <h4 className="font-headline-sm text-sm text-primary font-bold border-b border-surface-container-high pb-2">
                      {lang === 'ar' ? 'تنبيهات المخزون والحجوزات' : 'Inventory & Booking Alerts'}
                    </h4>
                    {lowStockSupplies.map((s) => (
                      <div
                        key={s.id}
                        className="p-2.5 rounded-xl bg-error-container/50 text-on-error-container text-label-sm font-label-sm flex items-center justify-between gap-2"
                      >
                        <span className="truncate">{lang === 'ar' ? 'نقص مخزون:' : 'Low stock:'} {lang === 'ar' ? s.title : s.titleEn} ({s.stockCount})</span>
                        <button
                          type="button"
                          onClick={() => restockSupply(s.id, 15)}
                          className="font-bold underline shrink-0"
                        >
                          +15
                        </button>
                      </div>
                    ))}
                    {bookings.length === 0 ? (
                      <p className="font-label-sm text-label-sm text-outline">
                        {lang === 'ar' ? 'لا توجد حجوزات جديدة غير مقروءة.' : 'No new unread bookings.'}
                      </p>
                    ) : (
                      bookings.slice(0, 3).map((b) => (
                        <div
                          key={b.id}
                          className="p-2.5 rounded-xl bg-surface-container-low text-label-sm font-label-sm"
                        >
                          <strong className="text-primary">{b.customerName}</strong> — {b.details}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              <div className="hidden sm:flex items-center gap-3 px-3 border-s border-outline-variant/30">
                <SafeImage
                  src={TEAM_AND_FACILITIES.drRashid}
                  alt="Dr. Rashid Al-Shammari"
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-secondary-fixed"
                />
                <div className="text-start">
                  <p className="font-label-md text-label-md font-bold text-primary">
                    {lang === 'ar' ? 'د. راشد الشمري' : 'Dr. Rashid Al-Shammari'}
                  </p>
                  <p className="font-label-sm text-label-sm text-outline">
                    {lang === 'ar' ? 'المدير الطبي' : 'Medical Director'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Main Body */}
        <main className="p-6 sm:p-10 space-y-8 max-w-7xl w-full mx-auto">
          {/* Toolbar & Date Filter */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-headline-lg text-2xl text-primary font-bold">
                {lang === 'ar' ? 'مركز القيادة والعمليات البيطرية — فرع الهفوف' : 'Veterinary Command & Operations Center — Al-Hofuf'}
              </h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                {lang === 'ar' ? 'متابعة فورية لمخزون النوادر، الوثائق المسجلة، الأعلاف، وطلبات العملاء' : 'Real-time monitoring of rare stock, recorded documents, nutrition, and client orders'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex bg-surface-container-lowest rounded-xl p-1 border border-outline-variant/30">
                {[
                  { id: 'today' as const, label: lang === 'ar' ? 'اليوم' : 'Today' },
                  { id: '7d' as const, label: lang === 'ar' ? 'آخر 7 أيام' : 'Last 7 Days' },
                  { id: 'month' as const, label: lang === 'ar' ? 'هذا الشهر' : 'This Month' },
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setDateRange(r.id)}
                    className={`px-3.5 py-1.5 rounded-lg font-label-sm text-label-sm font-bold transition-colors ${
                      dateRange === r.id
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:text-primary'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 bg-surface-container-lowest hover:bg-surface-container text-primary font-label-md text-label-md font-bold px-4.5 py-2.5 rounded-xl border border-outline-variant/30 transition-colors"
              >
                <span className="material-symbols-outlined text-lg">download</span>
                <span>{dict.admin.exportCsv}</span>
              </button>
            </div>
          </div>

          {/* 4 Live KPI Bento Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-label-md text-label-md text-on-surface-variant">
                  {dict.admin.kpi1}
                </span>
                <span className="material-symbols-outlined text-secondary">pets</span>
              </div>
              <p className="font-display-lg text-3xl text-primary font-bold tabular-nums">
                {birds.length}
              </p>
              <p className="font-label-sm text-label-sm text-tertiary font-bold">
                {lang === 'ar' ? 'جاهز للعرض:' : 'Ready:'} {birds.filter((b) => b.quarantineStatus === 'clear').length} | {lang === 'ar' ? 'حجر:' : 'Quarantine:'}{' '}
                {birds.filter((b) => b.quarantineStatus === 'quarantine').length}
              </p>
            </div>

            <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-label-md text-label-md text-on-surface-variant">
                  {dict.admin.kpi2}
                </span>
                <span className="material-symbols-outlined text-primary">biotech</span>
              </div>
              <p className="font-display-lg text-3xl text-primary font-bold tabular-nums">
                {certificates.length}
              </p>
              <p className="font-label-sm text-label-sm text-secondary font-bold">
                {lang === 'ar' ? 'مفحوصة بالكامل' : 'Fully screened & verified'}
              </p>
            </div>

            <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-label-md text-label-md text-on-surface-variant">
                  {dict.admin.kpi3}
                </span>
                <span className="material-symbols-outlined text-secondary">payments</span>
              </div>
              <p className="font-display-lg text-3xl text-primary font-bold tabular-nums">
                {totalInventoryValue.toLocaleString('en-US')}
              </p>
              <p className="font-label-sm text-label-sm text-on-surface-variant">SAR (ر.س)</p>
            </div>

            <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-label-md text-label-md text-on-surface-variant">
                  {dict.admin.kpi4}
                </span>
                <span className="material-symbols-outlined text-error">inventory_2</span>
              </div>
              <p className="font-display-lg text-3xl text-primary font-bold tabular-nums">
                {lowStockSupplies.length + bookings.length}
              </p>
              <p className="font-label-sm text-label-sm text-error font-bold">
                {lowStockSupplies.length} {lang === 'ar' ? 'مخزون منخفض' : 'low stock'} • {bookings.length} {lang === 'ar' ? 'طلبات' : 'orders'}
              </p>
            </div>
          </div>

          {/* Avian Registry Section */}
          {(activeTab === 'overview' ||
            activeTab === 'avian-registry' ||
            activeTab === 'logistics') && (
            <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-sm overflow-hidden">
              <div className="px-6 py-4.5 border-b border-surface-container-high flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-headline-sm text-lg text-primary font-bold">
                  {lang === 'ar' ? `السجل الحي للطيور النادرة والحجول (${filteredBirds.length})` : `Live Rare Parrots & Rings Registry (${filteredBirds.length})`}
                </h3>
                <button
                  type="button"
                  onClick={() => setAddBirdOpen(true)}
                  className="text-label-md font-label-md font-bold text-secondary hover:underline"
                >
                  + {dict.admin.addBird}
                </button>
              </div>
              <div className="overflow-x-auto no-scrollbar">
                <table className="w-full text-start border-collapse">
                  <thead className="bg-surface-container-low font-label-md text-label-md text-on-surface-variant">
                    <tr>
                      <th className="py-3.5 px-6">{lang === 'ar' ? 'الطير والفصيلة' : 'Parrot & Species'}</th>
                      <th className="py-3.5 px-6">{lang === 'ar' ? 'رقم الحجل' : 'Band Ring'}</th>
                      <th className="py-3.5 px-6">{lang === 'ar' ? 'السعر' : 'Price'}</th>
                      <th className="py-3.5 px-6">{lang === 'ar' ? 'الحالة البيطرية' : 'Vet Status'}</th>
                      <th className="py-3.5 px-6">{lang === 'ar' ? 'إجراءات العمليات' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-container-high font-body-sm text-body-sm">
                    {filteredBirds.map((bird) => {
                      const statusBadge =
                        bird.quarantineStatus === 'clear'
                          ? { label: lang === 'ar' ? 'مجتاز / متاح' : 'Clear / Available', cls: 'bg-primary/10 text-primary' }
                          : bird.quarantineStatus === 'reserved'
                            ? {
                                label: lang === 'ar' ? 'محجوز VIP' : 'Reserved VIP',
                                cls: 'bg-secondary-fixed text-on-secondary-fixed',
                              }
                            : {
                                label: lang === 'ar' ? 'تحت الحجر PCR' : 'Quarantined PCR',
                                cls: 'bg-error-container text-on-error-container',
                              };

                      return (
                        <tr key={bird.id} className="hover:bg-surface-container-low/60">
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3.5">
                              <SafeImage
                                src={bird.image}
                                alt={bird.title}
                                className="w-12 h-12 rounded-xl object-cover shrink-0"
                              />
                              <div>
                                <p className="font-bold text-primary">{lang === 'ar' ? bird.title : bird.titleEn}</p>
                                <p className="text-label-sm text-outline">
                                  {bird.age} • {bird.gender}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-6 font-bold tabular-nums text-primary">
                            {bird.ringNumber || bird.code}
                          </td>
                          <td className="py-4 px-6 font-bold tabular-nums text-primary">
                            {bird.price.toLocaleString('en-US')} {lang === 'ar' ? 'ر.س' : 'SAR'}
                          </td>
                          <td className="py-4 px-6">
                            <button
                              type="button"
                              onClick={() => handleCycleStatus(bird.id, bird.quarantineStatus)}
                              title="Click to toggle status"
                              className={`px-3.5 py-1.5 rounded-full font-label-sm text-label-sm font-bold ${statusBadge.cls}`}
                            >
                              {statusBadge.label}
                            </button>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleOpenCertForBird(bird.ringNumber || bird.dnaCertId)}
                                className="px-3.5 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-primary font-label-sm text-label-sm font-bold"
                              >
                                {lang === 'ar' ? 'عرض الشهادة' : 'View Cert'}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateBirdStatus(bird.id, 'reserved', lang === 'ar' ? 'تم الحجز للعميل' : 'Reserved for client')
                                }
                                className="px-3.5 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-bold"
                              >
                                {lang === 'ar' ? 'حجز سريع' : 'Quick Reserve'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Inventory & Supply Restock + Live Bookings */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Supplies Inventory */}
            {(activeTab === 'overview' ||
              activeTab === 'inventory' ||
              activeTab === 'financial-reports') && (
              <section className="lg:col-span-6 bg-surface-container-lowest rounded-3xl p-6 sm:p-8 border border-outline-variant/30 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-headline-sm text-lg text-primary font-bold">
                    {lang === 'ar' ? 'مراقبة مستودع الأعلاف والأقفاص' : 'Feed & Cages Inventory Monitoring'}
                  </h3>
                  <span className="font-label-sm text-label-sm text-secondary font-bold">
                    {supplies.length} {lang === 'ar' ? 'أصناف' : 'items'}
                  </span>
                </div>
                <div className="space-y-3 max-h-96 overflow-y-auto pr-1 no-scrollbar">
                  {supplies.map((sup) => {
                    const isLow = sup.stockCount <= (sup.minStock ?? 8);
                    return (
                      <div
                        key={sup.id}
                        className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/25 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <SafeImage
                            src={sup.image}
                            alt={sup.title}
                            className="w-12 h-12 rounded-xl object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-label-md text-label-md text-primary font-bold truncate">
                              {lang === 'ar' ? sup.title : sup.titleEn}
                            </p>
                            <p className="font-label-sm text-label-sm text-on-surface-variant tabular-nums">
                              {lang === 'ar' ? 'الرصيد:' : 'Stock:'}{' '}
                              <strong className={isLow ? 'text-error' : 'text-tertiary'}>
                                {sup.stockCount} {lang === 'ar' ? 'وحدة' : 'units'}
                              </strong>{' '}
                              • {sup.price.toLocaleString('en-US')} {lang === 'ar' ? 'ر.س' : 'SAR'}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => restockSupply(sup.id, 15)}
                          className="px-4 py-2.5 rounded-xl bg-primary hover:bg-tertiary text-on-primary font-label-sm text-label-sm font-bold shrink-0"
                        >
                          + {lang === 'ar' ? 'توريد 15' : 'Restock 15'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Quick Vet Entry & DNA Certificate Form */}
            {(activeTab === 'overview' ||
              activeTab === 'veterinary-logs' ||
              activeTab === 'store-settings') && (
              <form
                onSubmit={handleRegisterCertSubmit}
                className="lg:col-span-6 bg-surface-container-lowest rounded-3xl p-6 sm:p-8 border border-outline-variant/30 shadow-sm space-y-4"
              >
                <div className="flex items-center gap-2 text-secondary font-label-md text-label-md font-bold">
                  <span className="material-symbols-outlined">biotech</span>
                  <span>{lang === 'ar' ? 'مختبر واحة الأحساء المرجعي' : 'Al-Ahsa Oasis Reference Laboratory'}</span>
                </div>
                <h3 className="font-headline-sm text-lg text-primary font-bold">
                  {lang === 'ar' ? 'إصدار وتوثيق شهادة DNA جديدة' : 'Issue & Verify New DNA Certificate'}
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {lang === 'ar'
                    ? 'بمجرد اعتماد الشهادة هنا، تصبح متاحة فوراً للعملاء في محرك التحقق بصفحة الرعاية والفحص.'
                    : 'Once issued here, certificates become instantly verifiable in the Avian Care & DNA page.'}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <input
                    type="text"
                    value={certRing}
                    onChange={(e) => setCertRing(e.target.value)}
                    dir="ltr"
                    placeholder={lang === 'ar' ? 'رقم الحجل (مثال: SA-2025-999)' : 'Ring number (e.g. SA-2025-999)'}
                    className="bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30 text-start"
                  />
                  <input
                    type="text"
                    value={certSpecies}
                    onChange={(e) => setCertSpecies(e.target.value)}
                    placeholder={lang === 'ar' ? 'الفصيلة بالعربي' : 'Species Name'}
                    className="bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
                  />
                  <input
                    type="text"
                    value={certLatin}
                    onChange={(e) => setCertLatin(e.target.value)}
                    dir="ltr"
                    placeholder="Scientific Latin Name"
                    className="bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30 text-start"
                  />
                  <select
                    value={certGender}
                    onChange={(e) => setCertGender(e.target.value as 'male' | 'female')}
                    className="bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
                  >
                    <option value="male">{lang === 'ar' ? 'ذكر مؤكد (Male - ZZ)' : 'Confirmed Male (ZZ)'}</option>
                    <option value="female">{lang === 'ar' ? 'أنثى مؤكدة (Female - ZW)' : 'Confirmed Female (ZW)'}</option>
                  </select>
                </div>

                <input
                  type="text"
                  value={certDoctor}
                  onChange={(e) => setCertDoctor(e.target.value)}
                  className="w-full bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
                />

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="submit"
                    className="bg-primary hover:bg-tertiary text-on-primary font-label-lg text-label-lg font-bold px-6 py-3 rounded-xl transition-colors"
                  >
                    {lang === 'ar' ? 'اعتماد وإصدار الشهادة الرقمية' : 'Issue Digital Certificate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('avian-care-and-dna')}
                    className="font-label-md text-label-md text-secondary font-bold hover:underline"
                  >
                    {lang === 'ar' ? 'اختبار الشهادة في صفحة العيادة ←' : 'Test Certificate in Clinic Page →'}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Live Orders & VIP Bookings Log */}
          {(activeTab === 'overview' || activeTab === 'orders') && (
            <section className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 border border-outline-variant/30 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-headline-sm text-lg text-primary font-bold">
                  {lang === 'ar' ? `الطلبات المباشرة ومواعيد العيادة والمعاينة (${bookings.length})` : `Direct Orders & Clinic Appointments (${bookings.length})`}
                </h3>
              </div>
              {bookings.length === 0 ? (
                <p className="font-body-sm text-body-sm text-on-surface-variant bg-surface-container-low p-5 rounded-2xl">
                  {lang === 'ar'
                    ? 'سيظهر هنا أي طلب شراء من السلة، حجز فحص DNA، أو طلب تنبيه نادر يتم إرساله في الجلسة.'
                    : 'Cart checkout orders, DNA screening bookings, and rare bird alerts will appear here.'}
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {bookings.map((bk) => (
                    <div
                      key={bk.id}
                      className="p-5 rounded-2xl bg-surface-container-low border border-outline-variant/25 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="px-3 py-1 rounded bg-primary text-secondary-fixed font-label-sm text-label-sm font-bold">
                          {bk.id} • {bk.type}
                        </span>
                        <span className="font-label-sm text-label-sm text-outline">
                          {bk.createdAt}
                        </span>
                      </div>
                      <p className="font-label-lg text-label-lg text-primary font-bold">
                        {bk.customerName} (<span dir="ltr">{bk.phone}</span>)
                      </p>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        {bk.details}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </main>
      </div>

      {/* Add Bird Modal */}
      {addBirdOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateBird}
            className="bg-surface-container-lowest rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-4 border border-outline-variant/40"
          >
            <div className="flex items-center justify-between border-b border-surface-container-high pb-3">
              <h3 className="font-headline-sm text-xl text-primary font-bold">
                {lang === 'ar' ? 'تسجيل ببغاء نادر جديد في المعرض' : 'Register New Rare Parrot'}
              </h3>
              <button
                type="button"
                onClick={() => setAddBirdOpen(false)}
                className="p-1.5 rounded-lg hover:bg-surface-container"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="space-y-3.5">
              <input
                type="text"
                required
                value={newBirdTitle}
                onChange={(e) => setNewBirdTitle(e.target.value)}
                placeholder={lang === 'ar' ? 'اسم ووصف الطير (مثال: مكاو أليف)' : 'Parrot title & description'}
                className="w-full bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
              />
              <div className="grid grid-cols-2 gap-3.5">
                <select
                  value={newBirdSpecies}
                  onChange={(e) =>
                    setNewBirdSpecies(
                      e.target.value as 'macaw' | 'african-grey' | 'cockatoo' | 'conure'
                    )
                  }
                  className="bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
                >
                  <option value="macaw">Macaw</option>
                  <option value="african-grey">African Grey</option>
                  <option value="cockatoo">Cockatoo</option>
                  <option value="conure">Conure</option>
                </select>
                <input
                  type="text"
                  required
                  value={newBirdRing}
                  onChange={(e) => setNewBirdRing(e.target.value)}
                  dir="ltr"
                  placeholder="Ring number"
                  className="bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30 text-start"
                />
              </div>
              <div className="grid grid-cols-3 gap-3.5">
                <input
                  type="number"
                  value={newBirdPrice}
                  onChange={(e) => setNewBirdPrice(e.target.value)}
                  placeholder="Price SAR"
                  className="bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
                />
                <input
                  type="text"
                  value={newBirdAge}
                  onChange={(e) => setNewBirdAge(e.target.value)}
                  placeholder="Age"
                  className="bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
                />
                <select
                  value={newBirdGender}
                  onChange={(e) => setNewBirdGender(e.target.value)}
                  className="bg-surface-container-low rounded-xl px-4 py-3 font-body-sm text-body-sm outline-none border border-outline-variant/30"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAddBirdOpen(false)}
                className="px-5 py-3 rounded-xl bg-surface-container text-primary font-label-md text-label-md font-bold"
              >
                {dict.actions.close}
              </button>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-primary hover:bg-tertiary text-on-primary font-label-md text-label-md font-bold"
              >
                {lang === 'ar' ? 'حفظ ونشر في الكتالوج' : 'Save & Publish'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Certificate Viewer Modal */}
      {selectedCertModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-4 border-2 border-secondary">
            <div className="flex items-center justify-between border-b border-surface-container-high pb-3">
              <div>
                <span className="font-label-sm text-label-sm text-secondary font-bold">
                  {selectedCertModal.certId}
                </span>
                <h3 className="font-headline-sm text-lg text-primary font-bold">
                  {selectedCertModal.speciesAr}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCertModal(null)}
                className="p-1.5 rounded-lg hover:bg-surface-container"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="space-y-2 font-body-sm text-body-sm bg-surface-container-low p-4 rounded-2xl">
              <p>
                <strong>{lang === 'ar' ? 'رقم الحجل:' : 'Ring Number:'}</strong> {selectedCertModal.ringNumber}
              </p>
              <p>
                <strong>{lang === 'ar' ? 'الجنس المؤكد:' : 'Gender:'}</strong> {selectedCertModal.genderAr}
              </p>
              <p>
                <strong>{lang === 'ar' ? 'نتائج PCR:' : 'PCR:'}</strong> PBFD: {selectedCertModal.pbfdStatus} • APV:{' '}
                {selectedCertModal.apvStatus}
              </p>
              <p>
                <strong>{lang === 'ar' ? 'الطبيب المعتمد:' : 'Doctor:'}</strong> {selectedCertModal.doctorName}
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4.5 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold"
              >
                {dict.actions.print}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

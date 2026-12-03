import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { emit } from '../hooks/useAnalytics';
import {
  BookingInquiry,
  CartItem,
  CatalogItem,
  DnaCertificate,
  ItemCategory,
  PageRoute,
  ProductReview,
  ToastMessage,
} from '../types';
import { INITIAL_CATALOG, INITIAL_CERTIFICATES, INITIAL_REVIEWS } from '../data/storeData';
import { getStockInfo } from '../lib/catalog';

interface StoreContextValue {
  currentRoute: PageRoute;
  selectedProductId: string;
  catalogCategoryFilter: ItemCategory | 'all' | 'special-offers';
  globalSearchQuery: string;
  lang: 'ar' | 'en';
  catalog: CatalogItem[];
  certificates: DnaCertificate[];
  reviews: ProductReview[];
  cart: CartItem[];
  wishlistIds: string[];
  couponCode: string;
  couponDiscount: number;
  shippingMethod: 'hofuf-vip' | 'kingdom-ac' | 'store-pickup';
  bookings: BookingInquiry[];
  toasts: ToastMessage[];
  navigateTo: (route: PageRoute, options?: { productId?: string; category?: ItemCategory | 'all' | 'special-offers'; search?: string }) => void;
  setGlobalSearchQuery: (q: string) => void;
  setCatalogCategoryFilter: (cat: ItemCategory | 'all' | 'special-offers') => void;
  toggleLang: () => void;
  addToCart: (productId: string, qty?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, qty: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => boolean;
  setShippingMethod: (method: 'hofuf-vip' | 'kingdom-ac' | 'store-pickup') => void;
  toggleWishlist: (productId: string) => void;
  removeFromWishlist: (productId: string) => void;
  moveAllWishlistToCart: () => void;
  addBirdRecord: (newBird: Omit<CatalogItem, 'id' | 'rating' | 'reviewsCount'>) => void;
  updateBirdStatus: (id: string, status: 'clear' | 'quarantine' | 'reserved', availabilityText: string) => void;
  restockSupply: (id: string, addQty: number) => void;
  registerDnaCertificate: (cert: DnaCertificate) => void;
  verifyRingCode: (ringCode: string) => DnaCertificate | undefined;
  addReview: (review: Omit<ProductReview, 'id' | 'dateLabel'>) => void;
  addBooking: (booking: Omit<BookingInquiry, 'id' | 'createdAt' | 'status'>) => BookingInquiry;
  showToast: (message: string, tone?: 'success' | 'info' | 'error') => void;
  dismissToast: (id: string) => void;
  cartCount: number;
  cartSubtotal: number;
  shippingCost: number;
  cartTotal: number;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const STORAGE_KEY = 'bird_lovers_store_v1';
const LANG_STORAGE_KEY = 'bird_lovers_lang_v1';

/**
 * Pick the initial language: a saved manual choice wins; otherwise follow the
 * browser's preferred language (Arabic -> ar/RTL, anything else -> en/LTR).
 */
function detectInitialLang(): 'ar' | 'en' {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'ar' || saved === 'en') return saved;
  } catch {
    // localStorage can be unavailable (private mode / blocked cookies)
  }

  const preferred =
    typeof navigator !== 'undefined'
      ? navigator.languages?.[0] || navigator.language || ''
      : '';
  return preferred.toLowerCase().startsWith('ar') ? 'ar' : 'en';
}

interface PersistedState {
  cart: CartItem[];
  wishlistIds: string[];
  couponCode: string;
  shippingMethod: 'hofuf-vip' | 'kingdom-ac' | 'store-pickup';
  catalog: CatalogItem[];
  certificates: DnaCertificate[];
  reviews: ProductReview[];
  bookings: BookingInquiry[];
}

function loadInitialState(): PersistedState {
  // First-time visitors start with a clean cart and wishlist.
  const defaultCart: CartItem[] = [];
  const defaultWishlist: string[] = [];

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        cart: defaultCart,
        wishlistIds: defaultWishlist,
        couponCode: '',
        shippingMethod: 'hofuf-vip',
        catalog: INITIAL_CATALOG,
        certificates: INITIAL_CERTIFICATES,
        reviews: INITIAL_REVIEWS,
        bookings: [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      cart: Array.isArray(parsed.cart) ? parsed.cart : defaultCart,
      wishlistIds: Array.isArray(parsed.wishlistIds) ? parsed.wishlistIds : defaultWishlist,
      couponCode: typeof parsed.couponCode === 'string' ? parsed.couponCode : 'AHSA10',
      shippingMethod: parsed.shippingMethod || 'hofuf-vip',
      catalog: Array.isArray(parsed.catalog) && parsed.catalog.length > 0 ? parsed.catalog : INITIAL_CATALOG,
      certificates:
        Array.isArray(parsed.certificates) && parsed.certificates.length > 0
          ? parsed.certificates
          : INITIAL_CERTIFICATES,
      reviews: Array.isArray(parsed.reviews) && parsed.reviews.length > 0 ? parsed.reviews : INITIAL_REVIEWS,
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
    };
  } catch {
    return {
      cart: defaultCart,
      wishlistIds: defaultWishlist,
      couponCode: '',
      shippingMethod: 'hofuf-vip',
      catalog: INITIAL_CATALOG,
      certificates: INITIAL_CERTIFICATES,
      reviews: INITIAL_REVIEWS,
      bookings: [],
    };
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => loadInitialState(), []);

  const [currentRoute, setCurrentRoute] = useState<PageRoute>('home');
  const [selectedProductId, setSelectedProductId] = useState<string>('ksk-2024-09');
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState<ItemCategory | 'all' | 'special-offers'>('all');
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');
  const [lang, setLang] = useState<'ar' | 'en'>(detectInitialLang);

  const [catalog, setCatalog] = useState<CatalogItem[]>(initial.catalog);
  const [certificates, setCertificates] = useState<DnaCertificate[]>(initial.certificates);
  const [reviews, setReviews] = useState<ProductReview[]>(initial.reviews);
  const [cart, setCart] = useState<CartItem[]>(initial.cart);
  const [wishlistIds, setWishlistIds] = useState<string[]>(initial.wishlistIds);
  const [couponCode, setCouponCode] = useState<string>(initial.couponCode);
  const [shippingMethod, setShippingMethod] = useState<'hofuf-vip' | 'kingdom-ac' | 'store-pickup'>(
    initial.shippingMethod
  );
  const [bookings, setBookings] = useState<BookingInquiry[]>(initial.bookings);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        cart,
        wishlistIds,
        couponCode,
        shippingMethod,
        catalog,
        certificates,
        reviews,
        bookings,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart, wishlistIds, couponCode, shippingMethod, catalog, certificates, reviews, bookings]);

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  const showToast = (message: string, tone: 'success' | 'info' | 'error' = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const navigateTo = (
    route: PageRoute,
    options?: {
      productId?: string;
      category?: ItemCategory | 'all' | 'special-offers';
      search?: string;
    }
  ) => {
    if (options?.productId) setSelectedProductId(options.productId);
    if (options?.category !== undefined) setCatalogCategoryFilter(options.category);
    if (options?.search !== undefined) setGlobalSearchQuery(options.search);

    if (route === 'rare-birds') setCatalogCategoryFilter('parrots');
    else if (route === 'food-and-nutrition') setCatalogCategoryFilter('food');
    else if (route === 'cages-and-accessories') setCatalogCategoryFilter('cages');
    else if (route === 'special-offers') setCatalogCategoryFilter('special-offers');
    else if (route === 'catalog' && options?.category === undefined) setCatalogCategoryFilter('all');

    setCurrentRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleLang = () => {
    const next = lang === 'ar' ? 'en' : 'ar';
    setLang(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // Ignore storage quota issues
    }
    emit('lang_switch', `switched to ${next}`, undefined);
    showToast(next === 'en' ? 'Switched display labels to English' : 'تم التبديل إلى اللغة العربية', 'info');
  };

  const addToCart = (productId: string, qty = 1) => {
    const item = catalog.find((p) => p.id === productId);
    if (!item) return;

    const stock = getStockInfo(item);
    if (!stock.canPurchase) {
      showToast(
        stock.state === 'reserved'
          ? lang === 'ar'
            ? 'هذا الطير محجوز مؤكد حالياً — تواصل مع المستشار لخيارات مشابهة'
            : 'This bird is already reserved — contact our consultant for similar options'
          : lang === 'ar'
            ? 'نفدت الكمية حالياً من هذا المنتج'
            : 'This product is currently out of stock',
        'error'
      );
      return;
    }

    const maxQuantity = item.segment === 'supply' ? Math.max(1, item.stockCount) : 1;
    const safeQuantity = Math.max(1, Math.min(qty, maxQuantity));

    setCart((prev) => {
      const existing = prev.find((c) => c.productId === productId);
      if (existing) {
        if (item.segment === 'parrot') {
          return prev;
        }
        return prev.map((c) =>
          c.productId === productId
            ? { ...c, quantity: Math.min(c.quantity + safeQuantity, maxQuantity) }
            : c
        );
      }
      return [...prev, { productId, quantity: safeQuantity }];
    });

    showToast(
      lang === 'ar' ? `تمت إضافة "${item.title}" إلى سلة المشتريات` : `Added "${item.titleEn}" to cart`,
      'success'
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((c) => c.productId !== productId));
    showToast(lang === 'ar' ? 'تم حذف العنصر من سلة المشتريات' : 'Item removed from cart', 'info');
  };

  const updateCartQuantity = (productId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    const item = catalog.find((p) => p.id === productId);
    if (!item) return;
    const maxQuantity = item.segment === 'supply' ? Math.max(1, item.stockCount) : 1;
    const safeQuantity = Math.min(qty, maxQuantity);
    setCart((prev) =>
      prev.map((c) => (c.productId === productId ? { ...c, quantity: safeQuantity } : c))
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const applyCoupon = (code: string): boolean => {
    const normalized = code.trim().toUpperCase();
    if (normalized === 'AHSA10' || normalized === 'AHSA25' || normalized === 'VIP500') {
      setCouponCode(normalized);
      showToast(`تم تفعيل كود الخصم (${normalized}) بنجاح`, 'success');
      return true;
    }
    if (!normalized) {
      setCouponCode('');
      return true;
    }
    showToast('كود الخصم غير صالح. جرب AHSA10 أو AHSA25', 'error');
    return false;
  };

  const toggleWishlist = (productId: string) => {
    const item = catalog.find((p) => p.id === productId);
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast(lang === 'ar' ? 'تمت الإزالة من المفضلة' : 'Removed from wishlist', 'info');
        return prev.filter((id) => id !== productId);
      }
      showToast(
        lang === 'ar' ? `تم حفظ "${item?.title || 'العنصر'}" في المفضلة` : 'Saved to wishlist',
        'success'
      );
      return [...prev, productId];
    });
  };

  const removeFromWishlist = (productId: string) => {
    setWishlistIds((prev) => prev.filter((id) => id !== productId));
    showToast('تمت إزالة العنصر من قائمة المفضلة', 'info');
  };

  const moveAllWishlistToCart = () => {
    const movable = wishlistIds.filter((id) => {
      const item = catalog.find((p) => p.id === id);
      return Boolean(item && getStockInfo(item).canPurchase);
    });

    if (movable.length === 0) {
      showToast('لا توجد عناصر متاحة للإضافة حالياً في المفضلة', 'info');
      return;
    }

    setCart((prev) => {
      const next = [...prev];
      movable.forEach((id) => {
        if (!next.find((c) => c.productId === id)) {
          next.push({ productId: id, quantity: 1 });
        }
      });
      return next;
    });
    showToast(`تم نقل ${movable.length} عناصر إلى سلة المشتريات بنجاح`, 'success');
  };

  const addBirdRecord = (newBird: Omit<CatalogItem, 'id' | 'rating' | 'reviewsCount'>) => {
    const id = `${newBird.code.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now().toString().slice(-4)}`;
    const record: CatalogItem = {
      ...newBird,
      id,
      rating: 5.0,
      reviewsCount: 1,
    };
    setCatalog((prev) => [record, ...prev]);
    showToast(`تم تسجيل الطير "${newBird.title}" في سجل المحمية والمعرض`, 'success');
  };

  const updateBirdStatus = (
    id: string,
    status: 'clear' | 'quarantine' | 'reserved',
    availabilityText: string
  ) => {
    setCatalog((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quarantineStatus: status, availabilityText } : item
      )
    );
    showToast('تم تحديث حالة الطير في السجل البيطري', 'success');
  };

  const restockSupply = (id: string, addQty: number) => {
    setCatalog((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              stockCount: item.stockCount + addQty,
              availabilityText: `متوفر (${item.stockCount + addQty})`,
            }
          : item
      )
    );
    showToast('تم إرسال أمر التوريد وتحديث المخزون الفعلي فوراً', 'success');
  };

  const registerDnaCertificate = (cert: DnaCertificate) => {
    setCertificates((prev) => {
      const idx = prev.findIndex(
        (c) => c.ringNumber.toUpperCase() === cert.ringNumber.toUpperCase()
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = cert;
        return updated;
      }
      return [cert, ...prev];
    });
    showToast(`تم اعتماد وتوثيق شهادة DNA للحجل ${cert.ringNumber}`, 'success');
  };

  const verifyRingCode = (ringCode: string) => {
    const normalized = ringCode.trim().toUpperCase();
    return certificates.find(
      (c) =>
        c.ringNumber.toUpperCase() === normalized ||
        c.certId.toUpperCase() === normalized
    );
  };

  const addReview = (review: Omit<ProductReview, 'id' | 'dateLabel'>) => {
    const entry: ProductReview = {
      ...review,
      id: `rev-${Date.now()}`,
      dateLabel: 'الآن',
    };
    setReviews((prev) => [entry, ...prev]);
    showToast('شكراً لك! تم نشر تقييمك الموثق بنجاح', 'success');
  };

  const addBooking = (booking: Omit<BookingInquiry, 'id' | 'createdAt' | 'status'>): BookingInquiry => {
    const entry: BookingInquiry = {
      ...booking,
      id: `BL-${Math.floor(10000 + Math.random() * 90000)}`,
      createdAt: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }),
      status: 'مؤكد وقيد المتابعة',
    };
    setBookings((prev) => [entry, ...prev]);
    return entry;
  };

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, entry) => {
      const prod = catalog.find((p) => p.id === entry.productId);
      return sum + (prod ? prod.price * entry.quantity : 0);
    }, 0);
  }, [cart, catalog]);

  const cartCount = useMemo(() => cart.reduce((s, c) => s + c.quantity, 0), [cart]);

  const couponDiscount = useMemo(() => {
    if (cartSubtotal === 0) return 0;
    if (couponCode === 'AHSA10') return 500;
    if (couponCode === 'AHSA25') return Math.round(cartSubtotal * 0.15);
    if (couponCode === 'VIP500') return 500;
    return 0;
  }, [couponCode, cartSubtotal]);

  const shippingCost = useMemo(() => {
    if (cart.length === 0) return 0;
    if (shippingMethod === 'hofuf-vip') return 50;
    if (shippingMethod === 'kingdom-ac') return 150;
    return 0;
  }, [cart.length, shippingMethod]);

  const cartTotal = Math.max(0, cartSubtotal + shippingCost - couponDiscount);

  return (
    <StoreContext.Provider
      value={{
        currentRoute,
        selectedProductId,
        catalogCategoryFilter,
        globalSearchQuery,
        lang,
        catalog,
        certificates,
        reviews,
        cart,
        wishlistIds,
        couponCode,
        couponDiscount,
        shippingMethod,
        bookings,
        toasts,
        navigateTo,
        setGlobalSearchQuery,
        setCatalogCategoryFilter,
        toggleLang,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        applyCoupon,
        setShippingMethod,
        toggleWishlist,
        removeFromWishlist,
        moveAllWishlistToCart,
        addBirdRecord,
        updateBirdStatus,
        restockSupply,
        registerDnaCertificate,
        verifyRingCode,
        addReview,
        addBooking,
        showToast,
        dismissToast,
        cartCount,
        cartSubtotal,
        shippingCost,
        cartTotal,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

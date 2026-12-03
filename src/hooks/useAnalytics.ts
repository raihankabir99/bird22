/**
 * Privacy-respecting client event helper for PetNestle.
 *
 * Logs UI interactions (filter selection, badge/CTA clicks, WhatsApp inquiry
 * triggers, language switches) for lightweight internal analytics only.
 *
 * Design guardrails:
 *  - No PII: never records names, phone numbers, order numbers, email, or
 *    any user-entered text.
 *  - No third-party ad trackers, fingerprinting, or outbound beacons.
 *  - Extensible: new event kinds can be added by extending the event name
 *    union without touching callers.
 *  - Local-only by default; can be wired to a server endpoint later by
 *    replacing console.log with a fetch() call in `emit`.
 *
 * Nothing here invents or asserts any metric, conversion rate, or performance
 * claim. It only records that an interaction happened.
 */

export type AnalyticsEventName =
  | 'lang_switch'
  | 'catalog_filter_apply'
  | 'catalog_filter_reset'
  | 'catalog_sort_change'
  | 'catalog_search'
  | 'category_pill_select'
  | 'product_badge_click'
  | 'product_cta_click'
  | 'product_wishlist_toggle'
  | 'product_share'
  | 'whatsapp_inquiry_open'
  | 'whatsapp_inquiry_send'
  | 'navigate_routing'
  | 'modal_open'
  | 'review_submit';

/** Non-identifying event payload. No PII fields allowed in this type. */
export interface AnalyticsEvent {
  /** One of the AnalyticsEventName values. */
  event: AnalyticsEventName;
  /** Free-text description for debugging, but must not contain PII. */
  note?: string;
  /** Optional non-identifying numeric value, e.g. result count or price. */
  value?: number;
  /** ISO timestamp the client emits. */
  ts: string;
}

const ANALYTICS_STORAGE_KEY = 'bird_lovers_analytics_v1';

/** How many events to keep in local storage to avoid unbounded growth. */
const MAX_STORED_EVENTS = 200;

function nowISO(): string {
  return new Date().toISOString();
}

/**
 * Emit one analytics event. By default this only writes to the browser
 * console in development and stores a small rolling buffer locally so the
 * owner can review aggregate interaction patterns later. It does NOT send
 * any data to a third party.
 *
 * To connect a real (privacy-respecting) backend later, replace the body of
 * `emit` with a single fetch() to your own endpoint, keeping the no-PII
 * contract intact.
 */
export function emit(event: AnalyticsEventName, note?: string, value?: number): void {
  const entry: AnalyticsEvent = {
    event,
    note,
    value,
    ts: nowISO(),
  };

  // Development visibility only.
  if (typeof window !== 'undefined' && window.console?.debug != null) {
    window.console.debug('[bird22-analytics]', entry);
  }

  // Persist a rolling local buffer (no PII, no network).
  try {
    if (typeof window !== 'undefined' && window.localStorage != null) {
      const stored = window.localStorage.getItem(ANALYTICS_STORAGE_KEY);
      const buffer: AnalyticsEvent[] =
        stored ? (JSON.parse(stored) as AnalyticsEvent[]) : [];
      buffer.push(entry);
      if (buffer.length > MAX_STORED_EVENTS) {
        buffer.splice(0, buffer.length - MAX_STORED_EVENTS);
      }
      window.localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(buffer));
    }
  } catch {
    // localStorage can be unavailable (private mode, blocked cookies).
  }
}

/**
 * React hook that exposes a small set of pre-bound analytics helpers.
 *
 * Usage examples:
 *   const { trackLangSwitch, trackFilterApply, trackWhatsAppInquiry } = useAnalytics();
 *   trackLangSwitch('en');
 *   trackFilterApply({ count: activeCount, species: ['african-grey'] });
 *   trackWhatsAppInquiry('bird', 'ksk-2024-09');
 */
export function useAnalytics() {
  return {
    /**
     * Language switch between Arabic and English.
     * Records which direction without storing any user identity.
     */
    trackLangSwitch: (to: 'ar' | 'en') => {
      emit('lang_switch', `switched to ${to}`, undefined);
    },

    /** A filter was applied (e.g. species, age, diet, price, certification). */
    trackFilterApply: (note?: string, value?: number) => {
      emit('catalog_filter_apply', note ?? 'filter applied', value);
    },

    /** Filters were reset to defaults. */
    trackFilterReset: () => {
      emit('catalog_filter_reset', 'filters reset to defaults', undefined);
    },

    /** Sort order changed. */
    trackSortChange: (note?: string) => {
      emit('catalog_sort_change', note ?? 'sort changed', undefined);
    },

    /** A catalog search query was submitted. */
    trackSearch: (note?: string) => {
      emit('catalog_search', note ?? 'search submitted', undefined);
    },

    /** A category pill / segment filter was selected. */
    trackCategorySelect: (note?: string, value?: number) => {
      emit('category_pill_select', note ?? 'category selected', value);
    },

    /** A product badge was clicked (e.g. "Most requested", "Rare & distinctive"). */
    trackBadgeClick: (note?: string) => {
      emit('product_badge_click', note ?? 'badge clicked', undefined);
    },

    /** A product CTA was clicked (Reserve / Add to Cart / Book Now). */
    trackCtaClick: (note?: string) => {
      emit('product_cta_click', note ?? 'cta clicked', undefined);
    },

    /** Wishlist toggle (add or remove). */
    trackWishlistToggle: (note?: string) => {
      emit('product_wishlist_toggle', note ?? 'wishlist toggle', undefined);
    },

    /** Share button clicked. */
    trackShare: () => {
      emit('product_share', 'share button clicked', undefined);
    },

    /** WhatsApp inquiry dialog/banner was opened. */
    trackWhatsAppOpen: (note?: string) => {
      emit('whatsapp_inquiry_open', note ?? 'whatsapp inquiry opened', undefined);
    },

    /** WhatsApp inquiry message was composed/sent (not the actual message content). */
    trackWhatsAppSend: (note?: string) => {
      emit('whatsapp_inquiry_send', note ?? 'whatsapp inquiry sent', undefined);
    },

    /** In-app route navigation. */
    trackNavigate: (route: string, note?: string) => {
      emit('navigate_routing', note ?? `navigated to ${route}`, undefined);
    },

    /** A modal/drawer was opened. */
    trackModalOpen: (note?: string) => {
      emit('modal_open', note ?? 'modal opened', undefined);
    },

    /** A review was submitted (no PII of the reviewer stored). */
    trackReviewSubmit: () => {
      emit('review_submit', 'review submitted', undefined);
    },

    /** Read the locally persisted event buffer (for owner review only). */
    getLocalBuffer: (): AnalyticsEvent[] => {
      try {
        if (typeof window !== 'undefined' && window.localStorage != null) {
          const stored = window.localStorage.getItem(ANALYTICS_STORAGE_KEY);
          return stored
            ? (JSON.parse(stored) as AnalyticsEvent[])
            : [];
        }
      } catch {
        // Ignore parse errors or unavailable storage.
      }
      return [];
    },
  };
}

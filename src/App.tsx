/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ToastContainer } from './components/ToastContainer';
import { WhatsAppIcon } from './components/WhatsAppIcon';
import { StoreProvider, useStore } from './context/StoreContext';
import { WHATSAPP_URL } from './data/storeData';
import { HomePage } from './pages/HomePage';
import { emit } from './hooks/useAnalytics';

const AboutSanctuaryPage = lazy(() =>
  import('./pages/AboutSanctuaryPage').then((m) => ({ default: m.AboutSanctuaryPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AvianCareDnaPage = lazy(() =>
  import('./pages/AvianCareDnaPage').then((m) => ({ default: m.AvianCareDnaPage }))
);
const CartCheckoutPage = lazy(() =>
  import('./pages/CartCheckoutPage').then((m) => ({ default: m.CartCheckoutPage }))
);
const CatalogPage = lazy(() =>
  import('./pages/CatalogPage').then((m) => ({ default: m.CatalogPage }))
);
const ContactUsPage = lazy(() =>
  import('./pages/ContactUsPage').then((m) => ({ default: m.ContactUsPage }))
);
const ProductDetailsPage = lazy(() =>
  import('./pages/ProductDetailsPage').then((m) => ({ default: m.ProductDetailsPage }))
);
const WishlistPage = lazy(() =>
  import('./pages/WishlistPage').then((m) => ({ default: m.WishlistPage }))
);

const RouteFallback: React.FC = () => (
  <div
    className="max-w-7xl mx-auto px-4 md:px-margin py-24 flex items-center justify-center text-primary"
    role="status"
    aria-live="polite"
  >
    <span className="material-symbols-outlined animate-spin text-3xl">progress_activity</span>
  </div>
);

const AppRouter: React.FC = () => {
  const { currentRoute, lang } = useStore();

  if (currentRoute === 'admin') {
    return (
      <>
        <Suspense fallback={<RouteFallback />}>
          <AdminDashboardPage />
        </Suspense>
        <ToastContainer />
      </>
    );
  }

  const renderPage = () => {
    switch (currentRoute) {
      case 'home':
        return <HomePage />;
      case 'rare-birds':
      case 'food-and-nutrition':
      case 'cages-and-accessories':
      case 'special-offers':
      case 'catalog':
        return <CatalogPage />;
      case 'product-details':
        return <ProductDetailsPage />;
      case 'wishlist':
        return <WishlistPage />;
      case 'cart':
        return <CartCheckoutPage />;
      case 'avian-care-and-dna':
        return <AvianCareDnaPage />;
      case 'al-hofuf-branch':
        return <AboutSanctuaryPage />;
      case 'contact-us':
        return <ContactUsPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Header />
      <main className="flex-1 w-full pt-28 md:pt-40 bg-surface">
        <Suspense fallback={<RouteFallback />}>{renderPage()}</Suspense>
      </main>
      <Footer />

      {/* Persistent mobile WhatsApp shortcut */}
      {currentRoute !== 'product-details' && (
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp"
          title={lang === 'ar' ? 'تواصل معنا على واتساب' : 'Chat with us on WhatsApp'}
          className="wa-fab-pulse fixed end-2.5 bottom-[calc(0.625rem+env(safe-area-inset-bottom))] z-40 lg:hidden w-14 h-14 rounded-full bg-secondary-container text-on-secondary-fixed shadow-lg flex items-center justify-center hover:bg-secondary transition-colors"
          onClick={() => emit('whatsapp_inquiry_open', 'whatsapp fab opened', undefined)}
        >
          <WhatsAppIcon className="w-7 h-7" />
        </a>
      )}

      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <AppRouter />
    </StoreProvider>
  );
}

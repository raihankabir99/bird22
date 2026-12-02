/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ToastContainer } from './components/ToastContainer';
import { StoreProvider, useStore } from './context/StoreContext';
import { HomePage } from './pages/HomePage';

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
  const { currentRoute } = useStore();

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

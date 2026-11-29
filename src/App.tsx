/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ToastContainer } from './components/ToastContainer';
import { StoreProvider, useStore } from './context/StoreContext';
import { AboutSanctuaryPage } from './pages/AboutSanctuaryPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AvianCareDnaPage } from './pages/AvianCareDnaPage';
import { CartCheckoutPage } from './pages/CartCheckoutPage';
import { CatalogPage } from './pages/CatalogPage';
import { ContactUsPage } from './pages/ContactUsPage';
import { HomePage } from './pages/HomePage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { WishlistPage } from './pages/WishlistPage';

const AppRouter: React.FC = () => {
  const { currentRoute } = useStore();

  if (currentRoute === 'admin') {
    return (
      <>
        <AdminDashboardPage />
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
      <main className="flex-1 w-full pt-40 sm:pt-44 bg-surface">{renderPage()}</main>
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

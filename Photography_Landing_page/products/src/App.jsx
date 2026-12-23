import React, { useEffect, useState } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import Layout from './components/Layout';
import MemoriesChatbot from '../../src/chatbot/components/MemoriesChatbot';
import {
  getUserDashboardUrl,
  isCustomerAuthenticated,
  redirectToLogin,
  subscribeAuthChanges,
} from './utils/dashboardUrl';

import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import CollectionsPage from './pages/CollectionsPage';
import SearchPage from './pages/SearchPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import ProductCustomizePage from './pages/ProductCustomizePage';
import ProductPreviewPage from './pages/ProductPreviewPage';
import CartPage from './pages/CartPage';
import WishlistPage from './pages/WishlistPage';
import CheckoutPage from './pages/CheckoutPage';
import PaymentPage from './pages/PaymentPage';
import OrderReviewPage from './pages/OrderReviewPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import PoliciesPage from './pages/PoliciesPage';

function RequireAuth({ children }) {
  const location = useLocation();
  const [isAuthed, setIsAuthed] = useState(() => isCustomerAuthenticated());

  useEffect(() => {
    const sync = () => setIsAuthed(isCustomerAuthenticated());
    sync();
    return subscribeAuthChanges(sync);
  }, []);

  useEffect(() => {
    if (!isAuthed) {
      redirectToLogin(`${location.pathname}${location.search}${location.hash}`);
    }
  }, [isAuthed, location.pathname, location.search, location.hash]);

  if (!isAuthed) {
    return (
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 py-16 text-center">
        <p className="font-body-md text-body-md text-on-surface-variant">
          Please sign in to view your Wishlist, Cart, or proceed to buy. Redirecting to Sign In…
        </p>
      </main>
    );
  }

  return children;
}

function DashboardRedirect({ tab = 'overview' }) {
  useEffect(() => {
    window.location.replace(getUserDashboardUrl(tab));
  }, [tab]);

  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 py-16 text-center">
      <p className="font-body-md text-body-md text-on-surface-variant">
        Opening Memories 9 User Dashboard…
      </p>
    </main>
  );
}

function ScrollHandler() {
  const { key, pathname, search, hash } = useLocation();

  useEffect(() => {
    const sectionParam = new URLSearchParams(search).get('section');
    const targetId = sectionParam || (hash ? hash.slice(1) : '');

    if (!targetId) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    const scrollToTarget = (behavior) => {
      const el = document.getElementById(targetId);
      if (!el) return false;
      const top = el.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: Math.max(0, top), behavior });
      return true;
    };

    const t1 = setTimeout(() => scrollToTarget('smooth'), 60);
    const t2 = setTimeout(() => scrollToTarget('auto'), 320);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [key, pathname, search, hash]);

  return null;
}

function ProductsChatbot() {
  const location = useLocation();

  return (
    <MemoriesChatbot
      isAuthenticated={isCustomerAuthenticated()}
      showAfterHeroScroll={location.pathname === '/'}
      pageContext="products"
      onNavigateDashboardTab={(tab) => {
        window.location.assign(getUserDashboardUrl(tab));
      }}
      onNavigatePath={(path) => {
        window.location.assign(path);
      }}
    />
  );
}

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <ScrollHandler />
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/index" element={<Navigate to="/" replace />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/collections" element={<CollectionsPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/product-details" element={<ProductDetailsPage />} />
            <Route path="/product-customize" element={<ProductCustomizePage />} />
            <Route path="/product-preview" element={<ProductPreviewPage />} />
            <Route path="/cart" element={<RequireAuth><CartPage /></RequireAuth>} />
            <Route path="/wishlist" element={<RequireAuth><WishlistPage /></RequireAuth>} />
            <Route path="/checkout" element={<RequireAuth><CheckoutPage /></RequireAuth>} />
            <Route path="/payment" element={<RequireAuth><PaymentPage /></RequireAuth>} />
            <Route path="/order-review" element={<RequireAuth><OrderReviewPage /></RequireAuth>} />
            <Route path="/order-confirmation" element={<RequireAuth><OrderConfirmationPage /></RequireAuth>} />
            <Route path="/orders" element={<DashboardRedirect tab="orders" />} />
            <Route path="/order-details" element={<DashboardRedirect tab="orders" />} />
            <Route path="/order-tracking" element={<DashboardRedirect tab="orders" />} />
            <Route path="/account" element={<DashboardRedirect tab="overview" />} />
            <Route path="/profile" element={<DashboardRedirect tab="profile" />} />
            <Route path="/addresses" element={<DashboardRedirect tab="addresses" />} />
            <Route path="/loyalty" element={<DashboardRedirect tab="loyalty" />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/policies" element={<PoliciesPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
        <ProductsChatbot />
      </HashRouter>
    </StoreProvider>
  );
}

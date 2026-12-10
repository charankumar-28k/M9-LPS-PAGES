import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { BookingProvider } from './context/BookingContext';
import Sidebar from './components/Sidebar';
import PageHeader from './components/PageHeader';
import FloatingCart from './components/FloatingCart';

import LandingPage from './pages/LandingPage';
import ServicesPage from './pages/ServicesPage';
import FeaturesPage from './pages/FeaturesPage';
import PackagePage from './pages/PackagePage';
import EstimatePage from './pages/EstimatePage';
import CustomerDetailsPage from './pages/CustomerDetailsPage';
import RequirementsPage from './pages/RequirementsPage';
import ThankYouPage from './pages/ThankYouPage';

function Layout({ children }) {
  const location = useLocation();
  const isThankYou = location.pathname === '/thank-you';
  const isLanding  = location.pathname === '/';

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash]);

  return (
    <div className="m9-app-shell">
      {!isThankYou && !isLanding && <Sidebar currentPath={location.pathname} />}
      <div className={`m9-main-pane${isThankYou || isLanding ? ' m9-main-pane--full' : ''}`}>
        {!isThankYou && !isLanding && <PageHeader path={location.pathname} />}
        {children}
      </div>
      {/* Floating cart — visible on all booking wizard steps */}
      {!isThankYou && !isLanding && <FloatingCart />}
    </div>
  );
}

export default function App() {
  return (
    <BookingProvider>
      <HashRouter>
        <Routes>
          <Route path="/*" element={
            <Layout>
              <Routes>
                <Route path="/"                         element={<LandingPage />} />
                <Route path="/event-booking-experience" element={<Navigate to="/#events" replace />} />
                <Route path="/services"                 element={<ServicesPage />} />
                <Route path="/features"                 element={<FeaturesPage />} />
                <Route path="/deliverables-and-packages" element={<PackagePage />} />
                <Route path="/estimation"               element={<EstimatePage />} />
                <Route path="/customer-details"         element={<CustomerDetailsPage />} />
                <Route path="/requirements"             element={<RequirementsPage />} />
                <Route path="/thank-you"                element={<ThankYouPage />} />
              </Routes>
            </Layout>
          } />
        </Routes>
      </HashRouter>
    </BookingProvider>
  );
}

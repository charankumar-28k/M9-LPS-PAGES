import React, { useEffect, useState } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { BookingProvider } from './context/BookingContext';
import Sidebar from './components/Sidebar';
import PageHeader from './components/PageHeader';
import FloatingCart from './components/FloatingCart';
import MemoriesChatbot from '../../src/chatbot/components/MemoriesChatbot';
import { isCustomerAuthenticated, subscribeAuthChanges } from './utils/dashboardUrl';

import LandingPage from './pages/LandingPage';
import ServicesPage from './pages/ServicesPage';
import PackagePage from './pages/PackagePage';
import CustomerDetailsPage from './pages/CustomerDetailsPage';
import RequirementsPage from './pages/RequirementsPage';
import ThankYouPage from './pages/ThankYouPage';

function Layout({ children }) {
  const location = useLocation();
  const [isAuthed, setIsAuthed] = useState(() => isCustomerAuthenticated());

  useEffect(() => {
    const sync = () => setIsAuthed(isCustomerAuthenticated());
    sync();
    return subscribeAuthChanges(sync);
  }, []);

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
      <MemoriesChatbot
        isAuthenticated={isAuthed}
        showAfterHeroScroll={isLanding}
        pageContext="events"
        onNavigatePath={(path) => {
          window.location.assign(path);
        }}
      />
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
                <Route path="/features"                 element={<Navigate to="/services" replace />} />
                <Route path="/deliverables-and-packages" element={<PackagePage />} />
                <Route path="/estimation"               element={<Navigate to="/deliverables-and-packages" replace />} />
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

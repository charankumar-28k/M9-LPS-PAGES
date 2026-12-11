import React from 'react';
import { useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const isHome = pathname === '/' || pathname === '/index';

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF8F3] text-[#1E1712]">
      <Header />
      <div className={`flex-1 flex flex-col${isHome ? '' : ' m9-prod-main--offset'}`}>
        {children}
        <Footer />
      </div>
    </div>
  );
}

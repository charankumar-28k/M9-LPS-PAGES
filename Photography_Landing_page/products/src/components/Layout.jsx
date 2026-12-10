import React from 'react';
import Header from './Header';
import Footer from './Footer';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FBF8F3] text-[#1E1712]">
      <Header />
      <div className="flex-1 flex flex-col">
        {children}
        <Footer />
      </div>
    </div>
  );
}

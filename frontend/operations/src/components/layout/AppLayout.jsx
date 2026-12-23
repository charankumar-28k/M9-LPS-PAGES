import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import Sidebar from './Sidebar';
import Header from './Header';
import { useApp } from '../../context/AppContext';

export default function AppLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { toast } = useApp();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header onOpenSidebar={() => setSidebarOpen(true)} />

        <main className="flex-1 p-gutter-md lg:p-page-margin flex flex-col gap-gutter-xl max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full bg-dark-brown text-ivory shadow-lg font-label text-label-md"
        >
          <CheckCircle2 className="w-4 h-4 text-champagne-gold shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

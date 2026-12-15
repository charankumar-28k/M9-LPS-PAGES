import React, { useEffect, useState } from 'react';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import OtpVerificationPage from './pages/OtpVerificationPage';
import CreateNewPasswordPage from './pages/CreateNewPasswordPage';
import PasswordResetSuccessPage from './pages/PasswordResetSuccessPage';
import SelectExperiencePage from './pages/SelectExperiencePage';
import DashboardApp from './dashboard/DashboardApp';
import { customerProfileRepository } from './shared/customerProfileStore';

const AUTH_STORAGE_KEY = 'm9_customer_session';

const VALID_DASHBOARD_TABS = new Set([
  'overview',
  'profile',
  'enquiries',
  'bookings',
  'orders',
  'memories',
  'loyalty',
  'addresses',
  'notifications',
  'support',
]);

function readDashboardParam() {
  try {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('dashboard');
    if (tab && VALID_DASHBOARD_TABS.has(tab)) return tab;
    return tab ? 'overview' : null;
  } catch {
    return null;
  }
}

function readStoredSession() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY) || sessionStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const initialDashboardParam = readDashboardParam();
  const initialSession = readStoredSession();

  const [screen, setScreen] = useState(
    initialDashboardParam ? 'dashboard' : initialSession ? 'select-experience' : 'landing'
  );
  const [journey, setJourney] = useState(initialSession?.journey ?? null);
  const [resetEmail, setResetEmail] = useState('');
  const [signedInEmail, setSignedInEmail] = useState(
    initialSession?.email ?? (initialDashboardParam ? 'ananya.sharma@memories9.com' : '')
  );
  const [dashboardTab, setDashboardTab] = useState(initialDashboardParam || 'overview');
  const [selectionKey, setSelectionKey] = useState(0);

  useEffect(() => {
    if (initialDashboardParam) {
      try {
        const url = new URL(window.location.href);
        url.searchParams.delete('dashboard');
        window.history.replaceState({}, '', url.pathname + url.hash);
      } catch {
        // Ignore history errors
      }
    }
  }, [initialDashboardParam]);

  useEffect(() => {
    try {
      if (signedInEmail) {
        const payload = JSON.stringify({ email: signedInEmail, journey });
        localStorage.setItem(AUTH_STORAGE_KEY, payload);
        sessionStorage.setItem(AUTH_STORAGE_KEY, payload);
      }
    } catch {
      // Ignore storage errors in restricted browsers
    }
  }, [signedInEmail, journey]);

  const goHome = () => {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setSignedInEmail('');
    setJourney(null);
    setDashboardTab('overview');
    setScreen('landing');
  };

  const goLogin = (selectedJourney = journey) => {
    if (selectedJourney !== undefined) {
      setJourney(selectedJourney);
    }
    setScreen('login');
  };

  const handleAuthSuccess = (email = '') => {
    const activeEmail = email || signedInEmail || 'customer@memories9.com';
    setSignedInEmail(activeEmail);
    customerProfileRepository.syncSessionEmail(activeEmail);

    try {
      const payload = JSON.stringify({ email: activeEmail, journey });
      localStorage.setItem(AUTH_STORAGE_KEY, payload);
      sessionStorage.setItem(AUTH_STORAGE_KEY, payload);
    } catch {
      // Ignore storage errors in restricted browsers
    }

    if (journey === 'event') {
      window.location.assign('/m9/');
      return;
    }

    if (journey === 'products') {
      window.location.assign('/products/');
      return;
    }

    setScreen('select-experience');
  };

  if (screen === 'landing') {
    return (
      <LandingPage
        onNavigateLogin={(selectedJourney) => goLogin(selectedJourney)}
      />
    );
  }

  if (screen === 'login') {
    return (
      <LoginPage
        journey={journey}
        onBackHome={goHome}
        onNavigateSignup={() => setScreen('signup')}
        onNavigateForgot={() => setScreen('forgot')}
        onLoginSuccess={handleAuthSuccess}
      />
    );
  }

  if (screen === 'signup') {
    return (
      <SignupPage
        journey={journey}
        onBackHome={goHome}
        onNavigateLogin={() => setScreen('login')}
        onSignupSuccess={handleAuthSuccess}
      />
    );
  }

  if (screen === 'forgot') {
    return (
      <ForgotPasswordPage
        journey={journey}
        initialEmail={resetEmail}
        onBackHome={goHome}
        onBackLogin={() => setScreen('login')}
        onSendOtp={(email) => {
          setResetEmail(email);
          setScreen('otp');
        }}
      />
    );
  }

  if (screen === 'otp') {
    return (
      <OtpVerificationPage
        journey={journey}
        email={resetEmail}
        onBackHome={goHome}
        onChangeEmail={() => setScreen('forgot')}
        onBackLogin={() => setScreen('login')}
        onVerified={() => setScreen('reset-password')}
      />
    );
  }

  if (screen === 'reset-password') {
    return (
      <CreateNewPasswordPage
        journey={journey}
        email={resetEmail}
        onBackHome={goHome}
        onBackLogin={() => setScreen('login')}
        onResetSuccess={() => setScreen('reset-success')}
      />
    );
  }

  if (screen === 'reset-success') {
    return (
      <PasswordResetSuccessPage
        journey={journey}
        onBackHome={goHome}
        onContinueLogin={() => setScreen('login')}
      />
    );
  }

  if (screen === 'select-experience') {
    return (
      <SelectExperiencePage
        journey={journey}
        userEmail={signedInEmail}
        onSelectExperience={(selected) => {
          setJourney(selected);
          if (selected === 'event') {
            window.location.assign('/m9/');
            return;
          }
          if (selected === 'products') {
            window.location.assign('/products/');
            return;
          }
          setDashboardTab('overview');
          setSelectionKey((k) => k + 1);
          setScreen('dashboard');
        }}
        onOpenDashboard={(tab = 'overview') => {
          setDashboardTab(tab);
          setSelectionKey((k) => k + 1);
          setScreen('dashboard');
        }}
        onSignOut={goHome}
      />
    );
  }

  if (screen === 'dashboard') {
    return (
      <DashboardApp
        key={selectionKey}
        journey={journey}
        initialTab={dashboardTab}
        onChangeExperience={() => {
          try {
            window.history.replaceState({}, '', '/');
          } catch {
            // Ignore history errors
          }
          setScreen('landing');
        }}
        onSignOut={goHome}
      />
    );
  }

  return null;
}

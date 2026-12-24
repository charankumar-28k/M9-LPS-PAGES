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
import { supabase } from './lib/supabaseClient';
import { fetchUserProfileAndRoles } from '../shared/auth/supabaseAuth';
import MemoriesChatbot from './chatbot/components/MemoriesChatbot';

const AUTH_STORAGE_KEY = 'm9_customer_session';
const AUTH_SYNC_CHANNEL = 'm9_auth_sync_v1';
const AUTH_LOCAL_EVENT = 'm9-customer-auth-changed';

function broadcastAuthChange(type) {
  try {
    window.dispatchEvent(new CustomEvent(AUTH_LOCAL_EVENT, { detail: { type } }));
  } catch {
    // Ignore custom event errors
  }
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(AUTH_SYNC_CHANNEL);
      ch.postMessage({ type, at: Date.now() });
      ch.close();
    }
  } catch {
    // Ignore BroadcastChannel errors
  }
}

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

function readAuthParams() {
  try {
    const params = new URLSearchParams(window.location.search);
    const auth = params.get('auth');
    const returnTo = params.get('returnTo');
    const home = params.get('home') === '1' || params.get('landing') === '1';
    const safeReturnTo =
      returnTo && returnTo.startsWith('/') && !returnTo.startsWith('//') ? returnTo : null;
    return { auth, returnTo: safeReturnTo, home };
  } catch {
    return { auth: null, returnTo: null, home: false };
  }
}

function readStoredSession() {
  try {
    // Only consider authenticated if a real Supabase session exists under m9-customer-auth
    const sbRaw = localStorage.getItem('m9-customer-auth');
    if (!sbRaw) return null;
    const sbParsed = JSON.parse(sbRaw);
    const sbUser = sbParsed?.user || sbParsed?.currentSession?.user;
    if (!sbUser?.email || !sbParsed?.access_token) return null;
    const raw = localStorage.getItem(AUTH_STORAGE_KEY) || sessionStorage.getItem(AUTH_STORAGE_KEY);
    const meta = raw ? JSON.parse(raw) : {};
    return { email: sbUser.email, journey: meta?.journey ?? null, authenticated: true };
  } catch {
    return null;
  }
}

export default function App() {
  const initialDashboardParam = readDashboardParam();
  const initialAuthParams = readAuthParams();
  const initialSession = readStoredSession();
  const isInitiallyAuthenticated = Boolean(initialSession?.email);

  const [pendingDashboardTab, setPendingDashboardTab] = useState(
    !isInitiallyAuthenticated && initialDashboardParam ? initialDashboardParam : null
  );
  const [pendingReturnUrl, setPendingReturnUrl] = useState(
    !isInitiallyAuthenticated &&
      (initialAuthParams.auth === 'login' || initialAuthParams.auth === 'signup')
      ? initialAuthParams.returnTo
      : null
  );
  const [screen, setScreen] = useState(() => {
    if (initialDashboardParam) {
      return isInitiallyAuthenticated ? 'dashboard' : 'login';
    }
    if (initialAuthParams.auth === 'reset-password') {
      return 'reset-password';
    }
    if (initialAuthParams.auth === 'signup') {
      return isInitiallyAuthenticated ? 'landing' : 'signup';
    }
    if (initialAuthParams.auth === 'login') {
      return isInitiallyAuthenticated ? 'landing' : 'login';
    }
    if (initialAuthParams.home) {
      return 'landing';
    }
    return isInitiallyAuthenticated ? 'select-experience' : 'landing';
  });
  const [journey, setJourney] = useState(initialSession?.journey ?? null);
  const [resetEmail, setResetEmail] = useState('');
  const [signedInEmail, setSignedInEmail] = useState(initialSession?.email ?? '');
  const [dashboardTab, setDashboardTab] = useState(initialDashboardParam || 'overview');
  const [selectionKey, setSelectionKey] = useState(0);

  useEffect(() => {
    if (isInitiallyAuthenticated && initialAuthParams.auth && initialAuthParams.returnTo) {
      window.location.replace(initialAuthParams.returnTo);
      return;
    }
    if (initialDashboardParam || initialAuthParams.auth || initialAuthParams.home) {
      try {
        const url = new URL(window.location.href);
        url.searchParams.delete('dashboard');
        url.searchParams.delete('auth');
        url.searchParams.delete('returnTo');
        url.searchParams.delete('home');
        url.searchParams.delete('landing');
        window.history.replaceState({}, '', url.pathname + url.hash);
      } catch {
        // Ignore history errors
      }
    }
  }, [initialDashboardParam, initialAuthParams.auth, initialAuthParams.home, initialAuthParams.returnTo, isInitiallyAuthenticated]);

  useEffect(() => {
    try {
      const existing = readStoredSession();
      if (signedInEmail && existing) {
        const payload = JSON.stringify({ email: signedInEmail, journey, authenticated: true });
        localStorage.setItem(AUTH_STORAGE_KEY, payload);
        sessionStorage.setItem(AUTH_STORAGE_KEY, payload);
      }
    } catch {
      // Ignore storage errors in restricted browsers
    }
  }, [signedInEmail, journey]);

  useEffect(() => {
    const syncAuthFromStorage = () => {
      const stored = readStoredSession();
      if (!stored?.email) {
        setSignedInEmail((prev) => {
          if (!prev) return prev;
          setPendingDashboardTab(null);
          setPendingReturnUrl(null);
          setJourney(null);
          setDashboardTab('overview');
          setScreen((curr) =>
            curr === 'dashboard' || curr === 'select-experience' ? 'landing' : curr
          );
          return '';
        });
      } else {
        setSignedInEmail((prev) => (prev === stored.email ? prev : stored.email));
      }
    };

    const onStorage = (e) => {
      if (!e.key || e.key === AUTH_STORAGE_KEY) {
        syncAuthFromStorage();
      }
    };

    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', syncAuthFromStorage);
    window.addEventListener('pageshow', syncAuthFromStorage);
    window.addEventListener(AUTH_LOCAL_EVENT, syncAuthFromStorage);

    let channel = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(AUTH_SYNC_CHANNEL);
      channel.onmessage = () => syncAuthFromStorage();
    }

    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', syncAuthFromStorage);
      window.removeEventListener('pageshow', syncAuthFromStorage);
      window.removeEventListener(AUTH_LOCAL_EVENT, syncAuthFromStorage);
      if (channel) channel.close();
    };
  }, []);

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;

    const applySession = async (session) => {
      if (!active) return;
      if (!session?.user) {
        try {
          localStorage.removeItem(AUTH_STORAGE_KEY);
          sessionStorage.removeItem(AUTH_STORAGE_KEY);
        } catch {
          // Ignore storage errors
        }
        setSignedInEmail('');
        setScreen((curr) => (curr === 'dashboard' || curr === 'select-experience' ? 'landing' : curr));
        return;
      }

      const activeEmail = session.user.email || '';
      setSignedInEmail(activeEmail);
      customerProfileRepository.syncSessionEmail(activeEmail);

      const { profile } = await fetchUserProfileAndRoles(supabase, session.user.id);
      const metaName = session.user.user_metadata?.full_name || '';
      const metaPhone = session.user.user_metadata?.phone || '';
      const resolvedName = profile?.full_name || metaName || undefined;
      const resolvedPhone = profile?.phone || metaPhone || undefined;

      if (active && (!profile?.full_name && metaName)) {
        // Backfill profiles.full_name from auth metadata on first sign-in
        fetch('/api/customer/profile', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ fullName: metaName, ...(metaPhone ? { phone: metaPhone } : {}) }),
        }).catch(() => {
          supabase
            .from('profiles')
            .update({ full_name: metaName, ...(metaPhone ? { phone: metaPhone } : {}) })
            .eq('id', session.user.id);
        });
      }

      if (active && (profile || resolvedName)) {
        customerProfileRepository.save({
          customerId: profile?.customer_code || session.user.id,
          fullName: resolvedName,
          email: profile?.email || activeEmail,
          phone: resolvedPhone,
          city: profile?.city || undefined,
        });
      }
    };

    supabase.auth.getSession().then(({ data }) => applySession(data?.session || null));

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setResetEmail(session?.user?.email || '');
        setScreen('reset-password');
      }
      applySession(session || null);
    });

    return () => {
      active = false;
      sub?.subscription?.unsubscribe();
    };
  }, []);

  const goHome = async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        // Ignore signOut errors
      }
    }
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    broadcastAuthChange('logout');
    setSignedInEmail('');
    setPendingDashboardTab(null);
    setPendingReturnUrl(null);
    setJourney(null);
    setDashboardTab('overview');
    setScreen('landing');
    try {
      window.history.replaceState({}, '', '/');
      window.scrollTo({ top: 0, behavior: 'auto' });
    } catch {
      // Ignore history/scroll errors
    }
  };

  const goLogin = (selectedJourney = journey) => {
    if (selectedJourney !== undefined) {
      setJourney(selectedJourney);
    }
    setScreen('login');
  };

  const navigateToExperience = (selectedJourney) => {
    const activeEmail = signedInEmail || readStoredSession()?.email || '';
    if (activeEmail && (selectedJourney === 'event' || selectedJourney === 'products')) {
      setJourney(selectedJourney);
      try {
        const payload = JSON.stringify({
          email: activeEmail,
          journey: selectedJourney,
          authenticated: true,
        });
        localStorage.setItem(AUTH_STORAGE_KEY, payload);
        sessionStorage.setItem(AUTH_STORAGE_KEY, payload);
      } catch {
        // Ignore storage errors in restricted browsers
      }
      window.location.assign(selectedJourney === 'event' ? '/m9/' : '/products/');
      return;
    }
    goLogin(selectedJourney);
  };

  const handleAuthSuccess = (email = '') => {
    const activeEmail = email || signedInEmail || 'customer@memories9.com';
    setSignedInEmail(activeEmail);
    customerProfileRepository.syncSessionEmail(activeEmail);

    try {
      const payload = JSON.stringify({ email: activeEmail, journey, authenticated: true });
      localStorage.setItem(AUTH_STORAGE_KEY, payload);
      sessionStorage.setItem(AUTH_STORAGE_KEY, payload);
    } catch {
      // Ignore storage errors in restricted browsers
    }
    broadcastAuthChange('login');

    if (pendingDashboardTab) {
      const targetTab = pendingDashboardTab;
      setPendingDashboardTab(null);
      setPendingReturnUrl(null);
      setDashboardTab(targetTab);
      setSelectionKey((k) => k + 1);
      setScreen('dashboard');
      return;
    }

    if (pendingReturnUrl) {
      const targetUrl = pendingReturnUrl;
      setPendingReturnUrl(null);
      window.location.assign(targetUrl);
      return;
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
      <>
        <LandingPage
          isAuthenticated={Boolean(signedInEmail)}
          userEmail={signedInEmail}
          onNavigateLogin={navigateToExperience}
          onOpenDashboard={(tab = 'overview') => {
            setDashboardTab(tab);
            setSelectionKey((k) => k + 1);
            setScreen('dashboard');
          }}
          onSignOut={goHome}
        />
        <MemoriesChatbot
          isAuthenticated={Boolean(signedInEmail)}
          showAfterHeroScroll
          pageContext="landing"
          onNavigateDashboardTab={(tab) => {
            if (signedInEmail) {
              setDashboardTab(tab);
              setSelectionKey((k) => k + 1);
              setScreen('dashboard');
            }
          }}
          onNavigatePath={(targetPath) => {
            window.location.assign(targetPath);
          }}
        />
      </>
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
          if (selected === 'event' || selected === 'products') {
            navigateToExperience(selected);
            return;
          }
          setJourney(selected);
          setDashboardTab('overview');
          setSelectionKey((k) => k + 1);
          setScreen('dashboard');
        }}
        onOpenDashboard={(tab = 'overview') => {
          setDashboardTab(tab);
          setSelectionKey((k) => k + 1);
          setScreen('dashboard');
        }}
        onGoLanding={() => {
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

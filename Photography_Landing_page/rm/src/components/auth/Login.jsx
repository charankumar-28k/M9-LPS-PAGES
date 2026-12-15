import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { getDashboardPathForRole, useAuth } from '../../context/AuthContext';
import { pullRmSync } from '../../services/syncClient';
import ForgotPassword from './ForgotPassword';
import loginBackgroundImg from '../../assets/login background.png';
import logoImg from '../../assets/logo.png';
import './Login.css';

export default function Login() {
  const { isAuthenticated, user, login, getRememberedUser } = useAuth();
  const navigate = useNavigate();

  const [portalTab, setPortalTab] = useState('RM'); // 'RM' | 'PM'
  const [view, setView] = useState('signin'); // 'signin' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(false);

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [formError, setFormError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);

  useEffect(() => {
    pullRmSync(true);
  }, []);

  useEffect(() => {
    const saved = getRememberedUser(portalTab);
    setEmail(saved);
    setPassword('');
    setRememberDevice(Boolean(saved));
    setEmailError('');
    setPasswordError('');
    setFormError('');
  }, [portalTab, getRememberedUser]);

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  const isValidIdentifier = (val) => {
    if (!val) return false;
    if (val.includes('@')) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    }
    return val.length >= 3;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setEmailError('');
    setPasswordError('');
    setFormError('');

    const identifier = email.trim();
    let hasError = false;

    if (!isValidIdentifier(identifier)) {
      setEmailError('Please enter a valid studio email or username.');
      hasError = true;
    }

    if (!password || password.length < 6) {
      setPasswordError('Please enter a password of at least 6 characters.');
      hasError = true;
    }

    if (hasError) return;

    setIsLoading(true);
    setTimeout(async () => {
      await pullRmSync(false);
      const result = login(identifier, password, rememberDevice, portalTab);
      setIsLoading(false);

      if (!result.success) {
        setFormError(result.error);
        return;
      }

      navigate(getDashboardPathForRole(result.user.role), { replace: true });
    }, 500);
  };

  return (
    <div className="login-page login-ivory-bg login-text-main font-body antialiased">
      <main className="grid grid-cols-1 lg:grid-cols-2 min-h-screen w-full">
        {/* Mobile Compact Branded Header (visible below lg) */}
        <header className="lg:hidden login-charcoal-bg text-white px-6 py-8 relative overflow-hidden">
          <div className="golden-studio-glow absolute inset-0 pointer-events-none" aria-hidden="true" />
          <div className="relative z-10 flex flex-col items-center text-center gap-1.5">
            <img
              src={logoImg}
              alt="Memories 9"
              className="h-12 w-auto object-contain brightness-0 invert"
            />
            <p className="font-body text-[13px] leading-[20px] text-white/80 tracking-wider">
              Capture · Create · Cherish
            </p>
          </div>
        </header>

        {/* Desktop Left Welcome Panel (50% width on lg+) */}
        <section
          className="hidden lg:flex relative login-charcoal-bg text-white flex-col justify-between p-12 overflow-hidden"
          aria-label="Memories 9 Studio Welcome"
        >
          <img
            src={loginBackgroundImg}
            alt="Professional DSLR camera and printed wedding photographs on a wooden surface"
            className="login-bg-intro absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="golden-studio-glow absolute inset-0 pointer-events-none" aria-hidden="true" />

          {/* Top Centre Brand Identity */}
          <div className="login-fade-up-1 relative z-10 flex flex-col items-center text-center pt-4">
            <img
              src={logoImg}
              alt="Memories 9"
              className="h-16 w-auto object-contain brightness-0 invert"
            />
            <p className="font-body text-[13px] leading-[20px] text-white/80 tracking-widest mt-1.5">
              Capture · Create · Cherish
            </p>
          </div>

          {/* Center Welcome Copy */}
          <div className="login-fade-up-2 relative z-10 flex flex-col items-center text-center my-auto px-4">
            <h1 className="login-display-lg text-white text-balance">Welcome Back</h1>
            <p className="login-script-lg text-white/90 mt-1">to your creative workspace</p>
            <p className="login-title-lg text-white mt-6">
              {portalTab === 'PM' ? 'Memories 9 Product Dashboard' : 'Memories 9 RM Dashboard'}
            </p>
            <p className="font-body text-[14px] leading-[22px] text-white/85 max-w-md mt-2 text-pretty">
              {portalTab === 'PM'
                ? 'The studio fulfillment portal for managing photo keepsakes, production QC, and courier dispatches.'
                : 'The all-in-one studio management portal for managing clients, bookings, and everlasting memories.'}
            </p>
          </div>

          {/* Bottom Left Signature Quote + Decorative Heart Flourish */}
          <div className="login-fade-up-3 relative z-10 flex flex-col items-start pb-1">
            <p className="login-script-md text-white/85 leading-snug">
              Because every moment matters...
            </p>
          </div>
        </section>

        {/* Right Login Section (50% width on lg+) */}
        <section
          className="login-ivory-bg flex flex-col items-center justify-center px-4 py-8 sm:px-6 lg:p-12"
          aria-label="CRM Sign In"
        >
          <div className="w-full max-w-md flex flex-col items-center gap-6">
            {/* White Login Card */}
            <article className="w-full rounded-[16px] login-card-white border login-border-beige p-6 sm:p-8 login-card-shadow">
              {view === 'signin' ? (
                <div>
                  <header className="text-center mb-5">
                    <div className="inline-flex w-full rounded-full border border-[#EAE5DC] bg-[#FAF8F4] p-1 mb-4">
                      {[
                        { key: 'RM', label: 'Relationship Manager' },
                        { key: 'PM', label: 'Product Manager' },
                      ].map((tab) => (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => {
                            setPortalTab(tab.key);
                            setFormError('');
                          }}
                          className={`flex-1 rounded-full py-2 px-3 font-label text-[12px] font-semibold transition-all ${
                            portalTab === tab.key
                              ? 'bg-[#C5A46D] text-white shadow-sm'
                              : 'text-[#6B7280] hover:text-[#252525]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                    <h2 className="login-headline-lg-mobile sm:login-headline-lg login-text-main">
                      {portalTab === 'PM' ? 'Sign In as Product Manager' : 'Sign In as Relationship Manager'}
                    </h2>
                    <p className="font-body text-[13px] leading-[20px] login-text-muted mt-1">
                      {portalTab === 'PM'
                        ? 'Enter your PM credentials to access the Product Fulfillment portal'
                        : 'Enter your RM credentials to access the Client & Event CRM portal'}
                    </p>
                  </header>

                  {formError && (
                    <div
                      role="alert"
                      className="mb-4 rounded-[12px] login-error-banner px-4 py-2 flex items-start gap-2"
                    >
                      <span
                        className="material-symbols-outlined shrink-0 mt-0.5"
                        aria-hidden="true"
                      >
                        error
                      </span>
                      <span className="font-body text-[13px] leading-[20px]">{formError}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
                    {/* Email or Username */}
                    <label className="flex flex-col gap-1 w-full">
                      <span className="font-label text-[12px] leading-[16px] font-semibold login-text-main uppercase tracking-wider">
                        EMAIL OR USERNAME
                      </span>
                      <div className="relative flex items-center">
                        <span
                          aria-hidden="true"
                          className="material-symbols-outlined absolute left-4 login-text-muted pointer-events-none"
                        >
                          mail
                        </span>
                        <input
                          id="email-input"
                          name="email"
                          type="text"
                          autoComplete="username"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            setEmailError('');
                            setFormError('');
                          }}
                          placeholder={portalTab === 'PM' ? 'e.g., arjun.pm@memories9.com or PM-201' : 'e.g., rm@memories9.com or RM-101'}
                          aria-invalid={Boolean(emailError)}
                          aria-describedby="email-error"
                          className={`w-full rounded-full border login-card-white pl-12 pr-6 py-2 font-body text-[14px] leading-[22px] login-text-main placeholder:text-[#727272] focus:border-champagne-gold focus:ring-1 focus:ring-champagne-gold focus:outline-none transition-colors duration-150 ${
                            emailError ? 'border-[#ba1a1a]' : 'login-border-beige'
                          }`}
                        />
                      </div>
                      {emailError && (
                        <span
                          id="email-error"
                          role="alert"
                          className="font-body text-[13px] leading-[20px] login-error-text"
                        >
                          {emailError}
                        </span>
                      )}
                    </label>

                    {/* Password */}
                    <div className="flex flex-col gap-1 w-full">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="password-input"
                          className="font-label text-[12px] leading-[16px] font-semibold login-text-main uppercase tracking-wider"
                        >
                          PASSWORD
                        </label>
                        <button
                          type="button"
                          onClick={() => setView('forgot')}
                          className="font-display italic text-[13px] leading-[20px] login-text-muted hover:text-[#292929] transition-colors duration-150 focus-visible:outline-none focus-visible:underline"
                        >
                          Forgot password?
                        </button>
                      </div>
                      <div className="relative flex items-center">
                        <input
                          id="password-input"
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            setPasswordError('');
                            setFormError('');
                          }}
                          placeholder="Enter your password"
                          aria-invalid={Boolean(passwordError)}
                          aria-describedby="password-error"
                          className={`w-full rounded-full border login-card-white pl-6 pr-12 py-2 font-body text-[14px] leading-[22px] login-text-main placeholder:text-[#727272] focus:border-champagne-gold focus:ring-1 focus:ring-champagne-gold focus:outline-none transition-colors duration-150 ${
                            passwordError ? 'border-[#ba1a1a]' : 'login-border-beige'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          aria-pressed={showPassword}
                          className="absolute right-3 inline-flex items-center justify-center rounded-full p-1 login-text-muted hover:text-[#292929] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold"
                        >
                          <span className="material-symbols-outlined">
                            {showPassword ? 'visibility' : 'visibility_off'}
                          </span>
                        </button>
                      </div>
                      {passwordError && (
                        <span
                          id="password-error"
                          role="alert"
                          className="font-body text-[13px] leading-[20px] login-error-text"
                        >
                          {passwordError}
                        </span>
                      )}
                    </div>

                    {/* Remember device + Secure Connection */}
                    <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
                      <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={rememberDevice}
                          onChange={(e) => setRememberDevice(e.target.checked)}
                          className="h-4 w-4 rounded-[4px] login-border-beige text-champagne-gold focus:ring-champagne-gold"
                        />
                        <span className="font-label text-[12px] leading-[16px] login-text-main">
                          Remember this device for 30 days
                        </span>
                      </label>

                      <span className="inline-flex items-center gap-1 font-label text-[12px] leading-[16px] login-text-muted">
                        <span
                          className="material-symbols-outlined login-text-muted"
                          style={{ fontVariationSettings: "'FILL' 1", fontSize: '16px' }}
                          aria-hidden="true"
                        >
                          shield
                        </span>
                        <span>Secure Connection</span>
                      </span>
                    </div>

                    {/* Login Button */}
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-full login-gold-btn font-label text-[15px] leading-[22px] font-medium px-8 py-4 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {isLoading && (
                        <span
                          className="material-symbols-outlined login-animate-spin"
                          aria-hidden="true"
                        >
                          progress_activity
                        </span>
                      )}
                      <span>
                        {isLoading
                          ? 'Signing In...'
                          : portalTab === 'PM'
                          ? 'Log In to PM Dashboard →'
                          : 'Log In to RM Dashboard →'}
                      </span>
                    </button>
                  </form>
                </div>
              ) : (
                <ForgotPassword
                  initialEmail={email.includes('@') ? email.trim() : ''}
                  onBack={() => setView('signin')}
                />
              )}
            </article>

            {/* Bottom Support Section */}
            <footer className="flex flex-col items-center gap-2 text-center">
              <button
                type="button"
                onClick={() => setSupportOpen(true)}
                className="font-body text-[13px] leading-[20px] login-text-muted hover:text-[#252525] transition-colors duration-150 focus-visible:outline-none focus-visible:underline"
              >
                Need support? Contact IT &amp; Admin Support →
              </button>
            </footer>
          </div>
        </section>
      </main>

      {/* IT & Admin Support Modal */}
      {supportOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="support-modal-title"
          onClick={() => setSupportOpen(false)}
          className="fixed inset-0 z-50 bg-[#252525]/50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[16px] login-card-white border login-border-beige p-8 login-card-shadow"
          >
            <div className="flex items-start justify-between gap-2 mb-4">
              <h3 id="support-modal-title" className="login-headline-md login-text-main">
                IT &amp; Admin Support
              </h3>
              <button
                type="button"
                onClick={() => setSupportOpen(false)}
                aria-label="Close support dialog"
                className="rounded-full p-1 login-text-muted hover:text-[#292929] transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <p className="font-body text-[13px] leading-[20px] login-text-muted mb-4">
              Having trouble signing in to the Memories 9 CRM portal? Reach our studio
              administration team directly.
            </p>
            <div className="flex flex-col gap-2 rounded-[12px] login-ivory-bg border login-border-beige p-4 mb-6">
              <div className="flex items-center gap-2 text-[13px] leading-[20px] login-text-main">
                <span className="material-symbols-outlined text-champagne-gold" aria-hidden="true">
                  mail
                </span>
                <span>support@memories9.com</span>
              </div>
              <div className="flex items-center gap-2 text-[13px] leading-[20px] login-text-main">
                <span className="material-symbols-outlined text-champagne-gold" aria-hidden="true">
                  schedule
                </span>
                <span>Mon–Sat · 9:00 AM – 7:00 PM IST</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSupportOpen(false)}
              className="w-full rounded-full login-gold-btn font-label text-[15px] leading-[22px] py-2 px-6 transition-colors duration-150"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

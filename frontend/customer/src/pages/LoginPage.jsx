import React, { useState } from 'react';
import { AuthBackgroundMedia, JourneyContextPill } from '../components/AuthLayout';
import { EmailField, ErrorBanner, PasswordField, PrimaryButton } from '../components/FormFields';
import { supabase } from '../lib/supabaseClient';
import { mapAuthErrorMessage } from '../../../../shared/auth/supabaseAuth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage({ journey, onBackHome, onNavigateSignup, onNavigateForgot, onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [bannerError, setBannerError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validEmail = EMAIL_RE.test(email.trim());
    const validPw = password.trim().length > 0;

    setEmailError(validEmail ? '' : 'Please enter a valid email address.');
    setPasswordError(validPw ? '' : 'Please enter your password.');

    if (!validEmail || !validPw) {
      setBannerError('Please review the highlighted fields below and try again.');
      return;
    }

    if (!supabase) {
      setBannerError('Authentication service is unavailable.');
      return;
    }

    setBannerError('');
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (error || !data?.session) {
        setBannerError(mapAuthErrorMessage(error, 'Invalid email or password.'));
        return;
      }
      if (onLoginSuccess) onLoginSuccess(data.user?.email || email.trim(), data.session);
    } catch (err) {
      setBannerError(mapAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-between text-dark-roast-charcoal font-body overflow-x-hidden">
      <AuthBackgroundMedia />

      {/* Top Bar */}
      <header className="relative z-10 w-full px-5 sm:px-10 py-4 flex items-center justify-between gap-4 bg-white/[0.04] border-b border-white/20">
        <button
          type="button"
          onClick={onBackHome}
          className="text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold rounded cursor-pointer"
        >
          <span className="font-brand text-brand-script-mobile sm:text-brand-script text-antique-ochre-gold block leading-none">
            Memories 9
          </span>
          <span className="font-body text-label-sm text-warm-chestnut-brown">
            Preserving Memories Since 2001
          </span>
        </button>

        <div className="flex items-center gap-4">
          <div className="hidden sm:block text-right">
            <p className="font-body text-label-md text-deep-espresso-brown">Established 2001</p>
            <p className="font-body text-label-sm text-warm-chestnut-brown">Photography &amp; Print Craft</p>
          </div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-pure-white/85 border border-soft-sand-beige font-body text-label-md text-deep-espresso-brown hover:bg-pure-white transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">arrow_back</span>
            <span>Home</span>
          </button>
        </div>
      </header>

      {/* Centered Frosted-Glass Login Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-6 sm:p-8">
        <div className="w-full max-w-md flex flex-col gap-4">
          <JourneyContextPill journey={journey} onChangeJourney={onBackHome} />
          <article className="bg-white/[0.06] backdrop-blur-[2px] border border-white/35 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.45)] p-6 sm:p-8 flex flex-col gap-5 sm:gap-6">
        <header className="flex flex-col gap-1.5">
          <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-roast-charcoal">
            Welcome Back
          </h1>
          <p className="font-body text-body-sm sm:text-body-md text-deep-espresso-brown">
            Sign in to continue your Memories 9 experience.
          </p>
        </header>

        <ErrorBanner message={bannerError} />

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 sm:gap-5">
          <EmailField
            id="login-email"
            value={email}
            onChange={setEmail}
            error={emailError}
          />

          <PasswordField
            id="login-password"
            value={password}
            onChange={setPassword}
            error={passwordError}
            rightLabelAction={
              <button
                type="button"
                onClick={onNavigateForgot}
                className="font-body text-label-md text-gold-deep hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold rounded cursor-pointer"
              >
                Forgot Password?
              </button>
            }
          />

          <PrimaryButton loading={loading} loadingLabel="Signing In...">
            Sign In
          </PrimaryButton>
        </form>

        <footer className="pt-4 border-t border-soft-sand-beige text-center">
          <p className="font-body text-body-sm text-warm-chestnut-brown">
            New to Memories 9?
            <button
              type="button"
              onClick={onNavigateSignup}
              className="font-semibold text-deep-espresso-brown hover:text-gold-deep underline underline-offset-4 ml-1 cursor-pointer"
            >
              Create an Account
            </button>
          </p>
        </footer>
          </article>
        </div>
      </main>

      {/* Subtle Footer */}
      <footer className="relative z-10 px-4 py-4 text-center">
        <p className="font-body text-label-sm text-warm-champagne-beige">
          Established 2001 · Over 2 Lakh Customers Worldwide
        </p>
      </footer>
    </div>
  );
}

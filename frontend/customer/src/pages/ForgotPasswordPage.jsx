import React, { useState } from 'react';
import AuthLayout from '../components/AuthLayout';
import { EmailField, ErrorBanner, PrimaryButton } from '../components/FormFields';
import { supabase } from '../lib/supabaseClient';
import { mapAuthErrorMessage } from '../../../../shared/auth/supabaseAuth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordPage({ journey, initialEmail = '', onBackHome, onBackLogin, onSendOtp }) {
  const [email, setEmail] = useState(initialEmail);
  const [emailError, setEmailError] = useState('');
  const [bannerError, setBannerError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    const validEmail = EMAIL_RE.test(trimmed);

    if (!validEmail) {
      setEmailError('Please enter a valid email address.');
      setBannerError('Please enter a valid registered email address to receive your code.');
      return;
    }

    if (!supabase) {
      setBannerError('Authentication service is unavailable.');
      return;
    }

    setEmailError('');
    setBannerError('');
    setLoading(true);
    try {
      const redirectTo = `${window.location.origin}/?auth=reset-password`;
      let handledByBackend = false;
      try {
        const res = await fetch('/api/customer/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: trimmed, redirectTo }),
        });
        const body = await res.json().catch(() => ({}));
        if (res.status !== 503) {
          handledByBackend = true;
          if (!res.ok) {
            setBannerError(body?.error || 'Unable to send verification code.');
            return;
          }
        }
      } catch {
        // Fall back to direct Supabase call if backend is offline
      }

      if (!handledByBackend) {
        const { error } = await supabase.auth.resetPasswordForEmail(trimmed, {
          redirectTo,
        });
        if (error) {
          setBannerError(mapAuthErrorMessage(error, 'Unable to send verification code.'));
          return;
        }
      }
      onSendOtp(trimmed);
    } catch (err) {
      setBannerError(mapAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout onBackHome={onBackHome} journey={journey}>
      <article className="bg-white/[0.06] backdrop-blur-[2px] border border-white/35 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.45)] p-6 sm:p-8 flex flex-col gap-5 sm:gap-6">
        <header className="flex flex-col gap-2">
          <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-roast-charcoal">
            Reset Your Password
          </h1>
          <p className="font-body text-body-sm sm:text-body-md text-warm-chestnut-brown text-pretty">
            Enter your registered email address and we&apos;ll send you a verification code to reset your password.
          </p>
        </header>

        <ErrorBanner message={bannerError} />

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 sm:gap-5">
          <EmailField
            id="forgot-email"
            value={email}
            onChange={setEmail}
            error={emailError}
          />

          <PrimaryButton loading={loading} loadingLabel="Sending Code...">
            Send Verification Code
          </PrimaryButton>
        </form>

        <footer className="pt-4 border-t border-soft-sand-beige text-center">
          <button
            type="button"
            onClick={onBackLogin}
            className="inline-flex items-center justify-center gap-1.5 font-body text-label-lg text-deep-espresso-brown hover:text-gold-deep underline underline-offset-4 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Login</span>
          </button>
        </footer>
      </article>
    </AuthLayout>
  );
}

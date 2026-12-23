import React, { useEffect, useRef, useState } from 'react';
import AuthLayout from '../components/AuthLayout';
import { ErrorBanner, PrimaryButton } from '../components/FormFields';
import { supabase } from '../lib/supabaseClient';
import { mapAuthErrorMessage } from '../../../../shared/auth/supabaseAuth';

function maskEmail(email) {
  if (!email || !email.includes('@')) return 'joh*****@gmail.com';
  const [local, domain] = email.split('@');
  const visible = local.slice(0, Math.min(3, local.length));
  return `${visible}*****@${domain}`;
}

export default function OtpVerificationPage({
  journey,
  email,
  onBackHome,
  onChangeEmail,
  onBackLogin,
  onVerified,
}) {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [errorMsg, setErrorMsg] = useState('');
  const [hasBoxError, setHasBoxError] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const handleDigitChange = (idx, rawValue) => {
    const clean = rawValue.replace(/\D/g, '');
    const char = clean ? clean.charAt(0) : '';
    const next = [...digits];
    next[idx] = char;
    setDigits(next);
    if (hasBoxError) {
      setHasBoxError(false);
      setErrorMsg('');
    }
    if (char && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const text = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '');
    if (text.length >= 6) {
      e.preventDefault();
      const next = Array.from({ length: 6 }, (_, i) => text.charAt(i) || '');
      setDigits(next);
      setHasBoxError(false);
      setErrorMsg('');
      inputRefs.current[5]?.focus();
    }
  };

  const handleResend = async () => {
    if (secondsLeft > 0 || !supabase || !email) return;
    setErrorMsg('');
    setHasBoxError(false);
    setDigits(['', '', '', '', '', '']);
    setSecondsLeft(30);
    await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/?auth=reset-password`,
    });
    inputRefs.current[0]?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const code = digits.join('');
    if (code.length < 6) {
      setErrorMsg('Please enter the 6-digit verification code sent to your email.');
      setHasBoxError(true);
      return;
    }
    if (!supabase) {
      setErrorMsg('Authentication service is unavailable.');
      setHasBoxError(true);
      return;
    }

    setErrorMsg('');
    setHasBoxError(false);
    setLoading(true);
    try {
      const { error } = await supabase.auth.verifyOtp({
        email: (email || '').trim().toLowerCase(),
        token: code,
        type: 'recovery',
      });
      if (error) {
        setErrorMsg(mapAuthErrorMessage(error, 'Invalid or expired verification code.'));
        setHasBoxError(true);
        return;
      }
      onVerified();
    } catch (err) {
      setErrorMsg(mapAuthErrorMessage(err));
      setHasBoxError(true);
    } finally {
      setLoading(false);
    }
  };

  const formattedSeconds = secondsLeft < 10 ? `0${secondsLeft}` : String(secondsLeft);

  return (
    <AuthLayout onBackHome={onBackHome} journey={journey}>
      <article className="bg-white/[0.06] backdrop-blur-[2px] border border-white/35 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.45)] p-6 sm:p-8 flex flex-col gap-5 sm:gap-6">
        <header className="flex flex-col gap-2">
          <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-roast-charcoal">
            Verify Your Email
          </h1>
          <p className="font-body text-body-sm sm:text-body-md text-warm-chestnut-brown text-pretty">
            We&apos;ve sent a verification code to your registered email address. Enter the code below to continue resetting your password.
          </p>
        </header>

        {/* Masked Email & Change Email Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded bg-warm-champagne-beige/60 border border-soft-sand-beige">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="material-symbols-outlined text-title-md text-deep-espresso-brown shrink-0" aria-hidden="true">
              mail
            </span>
            <span className="font-body text-label-lg text-dark-roast-charcoal truncate">
              {maskEmail(email)}
            </span>
          </div>
          <button
            type="button"
            onClick={onChangeEmail}
            className="font-body text-label-md text-gold-deep hover:underline shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold rounded cursor-pointer"
          >
            Change Email Address
          </button>
        </div>

        <ErrorBanner message={errorMsg} />

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          {/* 6-Digit OTP Input Boxes */}
          <div className="flex flex-col gap-2">
            <label htmlFor="otp-digit-1" className="font-body text-label-md text-dark-roast-charcoal">
              <span>6-Digit Verification Code</span>
            </label>
            <div className="grid grid-cols-6 gap-2 sm:gap-3" role="group" aria-label="6-digit verification code">
              {digits.map((digit, idx) => {
                const isFilled = digit.trim().length === 1;
                return (
                  <input
                    key={idx}
                    id={`otp-digit-${idx + 1}`}
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    autoComplete={idx === 0 ? 'one-time-code' : undefined}
                    aria-label={`Digit ${idx + 1}`}
                    value={digit}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    onPaste={handlePaste}
                    className={`w-full h-12 sm:h-14 text-center font-body text-title-lg text-dark-roast-charcoal rounded focus:border-antique-ochre-gold focus:ring-2 focus:ring-antique-ochre-gold/25 focus:outline-none transition-colors duration-state-change border ${hasBoxError
                        ? 'border-error bg-pure-white'
                        : isFilled
                          ? 'border-deep-espresso-brown bg-warm-champagne-beige/30'
                          : 'border-soft-sand-beige bg-pure-white'
                      }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Countdown Timer & Resend Code Row */}
          <div className="flex items-center justify-between gap-3">
            <span className="font-body text-body-sm text-warm-chestnut-brown tabular-nums">
              {secondsLeft > 0
                ? `Resend available in 00:${formattedSeconds}`
                : 'Didn\u2019t receive a code?'}
            </span>
            <button
              type="button"
              disabled={secondsLeft > 0}
              onClick={handleResend}
              className={`font-body text-label-md transition-colors duration-state-change ${secondsLeft > 0
                  ? 'text-warm-chestnut-brown cursor-not-allowed'
                  : 'text-gold-deep hover:underline cursor-pointer'
                }`}
            >
              Resend Code
            </button>
          </div>

          <PrimaryButton loading={loading} loadingLabel="Verifying Code...">
            Verify Code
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

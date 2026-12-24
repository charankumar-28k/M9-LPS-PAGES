import React, { useState } from 'react';
import AuthLayout from '../components/AuthLayout';
import { EmailField, ErrorBanner, PasswordField, PrimaryButton } from '../components/FormFields';
import { supabase } from '../lib/supabaseClient';
import { mapAuthErrorMessage } from '../../../../shared/auth/supabaseAuth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignupPage({ journey, onBackHome, onNavigateLogin, onSignupSuccess }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [bannerError, setBannerError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const validName = trimmedName.length >= 2;
    const validEmail = EMAIL_RE.test(trimmedEmail);
    const validPhone = phone.replace(/\D/g, '').length >= 7;
    const validPw = password.trim().length >= 8;

    setNameError(validName ? '' : 'Please enter your full name.');
    setEmailError(validEmail ? '' : 'Please enter a valid email address.');
    setPhoneError(validPhone ? '' : 'Please enter a valid phone number.');
    setPasswordError(validPw ? '' : 'Password must be at least 8 characters.');

    if (!validName || !validEmail || !validPhone || !validPw) {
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
      const fullPhone = `${countryCode} ${phone.trim()}`.trim();
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: { full_name: trimmedName, phone: fullPhone },
          emailRedirectTo: `${window.location.origin}/?auth=login`,
        },
      });
      if (error) {
        setBannerError(mapAuthErrorMessage(error, 'Unable to create your account.'));
        return;
      }
      if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        setBannerError('An account with this email already exists. Please sign in.');
        return;
      }
      if (!data?.session) {
        setBannerError('Verification email sent. Please verify your email address, then sign in.');
        return;
      }
      // Persist full_name and phone to public.profiles via backend (with Supabase fallback)
      try {
        const res = await fetch('/api/customer/profile', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${data.session.access_token}`,
          },
          body: JSON.stringify({ fullName: trimmedName, phone: fullPhone }),
        });
        if (!res.ok) throw new Error('backend unavailable');
      } catch {
        await supabase
          .from('profiles')
          .update({ full_name: trimmedName, phone: fullPhone })
          .eq('id', data.user.id);
      }
      if (onSignupSuccess) onSignupSuccess(data.user?.email || trimmedEmail, data.session);
    } catch (err) {
      setBannerError(mapAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout onBackHome={onBackHome} journey={journey}>
      <article className="bg-white/[0.06] backdrop-blur-[2px] border border-white/35 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.45)] p-6 sm:p-8 flex flex-col gap-5 sm:gap-6">
        <header className="flex flex-col gap-1.5">
          <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-roast-charcoal">
            Create Your Account
          </h1>
          <p className="font-body text-body-sm sm:text-body-md text-warm-chestnut-brown">
            Join Memories 9 and keep your special moments connected.
          </p>
        </header>

        <ErrorBanner message={bannerError} />

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 sm:gap-5">
          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor="signup-name" className="font-body text-label-md text-dark-roast-charcoal">
              <span>Full Name</span>
            </label>
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={`auth-fill-input w-full min-h-[48px] px-3.5 py-3 rounded-lg bg-pure-white border shadow-sm text-body-md text-dark-roast-charcoal placeholder:text-warm-chestnut-brown/60 focus:border-antique-ochre-gold focus:ring-2 focus:ring-antique-ochre-gold/30 focus:outline-none ${
                nameError ? 'border-red-500' : 'border-white/90'
              }`}
            />
            {nameError && <span className="text-[12px] text-red-600">{nameError}</span>}
          </div>

          <EmailField
            id="signup-email"
            value={email}
            onChange={setEmail}
            error={emailError}
          />

          {/* Phone Number with Country Code */}
          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor="signup-phone" className="font-body text-label-md text-dark-roast-charcoal">
              <span>Phone Number</span>
            </label>
            <div className="flex items-stretch gap-2">
              <select
                id="signup-country-code"
                aria-label="Country code"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="auth-fill-input min-h-[48px] px-2.5 sm:px-3 py-3 rounded-lg bg-pure-white border border-white/90 shadow-sm text-body-md text-dark-roast-charcoal focus:border-antique-ochre-gold focus:ring-2 focus:ring-antique-ochre-gold/30 focus:outline-none"
              >
                <option value="+91">+91 (IN)</option>
                <option value="+1">+1 (US)</option>
                <option value="+44">+44 (UK)</option>
                <option value="+971">+971 (UAE)</option>
                <option value="+65">+65 (SG)</option>
              </select>
              <input
                id="signup-phone"
                type="tel"
                autoComplete="tel-national"
                inputMode="numeric"
                placeholder="98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                aria-invalid={phoneError ? 'true' : 'false'}
                required
                className={`auth-fill-input flex-1 min-w-0 min-h-[48px] px-4 py-3 rounded-lg bg-pure-white border text-body-md text-dark-roast-charcoal placeholder:text-warm-chestnut-brown/60 shadow-sm focus:border-antique-ochre-gold focus:ring-2 focus:ring-antique-ochre-gold/30 focus:outline-none transition-colors duration-state-change ease-state-change ${phoneError ? 'border-error' : 'border-white/90'
                  }`}
              />
            </div>
            {phoneError && (
              <span role="alert" className="font-body text-body-sm text-error">
                {phoneError}
              </span>
            )}
          </div>

          <PasswordField
            id="signup-password"
            value={password}
            onChange={setPassword}
            error={passwordError}
            placeholder="Create a password (min. 8 characters)"
            autoComplete="new-password"
          />

          <PrimaryButton loading={loading} loadingLabel="Creating Account...">
            Create Account
          </PrimaryButton>
        </form>

        <footer className="pt-4 border-t border-soft-sand-beige text-center">
          <p className="font-body text-body-sm text-warm-chestnut-brown">
            Already have an account?
            <button
              type="button"
              onClick={onNavigateLogin}
              className="font-semibold text-deep-espresso-brown hover:text-gold-deep underline underline-offset-4 ml-1 cursor-pointer"
            >
              Sign In
            </button>
          </p>
        </footer>
      </article>
    </AuthLayout>
  );
}

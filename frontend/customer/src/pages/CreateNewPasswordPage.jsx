import React, { useState } from 'react';
import AuthLayout from '../components/AuthLayout';
import { PasswordField, PrimaryButton } from '../components/FormFields';
import { supabase } from '../lib/supabaseClient';
import { mapAuthErrorMessage } from '../../../../shared/auth/supabaseAuth';

function maskEmail(email) {
  if (!email || !email.includes('@')) return 'joh*****@gmail.com';
  const [local, domain] = email.split('@');
  const visible = local.slice(0, Math.min(3, local.length));
  return `${visible}*****@${domain}`;
}

export default function CreateNewPasswordPage({
  journey,
  email,
  onBackHome,
  onBackLogin,
  onResetSuccess,
}) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [loading, setLoading] = useState(false);

  const hasLen = newPassword.length >= 8;
  const hasCase = /[a-z]/.test(newPassword) && /[A-Z]/.test(newPassword);
  const hasNum = /[0-9!@#$%^&*(),.?":{}|<>]/.test(newPassword);

  const score =
    (newPassword.length > 0 ? 1 : 0) + (hasLen ? 1 : 0) + (hasCase ? 1 : 0) + (hasNum ? 1 : 0);
  const strengthLabels = ['Not entered', 'Weak', 'Fair', 'Good', 'Strong'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const matches = newPassword.length >= 8 && newPassword === confirmPassword;
    if (!matches) {
      setConfirmError('Passwords do not match. Please check and try again.');
      return;
    }
    if (!supabase) {
      setConfirmError('Authentication service is unavailable.');
      return;
    }
    setConfirmError('');
    setLoading(true);
    try {
      const { data: sessData } = await supabase.auth.getSession();
      const token = sessData?.session?.access_token;
      let handledByBackend = false;
      if (token) {
        try {
          const res = await fetch('/api/customer/auth/reset-password', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ newPassword }),
          });
          const body = await res.json().catch(() => ({}));
          if (res.status !== 503) {
            handledByBackend = true;
            if (!res.ok) {
              setConfirmError(body?.error || 'Unable to update password.');
              return;
            }
          }
        } catch {
          // Fall back to direct Supabase call if backend is offline
        }
      }

      if (!handledByBackend) {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) {
          setConfirmError(mapAuthErrorMessage(error, 'Unable to update password.'));
          return;
        }
      }
      onResetSuccess();
    } catch (err) {
      setConfirmError(mapAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout onBackHome={onBackHome} journey={journey}>
      <article className="bg-white/[0.06] backdrop-blur-[2px] border border-white/35 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.45)] p-6 sm:p-8 flex flex-col gap-5 sm:gap-6">
        <header className="flex flex-col gap-2">
          <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded bg-success-container border border-success/30 text-on-success-container">
            <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
              verified
            </span>
            <span className="font-body text-label-sm">Email Verified · {maskEmail(email)}</span>
          </div>
          <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-roast-charcoal">
            Create New Password
          </h1>
          <p className="font-body text-body-sm sm:text-body-md text-warm-chestnut-brown text-pretty">
            Your email has been verified. Create a new password to secure your Memories 9 account.
          </p>
        </header>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 sm:gap-5">
          <PasswordField
            id="new-password"
            label="New Password"
            value={newPassword}
            onChange={setNewPassword}
            placeholder="Enter new password"
            autoComplete="new-password"
          />

          {/* Password Strength Indicator */}
          <div className="flex flex-col gap-1.5">
            <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => {
                let barColor = 'bg-soft-sand-beige';
                if (i < score) {
                  barColor =
                    score <= 1 ? 'bg-error' : score <= 2 ? 'bg-antique-ochre-gold' : 'bg-success';
                }
                return (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full transition-colors duration-state-change ${barColor}`}
                  />
                );
              })}
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-label-sm text-warm-chestnut-brown">
                Password strength
              </span>
              <span className="font-body text-label-sm text-warm-chestnut-brown">
                {strengthLabels[score]}
              </span>
            </div>
          </div>

          {/* Password Requirements Guidance */}
          <ul className="flex flex-col gap-1.5 px-4 py-3 rounded bg-warm-champagne-beige/50 border border-soft-sand-beige">
            {[
              { met: hasLen, text: 'At least 8 characters long' },
              { met: hasCase, text: 'Includes uppercase and lowercase letters' },
              { met: hasNum, text: 'Includes at least one number or symbol' },
            ].map((req) => (
              <li
                key={req.text}
                className={`flex items-center gap-2 font-body text-body-sm ${req.met ? 'text-on-success-container' : 'text-warm-chestnut-brown'
                  }`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {req.met ? 'check_circle' : 'radio_button_unchecked'}
                </span>
                <span>{req.text}</span>
              </li>
            ))}
          </ul>

          <PasswordField
            id="confirm-password"
            label="Confirm New Password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            error={confirmError}
            placeholder="Re-enter new password"
            autoComplete="new-password"
          />

          <PrimaryButton loading={loading} loadingLabel="Updating Password...">
            Reset Password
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
            <span>Return to Login</span>
          </button>
        </footer>
      </article>
    </AuthLayout>
  );
}

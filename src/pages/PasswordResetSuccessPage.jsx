import React from 'react';
import AuthLayout from '../components/AuthLayout';

export default function PasswordResetSuccessPage({ journey, onBackHome, onContinueLogin }) {
  return (
    <AuthLayout onBackHome={onBackHome} journey={journey}>
      <article className="bg-white/[0.06] backdrop-blur-[2px] border border-white/35 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.45)] p-6 sm:p-8 flex flex-col items-center text-center gap-5 sm:gap-6">
        <div className="w-16 h-16 rounded-full bg-success-container border border-success/30 flex items-center justify-center text-on-success-container">
          <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
            check_circle
          </span>
        </div>

        <header className="flex flex-col gap-2">
          <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-roast-charcoal text-balance">
            Password Reset Successful!
          </h1>
          <p className="font-body text-body-sm sm:text-body-md text-warm-chestnut-brown text-pretty">
            Your password has been updated successfully. You can now sign in to your Memories 9 account using your new password.
          </p>
        </header>

        <div className="w-full px-4 py-3.5 rounded bg-warm-champagne-beige/50 border border-soft-sand-beige flex items-center justify-center gap-2.5">
          <span className="material-symbols-outlined text-title-md text-deep-espresso-brown shrink-0" aria-hidden="true">
            verified_user
          </span>
          <span className="font-body text-body-sm text-dark-roast-charcoal">
            Your account credentials are now updated and secured.
          </span>
        </div>

        <button
          type="button"
          onClick={onContinueLogin}
          className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded bg-antique-ochre-gold text-on-antique-ochre-gold font-body text-label-lg hover:bg-gold-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-espresso-brown focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span>Continue to Login</span>
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </article>
    </AuthLayout>
  );
}

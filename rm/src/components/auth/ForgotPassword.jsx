import { useState } from 'react';

export default function ForgotPassword({ initialEmail = '', onBack }) {
  const [email, setEmail] = useState(initialEmail);
  const [emailError, setEmailError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setEmailError('');
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError('Please enter a valid studio email address.');
      return;
    }
    setSubmitted(true);
  };

  return (
    <div>
      <header className="text-center mb-6">
        <h2 className="login-headline-lg-mobile sm:login-headline-lg login-text-main">
          Reset Password
        </h2>
        <p className="font-body text-[13px] leading-[20px] login-text-muted mt-1">
          Enter your studio email and we will send password reset instructions
        </p>
      </header>

      {submitted && (
        <div
          role="status"
          className="mb-4 rounded-md login-success-banner px-4 py-2 flex items-start gap-2"
        >
          <span className="material-symbols-outlined shrink-0 mt-0.5" aria-hidden="true">
            check_circle
          </span>
          <span className="font-body text-[13px] leading-[20px]">
            Reset instructions sent. Please check your studio inbox.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <label className="flex flex-col gap-1 w-full">
          <span className="font-label text-[12px] leading-[16px] font-semibold login-text-main uppercase tracking-wider">
            STUDIO EMAIL
          </span>
          <div className="relative flex items-center">
            <span
              aria-hidden="true"
              className="material-symbols-outlined absolute left-4 login-text-muted pointer-events-none"
            >
              mail
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailError('');
              }}
              placeholder="e.g., adithya@memories9.com"
              aria-invalid={Boolean(emailError)}
              className={`w-full rounded-full border login-card-white pl-12 pr-6 py-2 font-body text-[14px] leading-[22px] login-text-main placeholder:text-[#727272] focus:border-champagne-gold focus:ring-1 focus:ring-champagne-gold focus:outline-none transition-colors duration-150 ${
                emailError ? 'border-[#ba1a1a]' : 'login-border-beige'
              }`}
            />
          </div>
          {emailError && (
            <span role="alert" className="font-body text-[13px] leading-[20px] login-error-text">
              {emailError}
            </span>
          )}
        </label>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 rounded-full login-gold-btn font-label text-[15px] leading-[22px] font-medium px-8 py-4 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold focus-visible:ring-offset-2"
        >
          <span>Send Reset Instructions →</span>
        </button>

        <button
          type="button"
          onClick={onBack}
          className="w-full text-center font-body text-[13px] leading-[20px] login-text-muted hover:text-[#292929] transition-colors duration-150 py-1"
        >
          ← Back to Sign In
        </button>
      </form>
    </div>
  );
}

import React, { useState } from 'react';

export function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 p-3 lg:p-3.5 rounded bg-error-container border border-error/30 text-on-error-container"
    >
      <span className="material-symbols-outlined text-title-md shrink-0 mt-0.5" aria-hidden="true">
        error
      </span>
      <span className="font-body text-body-sm">{message}</span>
    </div>
  );
}

export function EmailField({ id, label = 'Email Address', value, onChange, error, placeholder = 'you@example.com', autoComplete = 'email' }) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label htmlFor={id} className="font-body text-label-md text-dark-roast-charcoal">
        <span>{label}</span>
      </label>
      <input
        id={id}
        type="email"
        autocomplete={autoComplete}
        inputMode="email"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? 'true' : 'false'}
        required
        className={`auth-fill-input w-full min-h-[48px] px-4 py-3 rounded-lg bg-pure-white border text-body-md text-dark-roast-charcoal placeholder:text-warm-chestnut-brown/60 shadow-sm focus:border-antique-ochre-gold focus:ring-2 focus:ring-antique-ochre-gold/30 focus:outline-none transition-colors duration-state-change ease-state-change ${error ? 'border-error' : 'border-white/90'
          }`}
      />
      {error && (
        <span role="alert" className="font-body text-body-sm text-error">
          {error}
        </span>
      )}
    </div>
  );
}

export function PasswordField({
  id,
  label = 'Password',
  value,
  onChange,
  error,
  placeholder = 'Enter your password',
  autoComplete = 'current-password',
  rightLabelAction = null,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="font-body text-label-md text-dark-roast-charcoal">
          <span>{label}</span>
        </label>
        {rightLabelAction}
      </div>
      <div className="relative flex items-center">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? 'true' : 'false'}
          required
          className={`auth-fill-input w-full min-h-[48px] pl-4 pr-12 py-3 rounded-lg bg-pure-white border text-body-md text-dark-roast-charcoal placeholder:text-warm-chestnut-brown/60 shadow-sm focus:border-antique-ochre-gold focus:ring-2 focus:ring-antique-ochre-gold/30 focus:outline-none transition-colors duration-state-change ease-state-change ${error ? 'border-error' : 'border-white/90'
            }`}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute right-2 inline-flex items-center justify-center w-9 h-9 rounded text-warm-chestnut-brown hover:text-dark-roast-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            {visible ? 'visibility_off' : 'visibility'}
          </span>
        </button>
      </div>
      {error && (
        <span role="alert" className="font-body text-body-sm text-error">
          {error}
        </span>
      )}
    </div>
  );
}

export function PrimaryButton({ type = 'submit', disabled = false, loading = false, loadingLabel, children, onClick }) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded bg-antique-ochre-gold text-on-antique-ochre-gold font-body font-semibold text-label-lg hover:bg-gold-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-espresso-brown focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change mt-1 ${loading ? 'opacity-75 cursor-wait' : 'cursor-pointer'
        }`}
    >
      <span>{loading && loadingLabel ? loadingLabel : children}</span>
    </button>
  );
}

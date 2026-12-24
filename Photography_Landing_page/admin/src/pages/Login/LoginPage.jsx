import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, KeyRound, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import Modal from '../../components/common/Modal.jsx';
import loginHero from '../../assets/login-hero.png';

const REMEMBER_EMAIL_KEY = 'm9_remembered_email';

function readRememberedEmail() {
  try {
    return localStorage.getItem(REMEMBER_EMAIL_KEY) || '';
  } catch {
    return '';
  }
}

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const initialEmail = readRememberedEmail();
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(Boolean(initialEmail));
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const result = await login(email, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    try {
      if (rememberMe) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, email.trim());
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }
    } catch {
      /* storage unavailable */
    }

    navigate(from, { replace: true });
  };

  return (
    <div className="grid min-h-screen bg-[#FAF8F4] lg:h-screen lg:grid-cols-[54%_46%] lg:overflow-hidden">
      {/* Left Brand Artwork Panel */}
      <div className="relative hidden h-full overflow-hidden bg-[#E7DAC5] lg:block">
        <img
          src={loginHero}
          alt="Memories 9 Archive & Admin"
          className="h-full w-full object-cover object-center"
        />
      </div>

      {/* Right Login Form Panel */}
      <div className="flex h-full flex-col justify-between overflow-y-auto border-l border-[#E6DFD3] bg-[#FAF8F4] px-6 py-10 sm:px-12">
        <div className="my-auto mx-auto w-full max-w-sm">
          <div className="mb-7 flex flex-col items-center text-center">
            <div className="mb-4 grid h-14 w-14 place-items-center rounded-full border border-gold/60 bg-white/70 p-1 shadow-sm">
              <div className="grid h-full w-full place-items-center rounded-full border border-gold/40 text-base font-semibold tracking-tight text-[#8F6F3E]">
                M9
              </div>
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-ink">Memories 9</h1>
            <p className="mt-1 text-sm font-medium text-ink/80">Admin Dashboard</p>
            <p className="mt-2.5 text-xs text-muted">
              Sign in to access your administrative workspace
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2 text-xs font-medium text-danger" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block text-xs font-semibold text-ink/85">
              Email Address
              <div className="relative mt-1.5">
                <Mail size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@memories9.com"
                  className="input border-[#DED6C8] bg-white pl-10"
                />
              </div>
            </label>

            <label className="block text-xs font-semibold text-ink/85">
              Password
              <div className="relative mt-1.5">
                <KeyRound size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="input border-[#DED6C8] bg-white pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted hover:text-ink"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </label>

            <div className="flex items-center justify-between text-xs">
              <label className="flex cursor-pointer items-center gap-2 text-ink/80">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 rounded accent-gold"
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="text-muted underline-offset-2 hover:text-ink hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              className="btn btn-primary relative mt-2 w-full justify-center py-2.5 font-medium shadow-sm"
            >
              <span>Sign In</span>
              <ArrowRight size={15} className="absolute right-4" />
            </button>
          </form>
        </div>

        <p className="mt-8 text-center text-[11px] text-muted">
          © Memories 9 • Authorized Personnel Only
        </p>
      </div>

      <Modal
        open={forgotOpen}
        title="Reset Admin Password"
        onClose={() => setForgotOpen(false)}
        footer={<button type="button" className="btn btn-primary" onClick={() => setForgotOpen(false)}>Got it</button>}
      >
        <p className="text-sm text-muted">
          Please contact your Super Admin to reset your credentials, or sign in with the configured admin account (<span className="font-medium text-ink">admin@memories9.com</span>).
        </p>
      </Modal>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Loader2, AlertCircle, X, Check, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { PasswordInput } from './PasswordInput';
import { GoogleLoginButton } from './GoogleLoginButton';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REMEMBERED_EMAIL_KEY = 'spendwise_remembered_email';

export const LoginForm: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState<string>(() => localStorage.getItem(REMEMBERED_EMAIL_KEY) || '');
  const [password, setPassword] = useState<string>('');
  const [rememberMe, setRememberMe] = useState<boolean>(() => Boolean(localStorage.getItem(REMEMBERED_EMAIL_KEY)));

  const [emailError, setEmailError] = useState<string>('');
  const [passwordError, setPasswordError] = useState<string>('');
  const [formError, setFormError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [showForgotModal, setShowForgotModal] = useState<boolean>(false);

  useEffect(() => {
    if (formError) setFormError('');
  }, [email, password]);

  const validateEmail = (value: string): string => {
    const trimmed = value.trim();
    if (!trimmed) return 'Email address is required.';
    if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address.';
    return '';
  };

  const validatePassword = (value: string): string => {
    if (!value) return 'Password is required.';
    if (value.length < 6) return 'Password must be at least 6 characters.';
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextEmailErr = validateEmail(email);
    const nextPasswordErr = validatePassword(password);

    setEmailError(nextEmailErr);
    setPasswordError(nextPasswordErr);
    setFormError('');

    if (nextEmailErr || nextPasswordErr) {
      return;
    }

    setSubmitting(true);
    try {
      const normalizedEmail = email.trim();
      await login(normalizedEmail, password, rememberMe);

      if (rememberMe) {
        localStorage.setItem(REMEMBERED_EMAIL_KEY, normalizedEmail);
      } else {
        localStorage.removeItem(REMEMBERED_EMAIL_KEY);
      }

      showToast('Signed in successfully. Welcome back!', 'success');
      navigate('/');
    } catch (err: any) {
      const message = err?.message || 'Invalid email or password. Please try again.';
      setFormError(message);
      showToast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = () => {
    const message = 'Google Sign-In is not configured on this server yet. Please sign in with your email and password.';
    setFormError(message);
    showToast(message, 'info');
  };

  return (
    <div className="space-y-6">
      {/* SpendWise Brand Header with Tactile Wallet Mark */}
      <header className="space-y-6">
        <Link to="/login" className="inline-flex items-center gap-3 group focus:outline-none">
          <div className="relative w-10 h-10 flex items-center justify-center group-hover:scale-105 transition-transform">
            <svg viewBox="0 0 40 40" className="w-10 h-10 drop-shadow-[0_4px_10px_rgba(22,168,120,0.3)]" aria-hidden="true">
              <defs>
                <linearGradient id="logoWalletBody" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#22C58B" />
                  <stop offset="100%" stopColor="#055C45" />
                </linearGradient>
                <linearGradient id="logoWalletFlap" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#6EE7B7" />
                  <stop offset="100%" stopColor="#16A878" />
                </linearGradient>
              </defs>
              {/* Back pocket card/flap */}
              <rect x="6" y="5" width="24" height="14" rx="4" fill="url(#logoWalletFlap)" transform="rotate(-6 18 12)" />
              {/* Main wallet body */}
              <rect x="3" y="10" width="32" height="24" rx="7" fill="url(#logoWalletBody)" />
              {/* Clasp strap */}
              <rect x="24" y="17" width="13" height="10" rx="5" fill="#064E3B" stroke="#6EE7B7" strokeWidth="1" />
              <circle cx="29" cy="22" r="2.2" fill="#ECFDF5" />
            </svg>
          </div>
          <span className="text-[23px] font-extrabold tracking-tight text-[#142B36] font-outfit">
            Spend<span className="text-[#16A878]">Wise</span>
          </span>
        </Link>

        {/* Compact mobile-only branding strip */}
        <div className="md:hidden rounded-2xl bg-gradient-to-r from-[#052E25] to-[#064E3B] text-white px-4 py-3 flex items-center justify-between gap-3 shadow-md">
          <span className="text-xs font-semibold text-emerald-100">
            Plan Better. Spend Smarter. Grow Wealthier.
          </span>
          <span className="text-[11px] font-bold text-[#34D399] shrink-0">SpendWise</span>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-[30px] sm:text-[34px] font-extrabold text-[#142B36] font-outfit tracking-tight leading-tight">
            Welcome back <span aria-hidden="true">👋</span>
          </h1>
          <p className="text-sm text-[#64748B] leading-relaxed">
            Take control of your money, one smart decision at a time.
          </p>
        </div>
      </header>

      {/* Error Alert */}
      {formError && (
        <div
          role="alert"
          className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          <span>{formError}</span>
        </div>
      )}

      {/* Pill-Style Login Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="login-email" className="sr-only">
            Email Address
          </label>
          <div className="relative">
            <Mail
              aria-hidden="true"
              className="w-[17px] h-[17px] text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              id="login-email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) setEmailError(validateEmail(e.target.value));
              }}
              onBlur={() => setEmailError(validateEmail(email))}
              placeholder="Enter your email address"
              disabled={submitting}
              autoComplete="email"
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? 'login-email-error' : undefined}
              className={`w-full pl-11 pr-4 py-3.5 rounded-full bg-white text-sm text-[#142B36] placeholder-[#94A3B8] border shadow-[0_2px_10px_-3px_rgba(20,43,54,0.08),inset_0_1px_2px_rgba(20,43,54,0.03)] transition-all duration-200 focus:outline-none focus:ring-4 disabled:opacity-60 disabled:cursor-not-allowed ${
                emailError
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                  : 'border-[#D9E6DF] hover:border-[#BDD6C9] focus:border-[#16A878] focus:ring-[#16A878]/15'
              }`}
            />
          </div>
          {emailError && (
            <p id="login-email-error" role="alert" className="text-xs font-medium text-rose-600 pl-4">
              {emailError}
            </p>
          )}
        </div>

        <PasswordInput
          id="login-password"
          value={password}
          onChange={(val) => {
            setPassword(val);
            if (passwordError) setPasswordError(validatePassword(val));
          }}
          onBlur={() => setPasswordError(validatePassword(password))}
          error={passwordError}
          disabled={submitting}
        />

        {/* Remember me & Forgot password */}
        <div className="flex items-center justify-between gap-3 px-1 pt-0.5">
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none group">
            <span className="relative flex items-center justify-center">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={submitting}
                className="peer sr-only"
              />
              <span className="w-[18px] h-[18px] rounded-[5px] border border-[#CBD8D1] bg-white peer-checked:bg-[#064E3B] peer-checked:border-[#064E3B] peer-focus-visible:ring-4 peer-focus-visible:ring-[#16A878]/20 transition-all flex items-center justify-center shadow-sm">
                {rememberMe && <Check className="w-3 h-3 text-white stroke-[3]" />}
              </span>
            </span>
            <span className="text-xs font-semibold text-[#142B36] group-hover:text-[#064E3B] transition-colors">
              Remember me
            </span>
          </label>

          <button
            type="button"
            onClick={() => setShowForgotModal(true)}
            className="text-xs font-semibold text-[#16A878] hover:text-[#064E3B] hover:underline focus:outline-none focus:ring-2 focus:ring-[#16A878]/30 rounded"
          >
            Forgot password?
          </button>
        </div>

        {/* Full-Width Tactile Emerald Pill CTA */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 px-5 rounded-full bg-gradient-to-r from-[#064E3B] via-[#0F8A62] to-[#16A878] hover:from-[#054434] hover:via-[#0D7D58] hover:to-[#13996D] active:scale-[0.99] text-white font-bold text-sm shadow-[0_12px_26px_-6px_rgba(22,168,120,0.5),inset_0_1px_1px_rgba(255,255,255,0.28)] flex items-center justify-center gap-2 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-[#16A878]/30 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Signing in...</span>
            </>
          ) : (
            <>
              <ArrowRight className="w-4 h-4" />
              <span>Sign in</span>
            </>
          )}
        </button>
      </form>

      {/* Divider */}
      <div className="relative flex items-center py-0.5">
        <div className="flex-grow border-t border-[#DCE7E1]" />
        <span className="px-3 text-xs font-medium text-[#64748B]">or continue with</span>
        <div className="flex-grow border-t border-[#DCE7E1]" />
      </div>

      {/* Continue with Google */}
      <GoogleLoginButton onClick={handleGoogleSignIn} disabled={submitting} />

      {/* Registration Link */}
      <p className="text-center text-xs text-[#64748B] pt-1">
        New to SpendWise?{' '}
        <Link
          to="/register"
          className="font-bold text-[#16A878] hover:text-[#064E3B] hover:underline inline-flex items-center gap-1 transition-colors"
        >
          <span>Create an account</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </p>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="forgot-password-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#052E25]/60 backdrop-blur-sm"
          onClick={() => setShowForgotModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white border border-[#DCE7E1] p-6 shadow-2xl space-y-4 text-[#142B36]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="forgot-password-title" className="text-base font-bold font-outfit">
                Reset Password
              </h2>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                aria-label="Close dialog"
                className="p-1 rounded-lg text-[#64748B] hover:text-[#142B36] hover:bg-[#F1F7F4]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Automated password reset emails are not configured on this server. If you know your current password, you
              can update it anytime from <strong className="text-[#142B36]">Account Settings</strong> after signing in,
              or contact your workspace administrator for a manual reset.
            </p>
            <button
              type="button"
              onClick={() => setShowForgotModal(false)}
              className="w-full py-2.5 rounded-full bg-[#16A878] hover:bg-[#13966B] text-white text-xs font-bold transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

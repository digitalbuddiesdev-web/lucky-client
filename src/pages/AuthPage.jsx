import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Loader2, Lock, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import { Button } from '../components/ui/Button';
import { GoogleSignInButton } from '../components/auth/GoogleSignInButton';

function getSafeRedirect(raw) {
  if (!raw || typeof raw !== 'string') return '/';
  if (raw.startsWith('/') && !raw.startsWith('//')) return raw;
  return '/';
}

export function AuthPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = getSafeRedirect(searchParams.get('redirect'));
  const isFromCheckout = redirectTo === '/checkout';

  const { user, login, register, googleLogin } = useAuth();
  const { showToast } = useToast();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', mobile: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('Signing you in...');
  const [redirectingUser, setRedirectingUser] = useState(null);
  const signingInRef = useRef(false);
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  const triggerRedirectAnimation = (loggedIn, toastMsg) => {
    showToast(toastMsg);
    setRedirectingUser({
      name: loggedIn?.name || 'Guest',
      avatar: loggedIn?.avatar || '',
    });
    redirectTimerRef.current = setTimeout(() => {
      navigate(redirectTo, { replace: true });
    }, 1300);
  };

  const handleGoogleCredential = async (credential) => {
    signingInRef.current = true;
    setLoadingText('Verifying your Google account...');
    setLoading(true);
    try {
      const loggedIn = await googleLogin(credential);
      triggerRedirectAnimation(loggedIn, `Welcome, ${loggedIn.name}!`);
    } catch (err) {
      signingInRef.current = false;
      showToast(err.message || 'Google Sign-In failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && !signingInRef.current && !redirectingUser) {
      navigate(redirectTo, { replace: true });
    }
  }, [user, redirectingUser, navigate, redirectTo]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === 'register') {
      const digits = form.mobile.replace(/\D/g, '');
      if (digits.length !== 10) {
        showToast('Please enter a valid 10-digit mobile number.', 'error');
        return;
      }
    }
    signingInRef.current = true;
    setLoadingText(mode === 'login' ? 'Signing you in...' : 'Creating your account...');
    setLoading(true);
    try {
      const loggedIn =
        mode === 'login'
          ? await login(form.email, form.password)
          : await register(form);
      triggerRedirectAnimation(
        loggedIn,
        mode === 'login' ? `Welcome back, ${loggedIn.name}!` : 'Account created successfully!'
      );
    } catch (err) {
      signingInRef.current = false;
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const showOverlay = loading || Boolean(redirectingUser);

  return (
    <div className="bg-peach-dots min-h-[78vh] flex items-center justify-center py-12 px-4 relative">
      {/* Full-Screen Login & Home Redirect Loading Animation */}
      {showOverlay && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#FFF0EA]/95 backdrop-blur-md px-4 animate-fade-in"
        >
          <div className="w-full max-w-sm rounded-[26px] bg-white p-7 sm:p-8 border border-[#f5d8cc] shadow-[0_20px_50px_rgba(220,0,0,0.14)] text-center animate-scale-in">
            <div className="relative mx-auto mb-5 flex h-20 w-20 items-center justify-center">
              <span
                className={`absolute inset-0 rounded-full animate-ping opacity-20 ${
                  redirectingUser ? 'bg-[#1E8E3E]' : 'bg-[#DC0000]'
                }`}
              />
              <span
                className={`absolute inset-1 rounded-full border-4 border-t-transparent animate-spin ${
                  redirectingUser ? 'border-[#1E8E3E]/40' : 'border-[#DC0000]'
                }`}
              />
              <div
                className={`relative flex h-14 w-14 items-center justify-center rounded-full shadow-sm ${
                  redirectingUser
                    ? 'bg-[#dcf5e8] text-[#1E8E3E]'
                    : 'bg-[#FFF0EA] text-[#DC0000]'
                }`}
              >
                {redirectingUser ? (
                  <CheckCircle2 className="h-8 w-8" strokeWidth={2.5} />
                ) : (
                  <Loader2 className="h-7 w-7 animate-spin" />
                )}
              </div>
            </div>

            <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#DC0000]">
              Lucky Chicken
            </p>
            <h2 className="font-display text-[22px] sm:text-[24px] text-[#1f2937] mt-1">
              {redirectingUser ? `Welcome, ${redirectingUser.name}!` : loadingText}
            </h2>
            <p className="text-xs text-gray-500 mt-1.5">
              {redirectingUser
                ? isFromCheckout
                  ? 'Taking you to Checkout...'
                  : 'Taking you to Home page...'
                : 'Please wait a moment while we prepare your fresh cuts.'}
            </p>

            {/* Smooth Progress Bar */}
            <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-[#FFF0EA]">
              {redirectingUser ? (
                <div className="h-full rounded-full bg-gradient-to-r from-[#DC0000] to-[#1E8E3E] animate-login-progress" />
              ) : (
                <div className="h-full w-1/2 rounded-full bg-[#DC0000] animate-pulse" />
              )}
            </div>
          </div>
        </div>
      )}
      <div className="w-full max-w-md rounded-[24px] bg-white p-7 sm:p-9 border border-[#f5d8cc] shadow-[0_14px_40px_rgba(220,0,0,0.08)]">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF0EA] text-[#DC0000]">
            {isFromCheckout ? <ShoppingBag className="h-6 w-6" /> : <Lock className="h-6 w-6" />}
          </div>
          <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#DC0000]">
            {isFromCheckout ? 'Login Required to Order' : 'Customer Account'}
          </p>
          <h1 className="font-display text-[32px] text-[#1f2937] leading-tight mt-1">
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </h1>
          <p className="text-xs text-gray-500 mt-1.5">
            {isFromCheckout
              ? 'Sign in or create an account to place your order and track live 2-minute Chicken Corner approval.'
              : 'Save delivery addresses, track orders, and reorder your favourite cuts faster.'}
          </p>
        </div>

        {/* Continue with Google */}
        <div className="mb-5">
          <GoogleSignInButton
            disabled={loading}
            onCredential={handleGoogleCredential}
            onError={(msg) => showToast(msg, 'error')}
          />
          <div className="relative my-5 flex items-center justify-center">
            <span className="w-full border-t border-gray-200" />
            <span className="bg-white px-3 text-[11px] font-bold uppercase tracking-wider text-gray-400 whitespace-nowrap">
              or with email
            </span>
            <span className="w-full border-t border-gray-200" />
          </div>
        </div>

        <div className="grid grid-cols-2 rounded-full bg-[#FFF0EA] p-1 border border-[#f5d8cc] mb-6">
          {['login', 'register'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setMode(tab)}
              className={`rounded-full py-2 text-xs font-extrabold transition-colors cursor-pointer ${
                mode === tab ? 'bg-[#DC0000] text-white shadow-xs' : 'text-[#5c2018]'
              }`}
            >
              {tab === 'login' ? 'Login' : 'Register'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-bold text-[#1f2937] mb-1">Full Name *</label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="editorial-input"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1f2937] mb-1">
                  Mobile Number *
                </label>
                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={form.mobile}
                  onChange={(e) =>
                    setForm({ ...form, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) })
                  }
                  className="editorial-input"
                  placeholder="10-digit mobile number"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-[#1f2937] mb-1">Email *</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="editorial-input"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1f2937] mb-1">Password *</label>
            <input
              required
              type="password"
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="editorial-input"
              placeholder="Minimum 6 characters"
            />
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading
              ? 'Please wait...'
              : isFromCheckout
                ? mode === 'login'
                  ? 'Sign In & Continue to Checkout'
                  : 'Create Account & Continue to Checkout'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create My Account'}
          </Button>
        </form>
      </div>
    </div>
  );
}

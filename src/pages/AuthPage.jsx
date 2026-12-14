import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import { Button } from '../components/ui/Button';
import { OrganicBlob } from '../components/brand/OrganicBlob';

export function AuthPage() {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const { showToast } = useToast();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', mobile: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user =
        mode === 'login'
          ? await login(form.email, form.password)
          : await register(form);
      showToast(mode === 'login' ? `Welcome back, ${user.name}!` : 'Account created successfully!');
      navigate('/account');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative bg-[#fbf9f6] paper-grain min-h-[78vh] flex items-center justify-center py-14 px-4 overflow-hidden">
      <OrganicBlob
        color="#ffc400"
        variant={1}
        className="hidden md:block absolute -top-24 -right-24 w-96 h-96 opacity-40"
      />
      <OrganicBlob
        color="#a2d3a6"
        variant={2}
        className="hidden md:block absolute -bottom-28 -left-24 w-96 h-96 opacity-40"
      />

      <div className="relative z-10 w-full max-w-md rounded-[8px] bg-white p-8 border border-black/10 shadow-[-14px_10px_49px_0px_rgba(0,0,0,0.09)]">
        <div className="text-center mb-6">
          <p className="eyebrow-label text-[#ed7328]">Customer Account</p>
          <h1 className="font-display text-[42px] text-[#234386] leading-none mt-1">
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </h1>
          <p className="text-xs text-black/60 mt-2">
            Save delivery addresses, track orders, and reorder your favourite cuts faster.
          </p>
        </div>

        <div className="grid grid-cols-2 rounded-[32px] bg-[#fbf9f6] p-1 border border-black/10 mb-6">
          {['login', 'register'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setMode(tab)}
              className={`rounded-[32px] py-2 font-nav text-[11px] tracking-[0.14em] transition-colors cursor-pointer ${
                mode === tab ? 'bg-[#234386] text-white' : 'text-[#234386]/70'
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
                <label className="block text-xs font-medium text-[#234386] mb-1">Full Name *</label>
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
                <label className="block text-xs font-medium text-[#234386] mb-1">Mobile Number</label>
                <input
                  type="tel"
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
            <label className="block text-xs font-medium text-[#234386] mb-1">Email *</label>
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
            <label className="block text-xs font-medium text-[#234386] mb-1">Password *</label>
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

          <Button type="submit" className="w-full" size="md" disabled={loading}>
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : 'Create My Account'}
          </Button>
        </form>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { admin, isAdmin, adminLogin } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (admin && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [admin, isAdmin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const loggedInAdmin = await adminLogin(form.email, form.password);
      showToast(`Signed in to Admin Console as ${loggedInAdmin.name}.`, 'success');
      navigate('/admin', { replace: true });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#234386] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-[8px] bg-white p-8 shadow-[-14px_18px_54px_0px_rgba(0,0,0,0.28)] space-y-6">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#234386] text-[#ffc400]">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <p className="eyebrow-label text-[#ed7328] !text-[10px]">Restricted Portal</p>
          <h1 className="font-display text-[42px] text-[#234386] leading-none mt-1">
            Admin Login
          </h1>
          <p className="text-xs text-black/60 mt-2">
            Sign in with your Lucky Chicken administrator credentials to manage products, orders,
            pricing, and delivery zones.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#234386] mb-1">
              Administrator Email *
            </label>
            <input
              required
              type="email"
              autoComplete="username"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="editorial-input"
              placeholder="admin@luckychicken.in"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#234386] mb-1">Password *</label>
            <input
              required
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="editorial-input"
              placeholder="Enter admin password"
            />
          </div>

          <Button type="submit" className="w-full" size="md" disabled={loading}>
            <Lock className="h-4 w-4" />
            {loading ? 'Verifying...' : 'Sign In to Admin Console'}
          </Button>
        </form>

        <div className="pt-4 border-t border-black/10 flex items-center justify-between text-xs">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[#234386] hover:text-[#ed7328] font-medium"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Storefront
          </Link>
          <Link to="/auth" className="text-black/55 hover:text-[#234386]">
            Customer Login →
          </Link>
        </div>
      </div>
    </div>
  );
}

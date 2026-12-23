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
    <div className="min-h-screen bg-[#111827] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-[24px] bg-white p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#DC0000] text-white shadow-md">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <p className="eyebrow-label text-[#DC0000] !text-[10px]">Restricted Super Panel</p>
          <h1 className="font-display text-[30px] sm:text-[36px] text-[#1f2937] leading-tight mt-1">
            Super Admin Login
          </h1>
          <p className="text-xs text-gray-500 mt-1.5">
            Sign in to manage Parent Website, Chicken Corner Live Feed, Orders, Inventory, and CRM.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#1f2937] mb-1">
              Super Admin Email *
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
            <label className="block text-xs font-bold text-[#1f2937] mb-1">Password *</label>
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

          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            <Lock className="h-4 w-4" />
            {loading ? 'Verifying...' : 'Sign In to Super Panel'}
          </Button>
        </form>

        <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-xs">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-gray-600 hover:text-[#DC0000] font-semibold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Parent Website
          </Link>
          <Link to="/corner/login" className="text-[#DC0000] hover:underline font-bold">
            Chicken Corner CRM →
          </Link>
        </div>
      </div>
    </div>
  );
}

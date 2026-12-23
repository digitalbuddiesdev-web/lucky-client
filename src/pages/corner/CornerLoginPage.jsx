import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Store, Lock, Mail, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';

export function CornerLoginPage() {
  const navigate = useNavigate();
  const { cornerLogin } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState('corner@luckychicken.in');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await cornerLogin(email, password);
      showToast('Signed in to Chicken Corner Approval Dashboard.');
      navigate('/corner');
    } catch (err) {
      showToast(err.message || 'Invalid Chicken Corner credentials.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF0EA] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-[24px] bg-white border border-[#f5d8cc] p-7 sm:p-9 shadow-[0_14px_38px_rgba(220,0,0,0.09)] space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#DC0000] text-white shadow-md">
            <Store className="h-7 w-7" />
          </div>
          <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#DC0000]">
            Shop Counter Portal
          </p>
          <h1 className="font-display text-[28px] text-[#1f2937] leading-tight">
            Chicken Corner Dashboard
          </h1>
          <p className="text-xs text-gray-500">
            Verify live bird weight, approve incoming orders within 2 minutes, and manage preparation.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#1f2937] mb-1.5">
              Corner Staff Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="editorial-input pl-10"
                placeholder="corner@luckychicken.in"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1f2937] mb-1.5">Password</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="editorial-input pl-10"
                placeholder="Enter password"
              />
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Open Chicken Corner'}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
          <Link to="/" className="hover:text-[#DC0000] font-semibold">
            ← Parent Website
          </Link>
          <Link to="/admin/login" className="hover:text-[#DC0000] font-semibold">
            Super Admin →
          </Link>
        </div>
      </div>
    </div>
  );
}

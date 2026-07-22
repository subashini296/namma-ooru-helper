import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Wrench, Mail, Lock, AlertCircle, ShieldCheck } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      const res = await api.post('/auth/login', { email, password });
      login(res.data.token, res.data.user);

      // Redirect based on role
      const userRole = res.data.user.role;
      if (userRole === 'ADMIN') {
        navigate('/admin');
      } else if (userRole === 'PROVIDER') {
        navigate('/provider-dashboard');
      } else {
        navigate('/customer-dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (role: 'ADMIN' | 'CUSTOMER' | 'PROVIDER') => {
    if (role === 'ADMIN') {
      setEmail('admin@nammaooru.com');
      setPassword('admin123');
    } else if (role === 'PROVIDER') {
      setEmail('provider@nammaooru.com');
      setPassword('password123');
    } else {
      setEmail('customer@nammaooru.com');
      setPassword('password123');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-teal-600 to-emerald-500 text-white shadow-lg">
            <Wrench className="h-6 w-6" />
          </div>
        </div>
        <h2 className="mt-4 text-center text-3xl font-black text-slate-900">Sign in to Namma Ooru</h2>
        <p className="mt-1 text-center text-xs text-slate-500">Access your local services marketplace account</p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
          
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-2xl bg-rose-50 p-3.5 text-xs font-semibold text-rose-700 border border-rose-200">
              <AlertCircle className="h-4 w-4 text-rose-600 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 pl-10 text-sm text-slate-900 focus:bg-white focus:border-teal-600 focus:outline-none"
                />
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Password</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 pl-10 text-sm text-slate-900 focus:bg-white focus:border-teal-600 focus:outline-none"
                />
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-600 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-teal-500/25 hover:from-teal-700 hover:to-emerald-700 transition-all"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Quick Demo Login Credentials Buttons */}
          <div className="mt-6 border-t border-slate-100 pt-5">
            <span className="block text-center text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
              ⚡ Quick Demo One-Click Fill
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleDemoLogin('CUSTOMER')}
                className="rounded-xl border border-teal-200 bg-teal-50 py-2 text-[11px] font-bold text-teal-800 hover:bg-teal-100"
              >
                Customer
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin('PROVIDER')}
                className="rounded-xl border border-emerald-200 bg-emerald-50 py-2 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100"
              >
                Provider
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin('ADMIN')}
                className="rounded-xl border border-rose-200 bg-rose-50 py-2 text-[11px] font-bold text-rose-800 hover:bg-rose-100"
              >
                Admin
              </button>
            </div>
          </div>

          <div className="mt-6 text-center text-xs text-slate-500">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-teal-600 hover:text-teal-700">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Wallet, ArrowRight, Shield, Zap, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('demo@spendwise.com');
  const [password, setPassword] = useState('password123');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
      showToast('Welcome back to SpendWise!', 'success');
      navigate('/');
    } catch (err: any) {
      showToast(err.message || 'Login failed. Please check your credentials.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setEmail('demo@spendwise.com');
    setPassword('password123');
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left Form Section */}
        <div className="p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <Wallet className="w-6 h-6 text-slate-950 font-bold" />
              </div>
              <span className="text-2xl font-extrabold text-white tracking-tight font-outfit">
                Spend<span className="text-emerald-400">Wise</span>
              </span>
            </div>

            <h2 className="text-2xl font-bold text-white font-outfit tracking-tight">Sign In</h2>
            <p className="text-xs text-slate-400 mt-1">Access your personal finance dashboard</p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all"
              >
                Sign In to Account <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-4 pt-4 border-t border-slate-800 text-center">
              <button
                onClick={fillDemo}
                className="text-xs text-emerald-400 hover:underline font-semibold flex items-center justify-center gap-1 mx-auto"
              >
                <Sparkles className="w-3.5 h-3.5" /> Fill Demo Credentials (demo@spendwise.com)
              </button>
            </div>
          </div>

          <div className="mt-8 text-center text-xs text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="text-emerald-400 font-bold hover:underline">
              Create One
            </Link>
          </div>
        </div>

        {/* Right Feature Panel */}
        <div className="hidden md:flex bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 p-10 flex-col justify-between border-l border-slate-800 relative overflow-hidden">
          <div className="space-y-6 relative z-10">
            <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase tracking-widest">
              Fintech Platform
            </span>
            <h3 className="text-3xl font-extrabold text-white font-outfit leading-tight">
              Master Your Money with Precision
            </h3>
            <div className="space-y-3 text-xs text-slate-300">
              <p className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-400" /> Relational SQL ledger with foreign keys & transactions
              </p>
              <p className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-emerald-400" /> Interactive charts, location map & budget progress alerts
              </p>
              <p className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" /> Smart spending insights & PDF statement generator
              </p>
            </div>
          </div>

          <div className="relative z-10 text-[11px] text-slate-500">
            SpendWise © 2026. All financial rights reserved.
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Wallet, ArrowRight, Shield, BarChart3, Target, Sparkles } from 'lucide-react';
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
    <div className="min-h-screen bg-[#07090e] app-mesh-bg flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl bg-[#0e131d]/95 border border-white/[0.08] rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left Form Section */}
        <div className="p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/25">
                <Wallet className="w-5 h-5 text-slate-950" />
              </div>
              <span className="text-2xl font-extrabold text-white tracking-tight font-outfit">
                Spend<span className="text-emerald-400">Wise</span>
              </span>
            </div>

            <h2 className="text-2xl font-bold text-white font-outfit tracking-tight">Welcome back</h2>
            <p className="text-xs text-slate-400 mt-1">Sign in to open your financial workspace</p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                Sign In <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-4 pt-4 border-t border-white/[0.06] text-center">
              <button
                type="button"
                onClick={fillDemo}
                className="text-xs text-emerald-400 hover:underline font-semibold flex items-center justify-center gap-1.5 mx-auto"
              >
                <Sparkles className="w-3.5 h-3.5" /> Use Demo Account (demo@spendwise.com)
              </button>
            </div>
          </div>

          <div className="mt-8 text-center text-xs text-slate-400">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="text-emerald-400 font-bold hover:underline">
              Create One
            </Link>
          </div>
        </div>

        {/* Right Showcase Panel */}
        <div className="hidden md:flex bg-gradient-to-br from-[#0e131d] via-[#0c1d1a] to-[#090d16] p-10 flex-col justify-between border-l border-white/[0.06] relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />

          <div className="space-y-6 relative z-10">
            <span className="inline-block px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase tracking-widest">
              Modern Cashflow OS
            </span>
            <h3 className="text-3xl font-extrabold text-white font-outfit leading-tight">
              Clarity over every rupee, budget & bill.
            </h3>
            <div className="space-y-3.5 text-xs text-slate-300">
              <p className="flex items-center gap-2.5">
                <BarChart3 className="w-4 h-4 text-emerald-400 shrink-0" /> Interactive cashflow bento dashboard & PDF statements
              </p>
              <p className="flex items-center gap-2.5">
                <Target className="w-4 h-4 text-emerald-400 shrink-0" /> Real-time category budget guardrails & daily safe-spend
              </p>
              <p className="flex items-center gap-2.5">
                <Shield className="w-4 h-4 text-emerald-400 shrink-0" /> Automated subscription tracking & smart insights
              </p>
            </div>
          </div>

          <div className="relative z-10 p-4 rounded-2xl bg-white/[0.04] border border-white/[0.07] space-y-2">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Monthly Savings Target</span>
              <span className="text-emerald-400 font-bold">On Track · 34%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
              <div className="h-full w-2/3 bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

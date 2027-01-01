import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Landmark, User, Mail, Lock, ArrowRight, ShieldCheck, Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim()) {
      setError('Full name is required.');
      return;
    }
    if (!form.email.trim()) {
      setError('Email address is required.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await register({
        name: form.name,
        email: form.email,
        password: form.password,
      });

      if (!result.success) {
        setError(result.error);
        return;
      }

      navigate('/dashboard', { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0F172A]">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#0F172A] text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(139,92,246,0.28),_transparent_55%),radial-gradient(circle_at_bottom_right,_rgba(37,99,235,0.25),_transparent_50%)]" />

        <div className="relative flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#8B5CF6] flex items-center justify-center shadow-lg shadow-blue-600/30">
            <Landmark className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">FinFlow</h1>
            <p className="text-xs text-slate-400">Smart Finance Management System</p>
          </div>
        </div>

        <div className="relative max-w-md space-y-5">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
            Build smarter <span className="text-violet-400">money habits</span> from day one.
          </h2>
          <p className="text-slate-300 text-base leading-relaxed">
            Create your local profile to manage budgets, monitor monthly cash flow, export CSV reports, and keep multiple accounts completely separate.
          </p>
          <ul className="space-y-3 text-sm text-slate-300 pt-2">
            {[
              'Dynamic dashboard with real-time LocalStorage calculations',
              'Category-wise budgets with over-spending alerts',
              'Savings goal tracker with completion milestones',
              'Monthly & yearly analytics with CSV export',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#2563EB] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Your data stays private on this device in LocalStorage</span>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#8B5CF6] flex items-center justify-center">
              <Landmark className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#0F172A] dark:text-white leading-none">FinFlow</h1>
              <p className="text-xs text-slate-500">Smart Finance</p>
            </div>
          </div>

          <div className="card p-7 sm:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#0F172A] dark:text-white">
                Create account
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Start organizing your personal finances in seconds
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-sm text-[#DC2626] dark:text-red-400">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label-text">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    className="input-field pl-10"
                    placeholder="Faraz Akram"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="label-text">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    className="input-field pl-10"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="label-text">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    className="input-field pl-10"
                    placeholder="Minimum 6 characters"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="label-text">Confirm Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    className="input-field pl-10"
                    placeholder="Re-enter your password"
                    value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  />
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full py-3 mt-2">
                <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-[#2563EB] hover:text-blue-700 dark:text-blue-400"
              >
                Sign in
              </Link>
            </p>
          </div>

          <div className="mt-4 p-3.5 rounded-xl bg-blue-50/80 dark:bg-slate-800/70 border border-blue-100 dark:border-slate-700 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400">
            <Info className="w-4 h-4 text-[#2563EB] dark:text-blue-400 shrink-0 mt-0.5" />
            <span>
              Your account and financial records are securely stored in PostgreSQL via the Express REST API.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

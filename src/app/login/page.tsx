'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Invalid email or password');
        setLoading(false);
        return;
      }
      router.push('/admin');
      router.refresh();
    } catch {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 sm:p-6 relative overflow-hidden text-slate-800"
      style={{
        background:
          'radial-gradient(circle at 15% 15%, #1e3a8a 0%, #0f172a 55%, #020617 100%)',
      }}
    >
      {/* Decorative Animated Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-24 w-96 h-96 rounded-full bg-blue-500/25 blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-[28rem] h-[28rem] rounded-full bg-indigo-500/20 blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-cyan-400/10 blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-4xl bg-white/95 backdrop-blur-2xl rounded-3xl shadow-[0_30px_80px_-15px_rgba(0,0,0,0.65)] border border-white/40 overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left Brand Panel */}
        <div className="hidden md:flex flex-col justify-between p-10 bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-800 text-white relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-blue-400/20 blur-2xl"></div>
          <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-cyan-400/20 blur-2xl"></div>

          <div className="relative z-10 flex items-center gap-3.5">
            <div className="bg-white p-2 rounded-2xl shadow-lg">
              <img
                src="/images/logo.png"
                alt="Saurabh Kumar Logo"
                className="h-9 w-auto object-contain"
              />
            </div>
            <div>
              <h1 className="font-extrabold text-lg leading-tight">
                Saurabh Kumar
              </h1>
              <p className="text-xs text-blue-200 font-medium">
                Admin Control Center
              </p>
            </div>
          </div>

          <div className="relative z-10 my-8">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-semibold mb-4 text-cyan-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Secured with MongoDB &amp; HttpOnly Session
            </div>
            <h2 className="text-3xl font-extrabold leading-snug">
              Welcome back to your{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-300">
                Portfolio Studio
              </span>
            </h2>
            <p className="text-sm text-blue-100/85 mt-3 leading-relaxed">
              Manage projects, preview &amp; update your resume, track client
              enquiries, and customize your website settings in real time.
            </p>
          </div>

          <div className="relative z-10 flex items-center justify-between pt-6 border-t border-white/15">
            <div className="flex items-center gap-3">
              <img
                src="/images/saurabh_hero.png"
                alt="Saurabh Kumar"
                className="w-11 h-11 rounded-full object-cover border-2 border-cyan-300/60 shadow-md"
              />
              <div>
                <p className="text-sm font-bold">Saurabh Kumar</p>
                <p className="text-xs text-blue-200">Full Stack Developer</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-semibold text-blue-100">
              Super Admin
            </span>
          </div>
        </div>

        {/* Right Login Form */}
        <div className="p-6 sm:p-10 flex flex-col justify-center bg-white">
          <div className="md:hidden flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
            <div className="p-1.5 rounded-xl bg-slate-50 border border-slate-200">
              <img
                src="/images/logo.png"
                alt="Saurabh Kumar Logo"
                className="h-9 w-auto object-contain"
              />
            </div>
            <div>
              <h1 className="font-extrabold text-slate-900">Saurabh Kumar</h1>
              <p className="text-xs text-slate-500">Admin Panel</p>
            </div>
          </div>

          <div className="mb-7">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-[11px] font-bold uppercase tracking-wider mb-3">
              <i className="fa-solid fa-shield-halved text-[10px]"></i>
              Admin Sign In
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Sign In
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Enter your credentials to access your dashboard.
            </p>
          </div>

          {error && (
            <div className="mb-5 flex items-center gap-3 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm font-semibold text-rose-700">
              <i className="fa-solid fa-circle-exclamation text-rose-500"></i>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2"
              >
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400">
                  <i className="fa-solid fa-envelope text-sm"></i>
                </span>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  placeholder="admin@devsaurabh.com"
                  className="w-full rounded-2xl bg-slate-50/90 border border-slate-200 pl-11 pr-4 py-3.5 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2"
              >
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400">
                  <i className="fa-solid fa-lock text-sm"></i>
                </span>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full rounded-2xl bg-slate-50/90 border border-slate-200 pl-11 pr-12 py-3.5 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-blue-600 transition cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  <i
                    className={`fa-solid ${
                      showPassword ? 'fa-eye-slash' : 'fa-eye'
                    }`}
                  ></i>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-gradient-to-r from-blue-600 via-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-60 text-white font-bold py-3.5 px-4 shadow-xl shadow-blue-600/25 transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                {loading ? 'Signing In...' : 'Sign In to Dashboard'}
              </span>
              <i className="fa-solid fa-arrow-right text-sm"></i>
            </button>
          </form>

          <div className="mt-7 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <Link
              href="/"
              className="hover:text-blue-600 font-semibold transition inline-flex items-center gap-1.5"
            >
              <i className="fa-solid fa-arrow-left"></i> Back to Portfolio
            </Link>
            <span className="text-[11px] text-slate-400">
              admin@devsaurabh.com / admin123
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

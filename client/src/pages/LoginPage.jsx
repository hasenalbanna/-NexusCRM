import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, CheckCircle2 } from 'lucide-react';
import { login } from '../api/client';
import { useAuthStore } from '../store/authStore';

const features = [
  'Track leads through every pipeline stage',
  'Real-time dashboard with deal analytics',
  'Team collaboration with notes & activity',
  'Smart lead scoring & prioritization',
];

export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: 'admin@example.com', password: 'password123' });
  const [error, setError] = useState('');

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: (res) => {
      setAuth(res.data.token, res.data.user);
      navigate('/dashboard');
    },
    onError: (err) => {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    loginMutation.mutate(formData);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] flex">
      {/* Left — value prop */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-center p-16 bg-black relative overflow-hidden">
        {/* Subtle grid */}
        <div className="absolute inset-0 opacity-[0.04]" style={{
          backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }} />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-600 opacity-10 rounded-full blur-3xl translate-x-32 translate-y-32" />

        <div className="relative z-10">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-16">
            <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center">
              <span className="text-black font-bold text-sm tracking-tight">N</span>
            </div>
            <span className="text-white font-semibold text-lg tracking-tight">NexusCRM</span>
          </div>

          <h1 className="text-5xl font-bold text-white leading-[1.1] mb-5 tracking-tight">
            The CRM built<br />
            <span className="text-blue-400">for closers.</span>
          </h1>
          <p className="text-gray-400 text-lg leading-relaxed mb-12 max-w-sm">
            Manage every lead from first touch to signed contract — in one place.
          </p>

          <ul className="space-y-4">
            {features.map((f, i) => (
              <li key={i} className="flex items-center gap-3">
                <CheckCircle2 size={16} className="text-blue-400 flex-shrink-0" />
                <span className="text-gray-300 text-sm">{f}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right — login form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm animate-fade-in">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-10 lg:hidden">
            <div className="w-8 h-8 bg-black rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-xs">N</span>
            </div>
            <span className="font-semibold text-gray-900 text-lg">NexusCRM</span>
          </div>

          <h2 className="text-3xl font-bold text-gray-900 tracking-tight mb-2">Sign in</h2>
          <p className="text-gray-500 text-sm mb-8">Enter your credentials to access the CRM</p>

          {/* Demo hint */}
          <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-2xl">
            <p className="text-xs font-semibold text-blue-700 mb-2 uppercase tracking-wider">Demo Account</p>
            <p className="text-sm text-blue-800 font-medium">admin@example.com</p>
            <p className="text-sm text-blue-600">password123</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="input-label">Email</label>
              <input
                id="email"
                type="email"
                className="input-field"
                placeholder="you@company.com"
                value={formData.email}
                onChange={(e) => setFormData(p => ({ ...p, email: e.target.value }))}
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label className="input-label">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className="input-field pr-10"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData(p => ({ ...p, password: e.target.value }))}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-xl">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <button
              id="login-submit"
              type="submit"
              disabled={loginMutation.isPending}
              className="btn-primary w-full justify-center py-3 mt-2"
            >
              {loginMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>Sign in <ArrowRight size={15} /></>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

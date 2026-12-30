import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import SeoHead from '../../components/seo/SeoHead';
import { authService } from '../../services/authService';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authService.login({ email, password });
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SeoHead title="Admin Login | EAGLE CABS" robots="noindex, nofollow" />
      <div
        className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#09192D] via-[#0F2744] to-[#1B4978] px-4 py-12"
        style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
      >
        <div className="w-full max-w-md rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#C8962E] bg-white p-8 shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
          <div className="flex justify-center">
            <BrandLogo variant="dark" to="/" />
          </div>

          <div className="mt-6 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#EDF3FA] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#1B4978]">
              <ShieldCheck className="h-3.5 w-3.5" /> Secure Admin Access
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0F2744]">
              Admin Control Panel
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Sign in with your registered admin account to manage the platform.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B4978]" />
                <input
                  type="email"
                  placeholder="admin@eaglecabs.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B4978]" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-10 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((p) => !p)}
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-[10px] border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] py-3 text-xs font-bold text-white shadow-[0_8px_20px_rgba(15,39,68,0.28)] transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
            >
              {loading ? 'Signing In...' : 'Sign In to Dashboard'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-4 text-center">
            <Link to="/" className="text-xs font-semibold text-[#1B4978] hover:underline">
              ← Back to Public Website
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

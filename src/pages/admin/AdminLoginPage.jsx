import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, ArrowRight } from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import SeoHead from '../../components/seo/SeoHead';
import { authService } from '../../services/authService';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@eaglecabs.in');
  const [password, setPassword] = useState('Eagle@2026');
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
      setError(err?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SeoHead title="Admin Login | EAGLE CABS" robots="noindex, nofollow" />
      <div className="flex min-h-screen items-center justify-center bg-[#0F2744] px-4 py-12">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-elevated">
          <div className="flex justify-center">
            <BrandLogo variant="dark" to="/" />
          </div>
          <h1 className="mt-6 text-center font-display text-2xl font-extrabold text-[#0F2744]">
            Admin Control Panel
          </h1>
          <p className="mt-1 text-center text-xs text-slate-500">
            Sign in to manage bookings, fleet, tour packages, logo & SEO.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Admin Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-10"
                  required
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-10"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-gold w-full justify-center font-bold">
              {loading ? 'Signing In...' : 'Sign In to Dashboard'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-5 rounded-xl bg-slate-50 p-3 text-center text-[11px] text-slate-500">
            Mock Credentials: <strong>admin@eaglecabs.in</strong> / <strong>Eagle@2026</strong>
          </div>
          <div className="mt-4 text-center">
            <Link to="/" className="text-xs font-semibold text-[#0F2744] hover:underline">
              ← Back to Public Website
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

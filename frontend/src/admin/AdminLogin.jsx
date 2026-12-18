import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getCurrentAdmin,
  getStoredToken,
  loginAdmin,
  logoutAdmin,
} from '../services/adminService';
import goldRule from '../assets/figma/gold-rule.svg';

function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;

    let active = true;
    getCurrentAdmin()
      .then(() => {
        if (active) navigate('/admin/dashboard', { replace: true });
      })
      .catch(() => {
        logoutAdmin();
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await loginAdmin({ email: trimmedEmail, password });
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to sign in. Please verify your credentials and that the backend is running.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-md overflow-hidden rounded-[5px] border border-[#e6d7c8] bg-[#fffdf8] shadow-sm">
      <div className="border-b border-[#37242a] bg-[#210c13] px-7 py-6">
        <div className="flex items-center gap-[8px]">
          <img src={goldRule} alt="" className="h-[2px] w-[22px]" />
          <span className="text-[10px] font-semibold tracking-[2px] text-[#c6a15b]">
            JYOTIR VEDA · ADMIN
          </span>
        </div>
        <h1 className="font-serif-display mt-2 text-[36px] font-medium leading-[38px] text-[#fffaf3]">
          Admin Sign In
        </h1>
        <p className="mt-1 text-[13px] leading-[19px] text-[#e5d3cd]">
          Sign in to view and manage consultation enquiries.
        </p>
      </div>

      <div className="p-7">
        {error && (
          <div
            role="alert"
            className="mb-4 rounded-[3px] border border-rose-300 bg-rose-50 p-3 text-[13px] font-medium text-rose-900"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="flex flex-col gap-[6px]">
            <label
              htmlFor="admin-email"
              className="text-[12px] font-semibold leading-[15px] text-[#251418]"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="w-full rounded-[3px] border border-[#ded0c2] bg-white px-[12px] py-[10px] text-[13px] text-[#251418] placeholder:text-[#695b59] focus:border-[#5a0b1d] focus:outline-none"
              required
            />
          </div>

          <div className="flex flex-col gap-[6px]">
            <label
              htmlFor="admin-password"
              className="text-[12px] font-semibold leading-[15px] text-[#251418]"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-[3px] border border-[#ded0c2] bg-white px-[12px] py-[10px] text-[13px] text-[#251418] placeholder:text-[#695b59] focus:border-[#5a0b1d] focus:outline-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[3px] bg-[#5a0b1d] px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#430c19] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>{isSubmitting ? 'Signing in...' : 'Sign In'}</span>
            <span className="text-[#e8c58a]" aria-hidden="true">
              ↗
            </span>
          </button>
        </form>


      </div>
    </section>
  );
}

export default AdminLogin;

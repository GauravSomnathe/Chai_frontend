import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await api.adminLogin({ email: email.trim(), password });
      setAuth(data.token, data.user);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0d0806] px-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-cream/10 bg-white/[0.02] p-8"
      >
        <p className="text-xs uppercase tracking-[0.3em] text-saffron">Admin Portal</p>
        <h1 className="mt-2 font-display text-3xl text-cream">Sign In</h1>

        {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

        <div className="mt-6 space-y-4">
          <input
            required
            type="email"
            placeholder="Admin Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-cream/15 bg-white/[0.03] px-4 py-3 text-sm text-cream outline-none focus:border-saffron"
          />
          <input
            required
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-cream/15 bg-white/[0.03] px-4 py-3 text-sm text-cream outline-none focus:border-saffron"
          />
        </div>

        <button
          type="submit"
          className="mt-6 w-full rounded-full bg-saffron py-3 text-xs font-semibold uppercase tracking-widest text-espresso transition hover:bg-cream"
        >
          Sign In
        </button>
      </form>
    </div>
  );
}

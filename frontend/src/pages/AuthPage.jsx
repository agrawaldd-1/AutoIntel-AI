import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';

export default function AuthPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { saveSession } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = isRegister
        ? await authApi.register(form)
        : await authApi.login({ email: form.email, password: form.password });
      saveSession(data.token, data.user);
      navigate('/valuation');
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto rounded-2xl border border-slate-800 bg-slate-900/70 p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">{isRegister ? 'Create Account' : 'Sign In'}</h1>
        <p className="text-xs text-slate-400 mt-1">Save your car valuations and recommendation searches to MongoDB Atlas.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {isRegister && (
          <div>
            <label className="block text-xs text-slate-400 mb-1">Full Name</label>
            <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white" />
          </div>
        )}
        <div>
          <label className="block text-xs text-slate-400 mb-1">Email</label>
          <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white" />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Password</label>
          <input type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white" />
        </div>

        {error && <p className="text-xs text-rose-400">{error}</p>}

        <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition">
          {loading ? 'Please wait...' : isRegister ? 'Register' : 'Sign In'}
        </button>
      </form>

      <button onClick={() => setIsRegister(!isRegister)} className="text-xs text-blue-400 hover:underline">
        {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Register"}
      </button>
    </div>
  );
}

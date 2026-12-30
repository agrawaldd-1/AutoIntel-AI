import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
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
    <div className="max-w-md mx-auto surface-card p-8 space-y-6 my-6">
      <div className="space-y-1.5">
        <div className="w-10 h-10 rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-400 flex items-center justify-center mb-3">
          <Lock className="w-5 h-5" />
        </div>
        <h1 className="text-2xl font-bold text-white">{isRegister ? 'Create Account' : 'Sign In'}</h1>
        <p className="text-xs text-slate-400">
          Authenticate with JWT to persist your valuation estimates and recommendation searches in MongoDB Atlas.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {isRegister && (
          <div>
            <label htmlFor="auth-name" className="block text-xs text-slate-400 mb-1">Full Name</label>
            <input
              id="auth-name"
              type="text"
              required
              minLength={2}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="surface-input"
            />
          </div>
        )}
        <div>
          <label htmlFor="auth-email" className="block text-xs text-slate-400 mb-1">Email Address</label>
          <input
            id="auth-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="surface-input"
          />
        </div>
        <div>
          <label htmlFor="auth-password" className="block text-xs text-slate-400 mb-1">Password</label>
          <input
            id="auth-password"
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="surface-input"
          />
        </div>

        {error && (
          <div role="alert" className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg p-3">
            {error}
          </div>
        )}

        <button type="submit" disabled={loading} className="w-full btn-primary">
          {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
        </button>
      </form>

      <div className="pt-2 border-t border-slate-800 text-center">
        <button
          type="button"
          onClick={() => {
            setIsRegister(!isRegister);
            setError('');
          }}
          className="text-xs text-blue-400 hover:underline"
        >
          {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Create one"}
        </button>
      </div>
    </div>
  );
}

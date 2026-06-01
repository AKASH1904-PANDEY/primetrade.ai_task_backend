import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'radial-gradient(ellipse at 20% 50%, rgba(124,109,255,0.08) 0%, transparent 60%), var(--bg)',
      padding: 24,
    }}>
      {/* Decorative background */}
      <div style={{
        position: 'fixed', top: '10%', right: '10%', width: 300, height: 300,
        background: 'radial-gradient(circle, rgba(124,109,255,0.06) 0%, transparent 70%)',
        borderRadius: '50%', pointerEvents: 'none',
      }} />

      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* Brand */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 800, letterSpacing: '-0.02em',
          }}>
            <span style={{ color: 'var(--accent)' }}>Task</span>Flow
          </div>
          <p style={{ color: 'var(--text-muted)', marginTop: 8, fontSize: 15 }}>
            Sign in to your workspace
          </p>
        </div>

        <div className="card" style={{ border: '1px solid var(--border)' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {error && (
              <div className="alert alert-error">
                <span>⚠</span> {error}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Email address</label>
              <input
                className="form-input"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                className="form-input"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>

            <button className="btn btn-primary btn-block" type="submit" disabled={loading} style={{ marginTop: 4 }}>
              {loading ? <><span className="spinner" /> Signing in…</> : 'Sign in →'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 20, color: 'var(--text-muted)', fontSize: 14 }}>
            No account?{' '}
            <Link to="/register" style={{ color: 'var(--accent-light)', textDecoration: 'none', fontWeight: 500 }}>
              Create one
            </Link>
          </div>
        </div>

        {/* Demo hint */}
        <div style={{
          marginTop: 16, padding: '12px 16px', background: 'rgba(124,109,255,0.05)',
          border: '1px solid rgba(124,109,255,0.15)', borderRadius: 'var(--radius-sm)',
          fontSize: 12, color: 'var(--text-muted)',
        }}>
          <strong style={{ color: 'var(--accent-light)' }}>Demo:</strong> Register an account to get started.
          Password must contain uppercase, lowercase, and a number.
        </div>
      </div>
    </div>
  );
}

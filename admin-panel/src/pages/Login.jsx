import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.brandMark}>B</div>
        <h1 style={styles.title}>Dispatch Console</h1>
        <p style={styles.subtitle}>Sign in to manage orders and products.</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
              placeholder="admin@example.com"
              required
            />
          </label>

          <label style={styles.label}>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
              placeholder="••••••••"
              required
            />
          </label>

          {error && <div style={styles.error}>{error}</div>}

          <button type="submit" style={styles.submitBtn} disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--ink)',
    backgroundImage:
      'radial-gradient(circle at 20% 20%, rgba(200,116,42,0.12), transparent 45%)',
  },
  card: {
    width: 380,
    background: 'var(--surface-raised)',
    borderRadius: 8,
    padding: '40px 36px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.35)',
  },
brandMark: {
    width: 40,
    height: 40,
    borderRadius: 'var(--radius-sm)',
    background: 'linear-gradient(180deg, #D88E4A 0%, #9C5A1E 100%)',
    boxShadow: '0 3px 8px rgba(0,0,0,0.3)',
    color: '#0D1015',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'var(--font-display)',
    fontWeight: 800,
    fontSize: 18,
    marginBottom: 20,
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: 22,
    fontWeight: 700,
    margin: '0 0 6px',
    color: 'var(--text-primary)',
  },
  subtitle: {
    fontSize: 13.5,
    color: 'var(--text-secondary)',
    margin: '0 0 28px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  label: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    fontSize: 12.5,
    fontWeight: 600,
    color: 'var(--text-secondary)',
  },
  input: {
    padding: '10px 12px',
    border: '1px solid var(--line-strong)',
    borderRadius: 'var(--radius-sm)',
    fontSize: 14,
    color: 'var(--text-primary)',
    background: '#fff',
  },
  error: {
    fontSize: 13,
    color: 'var(--red)',
    background: 'var(--red-soft)',
    padding: '8px 12px',
    borderRadius: 'var(--radius-sm)',
  },
  submitBtn: {
    marginTop: 4,
    padding: '11px 16px',
    background: 'var(--ink)',
    color: '#fff',
    border: 'none',
    borderRadius: 'var(--radius-sm)',
    fontSize: 14,
    fontWeight: 600,
  },
};

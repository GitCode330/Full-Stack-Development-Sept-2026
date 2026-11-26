import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <h1>Login</h1>
      <form onSubmit={handleSubmit} style={styles.form}>
        <label>Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                 required autoFocus style={styles.input} />
        </label>
        <label>Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                 required style={styles.input} />
        </label>
        {error && <div style={styles.error}>{error}</div>}
        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
      <p>No account? <Link to="/register">Register here</Link></p>
      <p style={styles.hint}>Test: guest@hotel.test / Guest123!</p>
    </div>
  );
}

const styles = {
  page: { maxWidth: 400, margin: '40px auto', padding: 20 },
  form: { display: 'flex', flexDirection: 'column', gap: 12 },
  input: { padding: 8, fontSize: 14, width: '100%', marginTop: 4 },
  button: { padding: 10, background: '#0a2540', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' },
  error: { color: '#c00', background: '#fee', padding: 8, borderRadius: 4 },
  hint: { color: '#888', fontSize: 12, marginTop: 8 },
};
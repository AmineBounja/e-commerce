import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submitCredentials = async (targetEmail, targetPassword) => {
    setError('');
    setLoading(true);
    try {
      const loggedUser = await login(targetEmail, targetPassword);
      navigate(loggedUser.role === 'ADMIN' ? '/admin' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Identifiants invalides');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitCredentials(email, password);
  };

  return (
    <div className="auth-wrapper">
      <div className="card auth-card">
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div
            className="brand-mark"
            style={{ width: 46, height: 46, margin: '0 auto 0.75rem', borderRadius: 12 }}
          >
            <Lock size={20} />
          </div>
          <h2 style={{ fontSize: '1.45rem' }}>Connexion à votre compte</h2>
          <p style={{ margin: '0.35rem 0 0', fontSize: '0.88rem', color: 'var(--ink-subtle)' }}>
            Authentification sécurisée via JSON Web Token (JWT)
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Adresse email</label>
            <input
              type="email"
              className="input"
              required
              placeholder="vous@exemple.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Mot de passe</label>
            <input
              type="password"
              className="input"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <div
          style={{
            marginTop: '1.25rem',
            paddingTop: '1rem',
            borderTop: '1px solid var(--border)',
          }}
        >
          <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-subtle)', marginBottom: '0.6rem' }}>
            Accès rapide démo :
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={loading}
              onClick={() => submitCredentials('client@shop.com', 'Client@2026')}
            >
              Client Démo
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={loading}
              onClick={() => submitCredentials('admin@shop.com', 'Admin@2026')}
            >
              Admin Démo
            </button>
          </div>
        </div>

        <p style={{ textAlign: 'center', fontSize: '0.86rem', color: 'var(--ink-muted)', marginTop: '1.25rem', marginBottom: 0 }}>
          Pas encore de compte ?{' '}
          <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 600 }}>
            Créer un compte
          </Link>
        </p>
      </div>
    </div>
  );
}

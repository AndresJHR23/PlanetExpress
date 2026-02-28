import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authApi } from '../api/client';
import './Login.css';

export default function Login() {
  const { user, login, loading } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState('');

  if (loading) return <div className="page-loading">Cargando...</div>;
  if (user) return <Navigate to={user.role === 'customer' ? '/mis-envios' : '/'} replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) {
        await authApi.register({ email, full_name: fullName, password });
        await login(email, password);
      } else {
        await login(email, password);
      }
      const u = JSON.parse(localStorage.getItem('user')!);
      addToast('success', isRegister ? 'Cuenta creada. Bienvenido.' : 'Sesión iniciada');
      navigate(u.role === 'customer' ? '/mis-envios' : '/');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al iniciar sesión';
      setError(msg);
      addToast('error', msg);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Planet Express</h1>
        <p className="tagline">Good news everyone — we have a delivery!</p>
        <form onSubmit={handleSubmit}>
          {isRegister && (
            <input
              type="text"
              placeholder="Nombre completo"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <p className="error">{error}</p>}
          <button type="submit">{isRegister ? 'Registrarse' : 'Iniciar sesión'}</button>
        </form>
        <button type="button" className="toggle-mode" onClick={() => { setIsRegister(!isRegister); setError(''); }}>
          {isRegister ? '¿Ya tienes cuenta? Iniciar sesión' : 'Crear cuenta (cliente)'}
        </button>
      </div>
    </div>
  );
}

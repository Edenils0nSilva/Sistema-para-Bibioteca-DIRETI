import React, { useState } from 'react';
// Passo 1: Importar o 'Link' do react-router-dom
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './styles.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  // 'navigate' pode ser removido se não for usado em mais nenhum lugar, mas não há problema em mantê-lo.
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const loginData = await login(email, password); // Captura o retorno

      // Verifica se precisa trocar senha
      if (loginData.must_change_password) {
        navigate('/change-password');
      } else {
        navigate('/dashboard');
      }
    } catch (error) {
      console.error("ERRO CAPTURADO PELO COMPONENTE DE LOGIN:", error);
      const errorMessage = error.response?.data?.error || 'Email ou senha inválidos.';
      setError(errorMessage);
    }
  };

  return (
    // Usa as classes de estilo consistentes com as outras páginas de formulário
    <div className="form-page-container">
      <div className="form-card">
        <form onSubmit={handleSubmit}>
          <h2>Login - Biblioteca</h2>

          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label htmlFor="email">E-mail</label>
            <input
              type="email"
              id="email"
              placeholder="seuemail@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Senha</label>
            <input
              type="password"
              id="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-primary">Entrar</button>

          <Link
            to="/forgot-password"
            className="back-link"
            onClick={() => console.log('[LOGIN] Clique no link para /forgot-password foi registrado!')}
          >
            Esqueceu a senha?
          </Link>
        </form>
      </div>
    </div>
  );
}
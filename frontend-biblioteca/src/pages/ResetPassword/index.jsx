import { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import './styles.css';

function ResetPassword() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const token = searchParams.get('reset_password_token');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (password !== passwordConfirmation) {
            setError('As senhas não coincidem!');
            return;
        }

        if (password.length < 6) {
            setError('A senha deve ter no mínimo 6 caracteres!');
            return;
        }

        setLoading(true);

        try {
            await api.put('/librarians/password', {
                librarian: {
                    reset_password_token: token,
                    password: password,
                    password_confirmation: passwordConfirmation
                }
            });

            alert('Senha alterada com sucesso!');
            navigate('/login');
        } catch (error) {
            console.error(error);
            setError('Erro ao alterar senha. O link pode ter expirado.');
        } finally {
            setLoading(false);
        }
    };

    if (!token) {
        return (
            <div className="reset-password-container">
                <div className="reset-password-form">
                    <h2>Link Inválido</h2>
                    <p>O token de recuperação não foi encontrado.</p>
                    <Link to="/login">Voltar para o Login</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="reset-password-container">
            <form className="reset-password-form" onSubmit={handleSubmit}>
                <h2>Redefinir Senha</h2>
                <p>Digite sua nova senha abaixo</p>

                {error && <div className="error">{error}</div>}

                <div className="form-group">
                    <label htmlFor="password">Nova Senha:</label>
                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                        placeholder="Digite sua nova senha"
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="passwordConfirmation">Confirme a Senha:</label>
                    <input
                        id="passwordConfirmation"
                        type="password"
                        value={passwordConfirmation}
                        onChange={(e) => setPasswordConfirmation(e.target.value)}
                        required
                        minLength={6}
                        placeholder="Confirme sua nova senha"
                    />
                </div>

                <button type="submit" disabled={loading}>
                    {loading ? 'Alterando...' : 'Alterar Senha'}
                </button>

                <Link to="/login">Voltar para o Login</Link>
            </form>
        </div>
    );
}

export default ResetPassword;
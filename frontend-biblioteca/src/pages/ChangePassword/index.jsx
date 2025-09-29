import { useState, useId } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import './styles.css';

function ChangePassword() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const uniqueId = useId(); // Gera ID único
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (newPassword !== passwordConfirmation) {
            setError('As senhas não coincidem!');
            return;
        }

        if (newPassword.length < 6) {
            setError('A nova senha deve ter no mínimo 6 caracteres!');
            return;
        }

        setLoading(true);

        try {
            await api.patch('/librarians/change_password', {
                current_password: currentPassword,
                new_password: newPassword,
                password_confirmation: passwordConfirmation
            });

            window.location.href = '/dashboard';

        } catch (error) {
            console.error(error);
            if (error.response?.status === 401) {
                setError('Senha atual incorreta!');
            } else {
                setError('Erro ao alterar senha. Tente novamente.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="change-password-container">
            <form className="change-password-form" onSubmit={handleSubmit}>
                <h2>Alterar Senha</h2>
                <p>Por segurança, você precisa alterar sua senha provisória antes de continuar.</p>

                {error && <div className="error">{error}</div>}

                <div className="form-group">
                    <label htmlFor={`current-${uniqueId}`}>Senha Atual (Provisória):</label>
                    <input
                        id={`current-${uniqueId}`}
                        name={`pwd-${Date.now()}-1`}
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required
                        placeholder="Digite sua senha provisória"
                        autoComplete="one-time-code"
                    />
                </div>

                <div className="form-group">
                    <label htmlFor={`new-${uniqueId}`}>Nova Senha:</label>
                    <input
                        id={`new-${uniqueId}`}
                        name={`pwd-${Date.now()}-2`}
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        minLength={6}
                        placeholder="Digite sua nova senha"
                        autoComplete="one-time-code"
                    />
                </div>

                <div className="form-group">
                    <label htmlFor={`confirm-${uniqueId}`}>Confirme a Nova Senha:</label>
                    <input
                        id={`confirm-${uniqueId}`}
                        name={`pwd-${Date.now()}-3`}
                        type="password"
                        value={passwordConfirmation}
                        onChange={(e) => setPasswordConfirmation(e.target.value)}
                        required
                        minLength={6}
                        placeholder="Confirme sua nova senha"
                        autoComplete="one-time-code"
                    />
                </div>

                <button type="submit" disabled={loading}>
                    {loading ? 'Alterando...' : 'Alterar Senha'}
                </button>
            </form>
        </div>
    );
}

export default ChangePassword;
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import './styles.css';

export default function ForgotPassword() {

    console.log('[DESTINO] O componente ForgotPassword COMEÇOU a ser renderizado!');
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // EM: src/pages/ForgotPassword/index.jsx

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        setLoading(true);

        try {
            // Confirme que os parâmetros estão aninhados sob 'librarian'
            await api.post('/librarians/password', {
                librarian: { email: email }
            });
            setMessage('Instruções de redefinição enviadas! Por favor, verifique seu e-mail.');
        } catch (err) {
            // Para fins de depuração, podemos ser mais explícitos
            console.error("Erro detalhado ao solicitar redefinição:", err.response);
            // O backend pode retornar erro se o email não existir, então podemos mostrar a mesma msg de sucesso
            // para não dar dicas a possíveis atacantes.
            setMessage('Se um e-mail correspondente for encontrado, as instruções foram enviadas.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="form-page-container">
            <div className="form-card">
                <h2>Recuperar Senha</h2>
                <p className="subtitle">Digite seu e-mail e enviaremos as instruções para você.</p>

                {/* Mostra o formulário apenas se nenhuma mensagem de sucesso foi exibida */}
                {!message && (
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="email">E-mail</label>
                            <input type="email" id="email" value={email}
                                onChange={(e) => setEmail(e.target.value)} required />
                        </div>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Enviando...' : 'Enviar Link de Recuperação'}
                        </button>
                    </form>
                )}

                {message && <p className="success-message">{message}</p>}
                {error && <p className="error-message">{error}</p>}

                <Link to="/login" className="back-link">Voltar para o Login</Link>
            </div>
        </div>
    );
}
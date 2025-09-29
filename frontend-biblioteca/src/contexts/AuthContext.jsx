import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext({});

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [mustChangePassword, setMustChangePassword] = useState(false); // NOVO

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            api.defaults.headers.Authorization = `Bearer ${token}`;
            loadUser();
        } else {
            setLoading(false);
        }
    }, []);

    const loadUser = async () => {
        try {
            const response = await api.get('/current_user');
            setUser(response.data);
            // Se o usuário precisar trocar senha, define a flag
            setMustChangePassword(response.data.must_change_password || false); // NOVO
        } catch (error) {
            console.error("Falha ao carregar usuário, limpando token:", error);
            localStorage.removeItem('token');
            api.defaults.headers.Authorization = null;
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        const response = await api.post('/librarians/sign_in', {
            librarian: { email, password }
        });

        const token = response.headers.authorization?.split(' ')[1];

        if (token) {
            localStorage.setItem('token', token);
            api.defaults.headers.Authorization = `Bearer ${token}`;

            await loadUser();

            // Retorna o flag para quem chamou o login
            return {
                ...response.data,
                must_change_password: response.data.must_change_password || false
            };
        } else {
            throw new Error("Login falhou: Token não recebido do servidor.");
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        api.defaults.headers.Authorization = null;
        setUser(null);
        setMustChangePassword(false); // NOVO
    };

    return (
        <AuthContext.Provider value={{
            user,
            login,
            logout,
            loading,
            mustChangePassword // NOVO - expõe a flag
        }}>
            {!loading && children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
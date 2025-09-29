import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:3000', // Seu backend Rails
});

api.interceptors.request.use(
    (config) => {
        // Vamos verificar se já temos o token nos cabeçalhos padrão
        const token = api.defaults.headers.Authorization;

        if (token && !config.headers.Authorization) {
            config.headers.Authorization = token;
        }

        // LOG DE DEPURAÇÃO: Mostra qual requisição está sendo feita e com qual token.
        console.log(
            `[AXIOS INTERCEPTOR] Enviando requisição para: ${config.url}`,
            `Com cabeçalho de Auth: ${config.headers.Authorization ? 'Sim' : 'Não'}`
        );
        // Para ver o token completo: console.log(config.headers.Authorization);

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Interceptor para lidar com erros
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
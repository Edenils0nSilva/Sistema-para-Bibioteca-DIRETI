// EM: src/App.jsx
// --- IMPORTS ---
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import React from 'react';
import { useAuth, AuthProvider } from './contexts/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Categories from './pages/Categories';
import Books from './pages/Books';
import Users from './pages/Users';
import Loans from './pages/Loans';
import Librarians from './pages/Librarians';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ChangePassword from './pages/ChangePassword'; // ADICIONAR ESTE IMPORT
import './App.css';

// --- COMPONENTES AUXILIARES ---
const RouteLogger = () => {
  const location = useLocation();
  React.useEffect(() => {
    console.log(`[ROTEADOR] A rota mudou para: ${location.pathname}`);
  }, [location]);
  return null;
};

// Componente atualizado que verifica must_change_password
function RedirectIfAuth() {
  const { user } = useAuth();

  if (!user) {
    return <Login />;
  }

  // Se o usuário está logado mas precisa trocar senha
  if (user.must_change_password) {
    return <Navigate to="/change-password" />;
  }

  // Senão, vai para o dashboard
  return <Navigate to="/dashboard" />;
}

// --- COMPONENTE PRINCIPAL ---
function App() {
  return (
    <BrowserRouter>
      <RouteLogger />
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<RedirectIfAuth />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Rota de troca obrigatória de senha - protegida mas não bloqueia */}
          <Route
            path="/change-password"
            element={
              <PrivateRoute requiresPasswordChange={true}>
                <ChangePassword />
              </PrivateRoute>
            }
          />

          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route index element={<Navigate to="/dashboard" />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="categories" element={<Categories />} />
            <Route path="books" element={<Books />} />
            <Route path="users" element={<Users />} />
            <Route path="loans" element={<Loans />} />
            <Route path="librarians" element={<Librarians />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
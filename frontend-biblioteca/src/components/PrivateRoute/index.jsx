import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function PrivateRoute({ children, requiresPasswordChange = false }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" />;
  }

  // Se a rota permite acesso mesmo com must_change_password (como a própria página de change-password)
  if (requiresPasswordChange) {
    return children;
  }

  // Se não permite e o usuário precisa trocar senha, redireciona
  if (user.must_change_password) {
    return <Navigate to="/change-password" />;
  }

  return children;
}
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './styles.css';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="layout">
      <nav className="sidebar">
        <h3>Biblioteca</h3>
        <ul>
          <li><Link to="/dashboard">Dashboard</Link></li>
          <li><Link to="/books">Livros</Link></li>
          <li><Link to="/categories">Categorias</Link></li>
          <li><Link to="/users">Usuários</Link></li>
          <li><Link to="/loans">Empréstimos</Link></li>
          <li><Link to="/librarians">Bibliotecários</Link></li>
        </ul>
        
        <div className="user-info">
          <p>{user?.name}</p>
          <button onClick={handleLogout}>Sair</button>
        </div>
      </nav>
      
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
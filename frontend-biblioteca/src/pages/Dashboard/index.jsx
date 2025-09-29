import { useState, useEffect } from 'react';
import api from '../../services/api';
import './styles.css';

export default function Dashboard() {
  const [stats, setStats] = useState({
    total_books: 0,
    available_books: 0,
    loaned_books: 0,
    total_users: 0,
    active_loans: 0,
    late_loans: 0
  });
  const [recentLoans, setRecentLoans] = useState([]);
  const [lateLoans, setLateLoans] = useState([]);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [statsRes, loansRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/loans?limit=5')
      ]);
      
      setStats(statsRes.data);
      setRecentLoans(loansRes.data.recent || []);
      setLateLoans(loansRes.data.late || []);
    } catch (error) {
      console.error('Erro ao carregar dashboard:', error);
    }
  };

  return (
    <div className="dashboard-container">
      <h2>Dashboard</h2>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total de Livros</h3>
          <p className="stat-number">{stats.total_books}</p>
        </div>
        
        <div className="stat-card">
          <h3>Livros Disponíveis</h3>
          <p className="stat-number">{stats.available_books}</p>
        </div>
        
        <div className="stat-card">
          <h3>Livros Emprestados</h3>
          <p className="stat-number">{stats.loaned_books}</p>
        </div>
        
        <div className="stat-card">
          <h3>Total de Usuários</h3>
          <p className="stat-number">{stats.total_users}</p>
        </div>
        
        <div className="stat-card">
          <h3>Empréstimos Ativos</h3>
          <p className="stat-number">{stats.active_loans}</p>
        </div>
        
        <div className="stat-card alert">
          <h3>Empréstimos em Atraso</h3>
          <p className="stat-number">{stats.late_loans}</p>
        </div>
      </div>
      
      {lateLoans.length > 0 && (
        <div className="late-loans-section">
          <h3>⚠️ Livros em Atraso</h3>
          <table>
            <thead>
              <tr>
                <th>Livro</th>
                <th>Usuário</th>
                <th>Dias em Atraso</th>
              </tr>
            </thead>
            <tbody>
              {lateLoans.map(loan => (
                <tr key={loan.id}>
                  <td>{loan.book?.title}</td>
                  <td>{loan.library_user?.name}</td>
                  <td>{loan.days_late} dias</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
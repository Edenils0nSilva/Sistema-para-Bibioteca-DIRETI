import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import './styles.css';

export default function Loans() {
  const [loans, setLoans] = useState([]);
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showNewLoan, setShowNewLoan] = useState(false);
  const [selectedBook, setSelectedBook] = useState('');
  const [selectedUser, setSelectedUser] = useState('');
  const [loanPassword, setLoanPassword] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => { loadInitialData(); }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [loansRes, booksRes, usersRes] = await Promise.all([
        api.get('/loans'),
        api.get('/books?book_status=0'), // Busca apenas livros com status 0 (Disponível)
        api.get('/users') // Rota corrigida de 'library_users' para 'users'
      ]);
      setLoans(loansRes.data);
      setBooks(booksRes.data);
      setUsers(usersRes.data);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
    } finally {
      setLoading(false);
    }
  };

  const resetFormAndCloseModal = () => {
    setSelectedBook('');
    setSelectedUser('');
    setLoanPassword('');
    setShowNewLoan(false);
  };

  const handleNewLoan = async (e) => {
    e.preventDefault();
    const dataToSubmit = {
      loan: { // Aninha os parâmetros como o controller Rails espera
        book_id: selectedBook,
        user_id: selectedUser,
        user_loan_password: loanPassword
      }
    };

    try {
      await api.post('/loans', dataToSubmit);
      alert('Empréstimo realizado com sucesso!');
      resetFormAndCloseModal();
      loadInitialData(); // Recarrega todos os dados
    } catch (error) {
      alert(error.response?.data?.error || 'Erro ao realizar empréstimo');
    }
  };

  const handleReturn = async (loanId) => {
    if (window.confirm('Confirmar devolução deste livro?')) {
      try {
        await api.patch(`/loans/${loanId}/return_loan`);
        alert('Devolução registrada!');
        loadInitialData();
      } catch (error) {
        alert('Erro ao registrar devolução');
      }
    }
  };

  const isLoanLate = (loan) => !loan.returned_on && new Date(loan.due_date) < new Date();

  const filteredLoans = loans.filter(loan => {
    if (filter === 'all') return true;
    if (filter === 'active') return !loan.returned_on;
    if (filter === 'returned') return !!loan.returned_on;
    if (filter === 'late') return isLoanLate(loan);
    return true;
  });

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  if (loading) return <h2>Carregando Empréstimos...</h2>

  return (
    <div className="loans-container">
      <div className="header">
        <h2>Gerenciar Empréstimos</h2>
        <button onClick={() => setShowNewLoan(true)}>Novo Empréstimo</button>
      </div>

      <div className="filters">
        <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>Todos</button>
        <button className={filter === 'active' ? 'active' : ''} onClick={() => setFilter('active')}>Ativos</button>
        <button className={filter === 'returned' ? 'active' : ''} onClick={() => setFilter('returned')}>Devolvidos</button>
        <button className={filter === 'late' ? 'active' : ''} onClick={() => setFilter('late')}>Em Atraso</button>
      </div>

      <table className="loans-table">
        <thead>
          <tr>
            <th>Livro</th><th>Usuário</th><th>Data Empréstimo</th>
            <th>Devolução Prevista</th><th>Data Devolução</th><th>Status</th><th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {filteredLoans.map(loan => {
            const isLate = isLoanLate(loan);
            return (
              <tr key={loan.id} className={isLate ? 'late' : ''}>
                <td>{loan.book?.title || 'Livro não encontrado'}</td>
                {/* O controller retorna 'user', não 'library_user' */}
                <td>{loan.user?.full_name || 'Usuário não encontrado'}</td>
                <td>{formatDate(loan.loan_date)}</td>
                <td>{formatDate(loan.due_date)}</td>
                <td>{formatDate(loan.returned_on)}</td>
                <td>
                  {loan.returned_on ?
                    (<span className="status returned">Devolvido</span>) :
                    isLate ?
                      (<span className="status late">Em Atraso</span>) :
                      (<span className="status active">Ativo</span>)}
                </td>
                <td className="action-buttons">
                  {!loan.returned_on && (
                    <button onClick={() => handleReturn(loan.id)}>Devolver</button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {showNewLoan && (
        <div className="modal">
          <div className="modal-content">
            <h3>Novo Empréstimo</h3>
            <form onSubmit={handleNewLoan}>
              <select value={selectedBook} onChange={(e) => setSelectedBook(e.target.value)} required>
                <option value="">Selecione um livro disponível</option>
                {books.map(book => (<option key={book.id} value={book.id}>{book.title}</option>))}
              </select>
              <select value={selectedUser} onChange={(e) => setSelectedUser(e.target.value)} required>
                <option value="">Selecione um usuário</option>
                {users.map(user => (<option key={user.id} value={user.id}>{user.full_name}</option>))}
              </select>
              <input type="password" placeholder="Senha de Empréstimo do Usuário"
                value={loanPassword} onChange={(e) => setLoanPassword(e.target.value)} required />
              <div className="info"><p>Prazo de devolução padrão: 15 dias.</p></div>
              <div className="modal-buttons">
                <button type="submit" className="primary">Confirmar Empréstimo</button>
                <button type="button" className="secondary" onClick={resetFormAndCloseModal}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
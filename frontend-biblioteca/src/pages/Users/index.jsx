import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import './styles.css';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ full_name: '', cpf: '', phone: '', email: '' });

  useEffect(() => { loadUsers(); }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      // ROTA CORRETA: a rota é '/users'
      const response = await api.get('/users');
      setUsers(response.data);
    } catch (error) {
      console.error("Erro ao carregar usuários:", error);
    } finally {
      setLoading(false);
    }
  };

  const resetFormAndCloseModal = () => {
    setFormData({ full_name: '', cpf: '', phone: '', email: '' });
    setShowModal(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const dataToSubmit = { user: formData }; // Aninha os dados para o Rails

    try {
      const response = await api.post('/users', dataToSubmit);
      // A senha de empréstimo agora vem na resposta
      alert(`Usuário criado! Senha de empréstimo: ${response.data.loan_password}`);
      resetFormAndCloseModal();
      loadUsers();
    } catch (error) {
      alert(error.response?.data?.errors?.join(', ') || 'Erro ao criar usuário');
    }
  };

  // Funções para formatar o CPF
  const formatCPF = (cpf = '') => {
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };
  const handleCPFChange = (e) => {
    const value = e.target.value.replace(/\D/g, ''); // Remove tudo que não for dígito
    setFormData({ ...formData, cpf: value });
  };

  if (loading) return <h2>Carregando Usuários...</h2>;

  return (
    <div className="users-container">
      <div className="header">
        <h2>Usuários da Biblioteca</h2>
        <button onClick={() => { resetFormAndCloseModal(); setShowModal(true); }}>Novo Usuário</button>
      </div>

      <table className="users-table">
        <thead>
          <tr>
            <th>ID</th><th>Nome</th><th>CPF</th><th>Telefone</th><th>E-mail</th><th>Empréstimos Ativos</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user.id}>
              <td>{user.id}</td>
              {/* CAMPO CORRETO: full_name */}
              <td>{user.full_name}</td>
              <td>{formatCPF(user.cpf)}</td>
              <td>{user.phone}</td>
              <td>{user.email}</td>
              <td>{user.active_loans_count}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h3>Novo Usuário</h3>
            <form onSubmit={handleSubmit}>
              <input type="text" placeholder="Nome completo" value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })} required />
              <input type="text" placeholder="CPF (apenas números)" value={formData.cpf}
                onChange={handleCPFChange} maxLength="11" required />
              <input type="tel" placeholder="Telefone" value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })} required />
              <input type="email" placeholder="E-mail" value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
              <div className="modal-buttons">
                <button type="submit" className="primary">Salvar</button>
                <button type="button" className="secondary" onClick={resetFormAndCloseModal}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
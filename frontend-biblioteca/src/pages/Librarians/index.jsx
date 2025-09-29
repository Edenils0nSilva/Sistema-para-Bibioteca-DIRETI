import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import './styles.css';

export default function Librarians() {
  const [librarians, setLibrarians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editingLibrarian, setEditingLibrarian] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    admin: false
  });

  useEffect(() => {
    loadLibrarians();
  }, []);

  const loadLibrarians = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/admin/librarians');
      setLibrarians(response.data);
    } catch (err) {
      console.error('Erro ao carregar bibliotecários:', err);
      setError('Não foi possível carregar os dados.');
    } finally {
      setLoading(false);
    }
  };

  const resetFormAndCloseModal = () => {
    setFormData({ name: '', email: '', password: '', admin: false });
    setEditingLibrarian(null);
    setShowModal(false);
  };

  const handleEdit = (librarian) => {
    setEditingLibrarian(librarian);
    setFormData({
      name: librarian.name,
      email: librarian.email,
      password: '', // Senha fica em branco na edição para não ser alterada acidentalmente
      admin: librarian.admin,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Clona o formData para poder modificá-lo sem afetar o estado diretamente
    let data = { ...formData };

    // Se for edição e a senha estiver vazia, remove a chave para não enviá-la
    if (editingLibrarian && data.password === '') {
      delete data.password;
    }

    const dataToSubmit = { librarian: data };

    try {
      if (editingLibrarian) {
        await api.put(`/admin/librarians/${editingLibrarian.id}`, dataToSubmit);
      } else {
        await api.post('/admin/librarians', dataToSubmit);
      }
      resetFormAndCloseModal();
      loadLibrarians(); // Recarrega a lista para mostrar as alterações
    } catch (error) {
      const errorMsg = error.response?.data?.errors?.join(', ') || 'Erro ao salvar. Verifique os dados.';
      alert(errorMsg);
      console.error("Erro ao salvar bibliotecário:", error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza? Esta ação não pode ser desfeita.')) {
      try {
        await api.delete(`/admin/librarians/${id}`);
        setLibrarians(librarians.filter(lib => lib.id !== id));
      } catch (error) {
        alert(error.response?.data?.error || 'Não foi possível excluir o bibliotecário.');
        console.error("Erro ao excluir bibliotecário:", error);
      }
    }
  };

  if (loading) return <h2>Carregando bibliotecários...</h2>;
  if (error) return <h2 style={{ color: 'red' }}>{error}</h2>;

  return (
    <div className="librarians-container">
      <div className="header">
        <h2>Gerenciar Bibliotecários</h2>
        <button onClick={() => { resetFormAndCloseModal(); setShowModal(true); }}>Novo Bibliotecário</button>
      </div>

      <table className="librarians-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nome</th>
            <th>E-mail</th>
            <th>Admin</th>
            <th>Trocar Senha</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {Array.isArray(librarians) && librarians.map(lib => (
            <tr key={lib.id}>
              <td>{lib.id}</td>
              <td>{lib.name}</td>
              <td>{lib.email}</td>
              <td>{lib.admin ? 'Sim' : 'Não'}</td>
              <td>{lib.must_change_password ? 'Sim' : 'Não'}</td>
              <td className="action-buttons">
                <button className="btn-edit" onClick={() => handleEdit(lib)}>Editar</button>
                <button className="btn-delete" onClick={() => handleDelete(lib.id)}>Excluir</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h3>{editingLibrarian ? 'Editar Bibliotecário' : 'Novo Bibliotecário'}</h3>
            <form onSubmit={handleSubmit}>
              <input type="text" placeholder="Nome Completo"
                value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />

              <input type="email" placeholder="E-mail"
                value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />

              <input type="password" placeholder={editingLibrarian ? 'Deixe em branco para não alterar' : 'Senha Temporária'}
                value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />

              <label>
                <input type="checkbox"
                  checked={formData.admin}
                  onChange={(e) => setFormData({ ...formData, admin: e.target.checked })} />
                É Administrador?
              </label>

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
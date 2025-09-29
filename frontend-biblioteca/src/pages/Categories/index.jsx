import { useState, useEffect } from 'react';
import api from '../../services/api';
import './styles.css';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    const response = await api.get('/categories');
    setCategories(response.data);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/categories', { name: newCategory });
      setNewCategory('');
      loadCategories();
    } catch (error) {
      alert('Erro ao criar categoria');
    }
  };

  const handleUpdate = async (id) => {
    try {
      await api.put(`/categories/${id}`, { name: editingName });
      setEditingId(null);
      loadCategories();
    } catch (error) {
      alert('Erro ao atualizar categoria');
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Confirma exclusão?')) {
      try {
        await api.delete(`/categories/${id}`);
        loadCategories();
      } catch (error) {
        alert('Erro ao excluir categoria');
      }
    }
  };

  return (
    <div className="categories-container">
      <h2>Categorias de Livros</h2>
      
      <form onSubmit={handleCreate} className="category-form">
        <input
          type="text"
          placeholder="Nova categoria"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          required
        />
        <button type="submit">Adicionar</button>
      </form>

      <table className="categories-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nome</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {categories.map(category => (
            <tr key={category.id}>
              <td>{category.id}</td>
              <td>
                {editingId === category.id ? (
                  <input
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                  />
                ) : (
                  category.name
                )}
              </td>
              <td>
                {editingId === category.id ? (
                  <>
                    <button onClick={() => handleUpdate(category.id)}>Salvar</button>
                    <button onClick={() => setEditingId(null)}>Cancelar</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => {
                      setEditingId(category.id);
                      setEditingName(category.name);
                    }}>Editar</button>
                    <button onClick={() => handleDelete(category.id)}>Excluir</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
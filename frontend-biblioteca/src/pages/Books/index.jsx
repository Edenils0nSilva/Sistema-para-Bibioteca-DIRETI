import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import './styles.css';

export default function Books() {
  // A CORREÇÃO CRÍTICA ESTÁ AQUI:
  const [books, setBooks] = useState([]);

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    author: '',
    category_id: '',
    book_status: 'disponivel', // Usa a string 'disponivel', que o backend envia
    notes: ''
  });

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [booksResponse, categoriesResponse] = await Promise.all([
        api.get('/books'),
        api.get('/categories')
      ]);
      setBooks(Array.isArray(booksResponse.data) ? booksResponse.data : []);
      setCategories(Array.isArray(categoriesResponse.data) ? categoriesResponse.data : []);
    } catch (err) {
      console.error("Erro ao carregar dados:", err);
      setError("Não foi possível carregar os dados.");
    } finally {
      setLoading(false);
    }
  };

  const resetFormAndCloseModal = () => {
    setFormData({ title: '', author: '', category_id: '', book_status: 'disponivel', notes: '' });
    setEditingBook(null);
    setShowModal(false);
  };

  const handleEdit = (book) => {
    setEditingBook(book);
    setFormData({
      title: book.title,
      author: book.author,
      category_id: book.category_id,
      book_status: book.book_status,
      notes: book.notes || ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const dataToSubmit = { book: { ...formData } };

    try {
      if (editingBook) {
        await api.put(`/books/${editingBook.id}`, dataToSubmit);
      } else {
        await api.post('/books', dataToSubmit);
      }
      resetFormAndCloseModal();
      const response = await api.get('/books');
      setBooks(response.data);
    } catch (error) {
      console.error("Erro ao salvar livro:", error);
      alert('Erro ao salvar livro.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este livro?')) {
      try {
        await api.delete(`/books/${id}`);
        setBooks(books.filter(book => book.id !== id));
      } catch (error) {
        console.error("Erro ao excluir livro:", error);
        alert('Erro ao excluir livro.');
      }
    }
  };

  if (loading) return <h2>Carregando...</h2>;
  if (error) return <h2 style={{ color: 'red' }}>{error}</h2>;

  return (
    <div className="books-container">
      <div className="header">
        <h2>Catálogo de Livros</h2>
        <button onClick={() => { resetFormAndCloseModal(); setShowModal(true); }}>Novo Livro</button>
      </div>

      <table className="books-table">
        <thead>
          <tr>
            <th>ID</th><th>Título</th><th>Autor</th><th>Categoria</th>
            <th>Status</th><th>Observações</th><th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {Array.isArray(books) && books.map(book => (
            <tr key={book.id}>
              <td>{book.id}</td>
              <td>{book.title}</td>
              <td>{book.author}</td>
              <td>{book.category?.name || 'N/A'}</td>
              <td>
                {/* Lógica correta comparando as STRINGS que vêm do backend */}
                <span className={`status ${book.book_status === 'disponivel' ? 'disponivel' : 'emprestado'}`}>
                  {book.book_status === 'disponivel' ? 'Disponível' : 'Emprestado'}
                </span>
              </td>
              <td>{book.notes}</td>
              <td className="action-buttons">
                <button className="btn-edit" onClick={() => handleEdit(book)}>Editar</button>
                <button className="btn-delete" onClick={() => handleDelete(book.id)}>Excluir</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h3>{editingBook ? 'Editar Livro' : 'Novo Livro'}</h3>
            <form onSubmit={handleSubmit}>
              <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="Título" required />
              <input value={formData.author} onChange={e => setFormData({ ...formData, author: e.target.value })} placeholder="Autor" required />
              <select value={formData.category_id} onChange={e => setFormData({ ...formData, category_id: e.target.value })} required>
                <option value="">Selecione uma categoria</option>
                {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>

              <select value={formData.book_status} onChange={e => setFormData({ ...formData, book_status: e.target.value })} >
                <option value="disponivel">Disponível</option>
                <option value="emprestado">Emprestado</option>
              </select>

              <textarea placeholder="Observações" value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })} />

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
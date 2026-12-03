import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../../api';

const empty = { name: '', description: '', price: '', category: '', brand: '', image: '', countInStock: '' };

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) api.get(`/products/${id}`).then((r) => setForm(r.data)).catch((e) => setError(errMsg(e)));
  }, [id]);

  const set = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

  const submit = async (e) => {
    e.preventDefault();
    const body = { ...form, price: Number(form.price), countInStock: Number(form.countInStock) };
    try {
      if (id) await api.put(`/products/${id}`, body);
      else await api.post('/products', body);
      navigate('/admin/products');
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <form className="auth stack wide" onSubmit={submit}>
      <h1>{id ? 'Edit product' : 'Add product'}</h1>
      {error && <p className="error">{error}</p>}
      <label>Name<input required {...set('name')} /></label>
      <label>Description<textarea rows="4" required {...set('description')} /></label>
      <label>Price ($)<input type="number" step="0.01" min="0" required {...set('price')} /></label>
      <label>Stock<input type="number" min="0" required {...set('countInStock')} /></label>
      <label>Category<input required {...set('category')} /></label>
      <label>Brand<input {...set('brand')} /></label>
      <label>Image URL<input {...set('image')} /></label>
      <button className="btn">{id ? 'Save changes' : 'Create product'}</button>
    </form>
  );
}

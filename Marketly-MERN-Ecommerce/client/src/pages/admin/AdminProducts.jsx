import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api';
import AdminNav from './AdminNav.jsx';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');

  const load = () =>
    api.get('/products', { params: { limit: 50 } }).then((r) => setProducts(r.data.products)).catch((e) => setError(errMsg(e)));

  useEffect(() => {
    load();
  }, []);

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/products/${p._id}`);
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <>
      <h1>Products</h1>
      <AdminNav />
      <Link to="/admin/products/new" className="btn btn-sm">Add product</Link>
      {error && <p className="error">{error}</p>}
      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id}>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>${p.price.toFixed(2)}</td>
                <td>{p.countInStock}</td>
                <td className="actions">
                  <Link to={`/admin/products/${p._id}/edit`}>Edit</Link>
                  <button className="link-btn danger" onClick={() => remove(p)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

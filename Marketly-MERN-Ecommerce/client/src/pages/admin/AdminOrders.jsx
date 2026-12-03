import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api';
import AdminNav from './AdminNav.jsx';

const STATUSES = { Processing: ['Processing', 'Shipped', 'Cancelled'], Shipped: ['Shipped', 'Delivered'], Delivered: ['Delivered'], Cancelled: ['Cancelled'] };

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  const load = () => api.get('/orders').then((r) => setOrders(r.data)).catch((e) => setError(errMsg(e)));

  useEffect(() => {
    load();
  }, []);

  const setStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <>
      <h1>Orders</h1>
      <AdminNav />
      {error && <p className="error">{error}</p>}
      <div className="table-wrap">
        <table>
          <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Paid</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id}>
                <td>#{o._id.slice(-6)}</td>
                <td>{o.user?.name || 'Deleted user'}</td>
                <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                <td>${o.totalPrice.toFixed(2)}</td>
                <td>{o.isPaid ? 'Yes' : 'No'}</td>
                <td>
                  <select value={o.status} onChange={(e) => setStatus(o._id, e.target.value)} aria-label="Order status">
                    {(STATUSES[o.status] || [o.status]).map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
                <td><Link to={`/orders/${o._id}`}>View</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

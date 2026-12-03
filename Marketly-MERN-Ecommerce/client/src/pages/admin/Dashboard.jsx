import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api';
import AdminNav from './AdminNav.jsx';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/orders/stats').then((r) => setStats(r.data)).catch((e) => setError(errMsg(e)));
  }, []);

  return (
    <>
      <h1>Admin</h1>
      <AdminNav />
      {error && <p className="error">{error}</p>}
      {!stats ? (
        <p className="empty">Loading…</p>
      ) : (
        <>
          <div className="stats">
            <div className="stat"><span className="muted">Demo paid revenue</span><strong>${stats.revenue.toFixed(2)}</strong></div>
            <div className="stat"><span className="muted">Orders</span><strong>{stats.orders}</strong></div>
            <div className="stat"><span className="muted">Products</span><strong>{stats.products}</strong></div>
            <div className="stat"><span className="muted">Customers</span><strong>{stats.users}</strong></div>
          </div>
          <h3>Recent orders</h3>
          {stats.recent.length === 0 ? (
            <p className="muted">No orders yet.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {stats.recent.map((o) => (
                    <tr key={o._id}>
                      <td>#{o._id.slice(-6)}</td>
                      <td>{o.user?.name || 'Deleted user'}</td>
                      <td>${o.totalPrice.toFixed(2)}</td>
                      <td><span className={`status ${o.status}`}>{o.status}</span></td>
                      <td><Link to={`/orders/${o._id}`}>View</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </>
  );
}

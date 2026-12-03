import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { errMsg } from '../api';

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/orders/${id}`).then((r) => setOrder(r.data)).catch((e) => setError(errMsg(e)));
  }, [id]);

  if (error) return <p className="error">{error}</p>;
  if (!order) return <p className="empty">Loading…</p>;
  const a = order.shippingAddress;

  return (
    <>
      <h1>Order #{order._id.slice(-6)}</h1>
      <p className="ok">Thanks for your order. Status: <span className={`status ${order.status}`}>{order.status}</span></p>
      <div className="two-col">
        <div>
          {order.items.map((i) => (
            <div key={i._id} className="line">
              <img src={i.image} alt="" />
              <div className="grow"><Link to={`/product/${i.product}`}>{i.name}</Link></div>
              <span>{i.qty} × ${i.price.toFixed(2)}</span>
              <strong>${(i.qty * i.price).toFixed(2)}</strong>
            </div>
          ))}
        </div>
        <aside className="summary">
          <h3>Ship to</h3>
          <p>{a.fullName}<br />{a.address}<br />{a.city}, {a.postalCode}<br />{a.country}</p>
          <h3>Payment</h3>
          <p>{order.paymentMethod} — {order.isPaid ? `paid ${new Date(order.paidAt).toLocaleDateString()}` : 'not paid yet'}</p>
          <div className="sum-row"><span>Items</span><span>${order.itemsPrice.toFixed(2)}</span></div>
          <div className="sum-row"><span>Shipping</span><span>${order.shippingPrice.toFixed(2)}</span></div>
          <div className="sum-row"><span>Tax</span><span>${order.taxPrice.toFixed(2)}</span></div>
          <div className="sum-row total"><span>Total</span><span>${order.totalPrice.toFixed(2)}</span></div>
        </aside>
      </div>
    </>
  );
}

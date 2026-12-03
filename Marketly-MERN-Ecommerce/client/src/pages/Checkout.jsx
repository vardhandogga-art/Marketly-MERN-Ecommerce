import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useCart } from '../context/CartContext.jsx';

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = useState({ fullName: '', address: '', city: '', postalCode: '', country: '' });
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (items.length === 0) return <p className="empty">Your cart is empty. <Link to="/">Browse the shop</Link></p>;

  const shipping = subtotal > 100 ? 0 : 9.99;
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const total = subtotal + shipping + tax;
  const field = (key) => ({ value: address[key], required: true, onChange: (e) => setAddress({ ...address, [key]: e.target.value }) });

  const placeOrder = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post('/orders', {
        items: items.map(({ product, qty }) => ({ product, qty })),
        shippingAddress: address,
        paymentMethod,
      });
      clear();
      navigate(`/orders/${data._id}`);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h1>Checkout</h1>
      <form className="two-col" onSubmit={placeOrder}>
        <div className="stack">
          <h3>Shipping address</h3>
          <label>Full name<input {...field('fullName')} /></label>
          <label>Address<input {...field('address')} /></label>
          <label>City<input {...field('city')} /></label>
          <label>Postal code<input {...field('postalCode')} /></label>
          <label>Country<input {...field('country')} /></label>
          <h3>Payment</h3>
          <label className="radio"><input type="radio" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} /> Pay on delivery</label>
          <label className="radio"><input type="radio" checked={paymentMethod === 'Card (demo)'} onChange={() => setPaymentMethod('Card (demo)')} /> Card (demo, no real charge)</label>
        </div>
        <aside className="summary">
          <h3>Order summary</h3>
          <div className="sum-row"><span>Items</span><span>${subtotal.toFixed(2)}</span></div>
          <div className="sum-row"><span>Shipping</span><span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span></div>
          <div className="sum-row"><span>Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
          <div className="sum-row total"><span>Total</span><span>${total.toFixed(2)}</span></div>
          {error && <p className="error">{error}</p>}
          <button className="btn full" disabled={busy}>{busy ? 'Placing order…' : 'Place order'}</button>
        </aside>
      </form>
    </>
  );
}

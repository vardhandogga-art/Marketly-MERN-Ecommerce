import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';

export default function Cart() {
  const { items, setQty, removeItem, subtotal } = useCart();
  const navigate = useNavigate();

  if (items.length === 0)
    return (
      <p className="empty">
        Your cart is empty. <Link to="/">Browse the shop</Link>
      </p>
    );

  return (
    <>
      <h1>Your cart</h1>
      <div className="two-col">
        <div>
          {items.map((i) => (
            <div key={i.product} className="line">
              <img src={i.image} alt="" />
              <div className="grow">
                <Link to={`/product/${i.product}`}>{i.name}</Link>
                <div className="muted small">${i.price.toFixed(2)} each</div>
              </div>
              <input type="number" min="1" max={i.countInStock} value={i.qty} onChange={(e) => setQty(i.product, Number(e.target.value))} aria-label={`Quantity for ${i.name}`} />
              <strong>${(i.price * i.qty).toFixed(2)}</strong>
              <button className="link-btn" onClick={() => removeItem(i.product)}>Remove</button>
            </div>
          ))}
        </div>
        <aside className="summary">
          <h3>Subtotal</h3>
          <p className="price big">${subtotal.toFixed(2)}</p>
          <p className="muted small">Shipping and tax are calculated at checkout.</p>
          <button className="btn full" onClick={() => navigate('/checkout')}>Go to checkout</button>
        </aside>
      </div>
    </>
  );
}

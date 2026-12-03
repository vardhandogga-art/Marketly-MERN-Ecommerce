import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';
import Rating from '../components/Rating.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = () =>
    api.get(`/products/${id}`).then((r) => setProduct(r.data)).catch((e) => setMsg({ type: 'error', text: errMsg(e) }));

  useEffect(() => {
    let active = true;
    setProduct(null);
    setRelated([]);
    setQty(1);
    setMsg({ type: '', text: '' });
    api.get(`/products/${id}`).then((r) => { if (active) setProduct(r.data); }).catch((e) => { if (active) setMsg({ type: 'error', text: errMsg(e) }); });
    api.get(`/products/${id}/related`).then((r) => { if (active) setRelated(r.data); }).catch(() => {});
    return () => { active = false; };
  }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/products/${id}/reviews`, review);
      setReview({ rating: 5, comment: '' });
      setMsg({ type: 'ok', text: 'Thanks, your review is posted.' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: errMsg(err) });
    }
  };

  if (!product) return <p className={msg.type === 'error' ? 'error' : 'empty'}>{msg.text || 'Loading…'}</p>;
  const soldOut = product.countInStock === 0;

  return (
    <>
      <Link to="/" className="muted">← Back to shop</Link>
      <div className="detail">
        <img src={product.image} alt={product.name} />
        <div>
          <span className="muted small">{product.brand} · {product.category}</span>
          <h1>{product.name}</h1>
          <Rating value={product.rating} count={product.numReviews} />
          <p className="price big">${product.price.toFixed(2)}</p>
          <p>{product.description}</p>
          <p className={soldOut ? 'error' : 'ok'}>{soldOut ? 'Sold out' : `${product.countInStock} in stock`}</p>
          {!soldOut && (
            <div className="row">
              <select value={qty} onChange={(e) => setQty(Number(e.target.value))} aria-label="Quantity">
                {Array.from({ length: Math.min(product.countInStock, 10) }, (_, i) => i + 1).map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
              <button className="btn" onClick={() => addItem(product, qty)}>Add to cart</button>
              <button
                className="btn btn-ghost"
                onClick={() => {
                  addItem(product, qty);
                  navigate('/cart');
                }}
              >
                Buy now
              </button>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && <section className="reviews">
        <h2>Related products</h2>
        <p className="muted">In-stock items in the same category, ranked by rating.</p>
        <div className="grid">{related.map((item) => <ProductCard key={item._id} product={item} />)}</div>
      </section>}
      <section className="reviews">
        <h2>Reviews</h2>
        {product.reviews.length === 0 && <p className="muted">No reviews yet.</p>}
        {product.reviews.map((r) => (
          <div key={r._id} className="review">
            <strong>{r.name}</strong> <Rating value={r.rating} />
            <p>{r.comment}</p>
          </div>
        ))}
        {msg.text && <p className={msg.type === 'error' ? 'error' : 'ok'}>{msg.text}</p>}
        {user ? (
          <form className="stack" onSubmit={submitReview}>
            <h3>Write a review</h3>
            <select value={review.rating} onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} star{n > 1 && 's'}</option>
              ))}
            </select>
            <textarea maxLength="1000" rows="3" placeholder="What did you think?" value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} />
            <button className="btn">Post review</button>
          </form>
        ) : (
          <p><Link to="/login">Sign in</Link> to write a review.</p>
        )}
      </section>
    </>
  );
}

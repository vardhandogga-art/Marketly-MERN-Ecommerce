import { Link } from 'react-router-dom';
import Rating from './Rating.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const soldOut = product.countInStock === 0;

  return (
    <article className="card">
      <Link to={`/product/${product._id}`} className="card-img">
        <img src={product.image} alt={product.name} loading="lazy" />
        {soldOut && <span className="tag">Sold out</span>}
      </Link>
      <div className="card-body">
        <span className="muted small">{product.brand || product.category}</span>
        <Link to={`/product/${product._id}`} className="card-title">{product.name}</Link>
        <Rating value={product.rating} count={product.numReviews} />
        <div className="card-foot">
          <strong className="price">${product.price.toFixed(2)}</strong>
          <button className="btn btn-sm" disabled={soldOut} onClick={() => addItem(product)}>
            Add to cart
          </button>
        </div>
      </div>
    </article>
  );
}

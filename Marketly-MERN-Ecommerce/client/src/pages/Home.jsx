import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import ProductCard from '../components/ProductCard.jsx';
import Pagination from '../components/Pagination.jsx';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ keyword: '', category: 'All', sort: 'newest', minPrice: '', maxPrice: '' });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/products/categories').then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .get('/products', { params: { ...filters, page } })
      .then(({ data }) => {
        if (!active) return;
        setProducts(data.products);
        setPages(data.pages);
      })
      .catch((e) => { if (active) setError(errMsg(e)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [filters, page]);

  const update = (patch) => {
    setPage(1);
    setFilters((f) => ({ ...f, ...patch }));
  };

  return (
    <>
      <section className="hero">
        <h1>Everyday things, well made.</h1>
        <p>Electronics, fashion, home and sport gear. Free shipping on orders over $100.</p>
      </section>

      <div className="toolbar">
        <form
          className="search"
          onSubmit={(e) => {
            e.preventDefault();
            update({ keyword: search.trim() });
          }}
        >
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products" />
          <button className="btn">Search</button>
        </form>
        <select value={filters.sort} onChange={(e) => update({ sort: e.target.value })} aria-label="Sort by">
          <option value="newest">Newest</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="rating">Top rated</option>
        </select>
        <input className="price-in" type="number" min="0" placeholder="Min $" value={filters.minPrice} onChange={(e) => update({ minPrice: e.target.value })} />
        <input className="price-in" type="number" min="0" placeholder="Max $" value={filters.maxPrice} onChange={(e) => update({ maxPrice: e.target.value })} />
      </div>

      <div className="chips">
        {['All', ...categories].map((c) => (
          <button key={c} className={`chip ${filters.category === c ? 'active' : ''}`} onClick={() => update({ category: c })}>
            {c}
          </button>
        ))}
      </div>

      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="empty">Loading products…</p>
      ) : products.length === 0 ? (
        <p className="empty">No products match those filters. Try clearing the search or price range.</p>
      ) : (
        <div className="grid">{products.map((p) => <ProductCard key={p._id} product={p} />)}</div>
      )}
      <Pagination page={page} pages={pages} onChange={setPage} />
    </>
  );
}

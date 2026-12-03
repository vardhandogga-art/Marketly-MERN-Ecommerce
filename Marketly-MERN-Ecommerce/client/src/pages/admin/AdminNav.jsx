import { NavLink } from 'react-router-dom';

export default function AdminNav() {
  return (
    <div className="chips">
      <NavLink end to="/admin" className="chip">Overview</NavLink>
      <NavLink to="/admin/products" className="chip">Products</NavLink>
      <NavLink to="/admin/orders" className="chip">Orders</NavLink>
    </div>
  );
}

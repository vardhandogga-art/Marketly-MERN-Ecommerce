import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'));

  useEffect(() => localStorage.setItem('cart', JSON.stringify(items)), [items]);

  const addItem = (product, qty = 1) =>
    setItems((prev) => {
      const existing = prev.find((i) => i.product === product._id);
      const nextQty = Math.min((existing?.qty || 0) + qty, product.countInStock, 100);
      if (!Number.isInteger(nextQty) || nextQty < 1) return prev;
      if (!existing && prev.length >= 50) return prev;
      const entry = {
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        countInStock: product.countInStock,
        qty: nextQty,
      };
      return existing ? prev.map((i) => (i.product === entry.product ? entry : i)) : [...prev, entry];
    });

  const setQty = (id, qty) =>
    setItems((prev) =>
      prev.map((i) => (i.product === id ? { ...i, qty: Math.max(1, Math.min(Math.trunc(qty) || 1, i.countInStock, 100)) } : i))
    );
  const removeItem = (id) => setItems((prev) => prev.filter((i) => i.product !== id));
  const clear = () => setItems([]);

  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);

  return (
    <CartContext.Provider value={{ items, addItem, setQty, removeItem, clear, count, subtotal }}>
      {children}
    </CartContext.Provider>
  );
}

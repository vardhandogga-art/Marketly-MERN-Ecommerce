import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import Product from './models/Product.js';

const img = (seed) => `https://picsum.photos/seed/${seed}/600/600`;

const products = [
  { name: 'Wireless Noise-Cancelling Headphones', category: 'Electronics', brand: 'Sonar', price: 129.99, countInStock: 25, description: 'Over-ear Bluetooth headphones with 30-hour battery life and active noise cancellation.', image: img('headphones') },
  { name: 'Mechanical Keyboard 75%', category: 'Electronics', brand: 'Keyforge', price: 89.0, countInStock: 18, description: 'Hot-swappable mechanical keyboard with tactile switches and PBT keycaps.', image: img('keyboard') },
  { name: '4K Action Camera', category: 'Electronics', brand: 'Trailcam', price: 199.5, countInStock: 9, description: 'Waterproof 4K camera with image stabilisation and a wide-angle lens.', image: img('camera') },
  { name: 'Smart Fitness Band', category: 'Electronics', brand: 'Pulse', price: 39.99, countInStock: 60, description: 'Heart-rate, sleep and step tracking with a 14-day battery.', image: img('band') },
  { name: 'Canvas Everyday Backpack', category: 'Fashion', brand: 'Northfold', price: 59.0, countInStock: 40, description: 'Water-resistant canvas backpack with a padded 15-inch laptop sleeve.', image: img('backpack') },
  { name: 'Classic Denim Jacket', category: 'Fashion', brand: 'Indigo & Co', price: 74.5, countInStock: 22, description: 'Mid-weight denim jacket with a relaxed fit and brass buttons.', image: img('jacket') },
  { name: 'Running Shoes', category: 'Fashion', brand: 'Stride', price: 95.0, countInStock: 31, description: 'Lightweight running shoes with responsive cushioning and a breathable mesh upper.', image: img('shoes') },
  { name: 'Polarised Sunglasses', category: 'Fashion', brand: 'Horizon', price: 49.99, countInStock: 0, description: 'UV400 polarised lenses in a durable acetate frame.', image: img('sunglasses') },
  { name: 'Ceramic Pour-Over Set', category: 'Home', brand: 'Kiln & Kettle', price: 42.0, countInStock: 15, description: 'Hand-glazed ceramic dripper and carafe for a clean, bright cup of coffee.', image: img('coffee') },
  { name: 'Cast Iron Skillet 12"', category: 'Home', brand: 'Hearth', price: 34.99, countInStock: 28, description: 'Pre-seasoned cast iron skillet that works on any stove, oven or campfire.', image: img('skillet') },
  { name: 'Linen Bed Set (Queen)', category: 'Home', brand: 'Soft Loom', price: 118.0, countInStock: 12, description: 'Stonewashed linen duvet cover and two pillowcases.', image: img('linen') },
  { name: 'Desk Lamp with Wireless Charger', category: 'Home', brand: 'Lumen', price: 54.0, countInStock: 20, description: 'Dimmable LED lamp with a built-in 10W wireless charging pad.', image: img('lamp') },
  { name: 'Yoga Mat 6mm', category: 'Sports', brand: 'Flow', price: 29.0, countInStock: 50, description: 'Non-slip natural rubber mat with alignment guides.', image: img('yoga') },
  { name: 'Adjustable Dumbbell Pair', category: 'Sports', brand: 'IronPeak', price: 149.0, countInStock: 7, description: 'Adjustable from 2 to 20 kg per hand with a quick-lock dial.', image: img('dumbbell') },
  { name: 'Insulated Water Bottle 1L', category: 'Sports', brand: 'Trekker', price: 24.5, countInStock: 80, description: 'Double-wall steel bottle that keeps drinks cold for 24 hours.', image: img('bottle') },
  { name: 'Trail Hiking Poles (pair)', category: 'Sports', brand: 'Summit', price: 45.0, countInStock: 16, description: 'Collapsible aluminium poles with cork grips.', image: img('poles') },
];

async function run() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (process.env.NODE_ENV === 'production') throw new Error('Seeding is disabled in production');
  if (!process.env.MONGO_URI || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password || Buffer.byteLength(password) < 12 || Buffer.byteLength(password) > 72) {
    throw new Error('Set MONGO_URI, SEED_ADMIN_EMAIL and a unique 12–72 byte SEED_ADMIN_PASSWORD');
  }
  await mongoose.connect(process.env.MONGO_URI);
  const existing = await User.findOne({ email });
  if (existing && !existing.isAdmin) throw new Error('Seed email belongs to a non-admin user; choose a different email');
  if (!existing) await User.create({ name: 'Admin', email, password, isAdmin: true });
  for (const product of products) {
    await Product.updateOne({ name: product.name, brand: product.brand }, { $setOnInsert: product }, { upsert: true, runValidators: true });
  }
  console.log('Sample catalog ready. Existing users, products and orders were preserved.');
  console.log('Sign in using your configured admin email and password; register shoppers through the app.');
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e.message);
  process.exit(1);
});

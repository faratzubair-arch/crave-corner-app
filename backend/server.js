const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const User = require('./models/User');
const Order = require('./models/Order');
const MenuItem = require('./models/MenuItem');

const app = express();
app.use(cors());
app.use(express.json());

const DEFAULT_MENU = [
  { category: 'Chinese', name: 'Hot & Sour Soup', options: [{ label: 'Single', price: 250 }, { label: 'Half', price: 450 }, { label: 'Full', price: 750 }] },
  { category: 'Chinese', name: 'Chicken Corn Soup', options: [{ label: 'Single', price: 250 }, { label: 'Half', price: 450 }, { label: 'Full', price: 750 }] },
  { category: 'Chinese', name: 'Special Soup', options: [{ label: 'Single', price: 300 }, { label: 'Half', price: 550 }, { label: 'Full', price: 850 }] },
  { category: 'Chinese', name: 'Vegetable Soup', options: [{ label: 'Single', price: 200 }, { label: 'Half', price: 350 }, { label: 'Full', price: 700 }] },
  { category: 'Chinese', name: 'Crispy Wings', options: [{ label: '6 pcs', price: 500 }, { label: '12 pcs', price: 950 }] },
  { category: 'Chinese', name: 'Honey / Dynamite / BBQ Wings', options: [{ label: '6 pcs', price: 600 }, { label: '12 pcs', price: 1100 }] },
  { category: 'Chinese', name: 'Steam Dumplings / Momos', options: [{ label: '6 pcs', price: 350 }, { label: '12 pcs', price: 600 }] },
  { category: 'Chinese', name: 'Fried Sesame Momos', options: [{ label: '6 pcs', price: 400 }, { label: '12 pcs', price: 700 }] },
  { category: 'Chinese', name: 'Szechuan / Chilli Momos', options: [{ label: '6 pcs', price: 450 }, { label: '12 pcs', price: 800 }] },
  { category: 'Chinese', name: 'Egg Fried Rice', options: [{ label: 'Half', price: 450 }, { label: 'Full', price: 800 }] },
  { category: 'Chinese', name: 'Chicken Fried Rice', options: [{ label: 'Half', price: 500 }, { label: 'Full', price: 900 }] },
  { category: 'Chinese', name: 'Special Rice', options: [{ label: 'Half', price: 600 }, { label: 'Full', price: 1100 }] },
  { category: 'Chinese', name: 'Chicken Chow Mein', options: [{ label: 'Half', price: 500 }, { label: 'Full', price: 850 }] },
  { category: 'Chinese', name: 'Special Chow Mein', options: [{ label: 'Half', price: 650 }, { label: 'Full', price: 1100 }] },
  { category: 'Chinese', name: 'Chicken Shashlik / Manchurian / Chilli Dry', options: [{ label: 'With Rice', price: 550 }, { label: 'With Chow Mein', price: 650 }] },
  { category: 'Fast Food', name: 'Zinger Burger', options: [{ label: 'Standard', price: 400 }] },
  { category: 'Fast Food', name: 'Tower Burger', options: [{ label: 'Standard', price: 700 }] },
  { category: 'Fast Food', name: 'Zinger Cheese Burger', options: [{ label: 'Standard', price: 450 }] },
  { category: 'Fast Food', name: 'Club Sandwich', options: [{ label: 'Standard', price: 350 }] },
  { category: 'Fast Food', name: 'Chicken Juicy Burger', options: [{ label: 'Standard', price: 650 }] },
  { category: 'Fast Food', name: 'Afghani Zinger Burger', options: [{ label: 'Standard', price: 550 }] },
  { category: 'Fast Food', name: 'Chicken Shawarma', options: [{ label: 'Full', price: 250 }] },
  { category: 'Fast Food', name: 'Zinger Cheese Shawarma', options: [{ label: 'Full', price: 400 }] },
  { category: 'Fast Food', name: 'Chicken Roll Paratha', options: [{ label: 'Full', price: 300 }] },
  { category: 'Fast Food', name: 'Zinger Cheese Roll Paratha', options: [{ label: 'Full', price: 450 }] },
  { category: 'Fries', name: 'Plain Fries', options: [{ label: 'Regular', price: 100 }] },
  { category: 'Fries', name: 'Mayo Fries', options: [{ label: 'Regular', price: 150 }] },
  { category: 'Fries', name: 'Masala Fries', options: [{ label: 'Regular', price: 150 }] },
  { category: 'Fries', name: 'Loaded Fries', options: [{ label: 'Regular', price: 450 }] },
  { category: 'Desserts', name: 'Bento Cake / Dream Cake', options: [{ label: 'Standard', price: 600 }] },
  { category: 'Desserts', name: 'Banana Cake', options: [{ label: 'Standard', price: 300 }] },
  { category: 'Desserts', name: 'Sundae / Brownie / Three Milk', options: [{ label: 'Standard', price: 200 }] },
  { category: 'Desserts', name: 'Pastry', options: [{ label: 'Standard', price: 180 }] },
  { category: 'Desserts', name: 'Cupcake / Donut', options: [{ label: 'Standard', price: 120 }] },
  { category: 'Desserts', name: 'Cream Puff / Chocolate Ball', options: [{ label: 'Standard', price: 50 }] },
];

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('Crave Corner MongoDB Connected!');
    const count = await MenuItem.countDocuments();
    if (count === 0) {
      await MenuItem.insertMany(DEFAULT_MENU);
      console.log('Default Crave Corner menu seeded to MongoDB.');
    }
  })
  .catch((err) => console.log('MongoDB Connection Error:', err));

app.get('/', (req, res) => {
  res.send('Crave Corner Backend is Running!');
});

app.post('/api/signup', async (req, res) => {
  try {
    const { name, email, password, phone, address, role } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'Email is already registered' });

    const user = new User({
      name,
      email,
      password,
      phone,
      address: role === 'customer' ? address : '',
      role: role || 'customer'
    });
    await user.save();
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, password });
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/users/:id', async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { name, phone, address },
      { new: true }
    );
    res.json(updatedUser);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/menu', async (req, res) => {
  try {
    const items = await MenuItem.find();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/menu', async (req, res) => {
  try {
    const newItem = new MenuItem(req.body);
    await newItem.save();
    res.status(201).json(newItem);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/menu/:id', async (req, res) => {
  try {
    const updated = await MenuItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/menu/:id', async (req, res) => {
  try {
    await MenuItem.findByIdAndDelete(req.params.id);
    res.json({ message: 'Menu item deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const order = new Order(req.body);
    await order.save();
    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/orders', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/orders/user/:userId', async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/orders/:id/location', async (req, res) => {
  try {
    const { latitude, longitude, status } = req.body;
    const updateFields = {};
    if (latitude !== undefined && longitude !== undefined) {
      updateFields.riderLocation = { latitude, longitude };
    }
    if (status) {
      updateFields.status = status;
    }

    const updatedOrder = await Order.findByIdAndUpdate(req.params.id, updateFields, { new: true });
    res.json(updatedOrder);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/orders/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Crave Corner Server running on port ${PORT}`);
});
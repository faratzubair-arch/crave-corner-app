const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  customerName: { type: String, required: true },
  items: [
    {
      name: String,
      price: Number
    }
  ],
  totalAmount: { type: Number, required: true },
  deliveryAddress: { type: String, required: true },
  status: { type: String, default: 'Preparing' },
  riderLocation: {
    latitude: { type: Number, default: 33.6844 },
    longitude: { type: Number, default: 73.0479 }
  }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
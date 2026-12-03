const mongoose = require('mongoose');

const rollSchema = new mongoose.Schema({
  rollId: { type: String, required: true, unique: true, trim: true },
  sku: { type: String, required: true, trim: true },
  name: { type: String, required: true, trim: true },
  originalMeters: { type: Number, required: true, min: 0 },
  usedMeters: { type: Number, default: 0, min: 0 },
  leftMeters: { type: Number, required: true, min: 0 },
  location: { type: String, default: 'Main Warehouse' },
  status: { type: String, enum: ['in_stock', 'low_stock', 'consumed'], default: 'in_stock' }
}, { timestamps: true });

module.exports = mongoose.model('Roll', rollSchema);
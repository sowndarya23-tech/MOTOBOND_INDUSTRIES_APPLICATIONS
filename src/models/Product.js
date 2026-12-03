const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  sku: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  application: { type: String, default: 'Automotive & industrial assembly' },
  thicknessMm: { type: Number, default: 0.2 },
  widthMm: { type: Number, default: 12 },
  rollLengthM: { type: Number, default: 50 },
  stockRolls: { type: Number, default: 0, min: 0 },
  status: { type: String, enum: ['in_stock', 'low_stock', 'out_of_stock'], default: 'in_stock' }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
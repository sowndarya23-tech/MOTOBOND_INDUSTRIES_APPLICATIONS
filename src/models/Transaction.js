const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  rollId: { type: String, required: true },
  sku: { type: String },
  type: { type: String, enum: ['cut', 'restock', 'adjustment'], default: 'cut' },
  cutMeters: { type: Number, required: true },
  remainingMeters: { type: Number, required: true },
  notes: { type: String, default: 'Cut recorded via API' }
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
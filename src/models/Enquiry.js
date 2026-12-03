const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  company: { type: String, trim: true },
  email: { type: String, required: true, trim: true },
  phone: { type: String, trim: true },
  skuOrCategory: { type: String, trim: true },
  quantity: { type: String, trim: true },
  message: { type: String, trim: true },
  status: { type: String, enum: ['new', 'quoted', 'closed'], default: 'new' }
}, { timestamps: true });

module.exports = mongoose.model('Enquiry', enquirySchema);
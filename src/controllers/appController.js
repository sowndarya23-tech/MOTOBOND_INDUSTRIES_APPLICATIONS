const jwt = require('jsonwebtoken');
const { isDbConnected } = require('../config/db');
const store = require('../data/store');
const Product = require('../models/Product');
const Roll = require('../models/Roll');
const Transaction = require('../models/Transaction');
const Enquiry = require('../models/Enquiry');
const { JWT_SECRET } = require('../middleware/auth');

exports.health = (req, res) => {
  res.json({
    success: true,
    dbMode: isDbConnected() ? 'mongodb' : 'memory',
    timestamp: new Date().toISOString()
  });
};

exports.login = (req, res) => {
  const { email, password, portal } = req.body || {};
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!normalizedEmail || !password) {
    return res.status(400).json({ success: false, message: 'Email and password required' });
  }
  const found = store.users.find((u) => u.email === normalizedEmail);
  const role = found ? found.role : (portal === 'admin' || normalizedEmail.includes('admin') ? 'admin' : 'employee');
  const user = {
    id: found ? found._id : 'usr-dynamic',
    name: found ? found.name : normalizedEmail.split('@')[0],
    email: normalizedEmail,
    role
  };
  const token = jwt.sign(user, JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
  res.json({ success: true, token, user });
};

exports.getProducts = async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim().toLowerCase();
    const category = String(req.query.category || '').trim().toLowerCase();
    let list = isDbConnected() ? await Product.find().sort({ sku: 1 }).lean() : store.products;

    if (q) {
      list = list.filter((p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.application || '').toLowerCase().includes(q)
      );
    }
    if (category && category !== 'all') {
      list = list.filter((p) => p.category.toLowerCase() === category);
    }
    res.json({ success: true, count: list.length, data: list });
  } catch (err) {
    next(err);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const { sku, name, category } = req.body || {};
    if (!sku || !name || !category) {
      return res.status(400).json({ success: false, message: 'sku, name, and category are required' });
    }
    if (isDbConnected()) {
      const created = await Product.create(req.body);
      return res.status(201).json({ success: true, data: created });
    }
    const created = { _id: `prod-${Date.now()}`, stockRolls: 0, status: 'in_stock', ...req.body };
    store.products.unshift(created);
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
};

exports.scanCode = async (req, res, next) => {
  try {
    const code = String(req.params.code || '').trim();
    if (!code) {
      return res.status(400).json({ success: false, message: 'Code is required' });
    }
    const upper = code.toUpperCase();

    const roll = isDbConnected()
      ? await Roll.findOne({ rollId: new RegExp(`^${code}$`, 'i') }).lean()
      : store.rolls.find((r) => r.rollId.toUpperCase() === upper);

    if (roll) {
      return res.json({ success: true, matchType: 'roll', data: roll });
    }

    const product = isDbConnected()
      ? await Product.findOne({ sku: new RegExp(`^${code}$`, 'i') }).lean()
      : store.products.find((p) => p.sku.toUpperCase() === upper);

    if (product) {
      return res.json({ success: true, matchType: 'product', data: product });
    }

    return res.status(404).json({ success: false, message: `No roll or product found for "${code}"` });
  } catch (err) {
    next(err);
  }
};

exports.cutRoll = async (req, res, next) => {
  try {
    const code = String(req.params.code || '').trim();
    const cutMeters = Number(req.body.cutMeters);
    if (!Number.isFinite(cutMeters) || cutMeters <= 0) {
      return res.status(400).json({ success: false, message: 'cutMeters must be greater than 0' });
    }

    if (isDbConnected()) {
      const roll = await Roll.findOne({ rollId: new RegExp(`^${code}$`, 'i') });
      if (!roll) return res.status(404).json({ success: false, message: 'Roll not found' });
      if (cutMeters > roll.leftMeters) {
        return res.status(400).json({ success: false, message: `Only ${roll.leftMeters} m left on roll` });
      }
      roll.usedMeters = Number((roll.usedMeters + cutMeters).toFixed(2));
      roll.leftMeters = Number((roll.originalMeters - roll.usedMeters).toFixed(2));
      roll.status = roll.leftMeters <= 0 ? 'consumed' : roll.leftMeters <= 15 ? 'low_stock' : 'in_stock';
      await roll.save();

      const tx = await Transaction.create({
        rollId: roll.rollId,
        sku: roll.sku,
        type: 'cut',
        cutMeters,
        remainingMeters: roll.leftMeters,
        notes: req.body.notes || 'Cut recorded via API'
      });
      return res.json({ success: true, data: roll, transaction: tx });
    }

    const roll = store.rolls.find((r) => r.rollId.toUpperCase() === code.toUpperCase());
    if (!roll) return res.status(404).json({ success: false, message: 'Roll not found' });
    if (cutMeters > roll.leftMeters) {
      return res.status(400).json({ success: false, message: `Only ${roll.leftMeters} m left on roll` });
    }

    roll.usedMeters = Number((roll.usedMeters + cutMeters).toFixed(2));
    roll.leftMeters = Number((roll.originalMeters - roll.usedMeters).toFixed(2));
    roll.status = roll.leftMeters <= 0 ? 'consumed' : roll.leftMeters <= 15 ? 'low_stock' : 'in_stock';

    const tx = {
      _id: `tx-${Date.now()}`,
      rollId: roll.rollId,
      sku: roll.sku,
      type: 'cut',
      cutMeters,
      remainingMeters: roll.leftMeters,
      createdAt: new Date().toISOString()
    };
    store.transactions.unshift(tx);
    return res.json({ success: true, data: roll, transaction: tx });
  } catch (err) {
    next(err);
  }
};

exports.createEnquiry = async (req, res, next) => {
  try {
    const { name, email } = req.body || {};
    if (!name || !email) {
      return res.status(400).json({ success: false, message: 'Name and email are required' });
    }
    const record = { ...req.body, status: 'new', createdAt: new Date().toISOString() };
    if (isDbConnected()) {
      const saved = await Enquiry.create(record);
      return res.status(201).json({ success: true, data: saved });
    }
    const saved = { _id: `enq-${Date.now()}`, ...record };
    store.enquiries.unshift(saved);
    return res.status(201).json({ success: true, data: saved });
  } catch (err) {
    next(err);
  }
};

exports.getEnquiries = async (req, res, next) => {
  try {
    const data = isDbConnected() ? await Enquiry.find().sort({ createdAt: -1 }).lean() : store.enquiries;
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
};

exports.getSummary = async (req, res, next) => {
  try {
    const products = isDbConnected() ? await Product.find().lean() : store.products;
    const rolls = isDbConnected() ? await Roll.find().lean() : store.rolls;
    const enquiries = isDbConnected() ? await Enquiry.find().lean() : store.enquiries;
    const transactions = isDbConnected()
      ? await Transaction.find().sort({ createdAt: -1 }).limit(20).lean()
      : store.transactions.slice(0, 20);

    res.json({
      success: true,
      summary: {
        totalProducts: products.length,
        totalRolls: rolls.length,
        lowStockRolls: rolls.filter((r) => r.leftMeters <= 15).length,
        totalMetersLeft: rolls.reduce((sum, r) => sum + Number(r.leftMeters || 0), 0),
        totalEnquiries: enquiries.length
      },
      recentTransactions: transactions
    });
  } catch (err) {
    next(err);
  }
};
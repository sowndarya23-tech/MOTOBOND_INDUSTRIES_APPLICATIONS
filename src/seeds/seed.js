require('dotenv').config();
const { connectDB, isDbConnected } = require('../config/db');
const store = require('../data/store');
const Product = require('../models/Product');
const Roll = require('../models/Roll');

(async () => {
  await connectDB();
  if (isDbConnected()) {
    await Product.deleteMany({});
    await Roll.deleteMany({});
    await Product.insertMany(store.products.map(({ _id, ...rest }) => rest));
    await Roll.insertMany(store.rolls.map(({ _id, ...rest }) => rest));
    console.log('Seeded MongoDB products and rolls.');
  } else {
    console.log('In-memory seed store active.');
  }
  process.exit(0);
})();
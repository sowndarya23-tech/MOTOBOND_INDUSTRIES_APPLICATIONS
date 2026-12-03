
require('dotenv').config();

const mongoose = require('mongoose');
const Product = require('./Product');

const TARGET_COUNT = 200;

// Illustrative sample product families.
// Replace these with your company's actual product catalogue
// when the official product list is available.
const families = [
  { code: 'DS', name: 'Double Sided Tape', category: 'Double Sided Tape', thickness: 0.10 },
  { code: 'MS', name: 'Masking Tape', category: 'Masking Tape', thickness: 0.12 },
  { code: 'FO', name: 'Foam Tape', category: 'Foam Tape', thickness: 1.00 },
  { code: 'BO', name: 'BOPP Tape', category: 'BOPP Tape', thickness: 0.05 },
  { code: 'PVC', name: 'PVC Tape', category: 'PVC Tape', thickness: 0.15 },
  { code: 'AC', name: 'Acrylic Adhesive Tape', category: 'Acrylic Tape', thickness: 0.10 },
  { code: 'CL', name: 'Cloth Tape', category: 'Cloth Tape', thickness: 0.25 },
  { code: 'AL', name: 'Aluminium Foil Tape', category: 'Foil Tape', thickness: 0.08 },
  { code: 'PE', name: 'PE Protection Tape', category: 'Protection Tape', thickness: 0.06 },
  { code: 'TR', name: 'Transfer Adhesive Tape', category: 'Transfer Tape', thickness: 0.10 }
];

const widths = [6, 9, 12, 19, 25];
const lengths = [25, 50, 75, 100];

async function seedProducts() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing from .env');
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log('MongoDB connected');

    const existingCount = await Product.countDocuments();

    console.log(`Existing products: ${existingCount}`);

    if (existingCount >= TARGET_COUNT) {
      console.log('Already have 200 or more products. Nothing to add.');
      return;
    }

    let added = 0;

    for (const family of families) {
      for (const width of widths) {
        for (const length of lengths) {
          const sku = `${family.code}-${width}-${length}`;

          const exists = await Product.exists({ sku });

          if (exists) continue;

          await Product.create({
            sku,
            name: `${family.name} ${width}mm x ${length}m`,
            category: family.category,
            application: 'Automotive & industrial assembly',
            thicknessMm: family.thickness,
            widthMm: width,
            rollLengthM: length,
            stockRolls: 0,
            status: 'out_of_stock'
          });

          added++;

          const currentCount = await Product.countDocuments();

          if (currentCount >= TARGET_COUNT) {
            console.log('Reached 200 products.');
            console.log(`New products added: ${added}`);
            console.log(`Total products: ${currentCount}`);
            return;
          }
        }
      }
    }

    const finalCount = await Product.countDocuments();

    console.log(`New products added: ${added}`);
    console.log(`Final product count: ${finalCount}`);

    if (finalCount < TARGET_COUNT) {
      console.warn('Could not reach 200. Check existing SKU conflicts.');
    }

  } catch (error) {
    console.error('Product seeding failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('MongoDB disconnected');
  }
}

seedProducts();

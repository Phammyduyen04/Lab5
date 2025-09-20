require('dotenv').config();
const mongoose = require('mongoose');
const Supplier = require('./models/Supplier');
const Product = require('./models/Product');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/mvc_crud_ps';

async function run() {
  await mongoose.connect(MONGO_URI);
  console.log('Seeding…');
  await Supplier.deleteMany({});
  await Product.deleteMany({});

  const suppliers = await Supplier.insertMany([
    { name: 'Alpha Co', address: '12 Main St', phone: '0988-111-222' },
    { name: 'Beta Ltd', address: '88 Second Ave', phone: '0912-333-444' }
  ]);

  await Product.insertMany([
    { name: 'Phone X', address: 'Warehouse A', phone: '0123-456-789', supplier: suppliers[0]._id },
    { name: 'Laptop Z', address: 'Warehouse B', phone: '0987-654-321', supplier: suppliers[1]._id }
  ]);

  console.log('✅ Done.');
  await mongoose.disconnect();
}
run().catch(e=>{ console.error(e); process.exit(1); });

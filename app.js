require('dotenv').config();
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const methodOverride = require('method-override');
const morgan = require('morgan');

const supplierRoutes = require('./routes/supplierRoutes');
const productRoutes = require('./routes/productRoutes');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/mvc_crud_ps';

// DB connect
mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('Mongo connection error:', err));

// Middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(morgan('dev'));
app.use(express.static(path.join(__dirname, 'public')));

// Views
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Root
app.get('/', (req, res) => {
  res.render('index', { title: 'Home' });
});

// Routes
app.use('/suppliers', supplierRoutes);
app.use('/products', productRoutes);

// 404
app.use((req, res) => {
  res.status(404).render('notfound', { title: '404 - Not Found' });
});

app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));

const Product = require('../models/Product');
const Supplier = require('../models/Supplier');
const { body, validationResult } = require('express-validator');

const isJsonReq = req =>
  req.is('application/json') || req.headers.accept?.includes('application/json');

const msgMap = {
  created: '✅ Thêm sản phẩm thành công!',
  updated: '✅ Cập nhật sản phẩm thành công!',
  deleted: '🗑️ Đã xóa sản phẩm.',
};

exports.validators = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('address').trim().notEmpty().withMessage('Address is required'),
  body('phone').trim().notEmpty().withMessage('Phone is required'),
  body('supplier').trim().notEmpty().withMessage('Supplier is required'),
];

// GET /products
exports.index = async (req, res) => {
  const products = await Product.find().populate('supplier').sort({ createdAt: -1 });
  if (isJsonReq(req)) return res.json({ count: products.length, data: products });
  return res.render('products/list', { title: 'Products', products, message: msgMap[req.query.msg] || null });
};

// GET /products/:id
exports.show = async (req, res) => {
  try {
    const p = await Product.findById(req.params.id).populate('supplier');
    if (!p) return isJsonReq(req) ? res.status(404).json({ error: 'Product not found' }) : res.status(404).render('notfound', { title: 'Not Found' });
    return isJsonReq(req) ? res.json(p) : res.render('products/details', { title: 'Product Details', p });
  } catch (err) {
    return res.status(400).json({ error: 'Invalid ID', details: err.message });
  }
};

// GET /products/new  (form)
exports.newForm = async (req, res) => {
  const suppliers = await Supplier.find().sort({ name: 1 });
  return res.render('products/new', { title: 'New Product', errors: [], data: {}, suppliers, message: null });
};

// POST /products
exports.create = async (req, res) => {
  const errors = validationResult(req);
  const suppliers = await Supplier.find().sort({ name: 1 });

  if (!errors.isEmpty()) {
    if (isJsonReq(req)) return res.status(422).json({ errors: errors.array() });
    return res.status(422).render('products/new', { title: 'New Product', errors: errors.array(), data: req.body, suppliers, message: null });
  }

  try {
    const supplierExists = await Supplier.exists({ _id: req.body.supplier });
    if (!supplierExists) {
      if (isJsonReq(req)) return res.status(400).json({ error: 'Supplier does not exist' });
      return res.status(400).render('products/new', { title: 'New Product', errors: [{ msg: 'Supplier không tồn tại' }], data: req.body, suppliers, message: null });
    }

    const product = await Product.create(req.body);
    const populated = await product.populate('supplier');

    if (isJsonReq(req)) return res.status(201).json(populated);
    return res.redirect('/products?msg=created');
  } catch (err) {
    if (isJsonReq(req)) return res.status(500).json({ error: err.message });
    return res.status(500).render('products/new', { title: 'New Product', errors: [{ msg: 'Server error: ' + err.message }], data: req.body, suppliers, message: null });
  }
};

// GET /products/:id/edit  (form)
exports.editForm = async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) return res.status(404).render('notfound', { title: 'Not Found' });
  const suppliers = await Supplier.find().sort({ name: 1 });
  return res.render('products/edit', { title: 'Edit Product', errors: [], data: p, suppliers, message: null });
};

// PUT /products/:id
exports.update = async (req, res) => {
  const errors = validationResult(req);
  const suppliers = await Supplier.find().sort({ name: 1 });

  if (!errors.isEmpty()) {
    if (isJsonReq(req)) return res.status(422).json({ errors: errors.array() });
    return res.status(422).render('products/edit', { title: 'Edit Product', errors: errors.array(), data: { ...req.body, _id: req.params.id }, suppliers, message: null });
  }

  try {
    if (req.body.supplier) {
      const exists = await Supplier.exists({ _id: req.body.supplier });
      if (!exists) {
        if (isJsonReq(req)) return res.status(400).json({ error: 'Supplier does not exist' });
        return res.status(400).render('products/edit', { title: 'Edit Product', errors: [{ msg: 'Supplier không tồn tại' }], data: { ...req.body, _id: req.params.id }, suppliers, message: null });
      }
    }

    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('supplier');
    if (!product) return isJsonReq(req) ? res.status(404).json({ error: 'Product not found' }) : res.status(404).render('notfound', { title: 'Not Found' });

    if (isJsonReq(req)) return res.json(product);
    return res.redirect('/products?msg=updated');
  } catch (err) {
    if (isJsonReq(req)) return res.status(400).json({ error: 'Update failed', details: err.message });
    return res.status(400).render('products/edit', { title: 'Edit Product', errors: [{ msg: 'Update failed: ' + err.message }], data: { ...req.body, _id: req.params.id }, suppliers, message: null });
  }
};

// DELETE /products/:id
exports.destroy = async (req, res) => {
  try {
    const p = await Product.findByIdAndDelete(req.params.id);
    if (!p) return isJsonReq(req) ? res.status(404).json({ error: 'Product not found' }) : res.status(404).render('notfound', { title: 'Not Found' });

    if (isJsonReq(req)) return res.json({ message: 'Deleted', id: p._id });
    return res.redirect('/products?msg=deleted');
  } catch (err) {
    if (isJsonReq(req)) return res.status(400).json({ error: 'Delete failed', details: err.message });
    return res.redirect('/products?msg=error');
  }
};

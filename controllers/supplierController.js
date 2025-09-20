const Supplier = require('../models/Supplier');
const { body, validationResult } = require('express-validator');

const isJsonReq = req =>
  req.is('application/json') || req.headers.accept?.includes('application/json');

const msgMap = {
  created: '✅ Thêm nhà cung cấp thành công!',
  updated: '✅ Cập nhật nhà cung cấp thành công!',
  deleted: '🗑️ Đã xóa nhà cung cấp.',
};

exports.validators = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('address').trim().notEmpty().withMessage('Address is required'),
  body('phone').trim().notEmpty().withMessage('Phone is required'),
];

// GET /suppliers  (HTML: list, JSON: data)
exports.index = async (req, res) => {
  const suppliers = await Supplier.find().sort({ createdAt: -1 });
  if (isJsonReq(req)) return res.json({ count: suppliers.length, data: suppliers });
  return res.render('suppliers/list', {
    title: 'Suppliers',
    suppliers,
    message: msgMap[req.query.msg] || null,
  });
};

// GET /suppliers/:id
exports.show = async (req, res) => {
  try {
    const s = await Supplier.findById(req.params.id);
    if (!s) return isJsonReq(req)
      ? res.status(404).json({ error: 'Supplier not found' })
      : res.status(404).render('notfound', { title: 'Not Found' });

    return isJsonReq(req) ? res.json(s)
      : res.render('suppliers/details', { title: 'Supplier Details', s });
  } catch (err) {
    return res.status(400).json({ error: 'Invalid ID', details: err.message });
  }
};

// GET /suppliers/new  (form)
exports.newForm = (req, res) => {
  return res.render('suppliers/new', { title: 'New Supplier', errors: [], data: {}, message: null });
};

// POST /suppliers
exports.create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    if (isJsonReq(req)) return res.status(422).json({ errors: errors.array() });
    return res.status(422).render('suppliers/new', { title: 'New Supplier', errors: errors.array(), data: req.body, message: null });
  }
  try {
    const supplier = await Supplier.create(req.body);
    if (isJsonReq(req)) return res.status(201).json(supplier);
    // HTML: quay về list và bật alert
    return res.redirect('/suppliers?msg=created');
  } catch (err) {
    if (isJsonReq(req)) return res.status(500).json({ error: err.message });
    return res.status(500).render('suppliers/new', { title: 'New Supplier', errors: [{ msg: 'Server error: ' + err.message }], data: req.body, message: null });
  }
};

// GET /suppliers/:id/edit  (form)
exports.editForm = async (req, res) => {
  const s = await Supplier.findById(req.params.id);
  if (!s) return res.status(404).render('notfound', { title: 'Not Found' });
  return res.render('suppliers/edit', { title: 'Edit Supplier', errors: [], data: s, message: null });
};

// PUT /suppliers/:id
exports.update = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    if (isJsonReq(req)) return res.status(422).json({ errors: errors.array() });
    return res.status(422).render('suppliers/edit', {
      title: 'Edit Supplier',
      errors: errors.array(),
      data: { ...req.body, _id: req.params.id },
      message: null
    });
  }
  try {
    const supplier = await Supplier.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!supplier) return isJsonReq(req) ? res.status(404).json({ error: 'Supplier not found' }) : res.status(404).render('notfound', { title: 'Not Found' });

    if (isJsonReq(req)) return res.json(supplier);
    return res.redirect('/suppliers?msg=updated');
  } catch (err) {
    if (isJsonReq(req)) return res.status(400).json({ error: 'Update failed', details: err.message });
    return res.status(400).render('suppliers/edit', { title: 'Edit Supplier', errors: [{ msg: 'Update failed: ' + err.message }], data: { ...req.body, _id: req.params.id }, message: null });
  }
};

// DELETE /suppliers/:id
exports.destroy = async (req, res) => {
  try {
    const s = await Supplier.findByIdAndDelete(req.params.id);
    if (!s) return isJsonReq(req) ? res.status(404).json({ error: 'Supplier not found' }) : res.status(404).render('notfound', { title: 'Not Found' });

    if (isJsonReq(req)) return res.json({ message: 'Deleted', id: s._id });
    return res.redirect('/suppliers?msg=deleted');
  } catch (err) {
    if (isJsonReq(req)) return res.status(400).json({ error: 'Delete failed', details: err.message });
    return res.redirect('/suppliers?msg=error');
  }
};

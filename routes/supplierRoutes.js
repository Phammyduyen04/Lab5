const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/supplierController');

router.get('/', ctrl.index);
router.get('/new', ctrl.newForm);
router.post('/', ctrl.validators, ctrl.create);
router.get('/:id', ctrl.show);
router.get('/:id/edit', ctrl.editForm);
router.put('/:id', ctrl.validators, ctrl.update);
router.delete('/:id', ctrl.destroy);

module.exports = router;

const express = require('express');
const router = express.Router();
const ordersController = require('../controllers/ordersController');
const { requireUser } = require('../auth');

router.use(requireUser);

router.get('/', ordersController.list);
router.post('/', ordersController.create);

module.exports = router;

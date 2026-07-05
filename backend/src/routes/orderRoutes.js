const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('booker'), createOrder);
router.get('/my', protect, authorize('booker'), getMyOrders);
router.put('/:id/cancel', protect, authorize('booker'), cancelOrder);

router.get('/', protect, authorize('admin'), getAllOrders);
router.put('/:id/status', protect, authorize('admin'), updateOrderStatus);

router.get('/:id', protect, getOrderById);

module.exports = router;
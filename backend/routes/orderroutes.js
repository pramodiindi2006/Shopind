const express = require('express');
const router = express.Router();
const { createOrder, myOrders, getOrders, getOrderById, updateOrderStatus } = require('../controller/ordercontroller');
const protect = require('../middleware/authmiddlerware');
const admin = require('../middleware/adminmiddleware');

router.route('/')
    .post(protect, createOrder)
    .get(protect, admin, getOrders);
router.route('/my-orders').get(protect, myOrders);
router.route('/:id')
    .get(protect, getOrderById)
    .put(protect, admin, updateOrderStatus);

module.exports = router;    
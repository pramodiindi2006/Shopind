const mongoose = require('mongoose');
const Order = require('../models/order');
const sendEmail = require('../utils/sendemail');

const createOrder = async (req, res) => {
    const { products, totalAmount, address, paymentMethod } = req.body;
    const requiredAddressFields = ['fullname', 'street', 'city', 'state', 'country'];

    if (!Array.isArray(products) || products.length === 0) {
        return res.status(400).json({ message: 'At least one product is required' });
    }
    if (!Number.isFinite(totalAmount) || totalAmount < 0) {
        return res.status(400).json({ message: 'A valid totalAmount is required' });
    }
    if (!address || requiredAddressFields.some((field) => !address[field])) {
        return res.status(400).json({ message: 'A complete address is required' });
    }
    if (!paymentMethod) {
        return res.status(400).json({ message: 'paymentMethod is required' });
    }

    try {
        const order = await Order.create({
            user: req.user._id,
            products,
            totalAmount,
            address,
            paymentMethod
        });

        try {
            await sendEmail(
                req.user.email,
                'Order Confirmation',
                `Thank you for your order! Your order ID is ${order._id}.`
            );
        } catch (emailError) {
            console.error('Order saved, but confirmation email failed:', emailError);
        }

        return res.status(201).json(order);
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

const myOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id });
        return res.json(orders);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const getOrders = async (req, res) => {
    try {
        const orders = await Order.find();
        return res.json(orders);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const getOrderById = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid order ID' });
    }

    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        if (req.user.role !== 'admin' && !order.user.equals(req.user._id)) {
            return res.status(403).json({ message: 'Not authorized to view this order' });
        }

        return res.json(order);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const updateOrderStatus = async (req, res) => {
    const allowedStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    const { status } = req.body;

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({ message: 'Invalid order status' });
    }
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid order ID' });
    }

    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        order.status = status;
        await order.save();
        return res.json(order);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createOrder,
    myOrders,
    getOrders,
    getOrderById,
    updateOrderStatus
};

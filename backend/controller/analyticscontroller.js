const Order = require('../models/order');
const User = require('../models/user');
const Product = require('../models/product');

const getadminstats = async (req, res) => {
    try {
        const [usercount, productcount, ordercount, revenueResult] = await Promise.all([
            User.countDocuments(),
            Product.countDocuments(),
            Order.countDocuments(),
            Order.aggregate([
                {
                    $group: {
                        _id: null,
                        totalrevenue: { $sum: '$totalAmount' }
                    }
                }
            ])
        ]);

        return res.status(200).json({
            success: true,
            usercount,
            productcount,
            ordercount,
            totalrevenue: revenueResult[0]?.totalrevenue ?? 0
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getuserstats = async (req, res) => {
    try {
        const [totalorders, spendingResult] = await Promise.all([
            Order.countDocuments({ user: req.user._id }),
            Order.aggregate([
                { $match: { user: req.user._id } },
                {
                    $group: {
                        _id: null,
                        totalspent: { $sum: '$totalAmount' }
                    }
                }
            ])
        ]);

        return res.status(200).json({
            success: true,
            totalorders,
            totalspent: spendingResult[0]?.totalspent ?? 0
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = { getadminstats, getuserstats };

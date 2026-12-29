const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/user');
const Product = require('./models/product');
const Order = require('./models/order');

dotenv.config();

const DEMO_PASSWORD = 'Demo123!';

const seedDatabase = async () => {
    if (process.env.NODE_ENV === 'production') {
        throw new Error('Refusing to seed the production database.');
    }

    await connectDB();

    const password = await bcrypt.hash(DEMO_PASSWORD, 10);
    const admin = await User.findOneAndUpdate(
        { email: 'demo.admin@example.com' },
        {
            $set: {
                name: 'Demo Admin',
                password,
                role: 'admin',
                verified: true
            },
            $setOnInsert: { email: 'demo.admin@example.com' }
        },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );

    const customer = await User.findOneAndUpdate(
        { email: 'demo.customer@example.com' },
        {
            $set: {
                name: 'Demo Customer',
                password,
                role: 'user',
                verified: true
            },
            $setOnInsert: { email: 'demo.customer@example.com' }
        },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );

    const productData = [
        {
            name: 'Demo Wireless Headphones',
            description: 'Comfortable wireless headphones for everyday listening.',
            price: 2499,
            category: 'Electronics',
            stock: 25,
            rating: 4.5,
            numberOfReviews: 12,
            imageURL: 'https://placehold.co/600x400?text=Wireless+Headphones'
        },
        {
            name: 'Demo Smart Watch',
            description: 'A simple smartwatch for notifications and activity tracking.',
            price: 3999,
            category: 'Electronics',
            stock: 18,
            rating: 4.2,
            numberOfReviews: 8,
            imageURL: 'https://placehold.co/600x400?text=Smart+Watch'
        },
        {
            name: 'Demo Travel Backpack',
            description: 'A durable backpack with plenty of space for daily essentials.',
            price: 1799,
            category: 'Accessories',
            stock: 30,
            rating: 4.7,
            numberOfReviews: 20,
            imageURL: 'https://placehold.co/600x400?text=Travel+Backpack'
        }
    ];

    const products = [];
    for (const data of productData) {
        const product = await Product.findOneAndUpdate(
            { name: data.name },
            { $setOnInsert: data },
            { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
        );
        products.push(product);
    }

    const orderData = [
        {
            user: customer._id,
            products: [{ product: products[0]._id, quantity: 1, price: 2499 }],
            totalAmount: 2499,
            address: {
                fullname: 'Demo Customer',
                street: '1 Demo Seed Street',
                city: 'Mumbai',
                state: 'Maharashtra',
                country: 'India'
            },
            status: 'Delivered',
            paymentMethod: 'Cash on Delivery',
            paymentStatus: 'Paid'
        },
        {
            user: customer._id,
            products: [
                { product: products[1]._id, quantity: 1, price: 3999 },
                { product: products[2]._id, quantity: 1, price: 1799 }
            ],
            totalAmount: 5798,
            address: {
                fullname: 'Demo Customer',
                street: '2 Demo Seed Street',
                city: 'Pune',
                state: 'Maharashtra',
                country: 'India'
            },
            status: 'Processing',
            paymentMethod: 'Cash on Delivery',
            paymentStatus: 'Pending'
        }
    ];

    for (const data of orderData) {
        await Order.findOneAndUpdate(
            {
                user: customer._id,
                paymentMethod: data.paymentMethod,
                'address.street': data.address.street
            },
            { $setOnInsert: data },
            { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
        );
    }

    console.log(`Seed data ready: ${admin.email}, ${customer.email}, ${products.length} products, ${orderData.length} orders.`);
    console.log(`Demo login password: ${DEMO_PASSWORD}`);
};

seedDatabase()
    .catch((error) => {
        console.error('Database seeding failed:', error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });
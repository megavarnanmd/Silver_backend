const express = require('express');
const Customer = require('../models/Customer');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/customers/me — get current customer's loyalty data (protected)
// Auto-creates Customer record if missing, retroactively awards points from delivered orders
router.get('/me', protect, async (req, res) => {
    try {
        const Order = require('../models/Order');
        const userEmail = req.user.email.toLowerCase();
        let customer = await Customer.findOne({ email: userEmail });

        // Auto-create Customer record if the user doesn't have one
        if (!customer) {
            // Check if this user has any orders (by email)
            const deliveredOrders = await Order.find({
                customerEmail: { $regex: new RegExp(`^${userEmail}$`, 'i') },
                status: 'delivered',
            });

            let totalSpend = 0;
            let totalOrders = 0;
            let loyaltyPoints = 0;
            const pointsHistory = [];

            // Count all orders (not just delivered) for totalOrders
            const allOrders = await Order.find({
                customerEmail: { $regex: new RegExp(`^${userEmail}$`, 'i') },
            });
            totalOrders = allOrders.length;
            allOrders.forEach(o => { totalSpend += o.grandTotal || 0; });

            // Award points from delivered orders retroactively
            deliveredOrders.forEach(order => {
                const pts = Math.floor(order.grandTotal / 100);
                if (pts > 0) {
                    loyaltyPoints += pts;
                    pointsHistory.push({
                        date: order.updatedAt || order.createdAt,
                        type: 'earned',
                        points: pts,
                        orderId: order.orderId,
                        note: 'Earned on delivery',
                    });
                }
            });

            customer = await Customer.create({
                name: req.user.name,
                email: userEmail,
                phone: req.user.phone || '',
                loyaltyPoints,
                totalSpend,
                totalOrders,
                lastPurchase: allOrders.length > 0 ? allOrders[0].createdAt : new Date(),
                pointsHistory,
            });
            customer.recalculateTier();
            await customer.save();

            // Link customerId to all unlinked orders
            await Order.updateMany(
                { customerEmail: { $regex: new RegExp(`^${userEmail}$`, 'i') }, $or: [{ customerId: null }, { customerId: { $exists: false } }] },
                { $set: { customerId: customer._id } }
            );
        }

        res.json(customer);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/customers — list all (protected)
router.get('/', protect, async (req, res) => {
    try {
        const { search } = req.query;
        const filter = {};
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } },
            ];
        }
        const customers = await Customer.find(filter).sort({ lastPurchase: -1 });
        res.json(customers);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/customers/:id — single customer (protected)
router.get('/:id', protect, async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id);
        if (!customer) return res.status(404).json({ error: 'Customer not found' });
        res.json(customer);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/customers — create new customer
router.post('/', async (req, res) => {
    try {
        const customer = await Customer.create(req.body);
        res.status(201).json(customer);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// PUT /api/customers/:id — update customer (protected)
router.put('/:id', protect, async (req, res) => {
    try {
        const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!customer) return res.status(404).json({ error: 'Customer not found' });
        res.json(customer);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;

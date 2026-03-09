const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const SilverRate = require('../models/SilverRate');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/orders — list all (protected)
router.get('/', protect, async (req, res) => {
    try {
        const { status, search } = req.query;
        const filter = {};
        if (status) filter.status = status;
        if (search) {
            filter.$or = [
                { orderId: { $regex: search, $options: 'i' } },
                { customerName: { $regex: search, $options: 'i' } },
            ];
        }
        const orders = await Order.find(filter).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/orders/:id — single order (protected)
router.get('/:id', protect, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ error: 'Order not found' });
        res.json(order);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/orders — create order (locks silver rate, updates stock, awards points)
router.post('/', async (req, res) => {
    try {
        const { customerId, customerName, customerPhone, customerEmail, items, loyaltyPointsRedeemed, shippingAddress, paymentMethod, razorpayOrderId, razorpayPaymentId, razorpaySignature, paymentStatus } = req.body;

        // Get current silver rate
        const currentRate = await SilverRate.getCurrent();
        const silverRateAtOrder = currentRate.ratePerGram;

        // Process items, calculate prices, check stock
        const processedItems = [];
        let subtotal = 0;
        let gstTotal = 0;

        for (const item of items) {
            // Accept both 'productId' and 'product' field names
            const prodId = item.productId || item.product;
            const product = await Product.findById(prodId);
            if (!product) throw new Error(`Product ${prodId} not found`);
            if (product.stock < item.quantity) throw new Error(`Insufficient stock for ${product.name}`);

            let unitPrice, gst;
            if (product.pricingType === 'fixed') {
                unitPrice = product.fixedPrice;
                gst = unitPrice * 0.03;
            } else {
                const basePrice = product.weightGrams * silverRateAtOrder * (product.purity / 100);
                const making = basePrice * (product.makingCharge / 100);
                unitPrice = basePrice + making;
                gst = unitPrice * 0.03;
            }

            const total = (unitPrice + gst) * item.quantity;
            subtotal += unitPrice * item.quantity;
            gstTotal += gst * item.quantity;

            processedItems.push({
                productId: product._id,
                name: product.name,
                sku: product.sku,
                quantity: item.quantity,
                weightGrams: product.weightGrams,
                purity: product.purity,
                silverRateAtOrder,
                makingCharge: product.makingCharge,
                variation: item.variation || '',
                unitPrice,
                gst,
                total,
            });

            // Decrement stock
            await Product.findByIdAndUpdate(product._id, { $inc: { stock: -item.quantity } });
        }

        // Calculate loyalty discount
        const loyaltyDiscount = (loyaltyPointsRedeemed || 0) * 0.25;
        const grandTotal = Math.max(0, subtotal + gstTotal - loyaltyDiscount);

        // Generate order ID
        const orderId = await Order.generateOrderId();

        const order = await Order.create({
            orderId,
            customerId,
            customerName,
            customerPhone,
            customerEmail,
            shippingAddress: shippingAddress || {},
            paymentMethod: paymentMethod || 'Cash on Delivery',
            razorpayOrderId: razorpayOrderId || '',
            razorpayPaymentId: razorpayPaymentId || '',
            razorpaySignature: razorpaySignature || '',
            paymentStatus: paymentStatus || 'pending',
            items: processedItems,
            subtotal,
            gstTotal,
            loyaltyPointsRedeemed: loyaltyPointsRedeemed || 0,
            loyaltyDiscount,
            grandTotal,
            status: 'pending',
            silverRateAtOrder,
        });

        // Deduct redeemed loyalty points and update customer stats
        // NOTE: Points are EARNED only upon delivery (see PUT /:id/status handler)
        if (customerId) {
            const customer = await Customer.findById(customerId);
            if (customer) {
                // Deduct redeemed points
                if (loyaltyPointsRedeemed > 0) {
                    customer.loyaltyPoints = customer.loyaltyPoints - loyaltyPointsRedeemed;
                    customer.pointsHistory.push({
                        date: new Date(),
                        type: 'redeemed',
                        points: loyaltyPointsRedeemed,
                        orderId: order.orderId,
                        note: 'Redeemed on order',
                    });
                }
                // Update purchase stats
                customer.totalSpend += grandTotal;
                customer.totalOrders += 1;
                customer.lastPurchase = new Date();
                customer.recalculateTier();
                await customer.save();
            }
        }

        res.status(201).json(order);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// PUT /api/orders/:id/status — update order status (protected)
router.put('/:id/status', protect, async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['pending', 'confirmed', 'ready', 'dispatched', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
        if (!order) return res.status(404).json({ error: 'Order not found' });

        // If cancelled, restore stock
        if (status === 'cancelled') {
            for (const item of order.items) {
                await Product.findByIdAndUpdate(item.productId, { $inc: { stock: item.quantity } });
            }
        }

        // If delivered, award loyalty points to the customer
        if (status === 'delivered' && order.customerId) {
            const customer = await Customer.findById(order.customerId);
            if (customer) {
                const pointsEarned = Math.floor(order.grandTotal / 100);
                customer.loyaltyPoints += pointsEarned;
                customer.pointsHistory.push({
                    date: new Date(),
                    type: 'earned',
                    points: pointsEarned,
                    orderId: order.orderId,
                    note: 'Earned on delivery',
                });
                customer.recalculateTier();
                await customer.save();
            }
        }

        res.json(order);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;

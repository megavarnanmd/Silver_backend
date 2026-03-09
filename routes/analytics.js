const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/analytics/dashboard — computed KPIs and chart data (protected)
router.get('/dashboard', protect, async (req, res) => {
    try {
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const yesterdayStart = new Date(todayStart); yesterdayStart.setDate(yesterdayStart.getDate() - 1);
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

        // Today's revenue
        const todayOrders = await Order.find({
            createdAt: { $gte: todayStart },
            status: { $ne: 'cancelled' },
        });
        const todayRevenue = todayOrders.reduce((sum, o) => sum + o.grandTotal, 0);

        // Yesterday's revenue
        const yesterdayOrders = await Order.find({
            createdAt: { $gte: yesterdayStart, $lt: todayStart },
            status: { $ne: 'cancelled' },
        });
        const yesterdayRevenue = yesterdayOrders.reduce((sum, o) => sum + o.grandTotal, 0);

        // Month orders
        const monthOrders = await Order.countDocuments({
            createdAt: { $gte: monthStart },
            status: { $ne: 'cancelled' },
        });
        const lastMonthOrders = await Order.countDocuments({
            createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd },
            status: { $ne: 'cancelled' },
        });

        // New customers this month vs last
        const newCustomers = await Customer.countDocuments({ joinDate: { $gte: monthStart } });
        const lastMonthNewCustomers = await Customer.countDocuments({
            joinDate: { $gte: lastMonthStart, $lte: lastMonthEnd },
        });

        // Low stock count
        const lowStockCount = await Product.countDocuments({
            isActive: true,
            $expr: { $lte: ['$stock', '$reorderLevel'] },
            stock: { $gt: 0 },
        });

        // Revenue trend (last 30 days)
        const thirtyDaysAgo = new Date(); thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const revenueAgg = await Order.aggregate([
            { $match: { createdAt: { $gte: thirtyDaysAgo }, status: { $ne: 'cancelled' } } },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                    revenue: { $sum: '$grandTotal' },
                },
            },
            { $sort: { _id: 1 } },
        ]);
        const revenueData = revenueAgg.map(r => ({ date: r._id, revenue: r.revenue }));

        // Top products by revenue
        const topProductsAgg = await Order.aggregate([
            { $match: { status: { $ne: 'cancelled' } } },
            { $unwind: '$items' },
            {
                $group: {
                    _id: '$items.name',
                    revenue: { $sum: '$items.total' },
                },
            },
            { $sort: { revenue: -1 } },
            { $limit: 10 },
        ]);
        const topProducts = topProductsAgg.map(p => ({ name: p._id, revenue: p.revenue }));

        // Category breakdown (by order count)
        const categoryAgg = await Order.aggregate([
            { $match: { status: { $ne: 'cancelled' } } },
            { $unwind: '$items' },
            { $lookup: { from: 'products', localField: 'items.productId', foreignField: '_id', as: 'product' } },
            { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: '$product.category',
                    value: { $sum: 1 },
                },
            },
        ]);
        const categoryBreakdown = categoryAgg
            .filter(c => c._id)
            .map(c => ({ category: c._id.charAt(0).toUpperCase() + c._id.slice(1) + 's', value: c.value }));

        // Stock health by category
        const stockAgg = await Product.aggregate([
            { $match: { isActive: true } },
            {
                $group: {
                    _id: '$category',
                    inStock: { $sum: { $cond: [{ $gt: ['$stock', '$reorderLevel'] }, 1, 0] } },
                    lowStock: { $sum: { $cond: [{ $and: [{ $gt: ['$stock', 0] }, { $lte: ['$stock', '$reorderLevel'] }] }, 1, 0] } },
                    outOfStock: { $sum: { $cond: [{ $eq: ['$stock', 0] }, 1, 0] } },
                },
            },
        ]);
        const stockHealth = stockAgg.map(s => ({
            category: s._id.charAt(0).toUpperCase() + s._id.slice(1) + 's',
            inStock: s.inStock,
            lowStock: s.lowStock,
            outOfStock: s.outOfStock,
        }));

        res.json({
            todayRevenue,
            yesterdayRevenue,
            monthOrders,
            lastMonthOrders,
            newCustomers,
            lastMonthNewCustomers,
            lowStockCount,
            revenueData,
            topProducts,
            categoryBreakdown,
            stockHealth,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;

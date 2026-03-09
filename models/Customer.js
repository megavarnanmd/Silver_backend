const mongoose = require('mongoose');

const pointsHistorySchema = new mongoose.Schema({
    date: { type: Date, required: true },
    type: { type: String, enum: ['earned', 'redeemed'], required: true },
    points: { type: Number, required: true },
    orderId: { type: String },
    note: { type: String, default: '' },
}, { _id: false });

const customerSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: '', trim: true },
    address: { type: String, default: '' },
    loyaltyPoints: { type: Number, default: 0, min: 0 },
    totalSpend: { type: Number, default: 0 },
    tier: {
        type: String,
        enum: ['bronze', 'silver', 'gold'],
        default: 'bronze',
    },
    totalOrders: { type: Number, default: 0 },
    pointsHistory: [pointsHistorySchema],
    joinDate: { type: Date, default: Date.now },
    lastPurchase: { type: Date, default: null },
}, { timestamps: true });

// Auto-compute tier based on totalSpend
customerSchema.methods.recalculateTier = function () {
    if (this.totalSpend >= 25000) this.tier = 'gold';
    else if (this.totalSpend >= 10000) this.tier = 'silver';
    else this.tier = 'bronze';
};

customerSchema.index({ name: 'text', email: 'text', phone: 'text' });

module.exports = mongoose.model('Customer', customerSchema);

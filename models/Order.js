const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    sku: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    weightGrams: { type: Number, required: true },
    purity: { type: Number, required: true },
    silverRateAtOrder: { type: Number, required: true },
    makingCharge: { type: Number, default: 0 },
    variation: { type: String, default: '' },
    unitPrice: { type: Number, required: true },
    gst: { type: Number, required: true },
    total: { type: Number, required: true },
}, { _id: false });

const orderSchema = new mongoose.Schema({
    orderId: { type: String, required: true, unique: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    customerName: { type: String, required: true },
    customerPhone: { type: String, default: '' },
    customerEmail: { type: String, default: '' },
    shippingAddress: {
        line1: { type: String, default: '' },
        line2: { type: String, default: '' },
        city: { type: String, default: '' },
        state: { type: String, default: '' },
        pincode: { type: String, default: '' },
    },
    paymentMethod: { type: String, default: 'Cash on Delivery' },
    razorpayOrderId: { type: String, default: '' },
    razorpayPaymentId: { type: String, default: '' },
    razorpaySignature: { type: String, default: '' },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed'],
        default: 'pending',
    },
    items: [orderItemSchema],
    subtotal: { type: Number, required: true },
    gstTotal: { type: Number, required: true },
    loyaltyPointsRedeemed: { type: Number, default: 0 },
    loyaltyDiscount: { type: Number, default: 0 },
    grandTotal: { type: Number, required: true },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'ready', 'dispatched', 'delivered', 'cancelled'],
        default: 'pending',
    },
    silverRateAtOrder: { type: Number, required: true },
}, { timestamps: true });

// Generate sequential order ID
orderSchema.statics.generateOrderId = async function () {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const count = await this.countDocuments({
        createdAt: {
            $gte: new Date(today.setHours(0, 0, 0, 0)),
            $lt: new Date(today.setHours(23, 59, 59, 999)),
        },
    });
    return `ORD-${dateStr}-${String(count + 1).padStart(3, '0')}`;
};

orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ customerId: 1 });

module.exports = mongoose.model('Order', orderSchema);

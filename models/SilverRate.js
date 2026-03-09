const mongoose = require('mongoose');

const silverRateSchema = new mongoose.Schema({
    ratePerGram: { type: Number, required: true },
    source: { type: String, enum: ['api', 'manual'], default: 'api' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    gstPercent: { type: Number, default: 3 },
}, { timestamps: true });

// Always get the latest rate
silverRateSchema.statics.getCurrent = async function () {
    const latest = await this.findOne().sort({ createdAt: -1 });
    if (!latest) {
        // Fallback — never return ₹0
        return { ratePerGram: 92.50, source: 'fallback', gstPercent: 3, updatedAt: new Date() };
    }
    return latest;
};

module.exports = mongoose.model('SilverRate', silverRateSchema);

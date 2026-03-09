const mongoose = require('mongoose');

const sizeRowSchema = new mongoose.Schema({
    label: { type: String, required: true },
    us: { type: String, default: '' },
    uk: { type: String, default: '' },
    eu: { type: String, default: '' },
    circumference: { type: String, default: '' },
    diameter: { type: String, default: '' },
    innerDia: { type: String, default: '' },
    length: { type: String, default: '' },
    isPopular: { type: Boolean, default: false },
}, { _id: false });

const sizeGuideSchema = new mongoose.Schema({
    category: {
        type: String,
        required: true,
        unique: true,
        enum: ['ring', 'necklace', 'bracelet', 'bangle', 'anklet', 'chain'],
    },
    displayName: { type: String, required: true },
    icon: { type: String, default: 'ruler' },
    steps: [{ type: String }],
    tips: [{ type: String }],
    sizeChart: [sizeRowSchema],
}, { timestamps: true });

module.exports = mongoose.model('SizeGuide', sizeGuideSchema);

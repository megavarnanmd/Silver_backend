const mongoose = require('mongoose');

const storeSettingsSchema = new mongoose.Schema({
    name: { type: String, required: true },
    tagline: { type: String, default: '' },
    address: { type: String, default: '' },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    gstNumber: { type: String, default: '' },
    returnPolicy: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('StoreSettings', storeSettingsSchema);

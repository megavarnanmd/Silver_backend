const mongoose = require('mongoose');

const variationSchema = new mongoose.Schema({
    label: { type: String, required: true },
    value: { type: String, required: true },
}, { _id: false });

const productSchema = new mongoose.Schema({
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    brand: { type: String, default: 'Silver Jewellery' },
    category: {
        type: String,
        required: true,
        enum: [
            // Jewellery
            'ring', 'earrings', 'earring', 'necklace', 'chain', 'bangle', 'anklet', 'nose-pin', 'nose-ring',
            'bracelet', 'waist-belt', 'toe-ring', 'head-ornament', 'armlet', 'mangalsutra',
            'thumb-ring', 'hair-pin', 'hair-chain', 'forehead-jewelry', 'shoulder-ornament',
            'ear-chain', 'hip-chain', 'finger-ring-set', 'neck-choker', 'pendant', 'locket',
            // Religious & Pooja Items
            'oil-lamp', 'pooja-plate', 'offering-bowl', 'incense-holder', 'god-idol', 'pooja-bell',
            'conch-shell-stand', 'silver-flowers', 'kumkum-box', 'deepam', 'kalash-pot',
            'coconut-shell-cover', 'mini-chariot', 'feet-idol', 'camphor-holder', 'tulsi-pot',
            'sandal-paste-container', 'abhishekam-pot', 'archana-plate', 'pooja-tray',
            'peacock-lamp-stand', 'snake-idol', 'elephant-idol', 'navagraha-idol-set',
            'garland-stand', 'holy-water-pot', 'vilakku-stand', 'pooja-spoon', 'temple-tower',
            'fruit-offering-tray',
            // Utensils & Household
            'tumbler', 'dinner-plate', 'katori', 'serving-spoon', 'tea-spoon', 'tray',
            'tea-cup-saucer', 'milk-pot', 'water-jug', 'salt-box', 'pickle-jar', 'fruit-bowl',
            'soup-bowl', 'ladle', 'butter-dish', 'sugar-bowl', 'coffee-cup', 'serving-bowl',
            'rice-spoon', 'dessert-bowl', 'gravy-boat', 'napkin-ring', 'coaster', 'candle-stand',
            'flower-vase',
            // Gift Articles & Coins
            'silver-coin', 'silver-bar', 'photo-frame', 'key-chain', 'silver-pen', 'card-holder',
            'bookmark', 'figurine', 'trophy', 'baby-rattle', 'decorative-elephant',
            'decorative-peacock', 'silver-tree', 'miniature-chariot', 'antique-box',
            'wine-glass-set', 'decorative-plate', 'wall-hanging', 'clock', 'nameplate',
            'table-decor', 'jewelry-box', 'wedding-gift-set', 'anniversary-gift-set',
            'festival-gift-set',
        ],
    },
    gender: {
        type: String,
        enum: ['male', 'female', 'unisex'],
        default: 'unisex',
    },
    description: { type: String, default: '' },
    features: [{ type: String }],
    specifications: { type: Map, of: String, default: {} },
    images: [{ type: String }],
    pricingType: { type: String, enum: ['weight', 'fixed'], default: 'weight' },
    fixedPrice: { type: Number, default: null },
    weightGrams: { type: Number, required: true },
    purity: { type: Number, required: true, enum: [92.5, 99.9] },
    makingCharge: { type: Number, default: 0 },
    originalPrice: { type: Number, default: null },
    variations: [variationSchema],
    stock: { type: Number, required: true, default: 0, min: 0 },
    reorderLevel: { type: Number, default: 5 },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    reviews: [{
        name: { type: String, required: true },
        rating: { type: Number, min: 1, max: 5, required: true },
        comment: { type: String, default: '' },
        date: { type: Date, default: Date.now },
    }],
}, { timestamps: true });

// Index for search and filtering
productSchema.index({ name: 'text', sku: 'text' });
productSchema.index({ category: 1, purity: 1 });
productSchema.index({ isActive: 1, isFeatured: 1 });

module.exports = mongoose.model('Product', productSchema);

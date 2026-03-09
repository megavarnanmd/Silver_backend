const express = require('express');
const StoreSettings = require('../models/StoreSettings');

const router = express.Router();

// GET /api/store-settings — public
router.get('/', async (req, res) => {
    try {
        const settings = await StoreSettings.findOne();
        if (!settings) {
            return res.json({
                name: 'Radha Velli Mahaal',
                tagline: "Perundurai's Finest Silver Jewellery",
                address: '132, Kunnathur Nall Road, Perundurai, Tamil Nadu – 638052',
                phone: '+91 98657 23388',
                email: 'info@radhavellimahaal.com',
                gstNumber: '33AABCR1234F1ZG',
                returnPolicy: 'Exchange within 7 days of purchase with original invoice. No cash refunds.',
            });
        }
        res.json(settings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;

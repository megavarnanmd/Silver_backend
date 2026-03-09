const express = require('express');
const SizeGuide = require('../models/SizeGuide');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/sizeguides — list all categories (public)
router.get('/', async (req, res) => {
    try {
        const guides = await SizeGuide.find().select('category displayName icon updatedAt').sort('category');
        res.json(guides);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/sizeguides/:category — get full data for a category (public)
router.get('/:category', async (req, res) => {
    try {
        const guide = await SizeGuide.findOne({ category: req.params.category });
        if (!guide) return res.status(404).json({ error: 'Size guide not found' });
        res.json(guide);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PUT /api/sizeguides/:category — update (admin only)
router.put('/:category', protect, adminOnly, async (req, res) => {
    try {
        const guide = await SizeGuide.findOneAndUpdate(
            { category: req.params.category },
            {
                displayName: req.body.displayName,
                icon: req.body.icon,
                steps: req.body.steps,
                tips: req.body.tips,
                sizeChart: req.body.sizeChart,
            },
            { new: true, runValidators: true, upsert: true }
        );
        res.json(guide);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;

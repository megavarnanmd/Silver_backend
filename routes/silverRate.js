const express = require('express');
const SilverRate = require('../models/SilverRate');
const { protect, adminOnly } = require('../middleware/auth');
const { refreshAndSaveRate } = require('../services/silverRateFetcher');

const router = express.Router();

// GET /api/silver-rate — get current rate (public)
// Returns the latest rate from DB
router.get('/', async (req, res) => {
    try {
        const rate = await SilverRate.getCurrent();
        res.json(rate);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/silver-rate/refresh — fetch live rate from external APIs and save
// This is called by the frontend "refresh" button
router.post('/refresh', async (req, res) => {
    try {
        const rate = await refreshAndSaveRate();
        res.json(rate);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PUT /api/silver-rate — manual override (admin only)
router.put('/', protect, adminOnly, async (req, res) => {
    try {
        const { ratePerGram } = req.body;
        if (!ratePerGram || ratePerGram <= 0) {
            return res.status(400).json({ error: 'Valid rate is required' });
        }

        const rate = await SilverRate.create({
            ratePerGram: Number(ratePerGram),
            source: 'manual',
            updatedBy: req.user._id,
        });

        res.json(rate);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;

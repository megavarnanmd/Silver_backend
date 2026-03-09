const express = require('express');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');
const { uploadProductImages } = require('../middleware/upload');

const router = express.Router();

// GET /api/products — list all (public)
router.get('/', async (req, res) => {
    try {
        const { category, purity, search, sort, featured, active } = req.query;
        const filter = {};

        if (active !== 'false') filter.isActive = true;
        if (category) filter.category = category;
        if (purity) filter.purity = Number(purity);
        if (featured === 'true') filter.isFeatured = true;
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { sku: { $regex: search, $options: 'i' } },
                { category: { $regex: search, $options: 'i' } },
            ];
        }

        let sortOption = { createdAt: -1 };
        if (sort === 'price-low') sortOption = { weightGrams: 1 };
        else if (sort === 'price-high') sortOption = { weightGrams: -1 };
        else if (sort === 'weight') sortOption = { weightGrams: 1 };
        else if (sort === 'name') sortOption = { name: 1 };

        const products = await Product.find(filter).sort(sortOption);
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/products/:id — single product (public)
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ error: 'Product not found' });
        res.json(product);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/products — create (admin only, with images)
router.post('/', protect, adminOnly, (req, res, next) => {
    uploadProductImages(req, res, (err) => {
        if (err) return res.status(400).json({ error: err.message });
        next();
    });
}, async (req, res) => {
    try {
        const images = req.files ? req.files.map(f => `/uploads/products/${f.filename}`) : [];
        const variations = req.body.variations ? JSON.parse(req.body.variations) : [];

        const product = await Product.create({
            sku: req.body.sku,
            name: req.body.name,
            category: req.body.category,
            description: req.body.description || '',
            images,
            pricingType: req.body.pricingType || 'weight',
            fixedPrice: req.body.fixedPrice || null,
            weightGrams: Number(req.body.weightGrams),
            purity: Number(req.body.purity),
            makingCharge: Number(req.body.makingCharge) || 0,
            variations,
            stock: Number(req.body.stock) || 0,
            reorderLevel: Number(req.body.reorderLevel) || 5,
            isActive: req.body.isActive !== 'false',
            isFeatured: req.body.isFeatured === 'true',
        });

        res.status(201).json(product);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// PUT /api/products/:id — update (admin only)
router.put('/:id', protect, adminOnly, (req, res, next) => {
    uploadProductImages(req, res, (err) => {
        if (err) return res.status(400).json({ error: err.message });
        next();
    });
}, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ error: 'Product not found' });

        // Merge new images with existing if provided
        let images = product.images;
        if (req.files && req.files.length > 0) {
            const newImages = req.files.map(f => `/uploads/products/${f.filename}`);
            // If keepExisting flag, append; otherwise replace
            if (req.body.keepExistingImages === 'true') {
                images = [...images, ...newImages];
            } else {
                images = newImages;
            }
        }
        // If explicit images array sent (e.g. reordered list of existing URLs)
        if (req.body.existingImages) {
            const existing = JSON.parse(req.body.existingImages);
            images = [...existing, ...images.filter(img => !existing.includes(img) && img.startsWith('/uploads'))];
        }

        const variations = req.body.variations ? JSON.parse(req.body.variations) : product.variations;

        const updated = await Product.findByIdAndUpdate(
            req.params.id,
            {
                ...req.body,
                images,
                variations,
                weightGrams: req.body.weightGrams ? Number(req.body.weightGrams) : product.weightGrams,
                purity: req.body.purity ? Number(req.body.purity) : product.purity,
                makingCharge: req.body.makingCharge !== undefined ? Number(req.body.makingCharge) : product.makingCharge,
                stock: req.body.stock !== undefined ? Number(req.body.stock) : product.stock,
                reorderLevel: req.body.reorderLevel !== undefined ? Number(req.body.reorderLevel) : product.reorderLevel,
            },
            { new: true, runValidators: true }
        );

        res.json(updated);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// DELETE /api/products/:id — delete (admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) return res.status(404).json({ error: 'Product not found' });
        res.json({ message: 'Product deleted', _id: product._id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const Item = require('../models/Item');
const { protect } = require('../middleware/authMiddleware');

// ─── GET /api/items/search?name=xyz ──────────────────────────────────────────
// IMPORTANT: This must come BEFORE /:id route
router.get('/search', async (req, res) => {
    try {
        const { name, category } = req.query;
        const query = {};

        if (name) query.itemName = { $regex: name, $options: 'i' };
        if (category) query.category = { $regex: category, $options: 'i' };

        const items = await Item.find(query).populate('reportedBy', 'name email');
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// ─── GET /api/items ───────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
    try {
        const items = await Item.find()
            .populate('reportedBy', 'name email')
            .sort({ createdAt: -1 });
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// ─── GET /api/items/:id ───────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
    try {
        const item = await Item.findById(req.params.id).populate('reportedBy', 'name email');
        if (!item) return res.status(404).json({ message: 'Item not found' });
        res.json(item);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// ─── POST /api/items ──────────────────────────────────────────────────── (Protected)
router.post('/', protect, async (req, res) => {
    try {
        const { itemName, description, type, category, location, date, contactInfo } = req.body;

        if (!itemName || !description || !type || !category || !location || !date || !contactInfo) {
            return res.status(400).json({ message: 'Please fill all required fields' });
        }

        const item = await Item.create({
            itemName,
            description,
            type,
            category,
            location,
            date,
            contactInfo,
            reportedBy: req.user._id,
        });

        res.status(201).json(item);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// ─── PUT /api/items/:id ───────────────────────────────────────────────── (Protected)
router.put('/:id', protect, async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);
        if (!item) return res.status(404).json({ message: 'Item not found' });

        // Only the owner can update
        if (item.reportedBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this item' });
        }

        const updated = await Item.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// ─── DELETE /api/items/:id ────────────────────────────────────────────── (Protected)
router.delete('/:id', protect, async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);
        if (!item) return res.status(404).json({ message: 'Item not found' });

        // Only the owner can delete
        if (item.reportedBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this item' });
        }

        await item.deleteOne();
        res.json({ message: 'Item deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
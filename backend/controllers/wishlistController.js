const { query } = require('../config/db');

// @desc    Get user wishlist
// @route   GET /api/wishlist
// @access  Private
const getWishlist = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const items = await query(`
            SELECT w.wishlist_id, w.created_at, p.*, v.store_name
            FROM wishlist w
            JOIN products p ON w.product_id = p.product_id
            JOIN vendors v ON p.vendor_id = v.vendor_id
            WHERE w.user_id = ?
        `, [userId]);

        // Parse images
        items.forEach(item => {
            if (item.images && typeof item.images === 'string') {
                try {
                    item.images = JSON.parse(item.images);
                } catch (e) {
                    item.images = [];
                }
            }
        });

        res.json({
            message: 'Wishlist retrieved successfully',
            items
        });

    } catch (error) {
        console.error('Get wishlist error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Add product to wishlist
// @route   POST /api/wishlist
// @access  Private
const addToWishlist = async (req, res) => {
    try {
        const { product_id } = req.body;
        const userId = req.user.user_id;

        if (!product_id) {
            return res.status(400).json({ message: 'Product ID is required' });
        }

        // Check if already in wishlist
        const existing = await query(
            'SELECT * FROM wishlist WHERE user_id = ? AND product_id = ?',
            [userId, product_id]
        );

        if (existing.length > 0) {
            return res.status(400).json({ message: 'Product already in wishlist' });
        }

        await query(
            'INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)',
            [userId, product_id]
        );

        res.status(201).json({ message: 'Product added to wishlist' });

    } catch (error) {
        console.error('Add to wishlist error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Remove product from wishlist
// @route   DELETE /api/wishlist/:id
// @access  Private
const removeFromWishlist = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.user_id;

        await query(
            'DELETE FROM wishlist WHERE user_id = ? AND product_id = ?',
            [userId, id]
        );

        res.json({ message: 'Product removed from wishlist' });

    } catch (error) {
        console.error('Remove from wishlist error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getWishlist,
    addToWishlist,
    removeFromWishlist
};

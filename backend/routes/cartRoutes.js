const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');

// Get cart
router.get('/', protect, authorize('customer'), async (req, res) => {
    try {
        const { query } = require('../config/db');

        // Get or create cart
        let carts = await query(
            'SELECT cart_id FROM carts WHERE user_id = ?',
            [req.user.user_id]
        );

        let cartId;
        if (carts.length === 0) {
            const result = await query(
                'INSERT INTO carts (user_id) VALUES (?)',
                [req.user.user_id]
            );
            cartId = result.insertId;
        } else {
            cartId = carts[0].cart_id;
        }

        // Get cart items
        const items = await query(`
            SELECT ci.*, p.name, p.price, p.images, p.stock_quantity, p.vendor_id, v.store_name
            FROM cart_items ci
            JOIN products p ON ci.product_id = p.product_id
            JOIN vendors v ON p.vendor_id = v.vendor_id
            WHERE ci.cart_id = ?
        `, [cartId]);

        // Parse images
        items.forEach(item => {
            if (item.images) {
                try {
                    item.images = JSON.parse(item.images);
                } catch (e) {
                    item.images = [];
                }
            }
        });

        res.json({ cart_id: cartId, items });

    } catch (error) {
        console.error('Get cart error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Add to cart
router.post('/add', protect, authorize('customer'), async (req, res) => {
    try {
        const { product_id, quantity = 1 } = req.body;

        if (!product_id) {
            return res.status(400).json({ message: 'Product ID is required' });
        }

        const { query } = require('../config/db');

        // Get or create cart
        let carts = await query(
            'SELECT cart_id FROM carts WHERE user_id = ?',
            [req.user.user_id]
        );

        let cartId;
        if (carts.length === 0) {
            const result = await query(
                'INSERT INTO carts (user_id) VALUES (?)',
                [req.user.user_id]
            );
            cartId = result.insertId;
        } else {
            cartId = carts[0].cart_id;
        }

        // Check product exists and has stock
        const products = await query(
            'SELECT product_id, price, stock_quantity FROM products WHERE product_id = ? AND is_active = TRUE',
            [product_id]
        );

        if (products.length === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }

        const product = products[0];

        if (product.stock_quantity < quantity) {
            return res.status(400).json({
                message: `Only ${product.stock_quantity} items available in stock`
            });
        }

        // Check if item already in cart
        const existingItems = await query(
            'SELECT cart_item_id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ?',
            [cartId, product_id]
        );

        if (existingItems.length > 0) {
            // Update quantity
            const newQuantity = existingItems[0].quantity + quantity;

            await query(
                'UPDATE cart_items SET quantity = ?, price_at_time = ? WHERE cart_item_id = ?',
                [newQuantity, product.price, existingItems[0].cart_item_id]
            );
        } else {
            // Add new item
            await query(
                'INSERT INTO cart_items (cart_id, product_id, quantity, price_at_time) VALUES (?, ?, ?, ?)',
                [cartId, product_id, quantity, product.price]
            );
        }

        // Get updated cart items
        const items = await query(`
            SELECT ci.*, p.name, p.price, p.images, p.stock_quantity, p.vendor_id, v.store_name
            FROM cart_items ci
            JOIN products p ON ci.product_id = p.product_id
            JOIN vendors v ON p.vendor_id = v.vendor_id
            WHERE ci.cart_id = ?
        `, [cartId]);

        // Parse images
        items.forEach(item => {
            if (item.images) {
                try {
                    item.images = JSON.parse(item.images);
                } catch (e) {
                    item.images = [];
                }
            }
        });

        res.json({
            message: 'Item added to cart',
            cart_id: cartId,
            items
        });

    } catch (error) {
        console.error('Add to cart error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update cart item quantity
router.put('/update/:productId', protect, authorize('customer'), async (req, res) => {
    try {
        const { productId } = req.params;
        const { quantity } = req.body;

        if (!quantity || quantity < 1) {
            return res.status(400).json({ message: 'Valid quantity is required' });
        }

        const { query } = require('../config/db');

        // Get cart
        const carts = await query(
            'SELECT cart_id FROM carts WHERE user_id = ?',
            [req.user.user_id]
        );

        if (carts.length === 0) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        const cartId = carts[0].cart_id;

        // Check stock
        const products = await query(
            'SELECT stock_quantity FROM products WHERE product_id = ?',
            [productId]
        );

        if (products.length === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }

        if (products[0].stock_quantity < quantity) {
            return res.status(400).json({
                message: `Only ${products[0].stock_quantity} items available in stock`
            });
        }

        // Update quantity
        await query(
            'UPDATE cart_items SET quantity = ? WHERE cart_id = ? AND product_id = ?',
            [quantity, cartId, productId]
        );

        // Get updated cart items
        const items = await query(`
            SELECT ci.*, p.name, p.price, p.images, p.stock_quantity, p.vendor_id, v.store_name
            FROM cart_items ci
            JOIN products p ON ci.product_id = p.product_id
            JOIN vendors v ON p.vendor_id = v.vendor_id
            WHERE ci.cart_id = ?
        `, [cartId]);

        // Parse images
        items.forEach(item => {
            if (item.images) {
                try {
                    item.images = JSON.parse(item.images);
                } catch (e) {
                    item.images = [];
                }
            }
        });

        res.json({
            message: 'Cart updated',
            items
        });

    } catch (error) {
        console.error('Update cart error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Remove from cart
router.delete('/remove/:productId', protect, authorize('customer'), async (req, res) => {
    try {
        const { productId } = req.params;
        const { query } = require('../config/db');

        // Get cart
        const carts = await query(
            'SELECT cart_id FROM carts WHERE user_id = ?',
            [req.user.user_id]
        );

        if (carts.length === 0) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        const cartId = carts[0].cart_id;

        // Remove item
        await query(
            'DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?',
            [cartId, productId]
        );

        // Get updated cart items
        const items = await query(`
            SELECT ci.*, p.name, p.price, p.images, p.stock_quantity, p.vendor_id, v.store_name
            FROM cart_items ci
            JOIN products p ON ci.product_id = p.product_id
            JOIN vendors v ON p.vendor_id = v.vendor_id
            WHERE ci.cart_id = ?
        `, [cartId]);

        // Parse images
        items.forEach(item => {
            if (item.images) {
                try {
                    item.images = JSON.parse(item.images);
                } catch (e) {
                    item.images = [];
                }
            }
        });

        res.json({
            message: 'Item removed from cart',
            items
        });

    } catch (error) {
        console.error('Remove from cart error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Clear cart
router.delete('/clear', protect, authorize('customer'), async (req, res) => {
    try {
        const { query } = require('../config/db');

        // Get cart
        const carts = await query(
            'SELECT cart_id FROM carts WHERE user_id = ?',
            [req.user.user_id]
        );

        if (carts.length === 0) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        const cartId = carts[0].cart_id;

        // Clear all items
        await query(
            'DELETE FROM cart_items WHERE cart_id = ?',
            [cartId]
        );

        res.json({
            message: 'Cart cleared successfully',
            items: []
        });

    } catch (error) {
        console.error('Clear cart error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
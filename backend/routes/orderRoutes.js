const express = require('express');
const router = express.Router();
const { protect, authorize, vendorProtect } = require('../middleware/authMiddleware');

// Create order
router.post('/', protect, authorize('customer'), async (req, res) => {
    try {
        const {
            vendor_id,
            shipping_address,
            billing_address,
            payment_method,
            notes,
            transaction_id,
            payment_status
        } = req.body;

        if (!vendor_id) {
            return res.status(400).json({ message: 'Vendor ID is required' });
        }

        const { query, transaction } = require('../config/db');

        let orderItems = [];
        const { items: directItems } = req.body;

        if (directItems && Array.isArray(directItems) && directItems.length > 0) {
            // Direct Buy Now flow: Validate provided items
            for (const item of directItems) {
                const products = await query(`
                    SELECT product_id, price, stock_quantity, vendor_id 
                    FROM products 
                    WHERE product_id = ? AND is_active = TRUE
                `, [item.product_id]);

                if (products.length === 0) {
                    return res.status(404).json({ message: `Product ${item.product_id} not found` });
                }

                const product = products[0];
                if (product.vendor_id !== Number(vendor_id)) {
                    return res.status(400).json({ message: `Product ${item.product_id} does not belong to vendor ${vendor_id}` });
                }

                if (product.stock_quantity < item.quantity) {
                    return res.status(400).json({ message: `Insufficient stock for product ${product.product_id}` });
                }

                orderItems.push({
                    product_id: product.product_id,
                    quantity: item.quantity,
                    price: product.price
                });
            }
        } else {
            // Regular Cart flow: Get cart items for this vendor
            const cartItems = await query(`
                SELECT ci.*, p.price, p.stock_quantity 
                FROM cart_items ci
                JOIN carts c ON ci.cart_id = c.cart_id
                JOIN products p ON ci.product_id = p.product_id
                WHERE c.user_id = ? AND p.vendor_id = ?
            `, [req.user.user_id, vendor_id]);

            if (cartItems.length === 0) {
                return res.status(400).json({ message: 'No items in cart for this vendor' });
            }

            // Check stock
            for (const item of cartItems) {
                if (item.stock_quantity < item.quantity) {
                    return res.status(400).json({
                        message: `Insufficient stock for product ${item.product_id}`
                    });
                }
                orderItems.push(item);
            }
        }

        // Calculate totals
        let total_amount = 0;
        orderItems.forEach(item => {
            total_amount += item.price * item.quantity;
        });

        const tax_amount = total_amount * 0.18; // 18% GST
        const shipping_amount = total_amount > 1000 ? 0 : 99;
        const final_amount = total_amount + tax_amount + shipping_amount;

        // Generate order number
        const order_number = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        const result = await transaction(async (connection) => {
            // Create order
            const [orderResult] = await connection.query(`
                INSERT INTO orders (
                    order_number, user_id, vendor_id, total_amount, tax_amount, 
                    shipping_amount, final_amount, shipping_address, billing_address,
                    payment_method, payment_status, notes
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [
                order_number,
                req.user.user_id,
                vendor_id,
                total_amount,
                tax_amount,
                shipping_amount,
                final_amount,
                shipping_address,
                billing_address || shipping_address,
                payment_method,
                payment_status || 'pending',
                notes || null
            ]);

            const orderId = orderResult.insertId;

            // Create order items
            for (const item of orderItems) {
                await connection.query(`
                    INSERT INTO order_items (order_id, product_id, quantity, unit_price, total_price)
                    VALUES (?, ?, ?, ?, ?)
                `, [
                    orderId,
                    item.product_id,
                    item.quantity,
                    item.price,
                    item.price * item.quantity
                ]);

                // Update product stock
                await connection.query(`
                    UPDATE products 
                    SET stock_quantity = stock_quantity - ? 
                    WHERE product_id = ?
                `, [item.quantity, item.product_id]);
            }

            // Only clear cart items for this vendor IF we were NOT using Direct Buy Now flow
            if (!directItems || directItems.length === 0) {
                await connection.query(`
                    DELETE ci FROM cart_items ci
                    JOIN carts c ON ci.cart_id = c.cart_id
                    JOIN products p ON ci.product_id = p.product_id
                    WHERE c.user_id = ? AND p.vendor_id = ?
                `, [req.user.user_id, vendor_id]);
            }

            if (transaction_id && transaction_id !== 'COD') {
                await connection.query(`
                    INSERT INTO payments (order_id, transaction_id, amount, payment_status, payment_gateway)
                    VALUES (?, ?, ?, ?, ?)
                `, [orderId, transaction_id, final_amount, payment_status === 'paid' ? 'success' : 'pending', 'Razorpay (Mock)']);
            }

            return orderId;
        });

        // Get created order
        const [orderData] = await query(`
            SELECT o.*, v.store_name, v.business_email, u.name as customer_name, u.email as customer_email
            FROM orders o
            JOIN vendors v ON o.vendor_id = v.vendor_id
            JOIN users u ON o.user_id = u.user_id
            WHERE o.order_id = ?
        `, [result]);

        // Send Email Notifications (Async)
        const { sendOrderConfirmation, sendVendorOrderAlert } = require('../utils/emailService');
        sendOrderConfirmation(orderData, orderData.customer_email);
        sendVendorOrderAlert(orderData, orderData);

        res.status(201).json({
            message: 'Order created successfully',
            order: orderData
        });

    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get customer orders
router.get('/customer/my-orders', protect, authorize('customer'), async (req, res) => {
    try {
        const { query } = require('../config/db');
        const orders = await query(`
            SELECT o.*, v.store_name, 
                   (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.order_id) as item_count
            FROM orders o
            JOIN vendors v ON o.vendor_id = v.vendor_id
            WHERE o.user_id = ?
            ORDER BY o.created_at DESC
        `, [req.user.user_id]);

        res.json({ orders });
    } catch (error) {
        console.error('Get customer orders error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get vendor orders
router.get('/vendor/my-orders', protect, vendorProtect, async (req, res) => {
    try {
        const { query } = require('../config/db');
        const orders = await query(`
            SELECT o.*, u.name as customer_name,
                   (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.order_id) as item_count
            FROM orders o
            JOIN users u ON o.user_id = u.user_id
            WHERE o.vendor_id = ?
            ORDER BY o.created_at DESC
        `, [req.vendor.vendor_id]);

        res.json({ orders });
    } catch (error) {
        console.error('Get vendor orders error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get order details
router.get('/:id', protect, async (req, res) => {
    try {
        const { id } = req.params;
        const { query } = require('../config/db');

        // Get order
        const orders = await query(`
            SELECT o.*, v.store_name, u.name as customer_name, u.email as customer_email
            FROM orders o
            JOIN vendors v ON o.vendor_id = v.vendor_id
            JOIN users u ON o.user_id = u.user_id
            WHERE o.order_id = ?
        `, [id]);

        if (orders.length === 0) {
            return res.status(404).json({ message: 'Order not found' });
        }

        const order = orders[0];

        // Check authorization
        if (req.user.role === 'customer' && order.user_id !== req.user.user_id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (req.user.role === 'vendor' && order.vendor_id !== req.vendor?.vendor_id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // Get order items
        const items = await query(`
            SELECT oi.*, p.name, p.images
            FROM order_items oi
            JOIN products p ON oi.product_id = p.product_id
            WHERE oi.order_id = ?
        `, [id]);

        res.json({ order, items });

    } catch (error) {
        console.error('Get order error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update order status
router.put('/:id/status', protect, vendorProtect, async (req, res) => {
    try {
        const { id } = req.params;
        const { order_status } = req.body;

        const validStatuses = ['confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

        if (!validStatuses.includes(order_status)) {
            return res.status(400).json({ message: 'Invalid order status' });
        }

        const { query } = require('../config/db');

        // Check if order belongs to vendor
        const orderCheck = await query(
            'SELECT order_id FROM orders WHERE order_id = ? AND vendor_id = ?',
            [id, req.vendor.vendor_id]
        );

        if (orderCheck.length === 0) {
            return res.status(404).json({ message: 'Order not found or unauthorized' });
        }

        // Update status
        await query(
            'UPDATE orders SET order_status = ? WHERE order_id = ?',
            [order_status, id]
        );

        res.json({ message: 'Order status updated successfully' });

    } catch (error) {
        console.error('Update order status error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { query } = require('../config/db');
const { sendEmail, emailTemplates } = require('../utils/emailService');

// Get platform statistics
router.get('/stats', protect, authorize('admin'), async (req, res) => {
    try {
        const [statsRows] = await query(`
            SELECT 
                (SELECT COUNT(*) FROM users WHERE role = 'customer') as total_customers,
                (SELECT COUNT(*) FROM users WHERE role = 'vendor') as total_vendors,
                (SELECT COUNT(*) FROM products) as total_products,
                (SELECT COUNT(*) FROM orders) as total_orders,
                (SELECT COALESCE(SUM(final_amount), 0) FROM orders WHERE order_status NOT IN ('cancelled', 'returned')) as total_revenue,
                (SELECT COUNT(*) FROM vendors WHERE status = 'pending') as pending_vendors,
                (SELECT COUNT(*) FROM orders WHERE order_status = 'pending') as pending_orders
        `);

        const topVendors = await query(`
            SELECT v.vendor_id, v.store_name, v.rating,
                   COALESCE(SUM(o.final_amount), 0) as total_revenue,
                   COUNT(o.order_id) as total_orders
            FROM vendors v
            LEFT JOIN orders o ON v.vendor_id = o.vendor_id AND o.order_status NOT IN ('cancelled', 'returned')
            WHERE v.status = 'approved'
            GROUP BY v.vendor_id
            ORDER BY total_revenue DESC
            LIMIT 5
        `);

        res.json({ stats: statsRows, topVendors });
    } catch (error) {
        console.error('Get admin stats error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get recent activities
router.get('/activities', protect, authorize('admin'), async (req, res) => {
    try {
        const activities = await query(`
            (SELECT 'user_registration' as type, name, email, created_at as date 
             FROM users ORDER BY created_at DESC LIMIT 5)
            
            UNION ALL
            
            (SELECT 'vendor_application' as type, store_name as name, business_email as email, created_at as date
             FROM vendors WHERE status = 'pending' ORDER BY created_at DESC LIMIT 5)
            
            UNION ALL
            
            (SELECT 'order_placed' as type, order_number as name, '' as email, created_at as date
             FROM orders ORDER BY created_at DESC LIMIT 5)
            
            ORDER BY date DESC
            LIMIT 10
        `);

        res.json({ activities });
    } catch (error) {
        console.error('Get activities error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get All Vendors
router.get('/vendors', protect, authorize('admin'), async (req, res) => {
    try {
        const vendors = await query(`
            SELECT v.*, u.name as owner_name, u.email,
                   (SELECT COUNT(*) FROM products p WHERE p.vendor_id = v.vendor_id) as product_count,
                   (SELECT COUNT(*) FROM order_items oi 
                    JOIN products p ON oi.product_id = p.product_id 
                    WHERE p.vendor_id = v.vendor_id) as order_count
            FROM vendors v
            JOIN users u ON v.user_id = u.user_id
            ORDER BY v.created_at DESC
        `);
        res.json({ vendors });
    } catch (error) {
        console.error('Get vendors error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update Vendor Status (Approve/Reject)
router.put('/vendors/:id/status', protect, authorize('admin'), async (req, res) => {
    try {
        const { status } = req.body;
        const vendorId = req.params.id;

        if (!['approved', 'rejected', 'suspended'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        await query('UPDATE vendors SET status = ? WHERE vendor_id = ?', [status, vendorId]);

        // Get vendor details for email
        const vendor = await query(
            `SELECT v.*, u.email, u.name 
             FROM vendors v 
             JOIN users u ON v.user_id = u.user_id 
             WHERE v.vendor_id = ?`,
            [vendorId]
        );

        // Send notification email
        if (vendor.length > 0) {
            await sendEmail({
                email: vendor[0].email,
                subject: `Vendor Application ${status.toUpperCase()}`,
                html: emailTemplates.vendorApproval(vendor[0].store_name, status)
            });
        }

        res.json({ message: `Vendor ${status} successfully` });
    } catch (error) {
        console.error('Update vendor status error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
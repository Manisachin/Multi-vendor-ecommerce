const express = require('express');
const router = express.Router();
const { protect, authorize, vendorProtect } = require('../middleware/authMiddleware');

// Apply as vendor
router.post('/apply', protect, async (req, res) => {
    try {
        const { store_name, business_email, business_phone, tax_number } = req.body;
        const { query } = require('../config/db');
        
        // Check if already applied
        const existing = await query(
            'SELECT vendor_id FROM vendors WHERE user_id = ?',
            [req.user.user_id]
        );
        
        if (existing.length > 0) {
            return res.status(400).json({ message: 'You have already applied as a vendor' });
        }
        
        // Create vendor application
        await query(
            `INSERT INTO vendors (user_id, store_name, business_email, business_phone, tax_number, status) 
             VALUES (?, ?, ?, ?, ?, 'pending')`,
            [req.user.user_id, store_name, business_email, business_phone, tax_number]
        );
        
        res.status(201).json({ message: 'Vendor application submitted successfully' });
    } catch (error) {
        console.error('Vendor apply error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get vendor profile
router.get('/profile', protect, vendorProtect, async (req, res) => {
    try {
        res.json({ vendor: req.vendor });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Update vendor profile
router.put('/profile', protect, vendorProtect, async (req, res) => {
    try {
        const { store_name, store_description, business_email, business_phone } = req.body;
        const { query } = require('../config/db');
        
        const updates = [];
        const params = [];
        
        if (store_name) {
            updates.push('store_name = ?');
            params.push(store_name);
        }
        if (store_description) {
            updates.push('store_description = ?');
            params.push(store_description);
        }
        if (business_email) {
            updates.push('business_email = ?');
            params.push(business_email);
        }
        if (business_phone) {
            updates.push('business_phone = ?');
            params.push(business_phone);
        }
        
        if (updates.length === 0) {
            return res.status(400).json({ message: 'No fields to update' });
        }
        
        params.push(req.vendor.vendor_id);
        
        await query(
            `UPDATE vendors SET ${updates.join(', ')} WHERE vendor_id = ?`,
            params
        );
        
        // Get updated vendor
        const updatedVendor = await query(
            'SELECT * FROM vendors WHERE vendor_id = ?',
            [req.vendor.vendor_id]
        );
        
        res.json({ 
            message: 'Vendor profile updated', 
            vendor: updatedVendor[0] 
        });
    } catch (error) {
        console.error('Update vendor error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Admin routes
router.get('/admin/pending', protect, authorize('admin'), async (req, res) => {
    try {
        const { query } = require('../config/db');
        const pendingVendors = await query(
            `SELECT v.*, u.name as user_name, u.email 
             FROM vendors v 
             JOIN users u ON v.user_id = u.user_id 
             WHERE v.status = 'pending'`
        );
        
        res.json({ pendingVendors });
    } catch (error) {
        console.error('Get pending vendors error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.put('/admin/:id/status', protect, authorize('admin'), async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        if (!['approved', 'rejected', 'suspended'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }
        
        const { query } = require('../config/db');
        
        await query(
            `UPDATE vendors SET status = ?, approved_by = ?, approved_at = CURRENT_TIMESTAMP 
             WHERE vendor_id = ?`,
            [status, req.user.user_id, id]
        );
        
        res.json({ message: `Vendor ${status} successfully` });
    } catch (error) {
        console.error('Update vendor status error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
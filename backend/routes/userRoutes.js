const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');

// Get all users (admin only)
router.get('/', protect, authorize('admin'), async (req, res) => {
    try {
        const { query } = require('../config/db');
        const users = await query(
            'SELECT user_id, name, email, role, phone, address, created_at, is_active FROM users'
        );
        res.json({ users });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Update user status (admin only)
router.put('/:id/status', protect, authorize('admin'), async (req, res) => {
    try {
        const { id } = req.params;
        const { is_active } = req.body;
        
        const { query } = require('../config/db');
        await query(
            'UPDATE users SET is_active = ? WHERE user_id = ?',
            [is_active, id]
        );
        
        res.json({ message: 'User status updated' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
const jwt = require('jsonwebtoken');
const { query } = require('../config/db');

// Protect routes
const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Get token from header
            token = req.headers.authorization.split(' ')[1];

            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Get user from database
            const users = await query(
                'SELECT user_id, name, email, role, is_active FROM users WHERE user_id = ?',
                [decoded.id]
            );

            if (users.length === 0) {
                return res.status(401).json({ message: 'User not found' });
            }

            if (!users[0].is_active) {
                return res.status(401).json({ message: 'User account is disabled' });
            }

            req.user = users[0];
            next();
        } catch (error) {
            console.error('Auth middleware error:', error);
            return res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        return res.status(401).json({ message: 'Not authorized, no token' });
    }
};

// Role-based authorization
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: `User role ${req.user.role} is not authorized to access this route`
            });
        }
        next();
    };
};

// Vendor-specific middleware
const vendorProtect = async (req, res, next) => {
    try {
        const vendors = await query(
            `SELECT v.* FROM vendors v 
             WHERE v.user_id = ? AND v.status = 'approved'`,
            [req.user.user_id]
        );

        if (vendors.length === 0) {
            return res.status(403).json({
                message: 'Not authorized as an approved vendor'
            });
        }

        req.vendor = vendors[0];
        next();
    } catch (error) {
        console.error('Vendor protect error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

// Check if user is vendor owner of product
const vendorProductOwner = async (req, res, next) => {
    try {
        const { id } = req.params;

        const products = await query(
            `SELECT p.vendor_id FROM products p 
             WHERE p.product_id = ?`,
            [id]
        );

        if (products.length === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }

        if (products[0].vendor_id !== req.vendor.vendor_id && req.user.role !== 'admin') {
            return res.status(403).json({
                message: 'Not authorized to modify this product'
            });
        }

        next();
    } catch (error) {
        console.error('Product owner check error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    protect,
    authorize,
    vendorProtect,
    vendorProductOwner
};
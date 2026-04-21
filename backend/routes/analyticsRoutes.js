const express = require('express');
const router = express.Router();
const {
    getVendorAnalytics,
    getAdminAnalytics,
    getCustomerAnalytics,
    exportAnalyticsData,
    getPublicStats
} = require('../controllers/analyticsController');
const { protect, authorize, vendorProtect } = require('../middleware/authMiddleware');

// Public stats
router.get('/public', getPublicStats);

// Vendor analytics routes
router.get('/vendor', protect, vendorProtect, getVendorAnalytics);

// Admin analytics routes
router.get('/admin', protect, authorize('admin'), getAdminAnalytics);

// Customer analytics routes
router.get('/customer', protect, authorize('customer'), getCustomerAnalytics);

// Export analytics data
router.get('/export', protect, (req, res, next) => {
    if (req.user.role === 'vendor') {
        return vendorProtect(req, res, next);
    }
    authorize('admin')(req, res, next);
}, exportAnalyticsData);

module.exports = router;
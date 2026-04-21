const { query } = require('../config/db');

// @desc    Get vendor analytics dashboard
// @route   GET /api/analytics/vendor
// @access  Private/Vendor
const getVendorAnalytics = async (req, res) => {
    try {
        const vendorId = req.vendor.vendor_id;
        const { period = 'month' } = req.query; // month, quarter, year

        // Calculate date ranges
        const now = new Date();
        let endDate = new Date(now);
        let startDate = new Date(now);

        switch (period) {
            case 'week':
                startDate.setDate(now.getDate() - 7);
                break;
            case 'month':
                startDate.setMonth(now.getMonth() - 1);
                break;
            case 'quarter':
                startDate.setMonth(now.getMonth() - 3);
                break;
            case 'year':
                startDate.setFullYear(now.getFullYear() - 1);
                break;
            default:
                startDate.setMonth(now.getMonth() - 1);
        }

        // 1. Summary Metrics
        const summary = await query(`
            SELECT 
                COUNT(DISTINCT o.order_id) as total_orders,
                COUNT(DISTINCT o.user_id) as total_customers,
                SUM(o.final_amount) as total_revenue,
                AVG(o.final_amount) as avg_order_value,
                (SELECT SUM(quantity) FROM order_items WHERE order_id IN (
                    SELECT order_id FROM orders WHERE vendor_id = ? AND created_at >= ? AND order_status NOT IN ('cancelled', 'returned')
                )) as total_items_sold
            FROM orders o
            WHERE o.vendor_id = ? 
            AND o.created_at >= ? 
            AND o.order_status NOT IN ('cancelled', 'returned')
        `, [vendorId, startDate, vendorId, startDate]);

        // 2. Sales Trend (Daily/Monthly)
        const salesTrend = await query(`
            SELECT 
                DATE(created_at) as date,
                COUNT(order_id) as order_count,
                SUM(final_amount) as revenue,
                (SELECT SUM(quantity) FROM order_items WHERE order_id IN (
                    SELECT order_id FROM orders WHERE vendor_id = ? AND DATE(created_at) = DATE(o.created_at) AND order_status NOT IN ('cancelled', 'returned')
                )) as items_sold
            FROM orders o
            WHERE vendor_id = ? 
            AND created_at >= ? 
            AND order_status NOT IN ('cancelled', 'returned')
            GROUP BY DATE(created_at)
            ORDER BY date
        `, [vendorId, vendorId, startDate]);

        // 3. Top Selling Products
        const topProducts = await query(`
            SELECT 
                p.product_id,
                p.name,
                p.price,
                p.images,
                p.sku,
                SUM(oi.quantity) as total_sold,
                SUM(oi.total_price) as revenue,
                p.stock_quantity
            FROM products p
            LEFT JOIN order_items oi ON p.product_id = oi.product_id
            LEFT JOIN orders o ON oi.order_id = o.order_id 
                AND o.order_status NOT IN ('cancelled', 'returned')
            WHERE p.vendor_id = ?
            GROUP BY p.product_id
            ORDER BY total_sold DESC
            LIMIT 10
        `, [vendorId]);

        // 4. Revenue by Category
        const revenueByCategory = await query(`
            SELECT 
                c.category_id,
                c.name as category_name,
                COUNT(DISTINCT o.order_id) as order_count,
                SUM(o.final_amount) as revenue,
                SUM(oi.quantity) as items_sold
            FROM orders o
            JOIN order_items oi ON o.order_id = oi.order_id
            JOIN products p ON oi.product_id = p.product_id
            JOIN categories c ON p.category_id = c.category_id
            WHERE o.vendor_id = ? 
            AND o.created_at >= ? 
            AND o.order_status NOT IN ('cancelled', 'returned')
            GROUP BY c.category_id
            ORDER BY revenue DESC
        `, [vendorId, startDate]);

        // 5. Order Status Distribution
        const orderStatus = await query(`
            SELECT 
                order_status,
                COUNT(order_id) as count,
                SUM(final_amount) as revenue
            FROM orders
            WHERE vendor_id = ? 
            AND created_at >= ?
            GROUP BY order_status
        `, [vendorId, startDate]);

        // 6. Customer Demographics
        const customerDemographics = await query(`
            SELECT 
                u.city,
                u.state,
                COUNT(DISTINCT o.user_id) as customer_count,
                SUM(o.final_amount) as total_spent,
                AVG(o.final_amount) as avg_spent
            FROM orders o
            JOIN users u ON o.user_id = u.user_id
            WHERE o.vendor_id = ? 
            AND o.created_at >= ?
            GROUP BY u.city, u.state
            ORDER BY total_spent DESC
            LIMIT 10
        `, [vendorId, startDate]);

        // 7. Monthly Revenue Comparison
        const monthlyRevenue = await query(`
            SELECT 
                YEAR(created_at) as year,
                MONTH(created_at) as month,
                COUNT(order_id) as order_count,
                SUM(final_amount) as revenue,
                AVG(final_amount) as avg_order_value
            FROM orders
            WHERE vendor_id = ? 
            AND order_status NOT IN ('cancelled', 'returned')
            GROUP BY YEAR(created_at), MONTH(created_at)
            ORDER BY year DESC, month DESC
            LIMIT 12
        `, [vendorId]);

        // 8. Inventory Analysis
        const inventoryAnalysis = await query(`
            SELECT 
                CASE 
                    WHEN stock_quantity = 0 THEN 'Out of Stock'
                    WHEN stock_quantity <= 10 THEN 'Low Stock'
                    WHEN stock_quantity <= 50 THEN 'Medium Stock'
                    ELSE 'High Stock'
                END as stock_level,
                COUNT(product_id) as product_count,
                SUM(price * stock_quantity) as stock_value
            FROM products
            WHERE vendor_id = ? AND is_active = TRUE
            GROUP BY stock_level
        `, [vendorId]);

        // 9. Peak Hours Analysis
        const peakHours = await query(`
            SELECT 
                HOUR(created_at) as hour,
                COUNT(order_id) as order_count,
                SUM(final_amount) as revenue
            FROM orders
            WHERE vendor_id = ? 
            AND created_at >= ?
            GROUP BY HOUR(created_at)
            ORDER BY revenue DESC
        `, [vendorId, startDate]);

        // 10. Return/Refund Analysis
        const refundAnalysis = await query(`
            SELECT 
                order_status,
                COUNT(order_id) as count,
                SUM(final_amount) as amount
            FROM orders
            WHERE vendor_id = ? 
            AND order_status IN ('cancelled', 'returned')
            AND created_at >= ?
            GROUP BY order_status
        `, [vendorId, startDate]);

        res.json({
            message: 'Vendor analytics retrieved successfully',
            period,
            dateRange: {
                start: startDate.toISOString(),
                end: endDate.toISOString()
            },
            summary: summary[0] || {},
            revenueTrend: salesTrend,
            topProducts,
            revenueByCategory,
            orderStatus,
            customerDemographics,
            monthlyRevenue,
            inventoryAnalysis,
            peakHours,
            refundAnalysis
        });

    } catch (error) {
        console.error('Vendor analytics error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get admin analytics dashboard
// @route   GET /api/analytics/admin
// @access  Private/Admin
const getAdminAnalytics = async (req, res) => {
    try {
        const { period = 'month' } = req.query;

        // Calculate date range
        const now = new Date();
        let startDate = new Date(now);

        switch (period) {
            case 'week':
                startDate.setDate(now.getDate() - 7);
                break;
            case 'month':
                startDate.setMonth(now.getMonth() - 1);
                break;
            case 'quarter':
                startDate.setMonth(now.getMonth() - 3);
                break;
            case 'year':
                startDate.setFullYear(now.getFullYear() - 1);
                break;
        }

        // 1. Platform Overview
        const platformOverview = await query(`
            SELECT 
                (SELECT COUNT(*) FROM users WHERE role = 'customer') as total_customers,
                (SELECT COUNT(*) FROM vendors WHERE status = 'approved') as active_vendors,
                (SELECT COUNT(*) FROM products WHERE is_active = TRUE) as active_products,
                (SELECT COUNT(*) FROM orders) as total_orders,
                (SELECT SUM(final_amount) FROM orders WHERE order_status NOT IN ('cancelled', 'returned')) as total_revenue,
                (SELECT AVG(final_amount) FROM orders WHERE order_status NOT IN ('cancelled', 'returned')) as avg_order_value
        `);

        // 2. Growth Metrics
        const growthMetrics = await query(`
            SELECT 
                'customers' as metric,
                COUNT(*) as current,
                (SELECT COUNT(*) FROM users WHERE role = 'customer' AND created_at < ?) as previous
            FROM users 
            WHERE role = 'customer' AND created_at >= ?
            
            UNION ALL
            
            SELECT 
                'vendors' as metric,
                COUNT(*) as current,
                (SELECT COUNT(*) FROM vendors WHERE created_at < ?) as previous
            FROM vendors 
            WHERE created_at >= ?
            
            UNION ALL
            
            SELECT 
                'orders' as metric,
                COUNT(*) as current,
                (SELECT COUNT(*) FROM orders WHERE created_at < ?) as previous
            FROM orders 
            WHERE created_at >= ?
            
            UNION ALL
            
            SELECT 
                'revenue' as metric,
                COALESCE(SUM(final_amount), 0) as current,
                (SELECT COALESCE(SUM(final_amount), 0) FROM orders WHERE created_at < ? AND order_status NOT IN ('cancelled', 'returned')) as previous
            FROM orders 
            WHERE created_at >= ? AND order_status NOT IN ('cancelled', 'returned')
        `, [
            startDate, startDate,
            startDate, startDate,
            startDate, startDate,
            startDate, startDate
        ]);

        // 3. Vendor Performance Ranking
        const vendorPerformance = await query(`
            SELECT 
                v.vendor_id,
                v.store_name,
                v.rating,
                COUNT(DISTINCT o.order_id) as total_orders,
                SUM(o.final_amount) as total_revenue,
                AVG(o.final_amount) as avg_order_value,
                COUNT(DISTINCT p.product_id) as product_count,
                SUM(p.stock_quantity) as total_stock
            FROM vendors v
            LEFT JOIN orders o ON v.vendor_id = o.vendor_id 
                AND o.order_status NOT IN ('cancelled', 'returned')
                AND o.created_at >= ?
            LEFT JOIN products p ON v.vendor_id = p.vendor_id
            WHERE v.status = 'approved'
            GROUP BY v.vendor_id
            ORDER BY total_revenue DESC
            LIMIT 10
        `, [startDate]);

        // 4. Sales by Category
        const salesByCategory = await query(`
            SELECT 
                c.category_id,
                c.name as category_name,
                COUNT(DISTINCT o.order_id) as order_count,
                SUM(o.final_amount) as revenue,
                COUNT(DISTINCT v.vendor_id) as vendor_count,
                COUNT(DISTINCT p.product_id) as product_count
            FROM categories c
            LEFT JOIN products p ON c.category_id = p.category_id
            LEFT JOIN vendors v ON p.vendor_id = v.vendor_id
            LEFT JOIN order_items oi ON p.product_id = oi.product_id
            LEFT JOIN orders o ON oi.order_id = o.order_id 
                AND o.order_status NOT IN ('cancelled', 'returned')
                AND o.created_at >= ?
            GROUP BY c.category_id
            ORDER BY revenue DESC
        `, [startDate]);

        // 5. Revenue Trend
        const revenueTrend = await query(`
            SELECT 
                DATE(created_at) as date,
                COUNT(order_id) as order_count,
                SUM(final_amount) as revenue,
                AVG(final_amount) as avg_order_value
            FROM orders
            WHERE created_at >= ? 
            AND order_status NOT IN ('cancelled', 'returned')
            GROUP BY DATE(created_at)
            ORDER BY date
        `, [startDate]);

        // 6. User Registration Trend
        const userRegistrationTrend = await query(`
            SELECT 
                DATE(created_at) as date,
                SUM(CASE WHEN role = 'customer' THEN 1 ELSE 0 END) as customer_count,
                SUM(CASE WHEN role = 'vendor' THEN 1 ELSE 0 END) as vendor_count,
                COUNT(*) as total_users
            FROM users
            WHERE created_at >= ?
            GROUP BY DATE(created_at)
            ORDER BY date
        `, [startDate]);

        // 7. Order Status Distribution
        const orderStatusDistribution = await query(`
            SELECT 
                order_status,
                COUNT(order_id) as count,
                SUM(final_amount) as revenue
            FROM orders
            WHERE created_at >= ?
            GROUP BY order_status
        `, [startDate]);

        // 8. Geographic Distribution
        const geographicDistribution = await query(`
            SELECT 
                u.state,
                COUNT(DISTINCT o.user_id) as customer_count,
                COUNT(DISTINCT o.order_id) as order_count,
                SUM(o.final_amount) as revenue
            FROM orders o
            JOIN users u ON o.user_id = u.user_id
            WHERE o.created_at >= ?
            GROUP BY u.state
            ORDER BY revenue DESC
            LIMIT 10
        `, [startDate]);

        // 9. Top Products Platform-wide
        const topProductsPlatform = await query(`
            SELECT 
                p.product_id,
                p.name,
                v.store_name,
                c.name as category_name,
                SUM(oi.quantity) as total_sold,
                SUM(oi.total_price) as revenue,
                AVG(r.rating) as avg_rating,
                COUNT(r.review_id) as review_count
            FROM products p
            LEFT JOIN order_items oi ON p.product_id = oi.product_id
            LEFT JOIN orders o ON oi.order_id = o.order_id 
                AND o.order_status NOT IN ('cancelled', 'returned')
            LEFT JOIN reviews r ON p.product_id = r.product_id
            LEFT JOIN vendors v ON p.vendor_id = v.vendor_id
            LEFT JOIN categories c ON p.category_id = c.category_id
            WHERE o.created_at >= ?
            GROUP BY p.product_id
            ORDER BY revenue DESC
            LIMIT 10
        `, [startDate]);

        // 10. Payment Method Analysis
        const paymentMethodAnalysis = await query(`
            SELECT 
                payment_method,
                COUNT(order_id) as order_count,
                SUM(final_amount) as revenue,
                AVG(final_amount) as avg_order_value
            FROM orders
            WHERE created_at >= ?
            GROUP BY payment_method
        `, [startDate]);

        res.json({
            message: 'Admin analytics retrieved successfully',
            period,
            dateRange: {
                start: startDate.toISOString(),
                end: now.toISOString()
            },
            platformOverview: platformOverview[0] || {},
            growthMetrics,
            vendorPerformance,
            salesByCategory,
            revenueTrend,
            userRegistrationTrend,
            orderStatusDistribution,
            geographicDistribution,
            topProductsPlatform,
            paymentMethodAnalysis
        });

    } catch (error) {
        console.error('Admin analytics error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get customer analytics
// @route   GET /api/analytics/customer
// @access  Private/Customer
const getCustomerAnalytics = async (req, res) => {
    try {
        const userId = req.user.user_id;

        // 1. Customer Summary
        const customerSummary = await query(`
            SELECT 
                COUNT(o.order_id) as total_orders,
                SUM(o.final_amount) as total_spent,
                AVG(o.final_amount) as avg_order_value,
                MIN(o.created_at) as first_order_date,
                MAX(o.created_at) as last_order_date
            FROM orders o
            WHERE o.user_id = ? 
            AND o.order_status NOT IN ('cancelled', 'returned')
        `, [userId]);

        // 2. Order History
        const orderHistory = await query(`
            SELECT 
                o.order_id,
                o.order_number,
                o.order_status,
                o.final_amount,
                o.created_at,
                COUNT(oi.order_item_id) as item_count,
                GROUP_CONCAT(p.name SEPARATOR ', ') as products
            FROM orders o
            JOIN order_items oi ON o.order_id = oi.order_id
            JOIN products p ON oi.product_id = p.product_id
            WHERE o.user_id = ?
            GROUP BY o.order_id
            ORDER BY o.created_at DESC
            LIMIT 10
        `, [userId]);

        // 3. Spending by Category
        const spendingByCategory = await query(`
            SELECT 
                c.category_id,
                c.name as category_name,
                COUNT(DISTINCT o.order_id) as order_count,
                SUM(o.final_amount) as total_spent,
                AVG(o.final_amount) as avg_spent_per_order
            FROM orders o
            JOIN order_items oi ON o.order_id = oi.order_id
            JOIN products p ON oi.product_id = p.product_id
            JOIN categories c ON p.category_id = c.category_id
            WHERE o.user_id = ? 
            AND o.order_status NOT IN ('cancelled', 'returned')
            GROUP BY c.category_id
            ORDER BY total_spent DESC
        `, [userId]);

        // 4. Favorite Vendors
        const favoriteVendors = await query(`
            SELECT 
                v.vendor_id,
                v.store_name,
                v.rating,
                COUNT(DISTINCT o.order_id) as order_count,
                SUM(o.final_amount) as total_spent,
                AVG(o.final_amount) as avg_order_value
            FROM orders o
            JOIN vendors v ON o.vendor_id = v.vendor_id
            WHERE o.user_id = ? 
            AND o.order_status NOT IN ('cancelled', 'returned')
            GROUP BY v.vendor_id
            ORDER BY total_spent DESC
            LIMIT 5
        `, [userId]);

        // 5. Wishlist Analysis
        const wishlistAnalysis = await query(`
            SELECT 
                COUNT(w.wishlist_id) as wishlist_count,
                SUM(p.price) as total_value,
                AVG(p.price) as avg_price
            FROM wishlist w
            JOIN products p ON w.product_id = p.product_id
            WHERE w.user_id = ?
        `, [userId]);

        // 6. Monthly Spending Trend
        const monthlySpending = await query(`
            SELECT 
                YEAR(o.created_at) as year,
                MONTH(o.created_at) as month,
                COUNT(o.order_id) as order_count,
                SUM(o.final_amount) as total_spent,
                AVG(o.final_amount) as avg_order_value
            FROM orders o
            WHERE o.user_id = ? 
            AND o.order_status NOT IN ('cancelled', 'returned')
            GROUP BY YEAR(o.created_at), MONTH(o.created_at)
            ORDER BY year DESC, month DESC
            LIMIT 6
        `, [userId]);

        // 7. Recently Viewed Products (if tracking implemented)
        const recentlyViewed = await query(`
            SELECT 
                p.product_id,
                p.name,
                p.price,
                p.images,
                v.store_name
            FROM products p
            JOIN vendors v ON p.vendor_id = v.vendor_id
            WHERE p.product_id IN (
                SELECT product_id FROM order_items 
                WHERE order_id IN (
                    SELECT order_id FROM orders 
                    WHERE user_id = ?
                )
            )
            ORDER BY p.created_at DESC
            LIMIT 5
        `, [userId]);

        res.json({
            message: 'Customer analytics retrieved successfully',
            summary: customerSummary[0] || {},
            orderHistory,
            spendingByCategory,
            favoriteVendors,
            wishlistAnalysis: wishlistAnalysis[0] || {},
            monthlySpending,
            recentlyViewed
        });

    } catch (error) {
        console.error('Customer analytics error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Export analytics data
// @route   GET /api/analytics/export
// @access  Private/Admin
const exportAnalyticsData = async (req, res) => {
    try {
        const isAdmin = req.user.role === 'admin';
        const vendorId = req.vendor?.vendor_id;
        const { type = 'json', dataType = 'sales' } = req.query;

        let data = [];
        let filename = 'export';

        switch (dataType) {
            case 'sales':
                data = await query(`
                    SELECT 
                        o.order_id,
                        o.order_number,
                        u.email as customer_email,
                        v.store_name,
                        o.final_amount,
                        o.order_status,
                        o.payment_method,
                        o.created_at
                    FROM orders o
                    JOIN users u ON o.user_id = u.user_id
                    JOIN vendors v ON o.vendor_id = v.vendor_id
                    WHERE (? = TRUE OR o.vendor_id = ?)
                    ORDER BY o.created_at DESC
                `, [isAdmin, vendorId]);
                filename = 'sales_report';
                break;

            case 'products':
                data = await query(`
                    SELECT 
                        p.product_id,
                        p.name,
                        v.store_name,
                        c.name as category,
                        p.price,
                        p.stock_quantity,
                        p.rating,
                        p.review_count,
                        p.created_at
                    FROM products p
                    JOIN vendors v ON p.vendor_id = v.vendor_id
                    JOIN categories c ON p.category_id = c.category_id
                    ORDER BY p.created_at DESC
                `);
                filename = 'products_report';
                break;

            case 'customers':
                data = await query(`
                    SELECT 
                        u.user_id,
                        u.name,
                        u.email,
                        u.phone,
                        u.city,
                        u.state,
                        COUNT(o.order_id) as total_orders,
                        SUM(o.final_amount) as total_spent,
                        u.created_at
                    FROM users u
                    LEFT JOIN orders o ON u.user_id = o.user_id
                    WHERE u.role = 'customer'
                    GROUP BY u.user_id
                    ORDER BY u.created_at DESC
                `);
                filename = 'customers_report';
                break;

            default:
                return res.status(400).json({ message: 'Invalid data type' });
        }

        if (type === 'csv') {
            // Convert to CSV
            const csv = convertToCSV(data);
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', `attachment; filename=${filename}_${Date.now()}.csv`);
            return res.send(csv);
        }

        // Default to JSON
        res.json({
            message: 'Data exported successfully',
            dataType,
            count: data.length,
            data
        });

    } catch (error) {
        console.error('Export analytics error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get public platform statistics
// @route   GET /api/analytics/public
// @access  Public
const getPublicStats = async (req, res) => {
    try {
        const stats = await query(`
            SELECT 
                (SELECT COUNT(*) FROM vendors WHERE status = 'approved') as active_vendors,
                (SELECT COUNT(*) FROM products WHERE is_active = TRUE) as active_products,
                (SELECT COUNT(DISTINCT user_id) FROM users WHERE role = 'customer') as happy_customers,
                (SELECT COALESCE(SUM(final_amount), 0) FROM orders WHERE order_status NOT IN ('cancelled', 'returned')) as total_sales
            FROM DUAL
        `);

        // Format sales for display (e.g., in Crores or Lakhs)
        const formatSales = (amount) => {
            if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr+`;
            if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L+`;
            return `₹${Number(amount).toLocaleString()}`;
        };

        const result = stats[0];
        res.json({
            activeVendors: Number(result.active_vendors).toLocaleString() + '+',
            activeProducts: Number(result.active_products).toLocaleString() + '+',
            happyCustomers: Number(result.happy_customers).toLocaleString() + '+',
            totalSales: formatSales(result.total_sales)
        });
    } catch (error) {
        console.error('Public stats error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const convertToCSV = (data) => {
    if (data.length === 0) return '';

    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];

    for (const row of data) {
        const values = headers.map(header => {
            const value = row[header];
            return typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value;
        });
        csvRows.push(values.join(','));
    }

    return csvRows.join('\n');
};

module.exports = {
    getVendorAnalytics,
    getAdminAnalytics,
    getCustomerAnalytics,
    exportAnalyticsData,
    getPublicStats
};
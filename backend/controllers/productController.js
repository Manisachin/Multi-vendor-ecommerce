const { query, transaction } = require('../config/db');
const { getFileUrl } = require('../utils/uploadService');

// @desc    Get all products (with filters)
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            category,
            minPrice,
            maxPrice,
            search,
            sort = 'created_at',
            order = 'DESC',
            vendorId
        } = req.query;

        const offset = (page - 1) * limit;

        // Build WHERE conditions
        const conditions = [];
        const params = [];

        conditions.push('p.is_active = TRUE');

        if (category) {
            conditions.push('p.category_id = ?');
            params.push(category);
        }

        if (vendorId) {
            conditions.push('p.vendor_id = ?');
            params.push(vendorId);
        }

        if (minPrice) {
            conditions.push('p.price >= ?');
            params.push(minPrice);
        }

        if (maxPrice) {
            conditions.push('p.price <= ?');
            params.push(maxPrice);
        }

        if (search) {
            conditions.push('(p.name LIKE ? OR p.description LIKE ?)');
            params.push(`%${search}%`, `%${search}%`);
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

        // Validate sort field
        const allowedSortFields = ['name', 'price', 'rating', 'created_at', 'review_count'];
        const sortField = allowedSortFields.includes(sort) ? sort : 'created_at';
        const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

        // Get total count
        const countQuery = `
            SELECT COUNT(*) as total 
            FROM products p
            ${whereClause}
        `;

        const countResult = await query(countQuery, params);
        const total = countResult[0].total;
        const totalPages = Math.ceil(total / limit);

        // Get products with vendor and category info
        const productsQuery = `
            SELECT 
                p.*,
                v.store_name,
                v.rating as vendor_rating,
                c.name as category_name,
                (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.product_id AND r.is_approved = TRUE) as review_count,
                (SELECT AVG(rating) FROM reviews r WHERE r.product_id = p.product_id AND r.is_approved = TRUE) as avg_rating
            FROM products p
            JOIN vendors v ON p.vendor_id = v.vendor_id AND v.status = 'approved'
            JOIN categories c ON p.category_id = c.category_id
            ${whereClause}
            ORDER BY p.${sortField} ${sortOrder}
            LIMIT ? OFFSET ?
        `;

        const products = await query(productsQuery, [...params, parseInt(limit), parseInt(offset)]);

        // Process images
        products.forEach(product => {
            if (product.images) {
                try {
                    product.images = JSON.parse(product.images);
                } catch (e) {
                    product.images = [];
                }
            }
        });

        res.json({
            message: 'Products retrieved successfully',
            products,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                totalPages,
                hasNext: page < totalPages,
                hasPrev: page > 1
            }
        });

    } catch (error) {
        console.error('Get products error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        const products = await query(`
            SELECT 
                p.*,
                v.store_name,
                v.store_description,
                v.vendor_id,
                v.rating as vendor_rating,
                c.name as category_name,
                (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.product_id AND r.is_approved = TRUE) as review_count,
                (SELECT AVG(rating) FROM reviews r WHERE r.product_id = p.product_id AND r.is_approved = TRUE) as avg_rating
            FROM products p
            JOIN vendors v ON p.vendor_id = v.vendor_id AND v.status = 'approved'
            JOIN categories c ON p.category_id = c.category_id
            WHERE p.product_id = ? AND p.is_active = TRUE
        `, [id]);

        if (products.length === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }

        const product = products[0];

        // Parse images and specifications
        if (product.images) {
            try {
                product.images = JSON.parse(product.images);
            } catch (e) {
                product.images = [];
            }
        }

        if (product.specifications) {
            try {
                product.specifications = JSON.parse(product.specifications);
            } catch (e) {
                product.specifications = {};
            }
        }

        // Get related products (same category)
        const relatedProducts = await query(`
            SELECT p.*, v.store_name
            FROM products p
            JOIN vendors v ON p.vendor_id = v.vendor_id
            WHERE p.category_id = ? 
            AND p.product_id != ? 
            AND p.is_active = TRUE
            LIMIT 4
        `, [product.category_id, id]);

        // Get reviews
        const reviews = await query(`
            SELECT r.*, u.name as user_name
            FROM reviews r
            JOIN users u ON r.user_id = u.user_id
            WHERE r.product_id = ? AND r.is_approved = TRUE
            ORDER BY r.created_at DESC
            LIMIT 10
        `, [id]);

        res.json({
            message: 'Product retrieved successfully',
            product,
            relatedProducts,
            reviews
        });

    } catch (error) {
        console.error('Get product error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Create product
// @route   POST /api/products
// @access  Private/Vendor
const createProduct = async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            discount_price,
            category_id,
            stock_quantity,
            sku,
            specifications
        } = req.body;

        // Validate required fields
        if (!name || !price || !category_id) {
            return res.status(400).json({
                message: 'Name, price, and category are required'
            });
        }

        const vendorId = req.vendor.vendor_id;

        // Check if SKU already exists
        if (sku) {
            const existingProduct = await query(
                'SELECT product_id FROM products WHERE sku = ? AND vendor_id = ?',
                [sku, vendorId]
            );
            if (existingProduct.length > 0) {
                return res.status(400).json({
                    message: 'SKU already exists for this vendor'
                });
            }
        }

        // Handle images
        let images = [];
        if (req.files && req.files.length > 0) {
            images = req.files.map(file => getFileUrl(file.filename));
        }

        // Create product
        const result = await query(`
            INSERT INTO products (
                vendor_id, category_id, name, description, price, discount_price,
                stock_quantity, sku, images, specifications
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            vendorId,
            parseInt(category_id),
            name,
            description || null,
            parseFloat(price),
            discount_price ? parseFloat(discount_price) : 0.00,
            parseInt(stock_quantity) || 0,
            sku || null,
            images.length > 0 ? JSON.stringify(images) : null,
            specifications ? JSON.stringify(specifications) : null
        ]);

        // Get created product
        const createdProduct = await query(`
            SELECT p.*, v.store_name, c.name as category_name
            FROM products p
            JOIN vendors v ON p.vendor_id = v.vendor_id
            JOIN categories c ON p.category_id = c.category_id
            WHERE p.product_id = ?
        `, [result.insertId]);

        // Parse images if exists
        if (createdProduct[0].images) {
            createdProduct[0].images = JSON.parse(createdProduct[0].images);
        }

        res.status(201).json({
            message: 'Product created successfully',
            product: createdProduct[0]
        });

    } catch (error) {
        console.error('Create product error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Vendor
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        const vendorId = req.vendor.vendor_id;

        // Check if product exists and belongs to vendor
        const existingProduct = await query(
            'SELECT product_id, images FROM products WHERE product_id = ? AND vendor_id = ?',
            [id, vendorId]
        );

        if (existingProduct.length === 0) {
            return res.status(404).json({
                message: 'Product not found or unauthorized'
            });
        }

        // Build update query
        const updateFields = [];
        const params = [];

        const allowedFields = [
            'name', 'description', 'price', 'discount_price',
            'category_id', 'stock_quantity', 'sku', 'specifications',
            'is_featured', 'is_active'
        ];

        allowedFields.forEach(field => {
            if (updates[field] !== undefined) {
                updateFields.push(`${field} = ?`);

                // Handle JSON fields
                if (field === 'specifications' && typeof updates[field] === 'object') {
                    params.push(JSON.stringify(updates[field]));
                } else {
                    params.push(updates[field]);
                }
            }
        });

        // Handle image updates
        let images = [];
        if (req.files && req.files.length > 0) {
            const newImages = req.files.map(file => getFileUrl(file.filename));

            // Merge with existing images or replace
            if (existingProduct[0].images) {
                try {
                    const existingImages = JSON.parse(existingProduct[0].images);
                    images = [...existingImages, ...newImages];
                } catch (e) {
                    images = newImages;
                }
            } else {
                images = newImages;
            }

            updateFields.push('images = ?');
            params.push(JSON.stringify(images));
        }

        if (updateFields.length === 0) {
            return res.status(400).json({ message: 'No fields to update' });
        }

        params.push(id);
        params.push(vendorId);

        const queryStr = `
            UPDATE products 
            SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
            WHERE product_id = ? AND vendor_id = ?
        `;

        await query(queryStr, params);

        // Get updated product
        const updatedProduct = await query(`
            SELECT p.*, v.store_name, c.name as category_name
            FROM products p
            JOIN vendors v ON p.vendor_id = v.vendor_id
            JOIN categories c ON p.category_id = c.category_id
            WHERE p.product_id = ?
        `, [id]);

        // Parse images if exists
        if (updatedProduct[0].images) {
            updatedProduct[0].images = JSON.parse(updatedProduct[0].images);
        }

        res.json({
            message: 'Product updated successfully',
            product: updatedProduct[0]
        });

    } catch (error) {
        console.error('Update product error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Vendor
const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const vendorId = req.vendor.vendor_id;

        // Check if product exists and belongs to vendor
        const existingProduct = await query(
            'SELECT product_id FROM products WHERE product_id = ? AND vendor_id = ?',
            [id, vendorId]
        );

        if (existingProduct.length === 0) {
            return res.status(404).json({
                message: 'Product not found or unauthorized'
            });
        }

        // Soft delete (set is_active to false)
        await query(
            'UPDATE products SET is_active = FALSE WHERE product_id = ?',
            [id]
        );

        res.json({
            message: 'Product deleted successfully'
        });

    } catch (error) {
        console.error('Delete product error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get vendor's products
// @route   GET /api/products/vendor/my-products
// @access  Private/Vendor
const getVendorProducts = async (req, res) => {
    try {
        const vendorId = req.vendor.vendor_id;
        const { page = 1, limit = 10, status } = req.query;
        const offset = (page - 1) * limit;

        const conditions = ['p.vendor_id = ?'];
        const params = [vendorId];

        if (status === 'active') {
            conditions.push('p.is_active = TRUE');
        } else if (status === 'inactive') {
            conditions.push('p.is_active = FALSE');
        } else {
            // Default to active only if no status is specified
            conditions.push('p.is_active = TRUE');
        }

        if (req.query.search) {
            conditions.push('(p.name LIKE ? OR p.description LIKE ?)');
            params.push(`%${req.query.search}%`, `%${req.query.search}%`);
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

        // Get total count
        const countResult = await query(
            `SELECT COUNT(*) as total FROM products p ${whereClause}`,
            params
        );

        const total = countResult[0].total;
        const totalPages = Math.ceil(total / limit);

        // Get products
        const products = await query(`
            SELECT 
                p.*,
                c.name as category_name,
                (SELECT COUNT(*) FROM order_items oi 
                 JOIN orders o ON oi.order_id = o.order_id 
                 WHERE oi.product_id = p.product_id 
                 AND o.order_status IN ('delivered', 'shipped')) as total_sold,
                (SELECT SUM(oi.quantity) FROM order_items oi 
                 JOIN orders o ON oi.order_id = o.order_id 
                 WHERE oi.product_id = p.product_id 
                 AND o.order_status IN ('delivered', 'shipped')) as total_quantity_sold
            FROM products p
            JOIN categories c ON p.category_id = c.category_id
            ${whereClause}
            ORDER BY p.created_at DESC
            LIMIT ? OFFSET ?
        `, [...params, parseInt(limit), parseInt(offset)]);

        // Parse images
        products.forEach(product => {
            if (product.images) {
                try {
                    product.images = JSON.parse(product.images);
                } catch (e) {
                    product.images = [];
                }
            }
        });

        // Get inventory summary
        const inventorySummary = await query(`
            SELECT 
                SUM(stock_quantity) as total_stock,
                SUM(CASE WHEN stock_quantity = 0 THEN 1 ELSE 0 END) as out_of_stock,
                SUM(CASE WHEN stock_quantity <= 10 THEN 1 ELSE 0 END) as low_stock,
                COUNT(*) as total_products
            FROM products
            WHERE vendor_id = ? AND is_active = TRUE
        `, [vendorId]);

        res.json({
            message: 'Vendor products retrieved successfully',
            products,
            inventorySummary: inventorySummary[0],
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                totalPages,
                hasNext: page < totalPages,
                hasPrev: page > 1
            }
        });

    } catch (error) {
        console.error('Get vendor products error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update product stock
// @route   PUT /api/products/:id/stock
// @access  Private/Vendor
const updateStock = async (req, res) => {
    try {
        const { id } = req.params;
        const { stock_quantity, action } = req.body; // action: 'add', 'subtract', 'set'
        const vendorId = req.vendor.vendor_id;

        if (!stock_quantity || isNaN(stock_quantity)) {
            return res.status(400).json({
                message: 'Valid stock quantity is required'
            });
        }

        const quantity = parseInt(stock_quantity);

        // Check if product exists
        const product = await query(
            'SELECT product_id, stock_quantity FROM products WHERE product_id = ? AND vendor_id = ?',
            [id, vendorId]
        );

        if (product.length === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        let newQuantity;
        const currentQuantity = product[0].stock_quantity;

        switch (action) {
            case 'add':
                newQuantity = currentQuantity + quantity;
                break;
            case 'subtract':
                newQuantity = Math.max(0, currentQuantity - quantity);
                break;
            case 'set':
                newQuantity = Math.max(0, quantity);
                break;
            default:
                newQuantity = Math.max(0, quantity);
        }

        // Update stock
        await query(
            'UPDATE products SET stock_quantity = ? WHERE product_id = ?',
            [newQuantity, id]
        );

        res.json({
            message: 'Stock updated successfully',
            old_stock: currentQuantity,
            new_stock: newQuantity,
            difference: newQuantity - currentQuantity
        });

    } catch (error) {
        console.error('Update stock error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get categories
// @route   GET /api/products/categories
// @access  Public
const getCategories = async (req, res) => {
    try {
        const categories = await query(`
            SELECT c.category_id, c.name, c.description, c.parent_id,
                   (SELECT COUNT(*) FROM products p WHERE p.category_id = c.category_id AND p.is_active = TRUE) as product_count
            FROM categories c
            WHERE c.is_active = TRUE
            ORDER BY c.name
        `);

        // Build category tree
        const categoryTree = buildCategoryTree(categories);

        res.json({
            message: 'Categories retrieved successfully',
            categories: categoryTree
        });

    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Helper function to build category tree
const buildCategoryTree = (categories, parentId = null) => {
    const tree = [];

    categories
        .filter(cat => cat.parent_id === parentId)
        .forEach(cat => {
            const children = buildCategoryTree(categories, cat.category_id);
            if (children.length > 0) {
                cat.children = children;
            }
            tree.push(cat);
        });

    return tree;
};

// @desc    Create category
// @route   POST /api/products/categories
// @access  Private/Vendor/Admin
const createCategory = async (req, res) => {
    try {
        const { name, description, parent_id } = req.body;

        if (!name) {
            return res.status(400).json({ message: 'Category name is required' });
        }

        // Check if category exists
        const existingCategory = await query('SELECT category_id FROM categories WHERE name = ?', [name]);
        if (existingCategory.length > 0) {
            return res.status(400).json({ message: 'Category already exists' });
        }

        const result = await query(
            'INSERT INTO categories (name, description, parent_id) VALUES (?, ?, ?)',
            [name, description || null, parent_id || null]
        );

        const newCategory = await query('SELECT * FROM categories WHERE category_id = ?', [result.insertId]);

        res.status(201).json({
            message: 'Category created successfully',
            category: newCategory[0]
        });

    } catch (error) {
        console.error('Create category error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    getVendorProducts,
    updateStock,
    getCategories,
    createCategory
};
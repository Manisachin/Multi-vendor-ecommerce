const express = require('express');
const router = express.Router();
const {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    getVendorProducts,
    updateStock,
    getCategories,
    createCategory
} = require('../controllers/productController');
const { protect, authorize, vendorProtect, vendorProductOwner } = require('../middleware/authMiddleware');
const { productImagesUpload } = require('../utils/uploadService');

// Public routes
router.get('/', getProducts);
router.get('/categories', getCategories);
router.get('/:id', getProductById);

// Vendor routes
router.post('/categories', protect, vendorProtect, createCategory);
router.post('/', protect, vendorProtect, productImagesUpload, createProduct);
router.put('/:id', protect, vendorProtect, vendorProductOwner, productImagesUpload, updateProduct);
router.delete('/:id', protect, vendorProtect, vendorProductOwner, deleteProduct);
router.get('/vendor/my-products', protect, vendorProtect, getVendorProducts);
router.put('/:id/stock', protect, vendorProtect, vendorProductOwner, updateStock);

module.exports = router;
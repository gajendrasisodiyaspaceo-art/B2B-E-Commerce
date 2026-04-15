const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const {
  productSchema,
  productUpdateSchema,
  variantSchema,
  variantUpdateSchema,
  bulkPricingSchema,
  vendorProfileUpdateSchema,
  quoteResponseSchema,
  orderStatusSchema,
} = require('../../shared/validators');
const {
  getProfile,
  updateProfile,
  getDashboard,
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  createVariant,
  updateVariant,
  deleteVariant,
  setBulkPricing,
  getAnalytics,
  getInventory,
  getCategories,
  getVendorQuotes,
  respondToQuote,
  getVendorOrders,
  getVendorOrder,
  updateOrderStatus,
} = require('../controllers/vendorController');

// All vendor routes require auth + vendor role
router.use(auth, authorize('vendor'));

// Profile
router.get('/profile', getProfile);
router.put('/profile', validate(vendorProfileUpdateSchema), updateProfile);

// Dashboard
router.get('/dashboard', getDashboard);

// Products
router.get('/products', getProducts);
router.get('/products/:id', getProduct);
router.post('/products', upload.array('images', 10), validate(productSchema), createProduct);
router.put('/products/:id', upload.array('images', 10), validate(productUpdateSchema), updateProduct);
router.delete('/products/:id', deleteProduct);

// Variants
router.post('/products/:id/variants', upload.array('images', 5), validate(variantSchema), createVariant);
router.put('/variants/:id', upload.array('images', 5), validate(variantUpdateSchema), updateVariant);
router.delete('/variants/:id', deleteVariant);

// Bulk pricing
router.post('/products/:id/bulk-pricing', validate(bulkPricingSchema), setBulkPricing);

// Analytics
router.get('/analytics', getAnalytics);

// Inventory
router.get('/inventory', getInventory);

// Categories (for dropdowns)
router.get('/categories', getCategories);

// Quotes
router.get('/quotes', getVendorQuotes);
router.put('/quotes/:id', validate(quoteResponseSchema), respondToQuote);

// Orders
router.get('/orders', getVendorOrders);
router.get('/orders/:id', getVendorOrder);
router.put('/orders/:id/status', validate(orderStatusSchema), updateOrderStatus);

module.exports = router;

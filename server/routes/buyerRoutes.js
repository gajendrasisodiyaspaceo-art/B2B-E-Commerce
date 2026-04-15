const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const {
  deliveryAddressSchema,
  deliveryAddressUpdateSchema,
  addToCartSchema,
  quoteRequestSchema,
  placeOrderSchema,
  vendorProfileUpdateSchema,
} = require('../../shared/validators');
const {
  getProfile,
  updateProfile,
  getDashboard,
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  createQuote,
  getQuotes,
  getQuote,
  acceptQuote,
  rejectQuote,
  placeOrder,
  getOrders,
  getOrder,
  cancelOrder,
} = require('../controllers/buyerController');

// All buyer routes require auth + buyer role
router.use(auth, authorize('buyer'));

// Profile
router.get('/profile', getProfile);
router.put('/profile', validate(vendorProfileUpdateSchema), updateProfile);

// Dashboard
router.get('/dashboard', getDashboard);

// Delivery Addresses
router.get('/addresses', getAddresses);
router.post('/addresses', validate(deliveryAddressSchema), createAddress);
router.put('/addresses/:id', validate(deliveryAddressUpdateSchema), updateAddress);
router.delete('/addresses/:id', deleteAddress);

// Cart
router.get('/cart', getCart);
router.post('/cart', validate(addToCartSchema), addToCart);
router.put('/cart/:id', updateCartItem);
router.delete('/cart/clear', clearCart);
router.delete('/cart/:id', removeCartItem);

// Quotes
router.post('/quotes', validate(quoteRequestSchema), createQuote);
router.get('/quotes', getQuotes);
router.get('/quotes/:id', getQuote);
router.put('/quotes/:id/accept', acceptQuote);
router.put('/quotes/:id/reject', rejectQuote);

// Orders
router.post('/orders', validate(placeOrderSchema), placeOrder);
router.get('/orders', getOrders);
router.get('/orders/:id', getOrder);
router.put('/orders/:id/cancel', cancelOrder);

module.exports = router;

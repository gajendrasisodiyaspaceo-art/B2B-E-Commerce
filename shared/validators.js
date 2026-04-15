const yup = require('yup');
const { ROLES } = require('./constants');

const registerSchema = yup.object({
  firstName: yup.string().required('First name is required').trim(),
  lastName: yup.string().required('Last name is required').trim(),
  email: yup.string().email('Invalid email').required('Email is required').lowercase().trim(),
  password: yup.string().required('Password is required').min(8, 'Password must be at least 8 characters'),
  role: yup.string().oneOf([ROLES.BUYER, ROLES.VENDOR], 'Role must be buyer or vendor').required('Role is required'),
  companyName: yup.string().required('Company name is required').trim(),
  companyNameAr: yup.string().trim(),
  industry: yup.string().required('Industry is required').trim(),
  businessAddress: yup.string().required('Business address is required').trim(),
  contactPhone: yup.string().required('Contact phone is required').trim(),
});

const loginSchema = yup.object({
  email: yup.string().email('Invalid email').required('Email is required').lowercase().trim(),
  password: yup.string().required('Password is required'),
});

const categorySchema = yup.object({
  name: yup.string().required('Category name is required').trim(),
  nameAr: yup.string().required('Arabic name is required').trim(),
  parentId: yup.string().uuid().nullable(),
});

const updateUserStatusSchema = yup.object({
  status: yup.string().oneOf(['approved', 'rejected', 'suspended']).required('Status is required'),
  rejectionReason: yup.string().when('status', {
    is: 'rejected',
    then: (schema) => schema.required('Rejection reason is required'),
  }),
});

const productSchema = yup.object({
  name: yup.string().required('Product name is required').trim(),
  nameAr: yup.string().trim(),
  description: yup.string().trim(),
  descriptionAr: yup.string().trim(),
  basePrice: yup.number().required('Base price is required').positive('Price must be positive'),
  minOrderQty: yup.number().integer().min(1, 'Minimum order quantity must be at least 1').default(1),
  categoryId: yup.string().uuid().nullable(),
  status: yup.string().oneOf(['draft', 'active', 'inactive']),
  specifications: yup.mixed(),
});

const productUpdateSchema = yup.object({
  name: yup.string().trim(),
  nameAr: yup.string().trim(),
  description: yup.string().trim(),
  descriptionAr: yup.string().trim(),
  basePrice: yup.number().positive('Price must be positive'),
  minOrderQty: yup.number().integer().min(1, 'Minimum order quantity must be at least 1'),
  categoryId: yup.string().uuid().nullable(),
  status: yup.string().oneOf(['draft', 'active', 'inactive']),
  specifications: yup.mixed(),
});

const variantSchema = yup.object({
  sku: yup.string().required('SKU is required').trim(),
  attributes: yup.mixed(),
  price: yup.number().required('Price is required').positive('Price must be positive'),
  stock: yup.number().integer().min(0, 'Stock cannot be negative').default(0),
  minOrderQty: yup.number().integer().min(1, 'Minimum order quantity must be at least 1').default(1),
});

const variantUpdateSchema = yup.object({
  sku: yup.string().trim(),
  attributes: yup.mixed(),
  price: yup.number().positive('Price must be positive'),
  stock: yup.number().integer().min(0, 'Stock cannot be negative'),
  minOrderQty: yup.number().integer().min(1, 'Minimum order quantity must be at least 1'),
});

const bulkPricingSchema = yup.object({
  tiers: yup.array().of(
    yup.object({
      minQty: yup.number().integer().min(1).required('Minimum quantity is required'),
      maxQty: yup.number().integer().min(1).nullable(),
      price: yup.number().positive('Price must be positive').required('Price is required'),
    })
  ).required('Tiers are required'),
});

const vendorProfileUpdateSchema = yup.object({
  companyName: yup.string().trim(),
  companyNameAr: yup.string().trim(),
  industry: yup.string().trim(),
  businessAddress: yup.string().trim(),
  contactPhone: yup.string().trim(),
});

// ── Phase 3: Buyer schemas ──

const deliveryAddressSchema = yup.object({
  label: yup.string().trim(),
  addressLine1: yup.string().required('Address line 1 is required').trim(),
  addressLine2: yup.string().trim(),
  city: yup.string().required('City is required').trim(),
  state: yup.string().trim(),
  country: yup.string().required('Country is required').trim(),
  postalCode: yup.string().trim(),
  contactName: yup.string().required('Contact name is required').trim(),
  contactPhone: yup.string().required('Contact phone is required').trim(),
  isDefault: yup.boolean(),
});

const deliveryAddressUpdateSchema = yup.object({
  label: yup.string().trim(),
  addressLine1: yup.string().trim(),
  addressLine2: yup.string().trim(),
  city: yup.string().trim(),
  state: yup.string().trim(),
  country: yup.string().trim(),
  postalCode: yup.string().trim(),
  contactName: yup.string().trim(),
  contactPhone: yup.string().trim(),
  isDefault: yup.boolean(),
});

const addToCartSchema = yup.object({
  productId: yup.string().uuid('Invalid product ID').required('Product ID is required'),
  variantId: yup.string().uuid('Invalid variant ID').nullable(),
  quantity: yup.number().integer().min(1, 'Quantity must be at least 1').required('Quantity is required'),
});

const quoteRequestSchema = yup.object({
  vendorId: yup.string().uuid('Invalid vendor ID').required('Vendor ID is required'),
  notes: yup.string().trim(),
  items: yup.array().of(
    yup.object({
      productId: yup.string().uuid().required('Product ID is required'),
      variantId: yup.string().uuid().nullable(),
      quantity: yup.number().integer().min(1).required('Quantity is required'),
    })
  ).min(1, 'At least one item is required').required('Items are required'),
});

const quoteResponseSchema = yup.object({
  items: yup.array().of(
    yup.object({
      id: yup.string().uuid().required('Item ID is required'),
      unitPrice: yup.number().positive('Price must be positive').required('Unit price is required'),
    })
  ).min(1, 'At least one item is required').required('Items are required'),
  totalAmount: yup.number().positive('Total must be positive').required('Total amount is required'),
  validUntil: yup.date().required('Valid until date is required'),
});

const placeOrderSchema = yup.object({
  deliveryAddressId: yup.string().uuid('Invalid address ID').required('Delivery address is required'),
  quoteId: yup.string().uuid('Invalid quote ID').nullable(),
  paymentTerms: yup.string().trim(),
  notes: yup.string().trim(),
  items: yup.array().of(
    yup.object({
      productId: yup.string().uuid().required('Product ID is required'),
      variantId: yup.string().uuid().nullable(),
      quantity: yup.number().integer().min(1).required('Quantity is required'),
      unitPrice: yup.number().positive('Price must be positive').required('Unit price is required'),
    })
  ).min(1, 'At least one item is required').required('Items are required'),
});

const orderStatusSchema = yup.object({
  status: yup.string().oneOf(['confirmed', 'processing', 'shipped', 'delivered'], 'Invalid status').required('Status is required'),
});

module.exports = {
  registerSchema,
  loginSchema,
  categorySchema,
  updateUserStatusSchema,
  productSchema,
  productUpdateSchema,
  variantSchema,
  variantUpdateSchema,
  bulkPricingSchema,
  vendorProfileUpdateSchema,
  deliveryAddressSchema,
  deliveryAddressUpdateSchema,
  addToCartSchema,
  quoteRequestSchema,
  quoteResponseSchema,
  placeOrderSchema,
  orderStatusSchema,
};

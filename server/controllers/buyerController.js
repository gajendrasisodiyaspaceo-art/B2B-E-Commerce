const { Op } = require('sequelize');
const db = require('../models');
const { generatePoNumber } = require('../utils/poNumber');

// ── Profile ──

const getProfile = async (req, res, next) => {
  try {
    const profile = await db.BusinessProfile.findOne({
      where: { userId: req.user.id },
      include: [{
        model: db.User,
        as: 'user',
        attributes: { exclude: ['password', 'refreshToken'] },
      }],
    });

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Business profile not found' });
    }

    res.json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const profile = await db.BusinessProfile.findOne({ where: { userId: req.user.id } });

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Business profile not found' });
    }

    const { companyName, companyNameAr, industry, businessAddress, contactPhone } = req.body;
    await profile.update({ companyName, companyNameAr, industry, businessAddress, contactPhone });

    res.json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

// ── Dashboard ──

const getDashboard = async (req, res, next) => {
  try {
    const buyerId = req.user.id;

    const [totalOrders, pendingQuotes, activeOrders, recentOrders] = await Promise.all([
      db.Order.count({ where: { buyerId } }),
      db.Quote.count({ where: { buyerId, status: 'requested' } }),
      db.Order.count({ where: { buyerId, status: { [Op.in]: ['pending', 'confirmed', 'processing', 'shipped'] } } }),
      db.Order.findAll({
        where: { buyerId },
        include: [{
          model: db.User,
          as: 'vendor',
          attributes: ['id'],
          include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName'] }],
        }],
        order: [['createdAt', 'DESC']],
        limit: 5,
      }),
    ]);

    // Calculate total spent
    const totalSpentResult = await db.Order.findOne({
      attributes: [[db.sequelize.fn('SUM', db.sequelize.col('total_amount')), 'total']],
      where: { buyerId, status: { [Op.ne]: 'cancelled' } },
      raw: true,
    });

    res.json({
      success: true,
      data: {
        totalOrders,
        pendingQuotes,
        activeOrders,
        totalSpent: parseFloat(totalSpentResult.total) || 0,
        recentOrders,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── Delivery Addresses ──

const getAddresses = async (req, res, next) => {
  try {
    const addresses = await db.DeliveryAddress.findAll({
      where: { userId: req.user.id },
      order: [['isDefault', 'DESC'], ['createdAt', 'DESC']],
    });

    res.json({ success: true, data: addresses });
  } catch (error) {
    next(error);
  }
};

const createAddress = async (req, res, next) => {
  try {
    const { label, addressLine1, addressLine2, city, state, country, postalCode, contactName, contactPhone, isDefault } = req.body;

    if (isDefault) {
      await db.DeliveryAddress.update({ isDefault: false }, { where: { userId: req.user.id } });
    }

    const address = await db.DeliveryAddress.create({
      userId: req.user.id,
      label, addressLine1, addressLine2, city, state, country, postalCode, contactName, contactPhone,
      isDefault: isDefault || false,
    });

    res.status(201).json({ success: true, data: address });
  } catch (error) {
    next(error);
  }
};

const updateAddress = async (req, res, next) => {
  try {
    const address = await db.DeliveryAddress.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!address) {
      return res.status(404).json({ success: false, message: 'Address not found' });
    }

    if (req.body.isDefault) {
      await db.DeliveryAddress.update({ isDefault: false }, { where: { userId: req.user.id } });
    }

    await address.update(req.body);

    res.json({ success: true, data: address });
  } catch (error) {
    next(error);
  }
};

const deleteAddress = async (req, res, next) => {
  try {
    const address = await db.DeliveryAddress.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!address) {
      return res.status(404).json({ success: false, message: 'Address not found' });
    }

    // Prevent deletion if used in active orders
    const activeOrderCount = await db.Order.count({
      where: {
        deliveryAddressId: address.id,
        status: { [Op.in]: ['pending', 'confirmed', 'processing', 'shipped'] },
      },
    });

    if (activeOrderCount > 0) {
      return res.status(400).json({ success: false, message: 'Cannot delete address used in active orders' });
    }

    await address.destroy();
    res.json({ success: true, message: 'Address deleted' });
  } catch (error) {
    next(error);
  }
};

// ── Cart ──

const getCart = async (req, res, next) => {
  try {
    let cart = await db.Cart.findOne({ where: { buyerId: req.user.id } });

    if (!cart) {
      cart = await db.Cart.create({ buyerId: req.user.id });
    }

    const items = await db.CartItem.findAll({
      where: { cartId: cart.id },
      include: [
        {
          model: db.Product,
          as: 'product',
          attributes: ['id', 'name', 'nameAr', 'basePrice', 'images', 'minOrderQty', 'vendorId'],
          include: [
            { model: db.BulkPricingTier, as: 'bulkPricingTiers' },
            {
              model: db.User,
              as: 'vendor',
              attributes: ['id'],
              include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName'] }],
            },
          ],
        },
        {
          model: db.ProductVariant,
          as: 'variant',
          include: [{ model: db.BulkPricingTier, as: 'bulkPricingTiers' }],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json({ success: true, data: { id: cart.id, items } });
  } catch (error) {
    next(error);
  }
};

const getBulkPrice = (tiers, quantity, defaultPrice) => {
  if (!tiers || tiers.length === 0) return parseFloat(defaultPrice);
  const sorted = [...tiers].sort((a, b) => b.minQty - a.minQty);
  const tier = sorted.find(t => quantity >= t.minQty);
  return tier ? parseFloat(tier.price) : parseFloat(defaultPrice);
};

const addToCart = async (req, res, next) => {
  try {
    const { productId, variantId, quantity } = req.body;

    // Validate product exists and is active
    const product = await db.Product.findOne({
      where: { id: productId, status: 'active' },
      include: [{ model: db.BulkPricingTier, as: 'bulkPricingTiers' }],
    });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found or not active' });
    }

    let variant = null;
    if (variantId) {
      variant = await db.ProductVariant.findOne({
        where: { id: variantId, productId },
        include: [{ model: db.BulkPricingTier, as: 'bulkPricingTiers' }],
      });
      if (!variant) {
        return res.status(404).json({ success: false, message: 'Variant not found' });
      }
      if (variant.stock < quantity) {
        return res.status(400).json({ success: false, message: 'Insufficient stock' });
      }
    }

    // Calculate price with bulk pricing
    const tiers = variant ? variant.bulkPricingTiers : product.bulkPricingTiers;
    const basePrice = variant ? variant.price : product.basePrice;
    const unitPrice = getBulkPrice(tiers, quantity, basePrice);

    // Get or create cart
    let cart = await db.Cart.findOne({ where: { buyerId: req.user.id } });
    if (!cart) {
      cart = await db.Cart.create({ buyerId: req.user.id });
    }

    // Check if item already in cart
    const existingItem = await db.CartItem.findOne({
      where: { cartId: cart.id, productId, variantId: variantId || null },
    });

    if (existingItem) {
      const newQty = existingItem.quantity + quantity;
      const newPrice = getBulkPrice(tiers, newQty, basePrice);
      await existingItem.update({ quantity: newQty, unitPrice: newPrice });
      return res.json({ success: true, data: existingItem });
    }

    const item = await db.CartItem.create({
      cartId: cart.id, productId, variantId: variantId || null, quantity, unitPrice,
    });

    res.status(201).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

const updateCartItem = async (req, res, next) => {
  try {
    const cart = await db.Cart.findOne({ where: { buyerId: req.user.id } });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    const item = await db.CartItem.findOne({
      where: { id: req.params.id, cartId: cart.id },
    });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Cart item not found' });
    }

    const { quantity } = req.body;

    // Validate stock
    if (item.variantId) {
      const variant = await db.ProductVariant.findByPk(item.variantId, {
        include: [{ model: db.BulkPricingTier, as: 'bulkPricingTiers' }],
      });
      if (variant && variant.stock < quantity) {
        return res.status(400).json({ success: false, message: 'Insufficient stock' });
      }
      const basePrice = variant ? variant.price : 0;
      const tiers = variant ? variant.bulkPricingTiers : [];
      await item.update({ quantity, unitPrice: getBulkPrice(tiers, quantity, basePrice) });
    } else {
      const product = await db.Product.findByPk(item.productId, {
        include: [{ model: db.BulkPricingTier, as: 'bulkPricingTiers' }],
      });
      const unitPrice = getBulkPrice(product.bulkPricingTiers, quantity, product.basePrice);
      await item.update({ quantity, unitPrice });
    }

    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

const removeCartItem = async (req, res, next) => {
  try {
    const cart = await db.Cart.findOne({ where: { buyerId: req.user.id } });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    const item = await db.CartItem.findOne({
      where: { id: req.params.id, cartId: cart.id },
    });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Cart item not found' });
    }

    await item.destroy();
    res.json({ success: true, message: 'Item removed from cart' });
  } catch (error) {
    next(error);
  }
};

const clearCart = async (req, res, next) => {
  try {
    const cart = await db.Cart.findOne({ where: { buyerId: req.user.id } });
    if (!cart) {
      return res.json({ success: true, message: 'Cart is already empty' });
    }

    await db.CartItem.destroy({ where: { cartId: cart.id } });
    res.json({ success: true, message: 'Cart cleared' });
  } catch (error) {
    next(error);
  }
};

// ── Quotes ──

const createQuote = async (req, res, next) => {
  try {
    const { vendorId, notes, items } = req.body;

    // Verify vendor
    const vendor = await db.User.findOne({ where: { id: vendorId, role: 'vendor', status: 'approved' } });
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    const quote = await db.Quote.create({
      buyerId: req.user.id,
      vendorId,
      notes,
      status: 'requested',
    });

    const quoteItems = await db.QuoteItem.bulkCreate(
      items.map(item => ({
        quoteId: quote.id,
        productId: item.productId,
        variantId: item.variantId || null,
        quantity: item.quantity,
      }))
    );

    res.status(201).json({ success: true, data: { ...quote.toJSON(), items: quoteItems } });
  } catch (error) {
    next(error);
  }
};

const getQuotes = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const where = { buyerId: req.user.id };
    if (status) where.status = status;

    const { rows, count } = await db.Quote.findAndCountAll({
      where,
      include: [
        {
          model: db.User,
          as: 'vendor',
          attributes: ['id'],
          include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName', 'companyNameAr'] }],
        },
        { model: db.QuoteItem, as: 'items' },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: rows,
      pagination: { total: count, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(count / limit) },
    });
  } catch (error) {
    next(error);
  }
};

const getQuote = async (req, res, next) => {
  try {
    const quote = await db.Quote.findOne({
      where: { id: req.params.id, buyerId: req.user.id },
      include: [
        {
          model: db.User,
          as: 'vendor',
          attributes: ['id'],
          include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName', 'companyNameAr'] }],
        },
        {
          model: db.QuoteItem,
          as: 'items',
          include: [
            { model: db.Product, as: 'product', attributes: ['id', 'name', 'nameAr', 'images'] },
            { model: db.ProductVariant, as: 'variant', attributes: ['id', 'sku', 'attributes'] },
          ],
        },
      ],
    });

    if (!quote) {
      return res.status(404).json({ success: false, message: 'Quote not found' });
    }

    res.json({ success: true, data: quote });
  } catch (error) {
    next(error);
  }
};

const acceptQuote = async (req, res, next) => {
  try {
    const quote = await db.Quote.findOne({
      where: { id: req.params.id, buyerId: req.user.id },
    });

    if (!quote) {
      return res.status(404).json({ success: false, message: 'Quote not found' });
    }

    if (quote.status !== 'responded') {
      return res.status(400).json({ success: false, message: 'Only responded quotes can be accepted' });
    }

    await quote.update({ status: 'accepted' });
    res.json({ success: true, data: quote });
  } catch (error) {
    next(error);
  }
};

const rejectQuote = async (req, res, next) => {
  try {
    const quote = await db.Quote.findOne({
      where: { id: req.params.id, buyerId: req.user.id },
    });

    if (!quote) {
      return res.status(404).json({ success: false, message: 'Quote not found' });
    }

    if (quote.status !== 'responded') {
      return res.status(400).json({ success: false, message: 'Only responded quotes can be rejected' });
    }

    await quote.update({ status: 'rejected' });
    res.json({ success: true, data: quote });
  } catch (error) {
    next(error);
  }
};

// ── Orders ──

const placeOrder = async (req, res, next) => {
  try {
    const { deliveryAddressId, quoteId, paymentTerms, notes, items } = req.body;

    // Validate delivery address
    const address = await db.DeliveryAddress.findOne({
      where: { id: deliveryAddressId, userId: req.user.id },
    });
    if (!address) {
      return res.status(404).json({ success: false, message: 'Delivery address not found' });
    }

    // Group items by vendor
    const vendorItemsMap = {};
    for (const item of items) {
      const product = await db.Product.findByPk(item.productId, { attributes: ['id', 'vendorId'] });
      if (!product) {
        return res.status(404).json({ success: false, message: `Product ${item.productId} not found` });
      }
      const vId = product.vendorId;
      if (!vendorItemsMap[vId]) vendorItemsMap[vId] = [];
      vendorItemsMap[vId].push({ ...item, vendorId: vId });
    }

    const orders = [];

    for (const [vendorId, vendorItems] of Object.entries(vendorItemsMap)) {
      const subtotal = vendorItems.reduce((sum, i) => sum + (i.quantity * i.unitPrice), 0);
      const taxAmount = Math.round(subtotal * 0.15 * 100) / 100; // 15% VAT
      const totalAmount = subtotal + taxAmount;

      const poNumber = await generatePoNumber();

      const order = await db.Order.create({
        poNumber,
        buyerId: req.user.id,
        vendorId,
        quoteId: quoteId || null,
        deliveryAddressId,
        subtotal,
        taxAmount,
        totalAmount,
        paymentTerms: paymentTerms || 'Net 30',
        notes,
        status: 'pending',
      });

      await db.OrderItem.bulkCreate(
        vendorItems.map(i => ({
          orderId: order.id,
          productId: i.productId,
          variantId: i.variantId || null,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
          totalPrice: i.quantity * i.unitPrice,
        }))
      );

      // Decrement stock for variants
      for (const i of vendorItems) {
        if (i.variantId) {
          await db.ProductVariant.decrement('stock', {
            by: i.quantity,
            where: { id: i.variantId },
          });
        }
      }

      orders.push(order);
    }

    // Clear cart after successful order
    const cart = await db.Cart.findOne({ where: { buyerId: req.user.id } });
    if (cart) {
      await db.CartItem.destroy({ where: { cartId: cart.id } });
    }

    res.status(201).json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

const getOrders = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const where = { buyerId: req.user.id };

    if (status) where.status = status;
    if (search) {
      where.poNumber = { [Op.iLike]: `%${search}%` };
    }

    const { rows, count } = await db.Order.findAndCountAll({
      where,
      include: [
        {
          model: db.User,
          as: 'vendor',
          attributes: ['id'],
          include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName', 'companyNameAr'] }],
        },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: rows,
      pagination: { total: count, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(count / limit) },
    });
  } catch (error) {
    next(error);
  }
};

const getOrder = async (req, res, next) => {
  try {
    const order = await db.Order.findOne({
      where: { id: req.params.id, buyerId: req.user.id },
      include: [
        {
          model: db.User,
          as: 'vendor',
          attributes: ['id'],
          include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName', 'companyNameAr'] }],
        },
        {
          model: db.OrderItem,
          as: 'items',
          include: [
            { model: db.Product, as: 'product', attributes: ['id', 'name', 'nameAr', 'images'] },
            { model: db.ProductVariant, as: 'variant', attributes: ['id', 'sku', 'attributes'] },
          ],
        },
        { model: db.DeliveryAddress, as: 'deliveryAddress' },
      ],
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

const cancelOrder = async (req, res, next) => {
  try {
    const order = await db.Order.findOne({
      where: { id: req.params.id, buyerId: req.user.id },
      include: [{ model: db.OrderItem, as: 'items' }],
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Only pending orders can be cancelled' });
    }

    // Restore stock
    for (const item of order.items) {
      if (item.variantId) {
        await db.ProductVariant.increment('stock', {
          by: item.quantity,
          where: { id: item.variantId },
        });
      }
    }

    await order.update({ status: 'cancelled' });
    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};

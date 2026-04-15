const { Sequelize } = require('sequelize');
const config = require('../config/database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: dbConfig.logging,
  }
);

const db = {};

db.sequelize = sequelize;
db.Sequelize = Sequelize;

// Load models
db.User = require('./User')(sequelize);
db.BusinessProfile = require('./BusinessProfile')(sequelize);
db.Category = require('./Category')(sequelize);
db.Notification = require('./Notification')(sequelize);
db.Product = require('./Product')(sequelize);
db.ProductVariant = require('./ProductVariant')(sequelize);
db.BulkPricingTier = require('./BulkPricingTier')(sequelize);
db.DeliveryAddress = require('./DeliveryAddress')(sequelize);
db.Cart = require('./Cart')(sequelize);
db.CartItem = require('./CartItem')(sequelize);
db.Quote = require('./Quote')(sequelize);
db.QuoteItem = require('./QuoteItem')(sequelize);
db.Order = require('./Order')(sequelize);
db.OrderItem = require('./OrderItem')(sequelize);

// Associations — User / BusinessProfile
db.User.hasOne(db.BusinessProfile, { foreignKey: 'userId', as: 'businessProfile' });
db.BusinessProfile.belongsTo(db.User, { foreignKey: 'userId', as: 'user' });

// User / Notification
db.User.hasMany(db.Notification, { foreignKey: 'userId', as: 'notifications' });
db.Notification.belongsTo(db.User, { foreignKey: 'userId', as: 'user' });

// Category self-ref
db.Category.hasMany(db.Category, { foreignKey: 'parentId', as: 'children' });
db.Category.belongsTo(db.Category, { foreignKey: 'parentId', as: 'parent' });

// User (vendor) / Product
db.User.hasMany(db.Product, { foreignKey: 'vendorId', as: 'products' });
db.Product.belongsTo(db.User, { foreignKey: 'vendorId', as: 'vendor' });

// Category / Product
db.Category.hasMany(db.Product, { foreignKey: 'categoryId', as: 'products' });
db.Product.belongsTo(db.Category, { foreignKey: 'categoryId', as: 'category' });

// Product / ProductVariant
db.Product.hasMany(db.ProductVariant, { foreignKey: 'productId', as: 'variants' });
db.ProductVariant.belongsTo(db.Product, { foreignKey: 'productId', as: 'product' });

// BulkPricingTier
db.Product.hasMany(db.BulkPricingTier, { foreignKey: 'productId', as: 'bulkPricingTiers' });
db.BulkPricingTier.belongsTo(db.Product, { foreignKey: 'productId', as: 'product' });
db.ProductVariant.hasMany(db.BulkPricingTier, { foreignKey: 'variantId', as: 'bulkPricingTiers' });
db.BulkPricingTier.belongsTo(db.ProductVariant, { foreignKey: 'variantId', as: 'variant' });

// User / DeliveryAddress
db.User.hasMany(db.DeliveryAddress, { foreignKey: 'userId', as: 'deliveryAddresses' });
db.DeliveryAddress.belongsTo(db.User, { foreignKey: 'userId', as: 'user' });

// User / Cart (one cart per buyer)
db.User.hasOne(db.Cart, { foreignKey: 'buyerId', as: 'cart' });
db.Cart.belongsTo(db.User, { foreignKey: 'buyerId', as: 'buyer' });

// Cart / CartItem
db.Cart.hasMany(db.CartItem, { foreignKey: 'cartId', as: 'items' });
db.CartItem.belongsTo(db.Cart, { foreignKey: 'cartId', as: 'cart' });
db.CartItem.belongsTo(db.Product, { foreignKey: 'productId', as: 'product' });
db.CartItem.belongsTo(db.ProductVariant, { foreignKey: 'variantId', as: 'variant' });

// User / Quote (buyer & vendor sides)
db.User.hasMany(db.Quote, { foreignKey: 'buyerId', as: 'buyerQuotes' });
db.User.hasMany(db.Quote, { foreignKey: 'vendorId', as: 'vendorQuotes' });
db.Quote.belongsTo(db.User, { foreignKey: 'buyerId', as: 'buyer' });
db.Quote.belongsTo(db.User, { foreignKey: 'vendorId', as: 'vendor' });

// Quote / QuoteItem
db.Quote.hasMany(db.QuoteItem, { foreignKey: 'quoteId', as: 'items' });
db.QuoteItem.belongsTo(db.Quote, { foreignKey: 'quoteId', as: 'quote' });
db.QuoteItem.belongsTo(db.Product, { foreignKey: 'productId', as: 'product' });
db.QuoteItem.belongsTo(db.ProductVariant, { foreignKey: 'variantId', as: 'variant' });

// User / Order (buyer & vendor sides)
db.User.hasMany(db.Order, { foreignKey: 'buyerId', as: 'buyerOrders' });
db.User.hasMany(db.Order, { foreignKey: 'vendorId', as: 'vendorOrders' });
db.Order.belongsTo(db.User, { foreignKey: 'buyerId', as: 'buyer' });
db.Order.belongsTo(db.User, { foreignKey: 'vendorId', as: 'vendor' });
db.Order.belongsTo(db.Quote, { foreignKey: 'quoteId', as: 'quote' });
db.Order.belongsTo(db.DeliveryAddress, { foreignKey: 'deliveryAddressId', as: 'deliveryAddress' });

// Order / OrderItem
db.Order.hasMany(db.OrderItem, { foreignKey: 'orderId', as: 'items' });
db.OrderItem.belongsTo(db.Order, { foreignKey: 'orderId', as: 'order' });
db.OrderItem.belongsTo(db.Product, { foreignKey: 'productId', as: 'product' });
db.OrderItem.belongsTo(db.ProductVariant, { foreignKey: 'variantId', as: 'variant' });

module.exports = db;

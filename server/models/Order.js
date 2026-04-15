const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Order = sequelize.define('Order', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    poNumber: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false,
      field: 'po_number',
    },
    buyerId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'buyer_id',
    },
    vendorId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'vendor_id',
    },
    quoteId: {
      type: DataTypes.UUID,
      field: 'quote_id',
    },
    status: {
      type: DataTypes.ENUM('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'),
      defaultValue: 'pending',
    },
    deliveryAddressId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'delivery_address_id',
    },
    subtotal: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    taxAmount: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
      field: 'tax_amount',
    },
    totalAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: 'total_amount',
    },
    paymentTerms: {
      type: DataTypes.STRING,
      field: 'payment_terms',
    },
    notes: {
      type: DataTypes.TEXT,
    },
  }, {
    tableName: 'orders',
    underscored: true,
    timestamps: true,
  });

  return Order;
};

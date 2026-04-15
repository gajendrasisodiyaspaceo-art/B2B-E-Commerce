const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const DeliveryAddress = sequelize.define('DeliveryAddress', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
    },
    label: {
      type: DataTypes.STRING,
    },
    addressLine1: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'address_line1',
    },
    addressLine2: {
      type: DataTypes.STRING,
      field: 'address_line2',
    },
    city: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    state: {
      type: DataTypes.STRING,
    },
    country: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    postalCode: {
      type: DataTypes.STRING,
      field: 'postal_code',
    },
    contactName: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'contact_name',
    },
    contactPhone: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'contact_phone',
    },
    isDefault: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_default',
    },
  }, {
    tableName: 'delivery_addresses',
    underscored: true,
    timestamps: true,
  });

  return DeliveryAddress;
};

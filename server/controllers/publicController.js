const { Op } = require('sequelize');
const db = require('../models');

const getProducts = async (req, res, next) => {
  try {
    const { categoryId, search, minPrice, maxPrice, page = 1, limit = 12 } = req.query;
    const offset = (page - 1) * limit;
    const where = { status: 'active' };

    if (categoryId) where.categoryId = categoryId;
    if (minPrice || maxPrice) {
      where.basePrice = {};
      if (minPrice) where.basePrice[Op.gte] = parseFloat(minPrice);
      if (maxPrice) where.basePrice[Op.lte] = parseFloat(maxPrice);
    }
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { nameAr: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { rows, count } = await db.Product.findAndCountAll({
      where,
      include: [
        { model: db.Category, as: 'category', attributes: ['id', 'name', 'nameAr'] },
        {
          model: db.User,
          as: 'vendor',
          attributes: ['id'],
          include: [{
            model: db.BusinessProfile,
            as: 'businessProfile',
            attributes: ['companyName', 'companyNameAr'],
          }],
        },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });

    // Get variant counts
    const productIds = rows.map(p => p.id);
    const variantCounts = await db.ProductVariant.findAll({
      attributes: [
        'productId',
        [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'count'],
      ],
      where: { productId: { [Op.in]: productIds } },
      group: ['productId'],
      raw: true,
    });
    const countMap = {};
    variantCounts.forEach(v => { countMap[v.productId] = parseInt(v.count); });

    const data = rows.map(p => ({
      ...p.toJSON(),
      variantCount: countMap[p.id] || 0,
    }));

    res.json({
      success: true,
      data,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getProduct = async (req, res, next) => {
  try {
    const product = await db.Product.findOne({
      where: { id: req.params.id, status: 'active' },
      include: [
        { model: db.Category, as: 'category', attributes: ['id', 'name', 'nameAr'] },
        {
          model: db.ProductVariant,
          as: 'variants',
          include: [{ model: db.BulkPricingTier, as: 'bulkPricingTiers' }],
        },
        { model: db.BulkPricingTier, as: 'bulkPricingTiers' },
        {
          model: db.User,
          as: 'vendor',
          attributes: ['id'],
          include: [{
            model: db.BusinessProfile,
            as: 'businessProfile',
            attributes: ['companyName', 'companyNameAr', 'industry'],
          }],
        },
      ],
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

const getCategories = async (req, res, next) => {
  try {
    const categories = await db.Category.findAll({
      attributes: ['id', 'name', 'nameAr', 'parentId'],
      include: [{
        model: db.Category,
        as: 'children',
        attributes: ['id', 'name', 'nameAr'],
      }],
      where: { parentId: null },
      order: [['name', 'ASC']],
    });

    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProducts, getProduct, getCategories };

const db = require('../models');

const generatePoNumber = async () => {
  const year = new Date().getFullYear();
  const count = await db.Order.count();
  const seq = String(count + 1).padStart(6, '0');
  return `PO-${year}-${seq}`;
};

module.exports = { generatePoNumber };

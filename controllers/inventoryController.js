const db = require('../models');

const inventoryController = {
  createInventory: async (req, res) => {
    try {
      const { itemName, itemCode, category, quantity, unit, purchasePrice, sellingPrice, supplier, expiryDate, location, minThreshold, maxThreshold } = req.body;

      const existingItem = await db.Inventory.findOne({ where: { itemCode } });
      if (existingItem) {
        return res.status(400).json({ success: false, message: 'Item code already exists' });
      }

      const inventory = await db.Inventory.create({
        itemName,
        itemCode,
        category,
        quantity,
        unit,
        purchasePrice,
        sellingPrice,
        supplier,
        expiryDate,
        location,
        minThreshold,
        maxThreshold,
        status: 'InStock'
      });

      return res.status(201).json({
        success: true,
        message: 'Inventory item created successfully',
        data: inventory
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getAllInventory: async (req, res) => {
    try {
      const { page = 1, limit = 10, category, status } = req.query;
      const offset = (page - 1) * limit;

      const where = {};
      if (category) where.category = category;
      if (status) where.status = status;

      const { count, rows } = await db.Inventory.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset,
        order: [['itemName', 'ASC']]
      });

      return res.json({
        success: true,
        data: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          pages: Math.ceil(count / limit)
        }
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getInventoryById: async (req, res) => {
    try {
      const { id } = req.params;
      const inventory = await db.Inventory.findByPk(id);

      if (!inventory) {
        return res.status(404).json({ success: false, message: 'Inventory item not found' });
      }

      return res.json({ success: true, data: inventory });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updateInventory: async (req, res) => {
    try {
      const { id } = req.params;
      const { quantity, sellingPrice, supplier, expiryDate, location } = req.body;

      const inventory = await db.Inventory.findByPk(id);
      if (!inventory) {
        return res.status(404).json({ success: false, message: 'Inventory item not found' });
      }

      await inventory.update({
        quantity: quantity !== undefined ? quantity : inventory.quantity,
        sellingPrice: sellingPrice || inventory.sellingPrice,
        supplier: supplier || inventory.supplier,
        expiryDate: expiryDate || inventory.expiryDate,
        location: location || inventory.location
      });

      return res.json({
        success: true,
        message: 'Inventory updated successfully',
        data: inventory
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getLowStockItems: async (req, res) => {
    try {
      const lowStockItems = await db.Inventory.findAll({
        where: {
          status: ['LowStock', 'OutOfStock']
        }
      });

      return res.json({
        success: true,
        data: lowStockItems
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deleteInventory: async (req, res) => {
    try {
      const { id } = req.params;
      const inventory = await db.Inventory.findByPk(id);

      if (!inventory) {
        return res.status(404).json({ success: false, message: 'Inventory item not found' });
      }

      await inventory.destroy();

      return res.json({
        success: true,
        message: 'Inventory item deleted successfully'
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = inventoryController;

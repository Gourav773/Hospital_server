const db = require('../models');

const labTestController = {
  createLabTest: async (req, res) => {
    try {
      const { testName, testCode, description, cost, normalRange, unit, category, turnaroundTime } = req.body;

      const existingTest = await db.LabTest.findOne({ where: { testCode } });
      if (existingTest) {
        return res.status(400).json({ success: false, message: 'Test code already exists' });
      }

      const labTest = await db.LabTest.create({
        testName,
        testCode,
        description,
        cost,
        normalRange,
        unit,
        category,
        turnaroundTime,
        isActive: true
      });

      return res.status(201).json({
        success: true,
        message: 'Lab test created successfully',
        data: labTest
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getAllLabTests: async (req, res) => {
    try {
      const { page = 1, limit = 10, category, isActive } = req.query;
      const offset = (page - 1) * limit;

      const where = {};
      if (category) where.category = category;
      if (isActive !== undefined) where.isActive = isActive === 'true';

      const { count, rows } = await db.LabTest.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset,
        order: [['createdAt', 'DESC']]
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

  getLabTestById: async (req, res) => {
    try {
      const { id } = req.params;
      const labTest = await db.LabTest.findByPk(id);

      if (!labTest) {
        return res.status(404).json({ success: false, message: 'Lab test not found' });
      }

      return res.json({ success: true, data: labTest });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updateLabTest: async (req, res) => {
    try {
      const { id } = req.params;
      const { testName, description, cost, normalRange, unit, category, turnaroundTime, isActive } = req.body;

      const labTest = await db.LabTest.findByPk(id);
      if (!labTest) {
        return res.status(404).json({ success: false, message: 'Lab test not found' });
      }

      await labTest.update({
        testName: testName || labTest.testName,
        description: description || labTest.description,
        cost: cost || labTest.cost,
        normalRange: normalRange || labTest.normalRange,
        unit: unit || labTest.unit,
        category: category || labTest.category,
        turnaroundTime: turnaroundTime || labTest.turnaroundTime,
        isActive: isActive !== undefined ? isActive : labTest.isActive
      });

      return res.json({
        success: true,
        message: 'Lab test updated successfully',
        data: labTest
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deleteLabTest: async (req, res) => {
    try {
      const { id } = req.params;
      const labTest = await db.LabTest.findByPk(id);

      if (!labTest) {
        return res.status(404).json({ success: false, message: 'Lab test not found' });
      }

      await labTest.destroy();

      return res.json({
        success: true,
        message: 'Lab test deleted successfully'
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = labTestController;

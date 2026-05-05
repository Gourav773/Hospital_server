const db = require('../models');

const ambulanceController = {
  createAmbulance: async (req, res) => {
    try {
      const { vehicleNumber, model, driverName, driverPhone, driverLicense, capacity, equipmentList } = req.body;

      const existingAmbulance = await db.Ambulance.findOne({ where: { vehicleNumber } });
      if (existingAmbulance) {
        return res.status(400).json({ success: false, message: 'Ambulance number already exists' });
      }

      const ambulance = await db.Ambulance.create({
        vehicleNumber,
        model,
        driverName,
        driverPhone,
        driverLicense,
        capacity,
        equipmentList,
        status: 'Available'
      });

      return res.status(201).json({
        success: true,
        message: 'Ambulance created successfully',
        data: ambulance
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getAllAmbulances: async (req, res) => {
    try {
      const { page = 1, limit = 10, status } = req.query;
      const offset = (page - 1) * limit;

      const where = {};
      if (status) where.status = status;

      const { count, rows } = await db.Ambulance.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset,
        order: [['vehicleNumber', 'ASC']]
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

  getAmbulanceById: async (req, res) => {
    try {
      const { id } = req.params;
      const ambulance = await db.Ambulance.findByPk(id, {
        include: [{ model: db.Emergency }]
      });

      if (!ambulance) {
        return res.status(404).json({ success: false, message: 'Ambulance not found' });
      }

      return res.json({ success: true, data: ambulance });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updateAmbulance: async (req, res) => {
    try {
      const { id } = req.params;
      const { status, latitude, longitude, lastServiceDate, insuranceExpiry, equipmentList } = req.body;

      const ambulance = await db.Ambulance.findByPk(id);
      if (!ambulance) {
        return res.status(404).json({ success: false, message: 'Ambulance not found' });
      }

      await ambulance.update({
        status: status || ambulance.status,
        latitude: latitude !== undefined ? latitude : ambulance.latitude,
        longitude: longitude !== undefined ? longitude : ambulance.longitude,
        lastServiceDate: lastServiceDate || ambulance.lastServiceDate,
        insuranceExpiry: insuranceExpiry || ambulance.insuranceExpiry,
        equipmentList: equipmentList || ambulance.equipmentList
      });

      return res.json({
        success: true,
        message: 'Ambulance updated successfully',
        data: ambulance
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getAvailableAmbulances: async (req, res) => {
    try {
      const ambulances = await db.Ambulance.findAll({
        where: { status: 'Available' }
      });

      return res.json({
        success: true,
        data: ambulances
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deleteAmbulance: async (req, res) => {
    try {
      const { id } = req.params;
      const ambulance = await db.Ambulance.findByPk(id);

      if (!ambulance) {
        return res.status(404).json({ success: false, message: 'Ambulance not found' });
      }

      await ambulance.destroy();

      return res.json({
        success: true,
        message: 'Ambulance deleted successfully'
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = ambulanceController;

const db = require('../models');

const emergencyController = {
  createEmergency: async (req, res) => {
    try {
      const { patientId, patientName, patientPhone, emergencyType, severity, description, location, notes } = req.body;

      const emergency = await db.Emergency.create({
        patientId,
        patientName,
        patientPhone,
        emergencyType,
        severity,
        description,
        location,
        notes,
        status: 'Reported'
      });

      return res.status(201).json({
        success: true,
        message: 'Emergency reported successfully',
        data: emergency
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getAllEmergencies: async (req, res) => {
    try {
      const { page = 1, limit = 10, status, severity } = req.query;
      const offset = (page - 1) * limit;

      const where = {};
      if (status) where.status = status;
      if (severity) where.severity = severity;

      const { count, rows } = await db.Emergency.findAndCountAll({
        where,
        include: [
          { model: db.Patient, include: [db.User] },
          { model: db.Doctor, include: [db.User] },
          { model: db.Ambulance }
        ],
        limit: parseInt(limit),
        offset,
        order: [['reportedAt', 'DESC']]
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

  getEmergencyById: async (req, res) => {
    try {
      const { id } = req.params;
      const emergency = await db.Emergency.findByPk(id, {
        include: [
          { model: db.Patient, include: [db.User] },
          { model: db.Doctor, include: [db.User] },
          { model: db.Ambulance }
        ]
      });

      if (!emergency) {
        return res.status(404).json({ success: false, message: 'Emergency not found' });
      }

      return res.json({ success: true, data: emergency });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updateEmergency: async (req, res) => {
    try {
      const { id } = req.params;
      const { status, ambulanceId, doctorId, notes, resolvedAt } = req.body;

      const emergency = await db.Emergency.findByPk(id);
      if (!emergency) {
        return res.status(404).json({ success: false, message: 'Emergency not found' });
      }

      await emergency.update({
        status: status || emergency.status,
        ambulanceId: ambulanceId || emergency.ambulanceId,
        doctorId: doctorId || emergency.doctorId,
        notes: notes || emergency.notes,
        resolvedAt: resolvedAt || emergency.resolvedAt
      });

      return res.json({
        success: true,
        message: 'Emergency updated successfully',
        data: emergency
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  assignAmbulance: async (req, res) => {
    try {
      const { emergencyId, ambulanceId } = req.body;

      const emergency = await db.Emergency.findByPk(emergencyId);
      if (!emergency) {
        return res.status(404).json({ success: false, message: 'Emergency not found' });
      }

      const ambulance = await db.Ambulance.findByPk(ambulanceId);
      if (!ambulance) {
        return res.status(404).json({ success: false, message: 'Ambulance not found' });
      }

      await emergency.update({
        ambulanceId,
        status: 'Dispatched'
      });

      await ambulance.update({ status: 'InUse' });

      return res.json({
        success: true,
        message: 'Ambulance assigned successfully',
        data: emergency
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getActivEmergencies: async (req, res) => {
    try {
      const activeEmergencies = await db.Emergency.findAll({
        where: {
          status: ['Reported', 'Dispatched', 'InTransit']
        },
        include: [
          { model: db.Patient, include: [db.User] },
          { model: db.Ambulance }
        ],
        order: [['severity', 'DESC'], ['reportedAt', 'ASC']]
      });

      return res.json({
        success: true,
        data: activeEmergencies
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = emergencyController;

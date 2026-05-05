const db = require('../models');

const treatmentController = {
  createTreatment: async (req, res) => {
    try {
      const { patientId, doctorId, treatmentDate, description, diagnosis, prescription, notes, cost } = req.body;

      const treatment = await db.Treatment.create({
        patientId,
        doctorId,
        treatmentDate,
        description,
        diagnosis,
        prescription,
        notes,
        cost,
        status: 'Scheduled'
      });

      return res.status(201).json({
        success: true,
        message: 'Treatment created successfully',
        data: treatment
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getAllTreatments: async (req, res) => {
    try {
      const { page = 1, limit = 10, patientId, doctorId, status } = req.query;
      const offset = (page - 1) * limit;

      const where = {};
      if (patientId) where.patientId = patientId;
      if (doctorId) where.doctorId = doctorId;
      if (status) where.status = status;

      const { count, rows } = await db.Treatment.findAndCountAll({
        where,
        include: [
          { model: db.Patient, include: [db.User] },
          { model: db.Doctor, include: [db.User] }
        ],
        limit: parseInt(limit),
        offset,
        order: [['treatmentDate', 'DESC']]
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

  getTreatmentById: async (req, res) => {
    try {
      const { id } = req.params;
      const treatment = await db.Treatment.findByPk(id, {
        include: [
          { model: db.Patient, include: [db.User] },
          { model: db.Doctor, include: [db.User] }
        ]
      });

      if (!treatment) {
        return res.status(404).json({ success: false, message: 'Treatment not found' });
      }

      return res.json({ success: true, data: treatment });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updateTreatment: async (req, res) => {
    try {
      const { id } = req.params;
      const { description, diagnosis, prescription, notes, status, cost } = req.body;

      const treatment = await db.Treatment.findByPk(id);
      if (!treatment) {
        return res.status(404).json({ success: false, message: 'Treatment not found' });
      }

      await treatment.update({
        description: description || treatment.description,
        diagnosis: diagnosis || treatment.diagnosis,
        prescription: prescription || treatment.prescription,
        notes: notes || treatment.notes,
        status: status || treatment.status,
        cost: cost !== undefined ? cost : treatment.cost
      });

      return res.json({
        success: true,
        message: 'Treatment updated successfully',
        data: treatment
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deleteTreatment: async (req, res) => {
    try {
      const { id } = req.params;
      const treatment = await db.Treatment.findByPk(id);

      if (!treatment) {
        return res.status(404).json({ success: false, message: 'Treatment not found' });
      }

      await treatment.destroy();

      return res.json({
        success: true,
        message: 'Treatment deleted successfully'
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = treatmentController;

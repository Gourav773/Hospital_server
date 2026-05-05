const db = require('../models');

const patientController = {
  createPatient: async (req, res) => {
    try {
      const { userId, dateOfBirth, gender, bloodGroup, address, emergencyContact, emergencyContactName, medicalHistory, allergies, weight, height } = req.body;

      const existingPatient = await db.Patient.findOne({ where: { userId } });
      if (existingPatient) {
        return res.status(400).json({ success: false, message: 'Patient record already exists for this user' });
      }

      const patientNumber = `PAT-${Date.now()}`;
      const patient = await db.Patient.create({
        userId,
        patientNumber,
        dateOfBirth,
        gender,
        bloodGroup,
        address,
        emergencyContact,
        emergencyContactName,
        medicalHistory,
        allergies,
        weight,
        height
      });

      return res.status(201).json({
        success: true,
        message: 'Patient created successfully',
        data: patient
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getAllPatients: async (req, res) => {
    try {
      const { page = 1, limit = 10 } = req.query;
      const offset = (page - 1) * limit;

      const { count, rows } = await db.Patient.findAndCountAll({
        include: [{ model: db.User, attributes: ['id', 'firstName', 'lastName', 'email', 'phone'] }],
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

  getPatientById: async (req, res) => {
    try {
      const { id } = req.params;
      const patient = await db.Patient.findByPk(id, {
        include: [
          { model: db.User, attributes: ['id', 'firstName', 'lastName', 'email', 'phone'] },
          { model: db.Treatment, include: [{ model: db.Doctor, include: [db.User] }] },
          { model: db.Report, include: [db.LabTest] },
          { model: db.Emergency }
        ]
      });

      if (!patient) {
        return res.status(404).json({ success: false, message: 'Patient not found' });
      }

      return res.json({ success: true, data: patient });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updatePatient: async (req, res) => {
    try {
      const { id } = req.params;
      const { dateOfBirth, gender, bloodGroup, address, emergencyContact, emergencyContactName, medicalHistory, allergies, weight, height } = req.body;

      const patient = await db.Patient.findByPk(id);
      if (!patient) {
        return res.status(404).json({ success: false, message: 'Patient not found' });
      }

      await patient.update({
        dateOfBirth: dateOfBirth || patient.dateOfBirth,
        gender: gender || patient.gender,
        bloodGroup: bloodGroup || patient.bloodGroup,
        address: address || patient.address,
        emergencyContact: emergencyContact || patient.emergencyContact,
        emergencyContactName: emergencyContactName || patient.emergencyContactName,
        medicalHistory: medicalHistory || patient.medicalHistory,
        allergies: allergies || patient.allergies,
        weight: weight !== undefined ? weight : patient.weight,
        height: height !== undefined ? height : patient.height
      });

      return res.json({
        success: true,
        message: 'Patient updated successfully',
        data: patient
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getPatientHistory: async (req, res) => {
    try {
      const { id } = req.params;

      const patient = await db.Patient.findByPk(id, {
        include: [
          {
            model: db.Treatment,
            include: [{ model: db.Doctor, include: [db.User] }],
            order: [['treatmentDate', 'DESC']]
          },
          {
            model: db.Report,
            include: [db.LabTest],
            order: [['reportDate', 'DESC']]
          }
        ]
      });

      if (!patient) {
        return res.status(404).json({ success: false, message: 'Patient not found' });
      }

      return res.json({
        success: true,
        history: {
          treatments: patient.Treatments,
          reports: patient.Reports
        }
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = patientController;

const db = require('../models');

const doctorController = {
  createDoctor: async (req, res) => {
    try {
      const { userId, specialization, licenseNumber, yearsOfExperience, consultationFee, qualifications } = req.body;

      const existingDoctor = await db.Doctor.findOne({ where: { userId } });
      if (existingDoctor) {
        return res.status(400).json({ success: false, message: 'Doctor record already exists for this user' });
      }

      const doctor = await db.Doctor.create({
        userId,
        specialization,
        licenseNumber,
        yearsOfExperience,
        consultationFee,
        qualifications
      });

      return res.status(201).json({
        success: true,
        message: 'Doctor created successfully',
        data: doctor
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getAllDoctors: async (req, res) => {
    try {
      const { page = 1, limit = 10, specialization, isAvailable } = req.query;
      const offset = (page - 1) * limit;

      const where = {};
      if (specialization) where.specialization = specialization;
      if (isAvailable !== undefined) where.isAvailable = isAvailable === 'true';

      const { count, rows } = await db.Doctor.findAndCountAll({
        where,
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

  getDoctorById: async (req, res) => {
    try {
      const { id } = req.params;
      const doctor = await db.Doctor.findByPk(id, {
        include: [
          { model: db.User, attributes: ['id', 'firstName', 'lastName', 'email', 'phone', 'profileImage'] },
          { model: db.Treatment, include: [{ model: db.Patient, attributes: ['id'] }] }
        ]
      });

      if (!doctor) {
        return res.status(404).json({ success: false, message: 'Doctor not found' });
      }

      return res.json({ success: true, data: doctor });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updateDoctor: async (req, res) => {
    try {
      const { id } = req.params;
      const { specialization, yearsOfExperience, consultationFee, qualifications, isAvailable } = req.body;

      const doctor = await db.Doctor.findByPk(id);
      if (!doctor) {
        return res.status(404).json({ success: false, message: 'Doctor not found' });
      }

      await doctor.update({
        specialization: specialization || doctor.specialization,
        yearsOfExperience: yearsOfExperience !== undefined ? yearsOfExperience : doctor.yearsOfExperience,
        consultationFee: consultationFee || doctor.consultationFee,
        qualifications: qualifications || doctor.qualifications,
        isAvailable: isAvailable !== undefined ? isAvailable : doctor.isAvailable
      });

      return res.json({
        success: true,
        message: 'Doctor updated successfully',
        data: doctor
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getDoctorsBySpecialization: async (req, res) => {
    try {
      const { specialization } = req.params;

      const doctors = await db.Doctor.findAll({
        where: { specialization, isAvailable: true },
        include: [{ model: db.User, attributes: ['id', 'firstName', 'lastName', 'email', 'phone'] }]
      });

      return res.json({
        success: true,
        data: doctors
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = doctorController;

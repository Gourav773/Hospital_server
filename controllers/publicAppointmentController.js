const db = require('../models');
const { Op } = require('sequelize');

const publicAppointmentController = {
  bookAppointment: async (req, res) => {
    const t = await db.sequelize.transaction();
    try {
      const { patientName, phone, email, age, gender, doctorId, date, time, reason } = req.body;

      // Validate required fields
      if (!patientName || !phone || !gender || !doctorId || !date || !time) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
      }

      // Verify doctor exists
      const doctor = await db.Doctor.findByPk(doctorId);
      if (!doctor) {
        return res.status(404).json({ success: false, message: 'Doctor not found' });
      }

      // Split name into first/last
      const nameParts = patientName.trim().split(/\s+/);
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(' ') || nameParts[0];

      // Get Patient role
      const patientRole = await db.Role.findOne({ where: { name: 'Patient' } });
      if (!patientRole) {
        await t.rollback();
        return res.status(500).json({ success: false, message: 'Patient role not configured' });
      }

      // Find existing user by email or phone, or create new one
      let user = null;
      if (email) {
        user = await db.User.findOne({ where: { email }, transaction: t });
      }
      if (!user && phone) {
        user = await db.User.findOne({ where: { phone }, transaction: t });
      }

      if (!user) {
        const randomPass = `Patient@${Date.now()}`;
        user = await db.User.create({
          firstName,
          lastName,
          email: email || `patient_${Date.now()}@walk-in.local`,
          phone,
          password: randomPass,
          roleId: patientRole.id,
          isActive: true,
        }, { transaction: t });
      }

      // Find or create patient record
      let patient = await db.Patient.findOne({ where: { userId: user.id }, transaction: t });
      if (!patient) {
        // Generate patient number
        const count = await db.Patient.count({ transaction: t });
        const patientNumber = `PT-${String(count + 1).padStart(5, '0')}`;

        // Approximate DOB from age
        const dob = new Date();
        dob.setFullYear(dob.getFullYear() - (parseInt(age) || 30));

        patient = await db.Patient.create({
          userId: user.id,
          patientNumber,
          dateOfBirth: dob,
          gender,
        }, { transaction: t });
      }

      // Create treatment (appointment) record
      const treatmentDate = new Date(`${date}T${time}`);
      const treatment = await db.Treatment.create({
        patientId: patient.id,
        doctorId: parseInt(doctorId),
        treatmentDate,
        description: reason || 'Appointment booked from website',
        status: 'Scheduled',
      }, { transaction: t });

      await t.commit();

      return res.status(201).json({
        success: true,
        message: 'Appointment booked successfully',
        data: {
          appointmentId: treatment.id,
          patientNumber: patient.patientNumber,
          date,
          time,
        },
      });
    } catch (error) {
      await t.rollback();
      console.error('Public appointment error:', error);
      res.status(500).json({ success: false, message: 'Failed to book appointment. Please try again.' });
    }
  },

  getStats: async (req, res) => {
    try {
      const [doctors, patients, treatments, ambulances] = await Promise.all([
        db.Doctor.count(),
        db.Patient.count(),
        db.Treatment.count(),
        db.Ambulance.count({ where: { status: 'Available' } }),
      ]);
      return res.json({
        success: true,
        data: {
          doctors,
          patients,
          treatments,
          ambulances,
        },
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  submitContact: async (req, res) => {
    try {
      const { name, email, phone, subject, message } = req.body;
      if (!name || !email || !subject || !message) {
        return res.status(400).json({ success: false, message: 'Name, email, subject and message are required' });
      }
      // Store as a report of type 'Contact'
      await db.sequelize.query(
        `INSERT INTO contact_messages (name, email, phone, subject, message, createdAt, updatedAt)
         VALUES (:name, :email, :phone, :subject, :message, NOW(), NOW())`,
        { replacements: { name, email, phone: phone || null, subject, message } }
      );
      return res.status(201).json({ success: true, message: 'Message sent successfully' });
    } catch (error) {
      // If table doesn't exist yet, create it and retry
      if (error.message && error.message.includes("doesn't exist")) {
        try {
          await db.sequelize.query(`
            CREATE TABLE IF NOT EXISTS contact_messages (
              id INT AUTO_INCREMENT PRIMARY KEY,
              name VARCHAR(100) NOT NULL,
              email VARCHAR(100) NOT NULL,
              phone VARCHAR(15),
              subject VARCHAR(200) NOT NULL,
              message TEXT NOT NULL,
              isRead BOOLEAN DEFAULT FALSE,
              createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
              updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
          `);
          const { name, email, phone, subject, message } = req.body;
          await db.sequelize.query(
            `INSERT INTO contact_messages (name, email, phone, subject, message, createdAt, updatedAt)
             VALUES (:name, :email, :phone, :subject, :message, NOW(), NOW())`,
            { replacements: { name, email, phone: phone || null, subject, message } }
          );
          return res.status(201).json({ success: true, message: 'Message sent successfully' });
        } catch (retryError) {
          console.error('Contact retry error:', retryError);
          return res.status(500).json({ success: false, message: 'Failed to send message' });
        }
      }
      console.error('Contact error:', error);
      res.status(500).json({ success: false, message: 'Failed to send message' });
    }
  },
};

module.exports = publicAppointmentController;

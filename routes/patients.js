const express = require('express');
const patientController = require('../controllers/patientController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// Protected routes
router.use(authMiddleware);

// Get all patients (Admin/Doctor)
router.get('/', roleMiddleware(['Admin', 'Doctor', 'Staff']), patientController.getAllPatients);

// Get patient by ID
router.get('/:id', patientController.getPatientById);

// Create patient
router.post('/', roleMiddleware(['Admin', 'Staff']), patientController.createPatient);

// Update patient
router.put('/:id', patientController.updatePatient);

// Get patient history
router.get('/:id/history', patientController.getPatientHistory);

module.exports = router;

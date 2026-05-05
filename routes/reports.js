const express = require('express');
const reportController = require('../controllers/reportController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// Protected routes
router.use(authMiddleware);

// Get all reports
router.get('/', reportController.getAllReports);

// Get report by ID
router.get('/:id', reportController.getReportById);

// Get patient reports
router.get('/patient/:patientId', reportController.getPatientReports);

// Create report (Lab Staff/Doctor)
router.post('/', roleMiddleware(['Admin', 'LabStaff', 'Doctor']), reportController.createReport);

// Update report
router.put('/:id', roleMiddleware(['Admin', 'LabStaff', 'Doctor']), reportController.updateReport);

module.exports = router;

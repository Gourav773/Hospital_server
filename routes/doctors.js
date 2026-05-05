const express = require('express');
const doctorController = require('../controllers/doctorController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', doctorController.getAllDoctors);
router.get('/:id', doctorController.getDoctorById);
router.get('/specialization/:specialization', doctorController.getDoctorsBySpecialization);

// Protected routes (Admin/Hospital Staff)
router.use(authMiddleware);
router.post('/', roleMiddleware(['Admin', 'Staff']), doctorController.createDoctor);
router.put('/:id', roleMiddleware(['Admin', 'Staff', 'Doctor']), doctorController.updateDoctor);

module.exports = router;

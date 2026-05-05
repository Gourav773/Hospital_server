const express = require('express');
const treatmentController = require('../controllers/treatmentController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// Protected routes
router.use(authMiddleware);

// Get all treatments
router.get('/', treatmentController.getAllTreatments);

// Get treatment by ID
router.get('/:id', treatmentController.getTreatmentById);

// Create treatment (Doctor/Staff)
router.post('/', roleMiddleware(['Admin', 'Doctor', 'Staff']), treatmentController.createTreatment);

// Update treatment
router.put('/:id', roleMiddleware(['Admin', 'Doctor', 'Staff']), treatmentController.updateTreatment);

// Delete treatment (Admin only)
router.delete('/:id', roleMiddleware(['Admin']), treatmentController.deleteTreatment);

module.exports = router;

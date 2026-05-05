const express = require('express');
const ambulanceController = require('../controllers/ambulanceController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/available/all', ambulanceController.getAvailableAmbulances);

// Protected routes
router.use(authMiddleware);

// Get all ambulances
router.get('/', roleMiddleware(['Admin', 'Staff', 'EmergencyManager']), ambulanceController.getAllAmbulances);

// Get ambulance by ID
router.get('/:id', ambulanceController.getAmbulanceById);

// Create ambulance
router.post('/', roleMiddleware(['Admin', 'EmergencyManager']), ambulanceController.createAmbulance);

// Update ambulance
router.put('/:id', roleMiddleware(['Admin', 'EmergencyManager', 'Staff']), ambulanceController.updateAmbulance);

// Delete ambulance
router.delete('/:id', roleMiddleware(['Admin']), ambulanceController.deleteAmbulance);

module.exports = router;

const express = require('express');
const emergencyController = require('../controllers/emergencyController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// Public route to report emergency
router.post('/', emergencyController.createEmergency);

// Protected routes
router.use(authMiddleware);

// Get all emergencies
router.get('/', roleMiddleware(['Admin', 'Doctor', 'Staff', 'EmergencyManager']), emergencyController.getAllEmergencies);

// Get active emergencies
router.get('/active/all', roleMiddleware(['Admin', 'EmergencyManager', 'Staff']), emergencyController.getActivEmergencies);

// Get emergency by ID
router.get('/:id', emergencyController.getEmergencyById);

// Update emergency
router.put('/:id', roleMiddleware(['Admin', 'Doctor', 'EmergencyManager', 'Staff']), emergencyController.updateEmergency);

// Assign ambulance
router.post('/assign/ambulance', roleMiddleware(['Admin', 'EmergencyManager']), emergencyController.assignAmbulance);

module.exports = router;

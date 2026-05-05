const express = require('express');
const labTestController = require('../controllers/labTestController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', labTestController.getAllLabTests);
router.get('/:id', labTestController.getLabTestById);

// Protected routes (Admin/LabStaff)
router.use(authMiddleware);
router.post('/', roleMiddleware(['Admin', 'LabStaff']), labTestController.createLabTest);
router.put('/:id', roleMiddleware(['Admin', 'LabStaff']), labTestController.updateLabTest);
router.delete('/:id', roleMiddleware(['Admin']), labTestController.deleteLabTest);

module.exports = router;

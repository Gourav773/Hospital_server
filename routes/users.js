const express = require('express');
const userController = require('../controllers/userController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// Protect all user routes
router.use(authMiddleware);

// Get all users (Admin only)
router.get('/', roleMiddleware(['Admin']), userController.getAllUsers);

// Get user by ID
router.get('/:id', userController.getUserById);

// Update user
router.put('/:id', userController.updateUser);

// Delete user (Admin only)
router.delete('/:id', roleMiddleware(['Admin']), userController.deleteUser);

// Change password
router.post('/change-password', userController.changePassword);

module.exports = router;
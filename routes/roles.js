const express = require('express');
const db = require('../models');
const createCRUDController = require('../utils/crudController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();
const ctrl = createCRUDController(db.Role, 'Role');

router.use(authMiddleware);

// Get all roles
router.get('/', ctrl.getAll);

// Get role by ID
router.get('/:id', ctrl.getById);

// Create role (Admin only)
router.post('/', roleMiddleware(['Admin']), ctrl.create);

// Update role (Admin only)
router.put('/:id', roleMiddleware(['Admin']), ctrl.update);

// Delete role (Admin only)
router.delete('/:id', roleMiddleware(['Admin']), ctrl.remove);

module.exports = router;

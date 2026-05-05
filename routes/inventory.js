const express = require('express');
const inventoryController = require('../controllers/inventoryController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// Protected routes
router.use(authMiddleware);

// Get all inventory
router.get('/', roleMiddleware(['Admin', 'Staff', 'Pharmacist']), inventoryController.getAllInventory);

// Get inventory item by ID
router.get('/:id', roleMiddleware(['Admin', 'Staff', 'Pharmacist']), inventoryController.getInventoryById);

// Get low stock items
router.get('/low-stock/all', roleMiddleware(['Admin', 'Staff', 'Pharmacist']), inventoryController.getLowStockItems);

// Create inventory item
router.post('/', roleMiddleware(['Admin', 'Pharmacist']), inventoryController.createInventory);

// Update inventory
router.put('/:id', roleMiddleware(['Admin', 'Pharmacist', 'Staff']), inventoryController.updateInventory);

// Delete inventory
router.delete('/:id', roleMiddleware(['Admin']), inventoryController.deleteInventory);

module.exports = router;

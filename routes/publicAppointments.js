const express = require('express');
const router = express.Router();
const publicAppointmentController = require('../controllers/publicAppointmentController');

// POST /api/public/appointments — no auth required
router.post('/appointments', publicAppointmentController.bookAppointment);

// GET /api/public/stats — live hospital stats
router.get('/stats', publicAppointmentController.getStats);

// POST /api/public/contact — contact form submission
router.post('/contact', publicAppointmentController.submitContact);

module.exports = router;

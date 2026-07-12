const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// All admin routes require authentication and admin role
router.get('/stats/dashboard', authMiddleware, adminMiddleware, adminController.getDashboardStats);
router.get('/users/all', authMiddleware, adminMiddleware, adminController.getAllUsers);
router.get('/theaters/all', authMiddleware, adminMiddleware, adminController.getAllTheaters);
router.post('/theaters/create', authMiddleware, adminMiddleware, adminController.createTheater);
router.get('/bookings/all', authMiddleware, adminMiddleware, adminController.getAllBookings);
router.get('/report/revenue', authMiddleware, adminMiddleware, adminController.getRevenueReport);

module.exports = router;

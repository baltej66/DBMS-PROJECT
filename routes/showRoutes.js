const express = require('express');
const router = express.Router();
const showController = require('../controllers/showController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// Public routes
router.get('/', showController.getAllShows);
router.get('/:id', showController.getShowById);

// Admin routes
router.post('/', authMiddleware, adminMiddleware, showController.createShow);
router.delete('/:id', authMiddleware, adminMiddleware, showController.cancelShow);

module.exports = router;

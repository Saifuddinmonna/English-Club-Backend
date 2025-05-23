const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { signup, signin, getMe, logout } = require('../controllers/authController');

// Auth routes
router.post('/signup', signup);
router.post('/signin', signin);
router.get('/me', auth, getMe);
router.post('/logout', auth, logout);

module.exports = router; 
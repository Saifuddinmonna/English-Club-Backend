const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const { 
  getAllUsers, 
  getUserById, 
  updateUser, 
  deleteUser,
  toggleRecognition 
} = require('../controllers/userController');

// Get all users (admin only)
router.get('/', auth, roleCheck('admin'), getAllUsers);

// Get user by ID
router.get('/:id', auth, getUserById);

// Update user
router.put('/:id', auth, updateUser);

// Delete user (admin only)
router.delete('/:id', auth, roleCheck('admin'), deleteUser);

// Toggle student recognition (admin only)
router.put('/:id/toggle-recognition', auth, roleCheck('admin'), toggleRecognition);

module.exports = router; 
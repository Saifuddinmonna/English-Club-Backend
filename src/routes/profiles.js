const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const {
  createOrUpdateStudentProfile,
  createOrUpdateTeacherProfile,
  getStudentProfile,
  getTeacherProfile,
  getAllStudentProfiles,
  getAllTeacherProfiles
} = require('../controllers/profileController');

// Student profile routes
router.post('/student', auth, roleCheck('student'), createOrUpdateStudentProfile);
router.get('/student', auth, roleCheck('admin'), getAllStudentProfiles);
router.get('/student/:userId', auth, getStudentProfile);

// Teacher profile routes
router.post('/teacher', auth, roleCheck('teacher'), createOrUpdateTeacherProfile);
router.get('/teacher', auth, roleCheck('admin'), getAllTeacherProfiles);
router.get('/teacher/:userId', auth, getTeacherProfile);

module.exports = router; 
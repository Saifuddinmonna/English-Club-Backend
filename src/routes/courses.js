const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollInCourse,
  unenrollFromCourse
} = require('../controllers/courseController');

// Get all courses
router.get('/', auth, getAllCourses);

// Get course by ID
router.get('/:id', auth, getCourseById);

// Create course (teachers only)
router.post('/', auth, roleCheck('teacher', 'admin'), createCourse);

// Update course
router.put('/:id', auth, roleCheck('teacher', 'admin'), updateCourse);

// Delete course
router.delete('/:id', auth, roleCheck('teacher', 'admin'), deleteCourse);

// Enroll in course (students only)
router.post('/:id/enroll', auth, roleCheck('student'), enrollInCourse);

// Unenroll from course (students only)
router.post('/:id/unenroll', auth, roleCheck('student'), unenrollFromCourse);

module.exports = router; 
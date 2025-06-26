import express from 'express';
import {
  getMyStudentProfile,
  updateMyStudentProfile,
  getStudentProfileById,
  updateStudentProfile,
  deleteStudentProfile
} from '../controllers/studentProfileController.js';

const router = express.Router();

// Self profile
router.get('/me', getMyStudentProfile);
router.put('/me', updateMyStudentProfile);

// Admin/teacher profile management
router.get('/:profileId', getStudentProfileById);
router.put('/:profileId', updateStudentProfile);
router.delete('/:profileId', deleteStudentProfile);

export default router; 
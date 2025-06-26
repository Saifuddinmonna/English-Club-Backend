import express from 'express';
import {
  getMyTeacherProfile,
  updateMyTeacherProfile,
  getTeacherProfileById,
  updateTeacherProfile,
  deleteTeacherProfile
} from '../controllers/teacherProfileController.js';

const router = express.Router();

// Self profile
router.get('/me', getMyTeacherProfile);
router.put('/me', updateMyTeacherProfile);

// Admin profile management
router.get('/:profileId', getTeacherProfileById);
router.put('/:profileId', updateTeacherProfile);
router.delete('/:profileId', deleteTeacherProfile);

export default router; 
import express from 'express';
import {
  getMyTeacherProfile,
  updateMyTeacherProfile,
  getTeacherProfileById,
  updateTeacherProfile,
  deleteTeacherProfile
} from '../controllers/teacherProfileController.js';
import { mockAuth } from '../middlewares/devAuth.js';

const router = express.Router();

// Self profile
router.get('/me', mockAuth, getMyTeacherProfile);
router.put('/me', mockAuth, updateMyTeacherProfile);

// Admin profile management
router.get('/:profileId', mockAuth, getTeacherProfileById);
router.put('/:profileId', mockAuth, updateTeacherProfile);
router.delete('/:profileId', mockAuth, deleteTeacherProfile);

export default router; 
import express from 'express';
import {
  getMyStudentProfile,
  updateMyStudentProfile,
  getStudentProfileById,
  updateStudentProfile,
  deleteStudentProfile
} from '../controllers/studentProfileController.js';
import { mockAuth } from '../middlewares/devAuth.js';

const router = express.Router();

// Self profile
router.get('/me', mockAuth, getMyStudentProfile);
router.put('/me', mockAuth, updateMyStudentProfile);

// Admin/teacher profile management
router.get('/:profileId', mockAuth, getStudentProfileById);
router.put('/:profileId', mockAuth, updateStudentProfile);
router.delete('/:profileId', mockAuth, deleteStudentProfile);

export default router; 
import express from 'express';
import {
  getMyGuardianProfile,
  updateMyGuardianProfile,
  getGuardianProfileById,
  updateGuardianProfile,
  deleteGuardianProfile
} from '../controllers/guardianProfileController.js';
import { mockAuth } from '../middlewares/devAuth.js';

const router = express.Router();

// Self profile
router.get('/me', mockAuth, getMyGuardianProfile);
router.put('/me', mockAuth, updateMyGuardianProfile);

// Admin profile management
router.get('/:profileId', mockAuth, getGuardianProfileById);
router.put('/:profileId', mockAuth, updateGuardianProfile);
router.delete('/:profileId', mockAuth, deleteGuardianProfile);

export default router; 
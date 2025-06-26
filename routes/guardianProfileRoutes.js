import express from 'express';
import {
  getMyGuardianProfile,
  updateMyGuardianProfile,
  getGuardianProfileById,
  updateGuardianProfile,
  deleteGuardianProfile
} from '../controllers/guardianProfileController.js';

const router = express.Router();

// Self profile
router.get('/me', getMyGuardianProfile);
router.put('/me', updateMyGuardianProfile);

// Admin profile management
router.get('/:profileId', getGuardianProfileById);
router.put('/:profileId', updateGuardianProfile);
router.delete('/:profileId', deleteGuardianProfile);

export default router; 
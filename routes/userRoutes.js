import express from 'express';
import {
  getUsers,
  createUser,
  getUserById,
  updateUser,
  deleteUser,
  approveUserRole,
  updateUserRole,
  suspendUser,
  reactivateUser,
  getMyProfile,
  updateMyProfile,
  updateProfilePicture
} from '../controllers/userController.js';
import { mockAuth } from '../middlewares/devAuth.js';
import upload from '../middlewares/upload.js';

const router = express.Router();

// General user self routes (must be before :id)
router.get('/me', mockAuth, getMyProfile);
router.put('/me/profile', mockAuth, updateMyProfile);
router.patch('/me/profile-picture', mockAuth, upload.single('profilePicture'), updateProfilePicture);

// Admin operations
router.get('/', mockAuth, getUsers);
router.post('/', mockAuth, createUser);
router.get('/:id', mockAuth, getUserById);
router.put('/:id', mockAuth, updateUser);
router.delete('/:id', mockAuth, deleteUser);
router.patch('/:userId/approve', mockAuth, approveUserRole);
router.patch('/:userId/update-role', mockAuth, updateUserRole);
router.patch('/:userId/suspend', mockAuth, suspendUser);
router.patch('/:userId/reactivate', mockAuth, reactivateUser);

export default router; 
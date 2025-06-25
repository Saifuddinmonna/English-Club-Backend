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
import { verifyFirebaseToken } from '../middlewares/firebaseAuth.js';
import multer from 'multer';
// import { profileStorage } from '../config/cloudinary.js';
import { profileUpload } from '../middlewares/upload.js';
// const profileUpload = multer({ storage: profileStorage });

const router = express.Router();

// const upload = multer({ storage: profileStorage });

// Helper middleware for logging
const logRoute = (req, res, next) => {
  const userInfo = req.user ? ` | user: ${req.user.email || req.user._id}` : '';
  console.log(`[USER API] ${req.method} ${req.originalUrl}${userInfo}`);
  next();
};

// General user self routes (must be before :id)
router.get('/me', verifyFirebaseToken, logRoute, getMyProfile);
router.put('/me/profile', mockAuth, logRoute, updateMyProfile);
router.patch('/me/profile-picture', mockAuth, profileUpload .single('profilePicture'), logRoute, updateProfilePicture);

// Admin operations
router.get('/', mockAuth, logRoute, getUsers);
router.post('/',mockAuth,profileUpload.single('profilePicture'), logRoute,  createUser);
router.get('/:id', mockAuth, logRoute, getUserById);
router.put('/:id', mockAuth, logRoute, updateUser);
router.delete('/:id', mockAuth, logRoute, deleteUser);
router.patch('/:userId/approve', mockAuth, logRoute, approveUserRole);
router.patch('/:userId/update-role', mockAuth, logRoute, updateUserRole);
router.patch('/:userId/suspend', mockAuth, logRoute, suspendUser);
router.patch('/:userId/reactivate', mockAuth, logRoute, reactivateUser);

export default router; 
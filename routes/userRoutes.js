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
router.put('/me/profile', logRoute, updateMyProfile);
router.patch('/me/profile-picture', logRoute, profileUpload .single('profilePicture'), updateProfilePicture);

// Admin operations
router.get('/', logRoute, getUsers);
router.post('/',logRoute,profileUpload.single('profilePicture'),  createUser);
router.get('/:id', logRoute, getUserById);
router.put('/:id', logRoute, updateUser);
router.delete('/:id', logRoute, deleteUser);
router.patch('/:userId/approve', logRoute, approveUserRole);
router.patch('/:userId/update-role', logRoute, updateUserRole);
router.patch('/:userId/suspend', logRoute, suspendUser);
router.patch('/:userId/activate', logRoute, reactivateUser);

export default router; 
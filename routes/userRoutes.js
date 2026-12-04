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
import { verifyFirebaseToken, verifyFirebaseTokenOnly } from '../middlewares/firebaseAuth.js';
import { requireAdmin } from '../middlewares/roleAuth.js';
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

// Signup: needs a valid Firebase token, but the user does not exist in MongoDB yet
router.post('/', verifyFirebaseTokenOnly, logRoute, profileUpload.single('profilePicture'), createUser);

// Admin operations (global auth middleware has already set req.user)
router.get('/', logRoute, requireAdmin, getUsers);
router.get('/:id', logRoute, getUserById);
router.put('/:id', logRoute, requireAdmin, updateUser);
router.delete('/:id', logRoute, requireAdmin, deleteUser);
router.patch('/:userId/approve', logRoute, requireAdmin, approveUserRole);
router.patch('/:userId/update-role', logRoute, requireAdmin, updateUserRole);
router.patch('/:userId/suspend', logRoute, requireAdmin, suspendUser);
router.patch('/:userId/activate', logRoute, requireAdmin, reactivateUser);

export default router;

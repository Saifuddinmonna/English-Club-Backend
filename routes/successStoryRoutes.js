import express from 'express';
import {
  getApprovedStories,
  getFeaturedStories,
  getStoryById,
  createMyStory,
  adminGetAllStories,
  approveStory,
  toggleFeatureStory,
  deleteStory
} from '../controllers/successStoryController.js';
import { mockAuth } from '../middlewares/devAuth.js';
import upload from '../middlewares/upload.js';

const router = express.Router();

// Public routes
router.get('/approved', getApprovedStories);
router.get('/featured', getFeaturedStories);
router.get('/:storyId', getStoryById);

// Student: Create my story (requires auth, with optional cover image upload)
router.post('/my', mockAuth, upload.single('coverImage'), createMyStory);

// Admin routes (requires auth)
router.get('/', mockAuth, adminGetAllStories);
router.patch('/:storyId/approve', mockAuth, approveStory);
router.patch('/:storyId/toggle-feature', mockAuth, toggleFeatureStory);
router.delete('/:storyId', mockAuth, deleteStory);

export default router; 
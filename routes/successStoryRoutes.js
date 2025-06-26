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
import upload from '../middlewares/upload.js';

const router = express.Router();

// Public routes
router.get('/approved', getApprovedStories);
router.get('/featured', getFeaturedStories);
router.get('/:storyId', getStoryById);

// Student: Create my story (requires auth, with optional cover image upload)
router.post('/my', upload.single('coverImage'), createMyStory);

// Admin routes (requires auth)
router.get('/', adminGetAllStories);
router.patch('/:storyId/approve', approveStory);
router.patch('/:storyId/toggle-feature', toggleFeatureStory);
router.delete('/:storyId', deleteStory);

export default router; 
import express from 'express';
import {
  createContent,
  updateContent,
  getContents,
  getContentBySlug,
  deleteContent,
  adminGetAllContent
} from '../controllers/contentController.js';
import { mockAuth } from '../middlewares/devAuth.js';
import upload from '../middlewares/upload.js';

const router = express.Router();

// Admin: Get all content (admin panel) - must be before /:slug
router.get('/admin/all', mockAuth, adminGetAllContent);

// Public/Student: Get contents (list)
router.get('/', getContents);

// Public/Student: Get content by slug
router.get('/:slug', getContentBySlug);

// Admin/Teacher: Delete content
router.delete('/:contentId', mockAuth, deleteContent);

// Create new content (with optional image upload)
router.post('/', mockAuth, upload.single('image'), createContent);

// Update content (with optional image upload)
router.put('/:contentId', mockAuth, upload.single('image'), updateContent);

export default router; 
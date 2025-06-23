import express from 'express';
import { createContent, updateContent } from '../controllers/contentController.js';
import { mockAuth } from '../middlewares/devAuth.js';
import upload from '../middlewares/upload.js';

const router = express.Router();

// Create new content (with optional image upload)
router.post('/', mockAuth, upload.single('image'), createContent);

// Update content (with optional image upload)
router.put('/:contentId', mockAuth, upload.single('image'), updateContent);

export default router; 
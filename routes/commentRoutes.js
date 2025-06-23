import express from 'express';
import {
  getCommentsForContent,
  createComment,
  replyToComment,
  toggleLikeOnComment,
  updateComment,
  deleteComment,
  approveComment
} from '../controllers/commentController.js';
import { mockAuth } from '../middlewares/devAuth.js';

const router = express.Router();

// Public: Get comments for a content (paginated)
router.get('/', getCommentsForContent);

// Authenticated: Create comment
router.post('/', mockAuth, createComment);

// Authenticated: Reply to comment
router.post('/:commentId/reply', mockAuth, replyToComment);

// Authenticated: Like/unlike comment
router.patch('/:commentId/like', mockAuth, toggleLikeOnComment);

// Authenticated: Update own comment
router.put('/:commentId', mockAuth, updateComment);

// Authenticated: Delete own comment
router.delete('/:commentId', mockAuth, deleteComment);

// Admin: Approve comment
router.patch('/:commentId/approve', mockAuth, approveComment);

export default router; 
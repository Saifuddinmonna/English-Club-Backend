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

const router = express.Router();

// Public: Get comments for a content (paginated)
router.get('/', getCommentsForContent);

// Authenticated: Create comment
router.post('/', createComment);

// Authenticated: Reply to comment
router.post('/:commentId/reply', replyToComment);

// Authenticated: Like/unlike comment
router.patch('/:commentId/like', toggleLikeOnComment);

// Authenticated: Update own comment
router.put('/:commentId', updateComment);

// Authenticated: Delete own comment
router.delete('/:commentId', deleteComment);

// Admin: Approve comment
router.patch('/:commentId/approve', approveComment);

export default router; 
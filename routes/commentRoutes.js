import express from 'express';
import {
  getCommentsByContent,
  createComment,
  toggleLike,
  updateComment,
  deleteComment
} from '../controllers/commentController.js';

const router = express.Router();

// Get all comments for a specific content
router.get('/content/:contentId', getCommentsByContent);

// Create a new comment or reply
router.post('/', createComment);

// Like or unlike a comment
router.post('/:commentId/like', toggleLike);

// Update a comment
router.put('/:commentId', updateComment);

// Delete a comment
router.delete('/:commentId', deleteComment);

export default router; 
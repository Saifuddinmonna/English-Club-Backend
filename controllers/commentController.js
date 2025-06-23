import Comment from '../models/Comment.js';
import Content from '../models/Content.js';

// Get comments for a content (paginated)
export const getCommentsForContent = async (req, res) => {
  try {
    const { contentId } = req.query;
    const { page = 1, limit = 10 } = req.query;
    if (!contentId) return res.status(400).json({ message: 'contentId is required.' });
    const filter = { contentId, parentComment: null, status: 'approved' };
    const comments = await Comment.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Comment.countDocuments(filter);
    res.json({ success: true, data: comments, total });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch comments', error: error.message });
  }
};

// Create a new comment
export const createComment = async (req, res) => {
  try {
    const { contentId, commentBody } = req.body;
    if (!contentId || !commentBody) return res.status(400).json({ message: 'contentId and commentBody are required.' });
    const comment = new Comment({
      contentId,
      author: req.user._id,
      commentBody
    });
    await comment.save();
    // Optionally increment commentCount in Content
    await Content.findByIdAndUpdate(contentId, { $inc: { commentCount: 1 } });
    res.status(201).json({ success: true, data: comment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create comment', error: error.message });
  }
};

// Reply to a comment
export const replyToComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const { commentBody } = req.body;
    const parent = await Comment.findById(commentId);
    if (!parent) return res.status(404).json({ message: 'Parent comment not found.' });
    const reply = new Comment({
      contentId: parent.contentId,
      author: req.user._id,
      commentBody,
      parentComment: commentId
    });
    await reply.save();
    res.status(201).json({ success: true, data: reply });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to reply to comment', error: error.message });
  }
};

// Toggle like on a comment
export const toggleLikeOnComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId = req.user._id;
    const comment = await Comment.findById(commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found.' });
    const liked = comment.likes.includes(userId);
    if (liked) {
      comment.likes.pull(userId);
      comment.likeCount = Math.max(0, comment.likeCount - 1);
    } else {
      comment.likes.push(userId);
      comment.likeCount += 1;
    }
    await comment.save();
    res.json({ success: true, data: comment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to toggle like', error: error.message });
  }
};

// Update own comment
export const updateComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const { commentBody } = req.body;
    const comment = await Comment.findById(commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found.' });
    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only edit your own comment.' });
    }
    comment.commentBody = commentBody;
    await comment.save();
    res.json({ success: true, data: comment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update comment', error: error.message });
  }
};

// Delete own comment
export const deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const comment = await Comment.findById(commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found.' });
    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own comment.' });
    }
    await comment.deleteOne();
    // Optionally decrement commentCount in Content
    await Content.findByIdAndUpdate(comment.contentId, { $inc: { commentCount: -1 } });
    res.json({ success: true, message: 'Comment deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete comment', error: error.message });
  }
};

// Admin: Approve comment
export const approveComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const comment = await Comment.findById(commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found.' });
    comment.status = 'approved';
    await comment.save();
    res.json({ success: true, message: 'Comment approved.', data: comment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to approve comment', error: error.message });
  }
}; 
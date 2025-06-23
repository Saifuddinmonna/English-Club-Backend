import Comment from '../models/Comment.js';

// Get all comments for a specific content with nested replies
export const getCommentsByContent = async (req, res) => {
  try {
    const { contentId } = req.params;
    
    // Fetch all comments for the content
    const comments = await Comment.find({ contentId, status: 'approved' })
      .populate('author', 'name profilePicture')
      .sort({ createdAt: 'asc' });
      
    // Build nested structure
    const commentMap = {};
    const nestedComments = [];
    
    comments.forEach(comment => {
      commentMap[comment._id] = comment.toObject();
      commentMap[comment._id].replies = [];
    });
    
    comments.forEach(comment => {
      if (comment.parentComment) {
        if (commentMap[comment.parentComment]) {
          commentMap[comment.parentComment].replies.push(commentMap[comment._id]);
        }
      } else {
        nestedComments.push(commentMap[comment._id]);
      }
    });
    
    res.json({
      success: true,
      data: nestedComments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch comments',
      message: error.message
    });
  }
};

// Create a new comment or reply
export const createComment = async (req, res) => {
  try {
    const { contentId, commentBody, parentComment } = req.body;
    
    // Assuming you have authenticated user's ID in req.user.id
    // const authorId = req.user.id;
    const authorId = "60c72b2f9b1d8c001f8e4c7a"; // Placeholder
    
    if (!contentId || !commentBody) {
      return res.status(400).json({
        success: false,
        error: 'Content ID and comment body are required'
      });
    }

    const comment = new Comment({
      contentId,
      author: authorId,
      commentBody,
      parentComment: parentComment || null
    });
    
    await comment.save();
    
    res.status(201).json({
      success: true,
      data: comment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to create comment',
      message: error.message
    });
  }
};

// Like or unlike a comment
export const toggleLike = async (req, res) => {
  try {
    const { commentId } = req.params;
    
    // Assuming you have authenticated user's ID in req.user.id
    // const userId = req.user.id;
    const userId = "60c72b2f9b1d8c001f8e4c7a"; // Placeholder

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        error: 'Comment not found'
      });
    }

    const index = comment.likes.indexOf(userId);

    if (index === -1) {
      // Like the comment
      comment.likes.push(userId);
    } else {
      // Unlike the comment
      comment.likes.splice(index, 1);
    }
    
    comment.likeCount = comment.likes.length;
    await comment.save();

    res.json({
      success: true,
      data: comment,
      message: index === -1 ? 'Comment liked' : 'Comment unliked'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update like status',
      message: error.message
    });
  }
};

// Update a comment
export const updateComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const { commentBody } = req.body;
    
    // Assuming you have authenticated user's ID in req.user.id
    // const userId = req.user.id;

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        error: 'Comment not found'
      });
    }
    
    // Add authorization check here
    // if (comment.author.toString() !== userId) {
    //   return res.status(403).json({
    //     success: false,
    //     error: 'You are not authorized to edit this comment'
    //   });
    // }

    comment.commentBody = commentBody;
    await comment.save();

    res.json({
      success: true,
      data: comment,
      message: 'Comment updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update comment',
      message: error.message
    });
  }
};

// Delete a comment
export const deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    
    // Assuming you have authenticated user's ID in req.user.id and role
    // const userId = req.user.id;
    // const userRole = req.user.role;

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        error: 'Comment not found'
      });
    }
    
    // Add authorization check here (author or admin can delete)
    // if (comment.author.toString() !== userId && userRole !== 'admin') {
    //   return res.status(403).json({
    //     success: false,
    //     error: 'You are not authorized to delete this comment'
    //   });
    // }
    
    // Also delete replies to this comment
    await Comment.deleteMany({ parentComment: commentId });
    await Comment.findByIdAndDelete(commentId);

    res.json({
      success: true,
      message: 'Comment and replies deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to delete comment',
      message: error.message
    });
  }
}; 
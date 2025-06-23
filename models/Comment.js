import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  // Content on which the comment is made
  contentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Content', 
    required: true,
    index: true // Indexing for faster comment retrieval
  },
  
  // Author of the comment
  author: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },

  // Main text of the comment
  commentBody: { 
    type: String, 
    required: true, 
    trim: true 
  },

  // For nested comments or replies
  parentComment: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Comment', 
    default: null // null for top-level comments
  },
  
  // For interactions
  likes: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }],
  likeCount: { 
    type: Number, 
    default: 0 
  },

  // For moderation
  status: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected'], 
    default: 'approved' // Set to 'approved' for auto-approval
  }
}, {
  timestamps: true
});

const Comment = mongoose.model('Comment', commentSchema);

export default Comment; 
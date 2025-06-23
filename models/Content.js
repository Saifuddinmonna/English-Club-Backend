import mongoose from 'mongoose';

const contentSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true, 
    trim: true 
  },
  slug: { 
    type: String, 
    required: true, 
    unique: true 
  },
  type: { 
    type: String, 
    required: true,
    enum: ["main-category", "sub-category", "article", "word-list", "pdf-material", "template", "syllabus-overview", "syllabus-detail", "prompt"] 
  },
  contentBody: String, // HTML, Markdown, or JSON format
  parent: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Content', 
    default: null 
  },
  


// content Collection

  // ... আগের সব ফিল্ড
  commentCount: { type: Number, default: 0 },
  // ...


  // Self-referencing for hierarchy
  accessLevel: { 
    type: String, 
    enum: ["free", "student", "special-student"],
    default: 'free' 
  },


  
  author: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }, // User (teacher/admin)
  tags: [String],
  associatedMedia: [{
    mediaType: { 
      type: String, 
      enum: ['video', 'pdf', 'image'] 
    },
    url: String,
    title: String
  }]
}, {
  timestamps: true
});

const Content = mongoose.model('Content', contentSchema);

export default Content; 
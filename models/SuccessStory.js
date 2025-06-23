import mongoose from 'mongoose';

const successStorySchema = new mongoose.Schema({
  // Story Main Information
  title: { 
    type: String, 
    required: true 
  },
  slug: { 
    type: String, 
    required: true, 
    unique: true 
  },

  // Connection to Successful Student
  studentProfileId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'StudentProfile' 
  },
  studentName: { 
    type: String, 
    required: true 
  },
  studentProfilePicture: String,

  // Story Content
  storyBody: String, // Markdown or Rich Text (HTML) format
  shortQuote: String, // For homepage or testimonials

  // Multimedia
  coverImage: String,
  videoTestimonial: {
    platform: { 
      type: String, 
      enum: ["youtube", "vimeo"] 
    },
    videoId: String
  },

  // Related Information
  relatedCourses: [{
    courseId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Course' 
    },
    courseTitle: String
  }],
  
  tags: [String],

  // Metadata
  status: { 
    type: String, 
    enum: ["draft", "published", "archived"], 
    default: "draft" 
  },
  featured: { 
    type: Boolean, 
    default: false 
  },
  publishedAt: Date
}, {
  timestamps: true
});

const SuccessStory = mongoose.model('SuccessStory', successStorySchema);

export default SuccessStory; 
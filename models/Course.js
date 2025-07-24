// models/Course.js
import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true 
  },
  slug: { 
    type: String, 
    required: true, 
    unique: true 
  },
  description: String,
  thumbnail: String, // Course image URL
  thumbnailPublicId: String, // Cloudinary public ID for thumbnail
  images: [{
    url: String, // Image URL
    publicId: String // Cloudinary public ID
  }], // Optional, supports single or multiple images
  instructor: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  }, // Teacher/Admin

  level: { 
    type: String, 
    enum: ["beginner", "intermediate", "advanced"], 
    required: true 
  },

  // ✅ Updated category field with ObjectId reference to Category collection
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },

  duration: {
    type: String,
    default: "4 weeks"
  },

  requirements: [String], // Course prerequisites
  learningOutcomes: [String], // What students will learn

  price: { 
    type: Number, 
    default: 0 
  }, // 0 means free

  status: {
    type: String,
    enum: ["draft", "published", "archived"],
    default: "draft"
  },

  enrolledStudents: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }], // Enrolled students' User IDs

  modules: [{
    _id: {
      type: mongoose.Schema.Types.ObjectId,
      default: mongoose.Types.ObjectId
    },
    title: String,
    lessons: [{ 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Content' // Reference to content collection for lessons
    }]
  }]
}, {
  timestamps: true
});

// Index for better search performance
courseSchema.index({ title: 'text', description: 'text' });
courseSchema.index({ instructor: 1, status: 1 });
courseSchema.index({ level: 1, category: 1 });

const Course = mongoose.model('Course', courseSchema);

export default Course;

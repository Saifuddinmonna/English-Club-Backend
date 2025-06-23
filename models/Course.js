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
  price: { 
    type: Number, 
    default: 0 
  }, // 0 means free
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

const Course = mongoose.model('Course', courseSchema);

export default Course; 
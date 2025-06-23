import mongoose from 'mongoose';

const teacherProfileSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true, 
    unique: true 
  },

  // Professional Information
  bio: { 
    type: String, 
    maxLength: 500 
  },
  qualifications: [String], // e.g., ["M.A. in English", "TESOL Certified"]
  expertise: [String]       // e.g., ["Writing Correction", "Spoken English"]
}, {
  timestamps: true
});

const TeacherProfile = mongoose.model('TeacherProfile', teacherProfileSchema);

export default TeacherProfile; 
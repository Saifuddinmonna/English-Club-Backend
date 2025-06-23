import mongoose from 'mongoose';

const studentProfileSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true, 
    unique: true 
  },

  // Academic Information
  institution: { 
    type: String, 
    trim: true 
  },
  currentClass: { 
    type: String, 
    trim: true 
  },

  // Guardian Connection
  guardian: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'GuardianProfile', 
    default: null 
  },

  // Personal Information
  dateOfBirth: Date,
  address: { 
    street: String, 
    city: String, 
    zipCode: String, 
    country: { 
      type: String, 
      default: "Bangladesh" 
    }
  }
}, {
  timestamps: true
});

const StudentProfile = mongoose.model('StudentProfile', studentProfileSchema);

export default StudentProfile; 
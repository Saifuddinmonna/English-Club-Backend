import mongoose from 'mongoose';

const guardianProfileSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true, 
    unique: true 
  },

  // Children Connection
  children: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'StudentProfile'
  }],
  
  // Personal Information
  occupation: String
}, {
  timestamps: true
});

const GuardianProfile = mongoose.model('GuardianProfile', guardianProfileSchema);

export default GuardianProfile; 
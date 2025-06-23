import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  // Firebase UID
  firebaseUid: { 
    type: String, 
    required: true, 
    unique: true 
  },

  // Basic Information
  name: { 
    type: String, 
    required: true, 
    trim: true 
  },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true, 
    trim: true 
  },
  phone: { 
    type: String, 
    required: true, 
    unique: true 
  },
  phoneVerified: { 
    type: Boolean, 
    default: false 
  },
  profilePicture: { 
    type: String, 
    default: "default_avatar_url.jpg" 
  },

  // Role and Access Control
  role: { 
    type: String, 
    enum: ["student", "teacher", "guardian", null],
    default: null 
  },
  isAdmin: { 
    type: Boolean, 
    default: false 
  },

  // Dynamic Profile Connection
  profileId: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'role'
  },

  // Account Status
  status: { 
    type: String, 
    enum: ["pending-approval", "active", "suspended"], 
    default: "pending-approval" 
  }
}, {
  timestamps: true
});

const User = mongoose.model('User', userSchema);

export default User;
 
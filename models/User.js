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

  // --- নতুন ফিল্ড: ব্যবহারকারীর কাঙ্ক্ষিত ভূমিকা ---
  intendedRole: {
    type: String,
    required: true, // সাইন-আপের সময় অবশ্যই দিতে হবে
    enum: ["student", "teacher", "guardian"] // ব্যবহারকারী এই অপশনগুলো থেকে বেছে নেবে
  },

  // --- ভূমিকা এবং অ্যাক্সেস কন্ট্রোল ---
  // role: অ্যাডমিন approve করার পর সেট হবে
  role: { 
    type: String, 
    enum: ["student", "special-student", "teacher", "guardian", null],
    default: null // এটি অ্যাডমিন কর্তৃক অনুমোদিত হওয়ার পর সেট হবে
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
 
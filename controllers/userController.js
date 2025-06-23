import User from '../models/User.js';
import StudentProfile from '../models/StudentProfile.js';
import TeacherProfile from '../models/TeacherProfile.js';
import GuardianProfile from '../models/GuardianProfile.js';
import { cloudinary } from '../config/cloudinary.js';

// Get all users with pagination and filtering
export const getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, role, status, search } = req.query;
    
    let query = {};
    
    // Filter by role
    if (role) {
      query.role = role;
    }
    
    // Filter by status
    if (status) {
      query.status = status;
    }
    
    // Search functionality
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }
    
    const users = await User.find(query)
      .select('-__v')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const total = await User.countDocuments(query);
    
    res.json({
      success: true,
      data: users,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch users',
      message: error.message
    });
  }
};

// Create new user
export const createUser = async (req, res) => {
  try {
    const { 
      firebaseUid, 
      name, 
      email, 
      phone, 
      role, 
      profileData 
    } = req.body;
    
    if (!firebaseUid || !name || !email || !phone) {
      return res.status(400).json({
        success: false,
        error: 'Firebase UID, name, email, and phone are required'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ email }, { phone }, { firebaseUid }] 
    });
    
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'User with this email, phone, or Firebase UID already exists'
      });
    }

    const user = new User({ 
      firebaseUid, 
      name, 
      email, 
      phone, 
      role 
    });
    
    await user.save();
    
    // Create profile based on role
    if (role && profileData) {
      let profile;
      
      switch (role) {
        case 'student':
          profile = new StudentProfile({
            userId: user._id,
            ...profileData
          });
          break;
        case 'teacher':
          profile = new TeacherProfile({
            userId: user._id,
            ...profileData
          });
          break;
        case 'guardian':
          profile = new GuardianProfile({
            userId: user._id,
            ...profileData
          });
          break;
      }
      
      if (profile) {
        await profile.save();
        user.profileId = profile._id;
        await user.save();
      }
    }
    
    res.status(201).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to create user',
      message: error.message
    });
  }
};

// Get user by ID with profile
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-__v');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    
    // Populate profile based on role
    let populatedUser = user.toObject();
    
    if (user.profileId && user.role) {
      let profileModel;
      switch (user.role) {
        case 'student':
          profileModel = StudentProfile;
          break;
        case 'teacher':
          profileModel = TeacherProfile;
          break;
        case 'guardian':
          profileModel = GuardianProfile;
          break;
      }
      
      if (profileModel) {
        const profile = await profileModel.findById(user.profileId);
        populatedUser.profile = profile;
      }
    }
    
    res.json({
      success: true,
      data: populatedUser
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user',
      message: error.message
    });
  }
};

// Update user
export const updateUser = async (req, res) => {
  try {
    const { name, email, phone, role, status, profileData } = req.body;
    
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    
    // Update basic info
    if (name) user.name = name;
    if (email) user.email = email;
    if (phone) user.phone = phone;
    if (role) user.role = role;
    if (status) user.status = status;
    
    await user.save();
    
    // Update profile if provided
    if (profileData && user.profileId) {
      let profileModel;
      switch (user.role) {
        case 'student':
          profileModel = StudentProfile;
          break;
        case 'teacher':
          profileModel = TeacherProfile;
          break;
        case 'guardian':
          profileModel = GuardianProfile;
          break;
      }
      
      if (profileModel) {
        await profileModel.findByIdAndUpdate(user.profileId, profileData);
      }
    }
    
    res.json({
      success: true,
      data: user,
      message: 'User updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update user',
      message: error.message
    });
  }
};

// Delete user
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    
    // Delete associated profile
    if (user.profileId) {
      let profileModel;
      switch (user.role) {
        case 'student':
          profileModel = StudentProfile;
          break;
        case 'teacher':
          profileModel = TeacherProfile;
          break;
        case 'guardian':
          profileModel = GuardianProfile;
          break;
      }
      
      if (profileModel) {
        await profileModel.findByIdAndDelete(user.profileId);
      }
    }
    
    await User.findByIdAndDelete(req.params.id);
    
    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to delete user',
      message: error.message
    });
  }
};

// Approve user role
export const approveUserRole = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    user.status = 'active';
    if (req.body.role) user.role = req.body.role;
    await user.save();
    res.json({ success: true, message: 'User approved.', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to approve user', error: error.message });
  }
};

// Update user role
export const updateUserRole = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    user.role = req.body.role;
    await user.save();
    res.json({ success: true, message: 'User role updated.', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update user role', error: error.message });
  }
};

// Suspend user
export const suspendUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    user.status = 'suspended';
    await user.save();
    res.json({ success: true, message: 'User suspended.', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to suspend user', error: error.message });
  }
};

// Reactivate user
export const reactivateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    user.status = 'active';
    await user.save();
    res.json({ success: true, message: 'User reactivated.', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to reactivate user', error: error.message });
  }
};

// Get my profile
export const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-__v');
    if (!user) return res.status(404).json({ message: 'User not found.' });
    let populatedUser = user.toObject();
    if (user.profileId && user.role) {
      let profileModel;
      switch (user.role) {
        case 'student': profileModel = StudentProfile; break;
        case 'teacher': profileModel = TeacherProfile; break;
        case 'guardian': profileModel = GuardianProfile; break;
      }
      if (profileModel) {
        const profile = await profileModel.findById(user.profileId);
        populatedUser.profile = profile;
      }
    }
    res.json({ success: true, data: populatedUser });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch profile', error: error.message });
  }
};

// Update my profile
export const updateMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    const { name, phone, profileData } = req.body;
    if (name) user.name = name;
    if (phone) user.phone = phone;
    await user.save();
    if (profileData && user.profileId) {
      let profileModel;
      switch (user.role) {
        case 'student': profileModel = StudentProfile; break;
        case 'teacher': profileModel = TeacherProfile; break;
        case 'guardian': profileModel = GuardianProfile; break;
      }
      if (profileModel) {
        await profileModel.findByIdAndUpdate(user.profileId, profileData);
      }
    }
    res.json({ success: true, message: 'Profile updated.', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update profile', error: error.message });
  }
};

// Update profile picture (Cloudinary/file/URL)
export const updateProfilePicture = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    // Remove previous image from Cloudinary if needed
    if (user.profilePicture && user.profilePicture.includes('cloudinary.com')) {
      const parts = user.profilePicture.split('/');
      const publicId = parts[parts.length - 1].split('.')[0];
      await cloudinary.uploader.destroy(`english_learning_platform/${publicId}`);
    }
    if (req.file) {
      user.profilePicture = req.file.path;
    } else if (req.body.profilePictureUrl) {
      user.profilePicture = req.body.profilePictureUrl;
    }
    await user.save();
    res.json({ success: true, message: 'Profile picture updated.', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update profile picture', error: error.message });
  }
}; 
import TeacherProfile from '../models/TeacherProfile.js';
import User from '../models/User.js';

// Get my teacher profile
export const getMyTeacherProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user || user.role !== 'teacher' || !user.profileId) {
      return res.status(404).json({ message: 'Teacher profile not found.' });
    }
    const profile = await TeacherProfile.findById(user.profileId);
    res.json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch teacher profile', error: error.message });
  }
};

// Update my teacher profile
export const updateMyTeacherProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user || user.role !== 'teacher' || !user.profileId) {
      return res.status(404).json({ message: 'Teacher profile not found.' });
    }
    const profile = await TeacherProfile.findByIdAndUpdate(user.profileId, req.body, { new: true });
    res.json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update teacher profile', error: error.message });
  }
};

// Admin: Get teacher profile by ID
export const getTeacherProfileById = async (req, res) => {
  try {
    const profile = await TeacherProfile.findById(req.params.profileId);
    if (!profile) return res.status(404).json({ message: 'Teacher profile not found.' });
    res.json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch teacher profile', error: error.message });
  }
};

// Admin: Update teacher profile by ID
export const updateTeacherProfile = async (req, res) => {
  try {
    const profile = await TeacherProfile.findByIdAndUpdate(req.params.profileId, req.body, { new: true });
    if (!profile) return res.status(404).json({ message: 'Teacher profile not found.' });
    res.json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update teacher profile', error: error.message });
  }
};

// Admin: Delete teacher profile by ID
export const deleteTeacherProfile = async (req, res) => {
  try {
    const profile = await TeacherProfile.findByIdAndDelete(req.params.profileId);
    if (!profile) return res.status(404).json({ message: 'Teacher profile not found.' });
    res.json({ success: true, message: 'Teacher profile deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete teacher profile', error: error.message });
  }
}; 
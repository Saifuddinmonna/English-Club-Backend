import StudentProfile from '../models/StudentProfile.js';
import User from '../models/User.js';

// Get my student profile
export const getMyStudentProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user || user.role !== 'student' || !user.profileId) {
      return res.status(404).json({ message: 'Student profile not found.' });
    }
    const profile = await StudentProfile.findById(user.profileId);
    res.json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch student profile', error: error.message });
  }
};

// Update my student profile
export const updateMyStudentProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user || user.role !== 'student' || !user.profileId) {
      return res.status(404).json({ message: 'Student profile not found.' });
    }
    const profile = await StudentProfile.findByIdAndUpdate(user.profileId, req.body, { new: true });
    res.json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update student profile', error: error.message });
  }
};

// Admin/Teacher: Get student profile by ID
export const getStudentProfileById = async (req, res) => {
  try {
    const profile = await StudentProfile.findById(req.params.profileId);
    if (!profile) return res.status(404).json({ message: 'Student profile not found.' });
    res.json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch student profile', error: error.message });
  }
};

// Admin/Teacher: Update student profile by ID
export const updateStudentProfile = async (req, res) => {
  try {
    const profile = await StudentProfile.findByIdAndUpdate(req.params.profileId, req.body, { new: true });
    if (!profile) return res.status(404).json({ message: 'Student profile not found.' });
    res.json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update student profile', error: error.message });
  }
};

// Admin/Teacher: Delete student profile by ID
export const deleteStudentProfile = async (req, res) => {
  try {
    const profile = await StudentProfile.findByIdAndDelete(req.params.profileId);
    if (!profile) return res.status(404).json({ message: 'Student profile not found.' });
    res.json({ success: true, message: 'Student profile deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete student profile', error: error.message });
  }
}; 
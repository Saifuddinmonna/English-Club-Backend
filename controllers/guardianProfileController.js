import GuardianProfile from '../models/GuardianProfile.js';
import User from '../models/User.js';

// Get my guardian profile
export const getMyGuardianProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user || user.role !== 'guardian' || !user.profileId) {
      return res.status(404).json({ message: 'Guardian profile not found.' });
    }
    const profile = await GuardianProfile.findById(user.profileId);
    res.json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch guardian profile', error: error.message });
  }
};

// Update my guardian profile
export const updateMyGuardianProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user || user.role !== 'guardian' || !user.profileId) {
      return res.status(404).json({ message: 'Guardian profile not found.' });
    }
    const profile = await GuardianProfile.findByIdAndUpdate(user.profileId, req.body, { new: true });
    res.json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update guardian profile', error: error.message });
  }
};

// Admin: Get guardian profile by ID
export const getGuardianProfileById = async (req, res) => {
  try {
    const profile = await GuardianProfile.findById(req.params.profileId);
    if (!profile) return res.status(404).json({ message: 'Guardian profile not found.' });
    res.json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch guardian profile', error: error.message });
  }
};

// Admin: Update guardian profile by ID
export const updateGuardianProfile = async (req, res) => {
  try {
    const profile = await GuardianProfile.findByIdAndUpdate(req.params.profileId, req.body, { new: true });
    if (!profile) return res.status(404).json({ message: 'Guardian profile not found.' });
    res.json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update guardian profile', error: error.message });
  }
};

// Admin: Delete guardian profile by ID
export const deleteGuardianProfile = async (req, res) => {
  try {
    const profile = await GuardianProfile.findByIdAndDelete(req.params.profileId);
    if (!profile) return res.status(404).json({ message: 'Guardian profile not found.' });
    res.json({ success: true, message: 'Guardian profile deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete guardian profile', error: error.message });
  }
}; 
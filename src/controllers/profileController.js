const { AppError } = require('../utils/errorHandler');
const StudentProfile = require('../models/StudentProfile');
const TeacherProfile = require('../models/TeacherProfile');
const User = require('../models/User');

// Create or update student profile
exports.createOrUpdateStudentProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) {
      return next(new AppError('User not found', 404));
    }

    if (user.role !== 'student') {
      return next(new AppError('Only students can have student profiles', 403));
    }

    const profileData = {
      user: userId,
      ...req.body
    };

    const profile = await StudentProfile.findOneAndUpdate(
      { user: userId },
      profileData,
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      status: 'success',
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

// Create or update teacher profile
exports.createOrUpdateTeacherProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) {
      return next(new AppError('User not found', 404));
    }

    if (user.role !== 'teacher') {
      return next(new AppError('Only teachers can have teacher profiles', 403));
    }

    const profileData = {
      user: userId,
      ...req.body
    };

    const profile = await TeacherProfile.findOneAndUpdate(
      { user: userId },
      profileData,
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      status: 'success',
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

// Get student profile
exports.getStudentProfile = async (req, res, next) => {
  try {
    const userId = req.params.userId || req.user.id;
    const profile = await StudentProfile.findOne({ user: userId })
      .populate('user', 'name email role');

    if (!profile) {
      return next(new AppError('Student profile not found', 404));
    }

    res.status(200).json({
      status: 'success',
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

// Get teacher profile
exports.getTeacherProfile = async (req, res, next) => {
  try {
    const userId = req.params.userId || req.user.id;
    const profile = await TeacherProfile.findOne({ user: userId })
      .populate('user', 'name email role');

    if (!profile) {
      return next(new AppError('Teacher profile not found', 404));
    }

    res.status(200).json({
      status: 'success',
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

// Get all student profiles (admin only)
exports.getAllStudentProfiles = async (req, res, next) => {
  try {
    const profiles = await StudentProfile.find()
      .populate('user', 'name email role');

    res.status(200).json({
      status: 'success',
      data: profiles
    });
  } catch (error) {
    next(error);
  }
};

// Get all teacher profiles (admin only)
exports.getAllTeacherProfiles = async (req, res, next) => {
  try {
    const profiles = await TeacherProfile.find()
      .populate('user', 'name email role');

    res.status(200).json({
      status: 'success',
      data: profiles
    });
  } catch (error) {
    next(error);
  }
}; 
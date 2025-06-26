import User from '../models/User.js';

// Role-based authorization middleware
export const hasRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    // Convert single role to array for easier checking
    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `Access denied. Required roles: ${roles.join(', ')}`
      });
    }

    next();
  };
};

// Specific role middlewares
export const requireTeacher = hasRole(['teacher', 'admin']);
export const requireStudent = hasRole(['student', 'teacher', 'admin']);
export const requireAdmin = hasRole('admin');

// Course ownership middleware
export const requireCourseOwnership = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    // Admin can access any course
    if (req.user.role === 'admin' || req.user.isAdmin === true) {
      return next();
    }

    // Check if the course belongs to the user (instructor)
    const Course = (await import('../models/Course.js')).default;
    const course = await Course.findById(courseId);
    if (!course || course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: 'You are not authorized to access this course'
      });
    }

    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Authorization check failed',
      message: error.message
    });
  }
}; 
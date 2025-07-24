import User from '../models/User.js';

// Role-based authorization middleware
// Allowed roles: 'student', 'special-student', 'teacher', 'admin', 'guardian'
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

// Specific role middlewares for all supported roles (each only allows its own role)
export const requireStudent = hasRole('student');
export const requireSpecialStudent = hasRole('special-student');
export const requireTeacher = hasRole(['teacher', 'admin']);
export const requireAdmin = hasRole('admin');
export const requireGuardian = hasRole('guardian');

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
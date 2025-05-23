const { AppError } = require('../utils/errorHandler');
const Course = require('../models/Course');
const User = require('../models/User');

// Get all courses
exports.getAllCourses = async (req, res, next) => {
  try {
    const courses = await Course.find({ isActive: true })
      .populate('instructor', 'name email')
      .sort('-createdAt');
    
    res.json({
      status: 'success',
      data: courses
    });
  } catch (error) {
    next(error);
  }
};

// Get course by ID
exports.getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('instructor', 'name email')
      .populate('students', 'name email');
    
    if (!course) {
      return next(new AppError('Course not found', 404));
    }
    
    res.json({
      status: 'success',
      data: course
    });
  } catch (error) {
    next(error);
  }
};

// Create course
exports.createCourse = async (req, res, next) => {
  try {
    const course = await Course.create({
      ...req.body,
      instructor: req.user.id
    });
    
    res.status(201).json({
      status: 'success',
      data: course
    });
  } catch (error) {
    next(error);
  }
};

// Update course
exports.updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return next(new AppError('Course not found', 404));
    }
    
    // Check if user is the instructor or admin
    if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new AppError('Not authorized to update this course', 403));
    }
    
    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    res.json({
      status: 'success',
      data: updatedCourse
    });
  } catch (error) {
    next(error);
  }
};

// Delete course
exports.deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return next(new AppError('Course not found', 404));
    }
    
    // Check if user is the instructor or admin
    if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new AppError('Not authorized to delete this course', 403));
    }
    
    await course.remove();
    
    res.json({
      status: 'success',
      message: 'Course deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Enroll in course
exports.enrollInCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return next(new AppError('Course not found', 404));
    }
    
    // Check if course is full
    if (course.currentStudents >= course.maxStudents) {
      return next(new AppError('Course is full', 400));
    }
    
    // Check if student is already enrolled
    if (course.students.includes(req.user.id)) {
      return next(new AppError('Already enrolled in this course', 400));
    }
    
    // Add student to course
    course.students.push(req.user.id);
    course.currentStudents += 1;
    await course.save();
    
    // Add course to student's enrolled courses
    await User.findByIdAndUpdate(req.user.id, {
      $push: { enrolledCourses: course._id }
    });
    
    res.json({
      status: 'success',
      message: 'Successfully enrolled in course'
    });
  } catch (error) {
    next(error);
  }
};

// Unenroll from course
exports.unenrollFromCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return next(new AppError('Course not found', 404));
    }
    
    // Check if student is enrolled
    if (!course.students.includes(req.user.id)) {
      return next(new AppError('Not enrolled in this course', 400));
    }
    
    // Remove student from course
    course.students = course.students.filter(
      student => student.toString() !== req.user.id
    );
    course.currentStudents -= 1;
    await course.save();
    
    // Remove course from student's enrolled courses
    await User.findByIdAndUpdate(req.user.id, {
      $pull: { enrolledCourses: course._id }
    });
    
    res.json({
      status: 'success',
      message: 'Successfully unenrolled from course'
    });
  } catch (error) {
    next(error);
  }
}; 
import express from 'express';
import { 
  createCourse, 
  getAllCourses, 
  getCourseById, 
  updateCourse, 
  deleteCourse, 
  getMyCourses,
  updateCourseThumbnail 
} from '../controllers/courseController.js';
import {
  requireTeacher,
  requireStudent,
  requireCourseOwnership
} from '../middlewares/roleAuth.js';
import upload from '../middlewares/upload.js';

const router = express.Router();

// === পাবলিক রাউট (সবাই দেখতে পারবে) ===
// সব কোর্স পাওয়া (পেজিনেশন, ফিল্টারিং, সার্চ সহ)
router.get('/', getAllCourses);

// ইনস্ট্রাক্টরের নিজের কোর্স (অবশ্যই /:courseId এর আগে থাকতে হবে)
router.get('/my/courses', requireTeacher, getMyCourses);

// একটি কোর্সের বিস্তারিত তথ্য পাওয়া
router.get('/:courseId', getCourseById);

// === প্রাইভেট রাউট (অথেনটিকেশন লাগবে) ===
// নতুন কোর্স তৈরি করা (শুধু teacher এবং admin)
router.post('/', requireTeacher, createCourse);


// কোর্স আপডেট করা (শুধু কোর্সের ইনস্ট্রাক্টর বা admin)
router.put('/:courseId', requireTeacher, requireCourseOwnership, updateCourse);

// কোর্স ডিলিট করা (শুধু কোর্সের ইনস্ট্রাক্টর বা admin)
router.delete('/:courseId', requireTeacher, requireCourseOwnership, deleteCourse);

// কোর্সের থাম্বনেইল আপডেট করা (শুধু কোর্সের ইনস্ট্রাক্টর বা admin)
router.patch(
  '/:courseId/thumbnail', 
  requireTeacher, // ধাপ ১: নকল ব্যবহারকারী তৈরি করা
  requireCourseOwnership, // ধাপ ২: শুধু teacher এবং admin
  upload.single('thumbnail'), // ধাপ ৩: ফাইল আপলোড করা
  updateCourseThumbnail // ধাপ ৪: কন্ট্রোলারকে কল করা
);

export default router; 